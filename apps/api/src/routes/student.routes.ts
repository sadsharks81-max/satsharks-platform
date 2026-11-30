import { Router } from "express";
import {
  addFriend,
  getAnalytics,
  getEngagement,
  getLeaderboard,
  getMistakes,
  getQuestionHistory,
  getShareCard,
  getTestHistory,
  removeFriend,
  setCountry,
  updateEngagement,
} from "../controllers/student.controller";
import { redeemInvite } from "../controllers/billing.controller";
import { requireAuth } from "../middleware/auth";
import { privateResponse, requireTrustedProxy } from "../middleware/content-protection";
import { authRateLimit, friendRateLimit } from "../middleware/rate-limit";
import { requireDb } from "../middleware/require-db";

// The signed-in student's own history, analytics, goals and leaderboards (Week 3).
export const studentRouter = Router();

studentRouter.use(requireTrustedProxy, requireDb, requireAuth, privateResponse);

studentRouter.get("/history/tests", getTestHistory);
studentRouter.get("/history/questions", getQuestionHistory);
studentRouter.get("/mistakes", getMistakes);
studentRouter.get("/analytics", getAnalytics);
studentRouter.get("/engagement", getEngagement);
studentRouter.patch("/engagement", updateEngagement);
studentRouter.get("/leaderboard", getLeaderboard);
studentRouter.put("/country", setCountry);
studentRouter.post("/friends", friendRateLimit, addFriend);
studentRouter.delete("/friends/:id", removeFriend);
studentRouter.get("/share-card", getShareCard);
// Guessing invite codes is limited like logins.
studentRouter.post("/invite-code", authRateLimit, redeemInvite);
