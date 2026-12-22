import type { QueryClient } from '@tanstack/react-query';
import { createQueryClient, userKey } from '../api/queryClient.ts';

/** A query client that already knows the user, so the app opens without the login page. */
export function signedInClient({ retry = true }: { retry?: boolean } = {}): QueryClient {
  const queryClient = createQueryClient();

  if (!retry) {
    queryClient.setDefaultOptions({ queries: { retry: false } });
  }

  queryClient.setQueryData(userKey, { username: 'anica', language: 'en' });

  return queryClient;
}
