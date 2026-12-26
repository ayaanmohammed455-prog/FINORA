import { Router } from 'express';
import Transaction from '../models/Transaction.js';
const router = Router();
router.get('/', async (req, res, next) => {
  try {
    const { type, from, to, search, category, page = 1, limit = 100 } = req.query;
    const q = { userId: req.userId };
    if (type && ['income', 'expense'].includes(type)) q.type = type;
    if (category) q.category = category;
    if (from || to) q.date = { ...(from ? { $gte: new Date(from) } : {}), ...(to ? { $lte: new Date(`${to}T23:59:59.999`) } : {}) };
    if (search) q.$or = [{ title: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    const p = Math.max(1, Number(page)); const n = Math.min(200, Math.max(1, Number(limit)));
    const [items, total] = await Promise.all([Transaction.find(q).sort({ date: -1, createdAt: -1 }).skip((p - 1) * n).limit(n), Transaction.countDocuments(q)]);
    res.json({ items, total, page: p, pages: Math.ceil(total / n) });
  } catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const { type, title, amount, category, date, paymentMethod, description, notes } = req.body;
    if (!['income', 'expense'].includes(type) || !title?.trim() || !category?.trim() || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return res.status(400).json({ message: 'Enter a valid type, title, positive amount and category' });
    const item = await Transaction.create({ userId: req.userId, type, title, amount: Number(amount), category, date: date || new Date(), paymentMethod, description, notes });
    res.status(201).json(item);
  } catch (e) { next(e); }
});
router.put('/:id', async (req, res, next) => {
  try { const allowed = ['type', 'title', 'amount', 'category', 'paymentMethod', 'date', 'description', 'notes']; const updates = Object.fromEntries(allowed.filter(key => Object.hasOwn(req.body, key)).map(key => [key, req.body[key]])); if (updates.amount !== undefined && (!Number.isFinite(Number(updates.amount)) || Number(updates.amount) <= 0)) return res.status(400).json({ message: 'Amount must be a positive number' }); const item = await Transaction.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, updates, { new: true, runValidators: true }); if (!item) return res.status(404).json({ message: 'Transaction not found' }); res.json(item); }
  catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try { const item = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId }); if (!item) return res.status(404).json({ message: 'Transaction not found' }); res.json({ message: 'Transaction deleted' }); }
  catch (e) { next(e); }
});
export default router;
