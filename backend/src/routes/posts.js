import { Router } from 'express';
import mongoose from 'mongoose';
import Post from '../models/Post.js';
import { recordDailyInteraction, recordFirstDailyPost } from '../services/tasks.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const IMAGE_DATA_URL = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/;

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, Number.parseInt(req.query.limit, 10) || 8));
    const sort = String(req.query.sort || 'recent');
    const query = String(req.query.q || '').trim().slice(0, 100);
    const filter = query
      ? {
          $or: [
            { text: { $regex: escapeRegex(query), $options: 'i' } },
            { 'author.username': { $regex: escapeRegex(query), $options: 'i' } },
            { 'author.displayName': { $regex: escapeRegex(query), $options: 'i' } },
          ],
        }
      : {};
    const sortBy = sort === 'liked'
      ? { likeCount: -1, createdAt: -1 }
      : sort === 'commented'
        ? { commentCount: -1, createdAt: -1 }
        : { createdAt: -1 };

    const [posts, total] = await Promise.all([
      Post.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(filter),
    ]);
    return res.json({ posts, page, hasMore: page * limit < total });
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const text = String(req.body.text || '').trim();
    const image = String(req.body.image || '');
    if (!text && !image) {
      return res.status(400).json({ message: 'Add text or an image to create a post.' });
    }
    if (text.length > 2000) {
      return res.status(400).json({ message: 'Post text must be 2,000 characters or fewer.' });
    }
    if (image && (!IMAGE_DATA_URL.test(image) || image.length > 6 * 1024 * 1024)) {
      return res.status(400).json({ message: 'Choose a valid image no larger than 4 MB.' });
    }

    const post = await Post.create({
      author: {
        userId: req.user._id,
        username: req.user.username,
        displayName: req.user.displayName,
      },
      text,
      image,
    });
    await recordFirstDailyPost(req.user._id);
    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/like', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const alreadyLiked = post.likes.some((like) => like.userId.equals(req.user._id));
    if (alreadyLiked) {
      post.likes = post.likes.filter((like) => !like.userId.equals(req.user._id));
    } else {
      post.likes.push({ userId: req.user._id, username: req.user.username });
    }
    post.likeCount = post.likes.length;
    await post.save();
    if (!alreadyLiked) await recordDailyInteraction(req.user._id);
    return res.json({ post });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/comments', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Post not found.' });
    }
    const text = String(req.body.text || '').trim();
    if (!text || text.length > 500) {
      return res.status(400).json({ message: 'A comment must be between 1 and 500 characters.' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    post.comments.push({
      userId: req.user._id,
      username: req.user.username,
      text,
    });
    post.commentCount = post.comments.length;
    await post.save();
    await recordDailyInteraction(req.user._id);
    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default router;
