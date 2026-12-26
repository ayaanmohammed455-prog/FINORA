import { Router } from 'express';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
const router = Router();
router.get('/', async (req, res, next) => {
  try {
    const now = new Date(); const month = Number(req.query.month || now.getMonth() + 1); const year = Number(req.query.year || now.getFullYear());
    const budgets = await Budget.find({ userId: req.userId, month, year });
    const start = new Date(year, month - 1, 1); const end = new Date(year, month, 1);
    const spent = await Transaction.aggregate([{ $match: { userId: (await import('mongoose')).default.Types.ObjectId.createFromHexString(req.userId), type: 'expense', date: { $gte: start, $lt: end } } }, { $group: { _id: '$category', total: { $sum: '$amount' } } }]);
    const map = Object.fromEntries(spent.map(x => [x._id, x.total]));
    res.json(budgets.map(b => ({ ...b.toObject(), spent: map[b.category] || 0, remaining: b.limit - (map[b.category] || 0) })));
  } catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try { const { category, limit, month, year } = req.body; if (!category || Number(limit) <= 0) return res.status(400).json({ message: 'Category and positive limit are required' }); const item = await Budget.findOneAndUpdate({ userId: req.userId, category, month: Number(month), year: Number(year) }, { $set: { limit: Number(limit) } }, { new: true, upsert: true, runValidators: true }); res.status(201).json(item); }
  catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => { try { const item = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.userId }); if (!item) return res.status(404).json({ message: 'Budget not found' }); res.json({ message: 'Budget deleted' }); } catch (e) { next(e); } });
export default router;
