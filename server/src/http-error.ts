/** An error whose message is sent to the client with the given status. */
export const httpError = (statusCode: number, message: string) =>
  Object.assign(new Error(message), { statusCode });
