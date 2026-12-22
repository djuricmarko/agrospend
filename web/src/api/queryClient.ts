import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './client.ts';

/** The signed-in user, or null. */
export const userKey = ['user'];

export function createQueryClient() {
  // When the session has ended, forgetting the user opens the login page.
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) {
      queryClient.setQueryData(userKey, null);
    }
  };

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        // The server gives the same answer to a request that it has rejected.
        retry: (failures, error) =>
          failures < 3 && !(error instanceof ApiError && error.status < 500),
      },
    },
  });

  return queryClient;
}
