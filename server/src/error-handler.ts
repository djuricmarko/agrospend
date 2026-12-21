import { STATUS_CODES } from 'node:http';
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

export function errorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  const statusCode = error.statusCode ?? 500;

  if (statusCode < 500) {
    return reply.send(error);
  }

  request.log.error({ err: error }, error.message);

  return reply.code(statusCode).send({
    statusCode,
    error: STATUS_CODES[statusCode],
    message: 'Something went wrong',
  });
}
