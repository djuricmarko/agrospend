import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { apiGet, apiPost, apiSend } from '../../api/client.ts';
import { userKey } from '../../api/queryClient.ts';
import { toast } from '../../components/ui/toast.tsx';

export interface User {
  username: string;
}

export interface Credentials {
  username: string;
  password: string;
}

/** The signed-in user, null when there is none, or undefined while that is unknown. */
export function useUser() {
  return useQuery({
    queryKey: userKey,
    queryFn: async ({ signal }) => (await apiGet<{ user: User | null }>('/auth/me', signal)).user,
    // Rarely checked, because any request that fails with status 401 also resets the user.
    staleTime: 5 * 60 * 1000,
    networkMode: 'always',
  });
}

async function changeUser(queryClient: QueryClient, user: User | null) {
  // An older answer must not replace the new user.
  await queryClient.cancelQueries({ queryKey: userKey });
  // The next user must not see the data of the previous one.
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== userKey[0] });
  queryClient.setQueryData(userKey, user);
}

/** Logs in, or first creates the user. */
export function useSignIn({ isNew }: { isNew: boolean }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: Credentials) =>
      apiPost<User>(isNew ? '/auth/register' : '/auth/login', credentials),
    networkMode: 'always',
    onSuccess: (user) => changeUser(queryClient, user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiSend('POST', '/auth/logout'),
    networkMode: 'always',
    onSuccess: () => changeUser(queryClient, null),
    onError: () => {
      toast.add({
        type: 'error',
        priority: 'high',
        title: 'Could not log out',
        description: 'The server is not available. Try again.',
      });
    },
  });
}
