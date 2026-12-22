import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { apiGet, apiPatch, apiPost, apiSend } from '../../api/client.ts';
import { userKey } from '../../api/queryClient.ts';
import { toast } from '../../components/ui/toast.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import type { Language } from '../../i18n/languages.ts';

export interface User {
  username: string;
  language: Language;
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

/** Logs in, or first creates the user, who keeps the language that the page is in. */
export function useSignIn({ isNew }: { isNew: boolean }) {
  const { language } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: Credentials) =>
      isNew
        ? apiPost<User>('/auth/register', { ...credentials, language })
        : apiPost<User>('/auth/login', credentials),
    networkMode: 'always',
    onSuccess: (user) => changeUser(queryClient, user),
  });
}

/** Changes the language of the signed-in user right away, and back if it cannot be saved. */
export function useSaveLanguage() {
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const show = (language: Language) => {
    // There is no user any more when the request failed because the session has ended.
    queryClient.setQueryData<User | null>(userKey, (user) => user && { ...user, language });
  };

  return useMutation({
    mutationFn: (language: Language) => apiPatch<User>('/auth/me', { language }),
    networkMode: 'always',
    // One request at a time, so the last choice is also the last one saved.
    scope: { id: 'language' },
    onMutate: async (language) => {
      // An older answer must not bring back the previous language.
      await queryClient.cancelQueries({ queryKey: userKey });
      const previous = queryClient.getQueryData<User | null>(userKey)?.language;
      show(language);

      return { previous };
    },
    onError: (_error, _language, context) => {
      if (context?.previous) {
        show(context.previous);
      }

      toast.add({
        type: 'error',
        priority: 'high',
        title: t.errors.language,
        description: t.errors.unavailable,
      });
    },
  });
}

export function useLogout() {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiSend('POST', '/auth/logout'),
    networkMode: 'always',
    onSuccess: () => changeUser(queryClient, null),
    onError: () => {
      toast.add({
        type: 'error',
        priority: 'high',
        title: t.auth.logOutFailed,
        description: t.errors.unavailable,
      });
    },
  });
}
