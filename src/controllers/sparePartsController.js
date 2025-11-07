import * as SpareParts from '../models/sparePartsModel.js';

export async function list(req, res, next) {
  try {
    const parts = await SpareParts.getAllSpareParts();
    res.json({ success: true, data: parts });
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const payload = { ...req.body, supplier_id: req.user.id };
    const created = await SpareParts.createSparePart(payload);
    res.status(201).json({ success: true, data: created });
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const { sparePart_Id } = req.params;
    const updated = await SpareParts.updateSparePart(sparePart_Id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    const { sparePart_Id } = req.params;
    await SpareParts.deleteSparePart(sparePart_Id);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) { next(err); }
}




