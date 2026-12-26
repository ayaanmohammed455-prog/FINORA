import { Router } from 'express';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
const router = Router();
router.get('/summary', async (req, res, next) => {
  try {
    const now = new Date(); const start = new Date(now.getFullYear(), now.getMonth(), 1); const next = new Date(now.getFullYear(), now.getMonth() + 1, 1); const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const uid = new mongoose.Types.ObjectId(req.userId);
    const [totals, categories, months, recent, budgets, previousTotals] = await Promise.all([
      Transaction.aggregate([{ $match: { userId: uid, date: { $gte: start, $lt: next } } }, { $group: { _id: '$type', total: { $sum: '$amount' } } }]),
      Transaction.aggregate([{ $match: { userId: uid, type: 'expense', date: { $gte: start, $lt: next } } }, { $group: { _id: '$category', total: { $sum: '$amount' } } }, { $sort: { total: -1 } }]),
      Transaction.aggregate([{ $match: { userId: uid, date: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1), $lt: next } } }, { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } }, { $sort: { '_id.year': 1, '_id.month': 1 } }]),
      Transaction.find({ userId: uid }).sort({ date: -1 }).limit(6),
      Budget.find({ userId: uid, month: now.getMonth() + 1, year: now.getFullYear() }),
      Transaction.aggregate([{ $match: { userId: uid, date: { $gte: previous, $lt: start } } }, { $group: { _id: '$type', total: { $sum: '$amount' } } }])
    ]);
    const total = (arr, type) => arr.find(x => x._id === type)?.total || 0;
    const income = total(totals, 'income'), expense = total(totals, 'expense');
    const prevIncome = total(previousTotals, 'income'), prevExpense = total(previousTotals, 'expense');
    const budgetTotal = budgets.reduce((s, b) => s + b.limit, 0); const budgetSpent = categories.reduce((s, c) => s + c.total, 0);
    const insights = [];
    if (categories[0]) insights.push(`Your highest spending category this month is ${categories[0]._id} (₹${categories[0].total.toLocaleString('en-IN')}).`);
    if (budgetTotal && budgetSpent / budgetTotal >= .8) insights.push(`You have used ${Math.round(budgetSpent / budgetTotal * 100)}% of your combined category budgets.`);
    if (prevExpense > 0) { const change = Math.round((expense - prevExpense) / prevExpense * 100); insights.push(change >= 0 ? `Your expenses are ${change}% higher than last month.` : `Your expenses are ${Math.abs(change)}% lower than last month. Good progress!`); }
    if (!insights.length) insights.push('Add a few transactions to unlock personalised spending insights.');
    const score = Math.max(0, Math.min(100, Math.round(70 + (income ? (income - expense) / income * 30 : -10) - (budgetTotal && budgetSpent > budgetTotal ? 15 : 0))));
    res.json({ income, expense, savings: income - expense, balance: income - expense, categories: categories.map(x => ({ name: x._id, amount: x.total })), months, recent, budgetTotal, budgetSpent, previous: { income: prevIncome, expense: prevExpense }, insights, score });
  } catch (e) { next(e); }
});
export default router;
