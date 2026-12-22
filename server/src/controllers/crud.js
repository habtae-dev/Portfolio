import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { sanitizeLocalized } from '../utils/i18n.js';

const PROTECTED = ['_id', '__v', 'createdAt', 'updatedAt'];
const strip = (body) => { PROTECTED.forEach((k) => delete body[k]); return body; };

/** Generic admin CRUD for ordered, localized resources (projects, skills, experience). */
export function createCrud(Model, { sort = { order: 1, createdAt: -1 }, localized = [], name = 'Item' } = {}) {
  const prep = (body) => sanitizeLocalized(strip({ ...body }), localized);

  return {
    list: asyncHandler(async (req, res) => {
      const data = await Model.find().sort(sort).lean();
      res.json({ success: true, count: data.length, data });
    }),

    get: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id).lean();
      if (!doc) throw new ApiError(404, `${name} not found`);
      res.json({ success: true, data: doc });
    }),

    create: asyncHandler(async (req, res) => {
      const body = prep(req.body);
      if (body.order === undefined) body.order = await Model.countDocuments();
      const doc = await Model.create(body);
      res.status(201).json({ success: true, data: doc });
    }),

    update: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw new ApiError(404, `${name} not found`);
      doc.set(prep(req.body));
      await doc.save(); // runs validators + hooks
      res.json({ success: true, data: doc });
    }),

    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) throw new ApiError(404, `${name} not found`);
      res.json({ success: true, message: `${name} deleted` });
    }),

    /** PUT /reorder  { ids: ['id1','id2',...] } -> order = index */
    reorder: asyncHandler(async (req, res) => {
      const { ids } = req.body;
      if (!Array.isArray(ids) || !ids.length) throw new ApiError(400, 'ids must be a non-empty array');
      await Model.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
      res.json({ success: true, message: 'Order updated' });
    }),

    /** PATCH /:id/<field> toggles a boolean (or sets it from body.value) */
    toggle: (field) =>
      asyncHandler(async (req, res) => {
        const doc = await Model.findById(req.params.id);
        if (!doc) throw new ApiError(404, `${name} not found`);
        doc[field] = typeof req.body?.value === 'boolean' ? req.body.value : !doc[field];
        await doc.save();
        res.json({ success: true, data: doc });
      }),
  };
}
