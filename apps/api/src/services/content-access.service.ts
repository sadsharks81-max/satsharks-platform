import { ContentAccessModel, trusted } from "@satsharks/db";
import { AppError } from "../utils/app-error";

// High enough for intensive real study (including preloads and review), low enough to stop one
// account dumping the 9,000+ question bank. This is a fair-use security ceiling, not a plan limit.
export const DAILY_QUESTION_CONTENT_LIMIT = 1200;

const utcDay = (date: Date) => date.toISOString().slice(0, 10);

const refused = () =>
  new AppError(429, "content_rate_limited", "This account has opened an unusual amount of question content today. Try again tomorrow, or contact LUE SAT if this was normal study.");

export const contentAccessService = {
  async consume(userId: string, units: number, now = new Date()): Promise<void> {
    if (units <= 0) return;
    if (units > DAILY_QUESTION_CONTENT_LIMIT) throw refused();
    const day = utcDay(now);
    const expiresAt = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    try {
      const accepted = await ContentAccessModel.findOneAndUpdate(
        { userId, day, count: trusted({ $lte: DAILY_QUESTION_CONTENT_LIMIT - units }) },
        { $inc: { count: units }, $setOnInsert: { expiresAt } },
        { upsert: true, new: true },
      ).lean();
      if (!accepted) throw refused();
    } catch (error) {
      // When an existing bucket is already over the remaining allowance, the upsert races the
      // unique user/day index. Treat that duplicate as a refused quota, not a server error.
      if ((error as { code?: unknown }).code === 11000) throw refused();
      throw error;
    }
  },
};
