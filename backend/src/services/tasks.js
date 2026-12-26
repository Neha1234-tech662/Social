import User from '../models/User.js';

export const DAILY_INTERACTION_GOAL = 15;
export const POINTS_PER_INTERACTION = 5;
export const POINTS_PER_FIRST_POST = 100;

function currentDateKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function resetDailyTasks(userId) {
  const today = currentDateKey();
  await User.updateOne(
    { _id: userId, dailyTaskDate: { $ne: today } },
    { $set: { dailyTaskDate: today, dailyPosts: 0, dailyInteractions: 0 } },
  );
  return User.findById(userId);
}

export async function recordFirstDailyPost(userId) {
  const today = currentDateKey();
  await resetDailyTasks(userId);
  await User.updateOne(
    { _id: userId, dailyTaskDate: today, dailyPosts: 0 },
    { $set: { dailyPosts: 1 }, $inc: { points: POINTS_PER_FIRST_POST } },
  );
}

export async function recordDailyInteraction(userId) {
  const today = currentDateKey();
  await resetDailyTasks(userId);
  await User.updateOne(
    {
      _id: userId,
      dailyTaskDate: today,
      dailyInteractions: { $lt: DAILY_INTERACTION_GOAL },
    },
    { $inc: { dailyInteractions: 1, points: POINTS_PER_INTERACTION } },
  );
}

export function dailyTaskProgress(user) {
  return {
    postsToday: Math.min(user.dailyPosts || 0, 1),
    interactionsToday: Math.min(user.dailyInteractions || 0, DAILY_INTERACTION_GOAL),
    interactionGoal: DAILY_INTERACTION_GOAL,
  };
}
