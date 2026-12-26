import { Router } from 'express';
import mongoose from 'mongoose';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/users', async (req, res, next) => {
  try {
    const query = String(req.query.q || '').trim().slice(0, 50);
    if (query.length < 2) return res.json({ users: [] });

    const matcher = new RegExp(escapeRegex(query), 'i');
    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [{ username: matcher }, { displayName: matcher }],
    })
      .select('username displayName')
      .sort({ username: 1 })
      .limit(20)
      .lean();
    return res.json({
      users: users.map((user) => ({
        id: user._id.toString(),
        username: user.username,
        displayName: user.displayName,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/conversations', async (req, res, next) => {
  try {
    const messages = await Message.aggregate([
      { $match: { $or: [{ senderId: req.user._id }, { recipientId: req.user._id }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ['$senderId', req.user._id] }, '$recipientId', '$senderId'],
          },
          latestMessage: { $first: '$$ROOT' },
        },
      },
      { $sort: { 'latestMessage.createdAt': -1 } },
      { $limit: 30 },
    ]);
    const otherUserIds = messages.map((item) => item._id);
    const users = await User.find({ _id: { $in: otherUserIds } })
      .select('username displayName')
      .lean();
    const usersById = new Map(users.map((user) => [user._id.toString(), user]));
    const conversations = messages.flatMap((item) => {
      const user = usersById.get(item._id.toString());
      if (!user) return [];
      return [{
        user: {
          id: user._id.toString(),
          username: user.username,
          displayName: user.displayName,
        },
        latestMessage: {
          text: item.latestMessage.text,
          createdAt: item.latestMessage.createdAt,
          senderId: item.latestMessage.senderId.toString(),
        },
      }];
    });
    return res.json({ conversations });
  } catch (error) {
    return next(error);
  }
});

router.get('/:userId/messages', async (req, res, next) => {
  try {
    const otherUserId = getOtherUserId(req.params.userId, req.user._id);
    if (!otherUserId) return res.status(400).json({ message: 'Choose a valid conversation.' });
    const otherUser = await User.findById(otherUserId).select('_id');
    if (!otherUser) return res.status(404).json({ message: 'User not found.' });

    const messages = await Message.find({
      $or: [
        { senderId: req.user._id, recipientId: otherUserId },
        { senderId: otherUserId, recipientId: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ messages: messages.reverse() });
  } catch (error) {
    return next(error);
  }
});

router.post('/:userId/messages', async (req, res, next) => {
  try {
    const recipientId = getOtherUserId(req.params.userId, req.user._id);
    if (!recipientId) return res.status(400).json({ message: 'Choose a valid conversation.' });
    const text = String(req.body.text || '').trim();
    if (!text || text.length > 2000) {
      return res.status(400).json({ message: 'A message must be between 1 and 2,000 characters.' });
    }
    const recipient = await User.findById(recipientId).select('_id');
    if (!recipient) return res.status(404).json({ message: 'User not found.' });

    const message = await Message.create({
      senderId: req.user._id,
      recipientId,
      text,
    });
    return res.status(201).json({ message });
  } catch (error) {
    return next(error);
  }
});

function getOtherUserId(value, currentUserId) {
  if (!mongoose.isValidObjectId(value) || value === currentUserId.toString()) return null;
  return new mongoose.Types.ObjectId(value);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default router;
