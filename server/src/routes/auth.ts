import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { eq } from 'drizzle-orm';
import { Type } from 'typebox';
import { hashPassword, verifyPassword } from '../auth/password.ts';
import { users } from '../db/schema.ts';
import { httpError } from '../http-error.ts';
import { language, user } from './user.ts';

const newUser = Type.Object(
  {
    username: Type.String({ pattern: '^[A-Za-z0-9._-]{3,32}$' }),
    password: Type.String({ minLength: 8, maxLength: 200 }),
    language: Type.Optional(language),
  },
  { additionalProperties: false },
);

// Only limits what is processed. Anything else that is wrong is just a failed login.
const credentials = Type.Object(
  {
    username: Type.String({ maxLength: 200, pattern: '^[^\\u0000]*$' }),
    password: Type.String({ maxLength: 200 }),
  },
  { additionalProperties: false },
);

export const authRoutes: FastifyPluginAsyncTypebox = async (app) => {
  // Compared when the user does not exist, so the response time does not reveal it.
  const unknownUserHash = await hashPassword('');

  app.get(
    '/auth/me',
    { schema: { response: { 200: Type.Object({ user: Type.Union([user, Type.Null()]) }) } } },
    async (request) => ({ user: await app.findUser(request) }),
  );

  app.post(
    '/auth/register',
    { schema: { body: newUser, response: { 201: user } } },
    async (request, reply) => {
      const [created] = await app.db
        .insert(users)
        .values({
          // Usernames are stored in lowercase, so "Ana" and "ana" are the same user.
          username: request.body.username.toLowerCase(),
          passwordHash: await hashPassword(request.body.password),
          language: request.body.language,
        })
        .onConflictDoNothing()
        .returning();

      if (!created) {
        throw httpError(409, 'This username is taken');
      }

      await app.startSession(reply, created.id);

      return reply.code(201).send(created);
    },
  );

  app.post(
    '/auth/login',
    { schema: { body: credentials, response: { 200: user } } },
    async (request, reply) => {
      const [found] = await app.db
        .select()
        .from(users)
        .where(eq(users.username, request.body.username.toLowerCase()));
      const matches = await verifyPassword(
        request.body.password,
        found?.passwordHash ?? unknownUserHash,
      );

      if (!found || !matches) {
        throw httpError(401, 'Wrong username or password');
      }

      await app.startSession(reply, found.id);

      return found;
    },
  );

  app.post(
    '/auth/logout',
    { schema: { response: { 204: Type.Null() } } },
    async (request, reply) => {
      await app.endSession(request, reply);

      return reply.code(204).send(null);
    },
  );
};
