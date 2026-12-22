import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { eq } from 'drizzle-orm';
import { Type } from 'typebox';
import { userIdOf } from '../auth/plugin.ts';
import { languages, users } from '../db/schema.ts';
import { httpError } from '../http-error.ts';

export const language = Type.Enum([...languages]);

/** What the client knows about the signed-in user. */
export const user = Type.Object({ username: Type.String(), language });

const settings = Type.Object({ language }, { additionalProperties: false });

export const userRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.patch(
    '/auth/me',
    { schema: { body: settings, response: { 200: user } } },
    async (request) => {
      const [updated] = await app.db
        .update(users)
        .set({ language: request.body.language })
        .where(eq(users.id, userIdOf(request)))
        .returning();

      if (!updated) {
        throw httpError(404, 'There is no such user');
      }

      return updated;
    },
  );
};
