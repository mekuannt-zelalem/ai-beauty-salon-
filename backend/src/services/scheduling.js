const config = require('../config');

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const localDateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: config.appointmentTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function isValidCalendarDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  const calendarDate = new Date(0);
  calendarDate.setUTCFullYear(year, month - 1, day);
  calendarDate.setUTCHours(0, 0, 0, 0);
  return calendarDate.getUTCFullYear() === year
    && calendarDate.getUTCMonth() === month - 1
    && calendarDate.getUTCDate() === day;
}

function parseAppointmentInstant(date, time) {
  if (!isValidCalendarDate(date)) return null;
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  const requestedWallTime = Date.UTC(year, month - 1, day, hour, minute);
  let instant = requestedWallTime;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = Object.fromEntries(localDateTimeFormatter.formatToParts(new Date(instant))
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, Number(part.value)]));
    const representedWallTime = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const offset = representedWallTime - requestedWallTime;
    if (offset === 0) break;
    instant -= offset;
  }

  const finalParts = Object.fromEntries(localDateTimeFormatter.formatToParts(new Date(instant))
    .filter((part) => part.type !== 'literal')
    .map((part) => [part.type, Number(part.value)]));
  if (finalParts.year !== year || finalParts.month !== month || finalParts.day !== day
    || finalParts.hour !== hour || finalParts.minute !== minute) return null;
  return instant;
}

function isFuture(date, time) {
  const instant = parseAppointmentInstant(date, time);
  return instant !== null && instant > Date.now();
}

function parseLegacyOpeningHours(value) {
  if (!value) return null;
  const match = value.match(/(\d{1,2}:\d{2})\s*[^0-9]+\s*(\d{1,2}:\d{2})/i);
  if (!match) return null;
  const hours = Object.fromEntries(DAY_KEYS.map((day) => [day, null]));
  const interval = { open: match[1], close: match[2] };
  const lower = value.toLowerCase();
  if (/daily|every\s+day|all\s+days/.test(lower)) {
    DAY_KEYS.forEach((day) => { hours[day] = interval; });
    return hours;
  }
  if (/mon.*sat/.test(lower)) {
    DAY_KEYS.slice(1).forEach((day) => { hours[day] = interval; });
    return hours;
  }
  const aliases = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const mentioned = aliases.filter((day) => new RegExp(day, 'i').test(value));
  if (!mentioned.length) return null;
  mentioned.forEach((day) => { hours[day] = interval; });
  return hours;
}

function effectiveWeeklyHours(salon) {
  return salon.weekly_hours || parseLegacyOpeningHours(salon.opening_hours);
}

function hoursForDate(date, weeklyHours) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return weeklyHours?.[DAY_KEYS[day]] || null;
}

function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function isWithinOpenHours(date, time, durationMin, weeklyHours) {
  const hours = hoursForDate(date, weeklyHours);
  if (!hours || !hours.open || !hours.close) return false;
  const start = timeToMinutes(time);
  const open = timeToMinutes(hours.open);
  const close = timeToMinutes(hours.close);
  return start >= open && start + durationMin <= close;
}

module.exports = {
  DAY_KEYS,
  effectiveWeeklyHours,
  hoursForDate,
  isValidCalendarDate,
  isFuture,
  isWithinOpenHours,
  parseLegacyOpeningHours,
  timeToMinutes,
};
