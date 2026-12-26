import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    username: { type: String, required: true },
  },
  { _id: false },
);

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  username: { type: String, required: true },
  text: { type: String, required: true, maxlength: 500, trim: true },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    author: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      username: { type: String, required: true },
      displayName: { type: String, required: true },
    },
    text: { type: String, default: '', maxlength: 2000, trim: true },
    image: { type: String, default: '', maxlength: 6 * 1024 * 1024 },
    likes: { type: [likeSchema], default: [] },
    comments: { type: [commentSchema], default: [] },
    likeCount: { type: Number, default: 0, min: 0 },
    commentCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

postSchema.index({ createdAt: -1 });
postSchema.index({ likeCount: -1, createdAt: -1 });
postSchema.index({ commentCount: -1, createdAt: -1 });

export default mongoose.model('Post', postSchema);
