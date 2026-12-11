const express = require('express');
const { z } = require('zod');
const { query, withTransaction } = require('../db');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  asyncHandler, notFound, badRequest, forbidden, conflict,
} = require('../utils/errors');
const { notify } = require('../services/notifications');
const { effectiveWeeklyHours, isFuture, isWithinOpenHours } = require('../services/scheduling');

const router = express.Router();
router.use(requireAuth);

const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const SLOT_TIME = z.string().regex(/^([01]\d|2[0-3]):(00|30)$/, 'Choose a 30-minute start time');

// Pending requests do not reserve capacity. An unassigned confirmed booking
// reserves the whole salon; assigned bookings reserve that staff member.
async function lockSalon(client, salonId) {
  const { rowCount } = await client.query('SELECT id FROM salons WHERE id = $1 FOR UPDATE', [salonId]);
  if (!rowCount) throw notFound('Salon not found');
}

async function loadSalonSchedule(client, salonId) {
  const { rows } = await client.query(
    'SELECT weekly_hours, opening_hours FROM salons WHERE id = $1',
    [salonId],
  );
  return effectiveWeeklyHours(rows[0]);
}

async function ensureStaffActive(client, salonId, staffId) {
  if (staffId == null) return;
  const { rowCount } = await client.query(
    'SELECT id FROM staff WHERE id = $1 AND salon_id = $2 AND is_active',
    [staffId, salonId],
  );
  if (!rowCount) throw badRequest('The requested stylist is no longer active. Ask the customer to choose another stylist.');
}

async function ensureNoConfirmedOverlap(client, {
  salonId, appointmentId, staffId, date, time, durationMin,
}) {
  const { rowCount } = await client.query(
    `SELECT a.id
       FROM appointments a
       JOIN services sv ON sv.id = a.service_id
      WHERE a.salon_id = $1 AND a.status = 'confirmed' AND a.id <> $2
        AND ($6::integer IS NULL OR a.staff_id IS NULL OR a.staff_id = $6)
        AND (a.date + a.time::time) < ($3::date + $4::time + ($5 * INTERVAL '1 minute'))
        AND (a.date + a.time::time + sv.duration_min * INTERVAL '1 minute') > ($3::date + $4::time)
      LIMIT 1`,
    [salonId, appointmentId, date, time, durationMin, staffId ?? null],
  );
  if (rowCount) throw conflict('This time overlaps another confirmed appointment at the salon');
}

const APPT_SELECT = `
  SELECT a.*, s.name AS salon_name, s.owner_id, s.weekly_hours, s.opening_hours,
         sv.name AS service_name, sv.price AS service_price,
         sv.duration_min, st.name AS staff_name, u.name AS user_name, u.email AS user_email
    FROM appointments a
    JOIN salons s ON s.id = a.salon_id
    JOIN services sv ON sv.id = a.service_id
    LEFT JOIN staff st ON st.id = a.staff_id
    JOIN users u ON u.id = a.user_id`;

const createSchema = z.object({
  salonId: z.number().int().positive(),
  serviceId: z.number().int().positive(),
  staffId: z.number().int().positive().nullable().optional(),
  date: DATE,
  time: SLOT_TIME,
  note: z.string().trim().max(500).optional().nullable(),
});

