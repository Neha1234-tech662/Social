import { Router } from 'express';
import User from '../models/User.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('username displayName points')
      .sort({ points: -1, createdAt: 1, _id: 1 })
      .limit(50)
      .lean();
    return res.json({
      leaderboard: users.map((user, index) => ({
        id: user._id.toString(),
        username: user.username,
        displayName: user.displayName,
        points: user.points || 0,
        rank: index + 1,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
