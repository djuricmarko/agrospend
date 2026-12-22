import { createHash, randomBytes } from 'node:crypto';
import cookie from '@fastify/cookie';
import { and, eq, gt, lte } from 'drizzle-orm';
import type { FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { sessions, users, type languages } from '../db/schema.ts';
import { httpError } from '../http-error.ts';

export interface User {
  id: number;
  username: string;
  language: (typeof languages)[number];
}

declare module 'fastify' {
  interface FastifyInstance {
    findUser: (request: FastifyRequest) => Promise<User | null>;
    startSession: (reply: FastifyReply, userId: number) => Promise<void>;
    endSession: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    user: User | null;
  }
}

const cookieName = 'session';
const sessionSeconds = 60 * 60 * 24 * 30;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function userIdOf(request: Pick<FastifyRequest, 'user'>) {
  if (!request.user) {
    throw httpError(401, 'Log in first');
  }

  return request.user.id;
}

export const authPlugin = fp<{ secureCookies: boolean }>(async (app, { secureCookies }) => {
  await app.register(cookie);

  const cookieOptions = {
    path: '/api',
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookies,
  } as const;

  app.decorateRequest('user', null);

  app.decorate('findUser', async (request) => {
    const token = request.cookies[cookieName];

    if (!token) {
      return null;
    }

    const [user] = await app.db
      .select({ id: users.id, username: users.username, language: users.language })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));

    return user ?? null;
  });

  app.decorate('startSession', async (reply, userId) => {
    const token = randomBytes(32).toString('base64url');
    const now = Date.now();

    await app.db.delete(sessions).where(lte(sessions.expiresAt, new Date(now)));
    await app.db.insert(sessions).values({
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(now + sessionSeconds * 1000),
    });

    reply.setCookie(cookieName, token, { ...cookieOptions, maxAge: sessionSeconds });
  });

  app.decorate('endSession', async (request, reply) => {
    const token = request.cookies[cookieName];

    if (token) {
      await app.db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
    }

    reply.clearCookie(cookieName, cookieOptions);
  });
});
