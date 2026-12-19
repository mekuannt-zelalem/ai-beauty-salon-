const express = require('express');
const { z } = require('zod');
const { query, withTransaction } = require('../db');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const { asyncHandler, notFound, badRequest } = require('../utils/errors');
const { recommend } = require('../services/recommendations');
const {
  FACE_SHAPES, SKIN_TONES, SKIN_TYPES, UNDERTONES, ITEM_TYPES, PRODUCT_CATEGORIES,
} = require('../utils/constants');

const router = express.Router();

router.get(
  '/',
  validate(z.object({
    faceShape: z.enum(FACE_SHAPES).optional(),
    skinTone: z.enum(SKIN_TONES).optional(),
    skinType: z.enum(SKIN_TYPES).optional(),
    undertone: z.enum(UNDERTONES).optional(),
  }), 'query'),
  asyncHandler(async (req, res) => {
    const {
      faceShape, skinTone, skinType, undertone,
    } = req.validatedQuery;
    if (!faceShape && !skinTone) throw badRequest('Provide faceShape and/or skinTone');
    res.json(await recommend({
      faceShape, skinTone, skinType, undertone,
    }));
  }),
);

// ----- Administrator rule management (FR-20, UC-11) -----
const ruleBase = z.object({
  faceShape: z.enum(FACE_SHAPES).nullable().optional(),
  skinTone: z.enum(SKIN_TONES).nullable().optional(),
  itemType: z.enum(ITEM_TYPES),
  category: z.enum([...PRODUCT_CATEGORIES, 'hairstyle']).nullable().optional(),
  value: z.string().trim().min(2).max(150),
  reason: z.string().max(1000).nullable().optional(),
  productId: z.number().int().positive().nullable().optional(),
  priority: z.number().int().min(0).max(100).optional(),
  isActive: z.boolean().optional(),
});
const ruleSchema = ruleBase.refine((r) => r.faceShape || r.skinTone, {
  message: 'A rule needs a face shape, a skin tone, or both',
  path: ['faceShape'],
});

const ruleCols = {
  faceShape: 'face_shape',
  skinTone: 'skin_tone',
  itemType: 'item_type',
  category: 'category',
  value: 'value',
  reason: 'reason',
  productId: 'product_id',
  priority: 'priority',
  isActive: 'is_active',
};

const rulesRouter = express.Router();
rulesRouter.use(requireAuth, requireRole('admin'));

rulesRouter.get('/', asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT r.*, p.name AS product_name, p.shade_hex
       FROM recommendation_rules r LEFT JOIN products p ON p.id = r.product_id
      ORDER BY r.item_type, r.face_shape NULLS LAST, r.skin_tone NULLS LAST, r.priority DESC`,
  );
  res.json({ rules: rows });
}));

rulesRouter.post('/', validate(ruleSchema), asyncHandler(async (req, res) => {
  const keys = Object.keys(req.body).filter((k) => req.body[k] !== undefined);
  const { rows } = await query(
    `INSERT INTO recommendation_rules (${keys.map((k) => ruleCols[k]).join(', ')})
     VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
    keys.map((k) => req.body[k]),
  );
  res.status(201).json({ rule: rows[0] });
}));

rulesRouter.put('/:id(\\d+)', validate(ruleBase.partial()), asyncHandler(async (req, res) => {
  const keys = Object.keys(req.body).filter((k) => req.body[k] !== undefined);
  if (!keys.length) throw badRequest('Nothing to update');
  const rule = await withTransaction(async (client) => {
    const { rows: currentRows } = await client.query(
      'SELECT face_shape, skin_tone FROM recommendation_rules WHERE id = $1 FOR UPDATE',
      [req.params.id],
    );
    const current = currentRows[0];
    if (!current) throw notFound('Rule not found');
    const faceShape = Object.hasOwn(req.body, 'faceShape') ? req.body.faceShape : current.face_shape;
    const skinTone = Object.hasOwn(req.body, 'skinTone') ? req.body.skinTone : current.skin_tone;
    if (!faceShape && !skinTone) throw badRequest('A rule needs a face shape, a skin tone, or both');

    const values = keys.map((k) => req.body[k]);
    values.push(req.params.id);
    const { rows } = await client.query(
      `UPDATE recommendation_rules SET ${keys.map((k, i) => `${ruleCols[k]} = $${i + 1}`).join(', ')}
       WHERE id = $${values.length} RETURNING *`,
      values,
    );
    return rows[0];
  });
  res.json({ rule });
}));

rulesRouter.delete('/:id(\\d+)', asyncHandler(async (req, res) => {
  const { rowCount } = await query('DELETE FROM recommendation_rules WHERE id = $1', [req.params.id]);
  if (!rowCount) throw notFound('Rule not found');
  res.status(204).end();
}));

module.exports = { recommendationsRouter: router, rulesRouter };
