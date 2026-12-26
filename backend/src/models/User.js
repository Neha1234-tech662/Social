import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      minlength: 3,
      maxlength: 24,
      match: /^[a-zA-Z0-9_]+$/,
      trim: true,
    },
    displayName: { type: String, required: true, maxlength: 24, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    points: { type: Number, default: 0, min: 0 },
    dailyTaskDate: { type: String, default: '' },
    dailyPosts: { type: Number, default: 0, min: 0 },
    dailyInteractions: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
