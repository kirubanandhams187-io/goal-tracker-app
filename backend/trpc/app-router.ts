import { createTRPCRouter } from "./create-context";
import hiRoute from "./routes/example/hi/route";
import { getUserProcedure } from "./routes/auth/user/route";
import { 
  getGoalsProcedure, 
  createGoalProcedure, 
  toggleGoalProcedure, 
  getUserStatsProcedure 
} from "./routes/goals/route";

export const appRouter = createTRPCRouter({
  example: createTRPCRouter({
    hi: hiRoute,
  }),
  auth: createTRPCRouter({
    user: getUserProcedure,
  }),
  goals: createTRPCRouter({
    getGoals: getGoalsProcedure,
    createGoal: createGoalProcedure,
    toggleGoal: toggleGoalProcedure,
    getUserStats: getUserStatsProcedure,
  }),
});

export type AppRouter = typeof appRouter;