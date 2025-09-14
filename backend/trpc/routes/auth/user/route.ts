import { protectedProcedure } from '@/backend/trpc/create-context';

export const getUserProcedure = protectedProcedure
  .query(async ({ ctx }) => {
    return {
      id: ctx.user.id,
      email: ctx.user.email,
      name: ctx.user.name,
      picture: ctx.user.picture,
      createdAt: new Date().toISOString(),
    };
  });