// UC-08 Request Appointment
router.post('/', requireRole('user'), validate(createSchema), asyncHandler(async (req, res) => {
  const {
    salonId, serviceId, staffId, date, time, note,
  } = req.body;
  if (!isFuture(date, time)) throw badRequest('Date and time must be in the future');
  const appointmentId = await withTransaction(async (client) => {
    await lockSalon(client, salonId);
    const salonRes = await client.query(
      'SELECT id, name, owner_id, status, weekly_hours, opening_hours FROM salons WHERE id = $1',
      [salonId],
    );
    const salon = salonRes.rows[0];
    if (salon.status !== 'approved') throw badRequest('This salon is not accepting appointments');
    const svc = await client.query(
      'SELECT id, name, duration_min FROM services WHERE id = $1 AND salon_id = $2 AND is_active',
      [serviceId, salonId],
    );
    if (!svc.rowCount) throw badRequest('Service is not offered by this salon');
    if (!isWithinOpenHours(date, time, svc.rows[0].duration_min, effectiveWeeklyHours(salon))) {
      throw badRequest('Choose a start time when the salon is open and the full service fits within its hours');
    }
    if (staffId != null) {
      const staffMember = await client.query(
        'SELECT id FROM staff WHERE id = $1 AND salon_id = $2 AND is_active',
        [staffId, salonId],
      );
      if (!staffMember.rowCount) throw badRequest('Choose an active stylist from this salon');
    }
    const dup = await client.query(
      `SELECT 1 FROM appointments WHERE user_id = $1 AND salon_id = $2 AND date = $3 AND time = $4
       AND status IN ('pending','confirmed','rescheduled')`,
      [req.user.id, salonId, date, time],
    );
    if (dup.rowCount) throw conflict('You already have a request at this salon for that time');
    await ensureNoConfirmedOverlap(client, {
      salonId,
      appointmentId: 0,
      staffId,
      date,
      time,
      durationMin: svc.rows[0].duration_min,
    });

    const { rows } = await client.query(
      `INSERT INTO appointments (user_id, salon_id, service_id, staff_id, date, time, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [req.user.id, salonId, serviceId, staffId ?? null, date, time, note || null],
    );
    await notify(
      salon.owner_id,
      `New appointment request from ${req.user.name}: ${svc.rows[0].name} on ${date} at ${time}`,
      '/owner/appointments',
      client,
    );
    return rows[0].id;
  });
  const full = await query(`${APPT_SELECT} WHERE a.id = $1`, [appointmentId]);
  res.status(201).json({ appointment: full.rows[0] });
}));

router.get('/mine', asyncHandler(async (req, res) => {
  const { rows } = await query(
    `${APPT_SELECT} WHERE a.user_id = $1 ORDER BY a.date DESC, a.time DESC`,
    [req.user.id],
  );
  res.json({ appointments: rows });
}));

// UC-10 Manage Appointment Requests: list for the owner's salons
router.get('/salon', requireRole('salon_owner', 'admin'), asyncHandler(async (req, res) => {
  const params = [req.user.id];
  let where = 's.owner_id = $1';
  if (req.query.status) {
    params.push(String(req.query.status));
    where += ` AND a.status = $${params.length}`;
  }
  const { rows } = await query(
    `${APPT_SELECT} WHERE ${where}
     ORDER BY (a.status = 'pending') DESC, a.date ASC, a.time ASC`,
    params,
  );
  res.json({ appointments: rows });
}));

const respondSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('accept'), ownerNote: z.string().max(500).optional() }),
  z.object({ action: z.literal('decline'), ownerNote: z.string().max(500).optional() }),
  z.object({
    action: z.literal('reschedule'), proposedDate: DATE, proposedTime: SLOT_TIME, ownerNote: z.string().max(500).optional(),
  }),
]);

router.patch(
  '/:id(\\d+)/respond',
  requireRole('salon_owner', 'admin'),
  validate(respondSchema),
  asyncHandler(async (req, res) => {
    const result = await withTransaction(async (client) => {
      const { rows } = await client.query(`${APPT_SELECT} WHERE a.id = $1 FOR UPDATE OF a`, [req.params.id]);
      const appt = rows[0];
      if (!appt) throw notFound('Appointment not found');
      if (appt.owner_id !== req.user.id && req.user.role !== 'admin') throw forbidden();
      if (!['pending', 'rescheduled'].includes(appt.status)) {
        throw badRequest(`This request is already ${appt.status}`);
      }
      const { action, ownerNote } = req.body;
      let status;
      let msg;
      let proposedDate = null;
      let proposedTime = null;
      if (action === 'accept') {
        await lockSalon(client, appt.salon_id);
        const weeklyHours = await loadSalonSchedule(client, appt.salon_id);
        await ensureStaffActive(client, appt.salon_id, appt.staff_id);
        if (!isWithinOpenHours(String(appt.date).slice(0, 10), appt.time, appt.duration_min, weeklyHours)) {
          throw badRequest('This appointment is outside the salon’s current opening hours');
        }
        await ensureNoConfirmedOverlap(client, {
          salonId: appt.salon_id,
          appointmentId: appt.id,
          staffId: appt.staff_id,
          date: String(appt.date).slice(0, 10),
          time: appt.time,
          durationMin: appt.duration_min,
        });
        status = 'confirmed';
        msg = `${appt.salon_name} confirmed your ${appt.service_name} appointment on ${appt.date} at ${appt.time}`;
      } else if (action === 'decline') {
        status = 'declined';
        msg = `${appt.salon_name} declined your ${appt.service_name} request for ${appt.date} at ${appt.time}`;
      } else {
        if (!isFuture(req.body.proposedDate, req.body.proposedTime)) {
          throw badRequest('Proposed date and time must be in the future');
        }
        await lockSalon(client, appt.salon_id);
        const weeklyHours = await loadSalonSchedule(client, appt.salon_id);
        if (!isWithinOpenHours(req.body.proposedDate, req.body.proposedTime, appt.duration_min, weeklyHours)) {
          throw badRequest('Choose a proposed time when the salon is open and the full service fits within its hours');
        }
        status = 'rescheduled';
        proposedDate = req.body.proposedDate;
        proposedTime = req.body.proposedTime;
        msg = `${appt.salon_name} proposed a new time for ${appt.service_name}: ${proposedDate} at ${proposedTime}`;
      }
      await client.query(
        `UPDATE appointments SET status = $1, proposed_date = $2, proposed_time = $3,
                owner_note = COALESCE($4, owner_note), updated_at = NOW() WHERE id = $5`,
        [status, proposedDate, proposedTime, ownerNote || null, appt.id],
      );
      await notify(appt.user_id, msg, '/appointments', client);
      return appt.id;
    });
    const full = await query(`${APPT_SELECT} WHERE a.id = $1`, [result]);
    res.json({ appointment: full.rows[0] });
  }),
);

// User accepts the salon's proposed new time.
router.patch('/:id(\\d+)/accept-proposal', asyncHandler(async (req, res) => {
  const id = await withTransaction(async (client) => {
    const { rows } = await client.query(`${APPT_SELECT} WHERE a.id = $1 FOR UPDATE OF a`, [req.params.id]);
    const appt = rows[0];
    if (!appt || appt.user_id !== req.user.id) throw notFound('Appointment not found');
    if (appt.status !== 'rescheduled' || !appt.proposed_date || !appt.proposed_time) {
      throw badRequest('There is no proposed time to accept');
    }
    if (!isFuture(String(appt.proposed_date).slice(0, 10), appt.proposed_time)) {
      throw badRequest('The proposed time has passed. Ask the salon for another time.');
    }
    await lockSalon(client, appt.salon_id);
    const weeklyHours = await loadSalonSchedule(client, appt.salon_id);
    if (!isWithinOpenHours(String(appt.proposed_date).slice(0, 10), appt.proposed_time, appt.duration_min, weeklyHours)) throw badRequest('The proposed time is outside the salon’s current opening hours. Ask for another time.');
    await ensureStaffActive(client, appt.salon_id, appt.staff_id);
    await ensureNoConfirmedOverlap(client, {
      salonId: appt.salon_id,
      appointmentId: appt.id,
      staffId: appt.staff_id,
      date: String(appt.proposed_date).slice(0, 10),
      time: appt.proposed_time,
      durationMin: appt.duration_min,
    });
    await client.query(
      `UPDATE appointments SET status = 'confirmed', date = proposed_date, time = proposed_time,
              proposed_date = NULL, proposed_time = NULL, updated_at = NOW() WHERE id = $1`,
      [appt.id],
    );
    await notify(
      appt.owner_id,
      `${appt.user_name} accepted the new time (${appt.proposed_date} ${appt.proposed_time}) for ${appt.service_name}`,
      '/owner/appointments',
      client,
    );
    return appt.id;
  });
  const full = await query(`${APPT_SELECT} WHERE a.id = $1`, [id]);
  res.json({ appointment: full.rows[0] });
}));

router.patch('/:id(\\d+)/cancel', asyncHandler(async (req, res) => {
  const id = await withTransaction(async (client) => {
    const { rows } = await client.query(`${APPT_SELECT} WHERE a.id = $1 FOR UPDATE OF a`, [req.params.id]);
    const appt = rows[0];
    if (!appt || appt.user_id !== req.user.id) throw notFound('Appointment not found');
    if (['declined', 'cancelled'].includes(appt.status)) throw badRequest(`This request is already ${appt.status}`);
    await client.query("UPDATE appointments SET status = 'cancelled', updated_at = NOW() WHERE id = $1", [appt.id]);
    await notify(
      appt.owner_id,
      `${appt.user_name} cancelled the ${appt.service_name} appointment on ${appt.date} at ${appt.time}`,
      '/owner/appointments',
      client,
    );
    return appt.id;
  });
  const full = await query(`${APPT_SELECT} WHERE a.id = $1`, [id]);
  res.json({ appointment: full.rows[0] });
}));

module.exports = router;
