import { Router } from 'express';
import Goal from '../models/Goal.js';
const router = Router();
router.get('/', async (req, res, next) => { try { res.json(await Goal.find({ userId: req.userId }).sort({ createdAt: -1 })); } catch (e) { next(e); } });
router.post('/', async (req, res, next) => { try { const { name, targetAmount, targetDate, icon } = req.body; if (!name || Number(targetAmount) <= 0) return res.status(400).json({ message: 'Goal name and positive target are required' }); res.status(201).json(await Goal.create({ userId: req.userId, name, targetAmount: Number(targetAmount), targetDate, icon })); } catch (e) { next(e); } });
router.patch('/:id/contribute', async (req, res, next) => { try { const amount = Number(req.body.amount); if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'Enter a positive contribution' }); const goal = await Goal.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, { $inc: { currentAmount: amount } }, { new: true }); if (!goal) return res.status(404).json({ message: 'Goal not found' }); res.json(goal); } catch (e) { next(e); } });
router.delete('/:id', async (req, res, next) => { try { const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId }); if (!goal) return res.status(404).json({ message: 'Goal not found' }); res.json({ message: 'Goal deleted' }); } catch (e) { next(e); } });
export default router;
