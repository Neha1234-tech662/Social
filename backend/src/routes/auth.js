import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { dailyTaskProgress, resetDailyTasks } from '../services/tasks.js';

const router = Router();

function publicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    displayName: user.displayName,
    email: user.email,
    points: user.points || 0,
    dailyTasks: dailyTaskProgress(user),
  };
}

function issueToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

router.post('/signup', async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      return res.status(400).json({ message: 'Username must be 3–24 characters using letters, numbers, or underscores.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({ message: 'Password must be between 8 and 72 characters.' });
    }

    const normalizedUsername = username.toLowerCase();
    const existing = await User.findOne({
      $or: [{ username: normalizedUsername }, { email }],
    });
    if (existing) {
      return res.status(409).json({
        message: existing.email === email ? 'An account with this email already exists.' : 'That username is already taken.',
      });
    }

    const user = await User.create({
      username: normalizedUsername,
      displayName: username,
      email,
      passwordHash: await bcrypt.hash(password, 12),
    });
    const refreshedUser = await resetDailyTasks(user._id);
    return res.status(201).json({ token: issueToken(user), user: publicUser(refreshedUser) });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    const refreshedUser = await resetDailyTasks(user._id);
    return res.json({ token: issueToken(user), user: publicUser(refreshedUser) });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await resetDailyTasks(req.user._id);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

export default router;
