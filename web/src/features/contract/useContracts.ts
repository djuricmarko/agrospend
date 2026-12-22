import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, apiDelete, apiGet, apiPost, apiPut } from '../../api/client.ts';
import { toast } from '../../components/ui/toast.tsx';
import type { Messages } from '../../i18n/en.ts';
import { useI18n } from '../../i18n/i18n.ts';

export interface NewDelivery {
  date: string;
  pelts: number;
  outOfClass: number;
  basePrice: string;
  skinning: string;
}

export interface Delivery extends NewDelivery {
  id: number;
}

export interface ContractTerms {
  year: number;
  quota: number;
  contractBonus: string;
  quantityBonus: string;
  skinningPrice: string;
  currency: string;
}

export interface Contract extends ContractTerms {
  deliveries: Delivery[];
}

const queryKey = ['contracts'];

/** All contracts with their deliveries, the newest first. */
export function useContracts() {
  return useQuery({
    queryKey,
    queryFn: async ({ signal }) =>
      (await apiGet<{ contracts: Contract[] }>('/contracts', signal)).contracts,
    // Fail when offline instead of silently waiting for the connection.
    networkMode: 'always',
  });
}

function showError(title: string, error: Error, t: Messages) {
  toast.add({
    type: 'error',
    priority: 'high',
    title,
    description:
      error instanceof ApiError && error.status < 500 ? t.errors.rejected : t.errors.unavailable,
  });
}

export function useSaveContract({ isNew }: { isNew: boolean }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ year, ...terms }: ContractTerms) =>
      isNew
        ? apiPost<ContractTerms>('/contracts', { year, ...terms })
        : apiPut<ContractTerms>(`/contracts/${String(year)}`, terms),
    networkMode: 'always',
    onSuccess: async ({ year }) => {
      toast.add({
        type: 'success',
        title: t.contracts.saved,
        description: t.contracts.savedYear(year),
      });
      // Awaited, so the contract is in the list before the form opens its page.
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      showError(t.contracts.saveFailed, error, t);
    },
  });
}

/** Adds a delivery, or replaces the one with the given id. */
export function useSaveDelivery(year: number, id?: number) {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (delivery: NewDelivery) =>
      id === undefined
        ? apiPost<Delivery>(`/contracts/${String(year)}/deliveries`, delivery)
        : apiPut<Delivery>(`/contracts/${String(year)}/deliveries/${String(id)}`, delivery),
    networkMode: 'always',
    onSuccess: async ({ pelts }) => {
      toast.add({
        type: 'success',
        title: id === undefined ? t.deliveries.added : t.deliveries.saved,
        description: t.deliveries.pelts(pelts),
      });
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      showError(t.deliveries.saveFailed, error, t);
    },
  });
}

export function useDeleteDelivery(year: number) {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => apiDelete(`/contracts/${String(year)}/deliveries/${String(id)}`),
    networkMode: 'always',
    onSuccess: async () => {
      toast.add({ type: 'success', title: t.deliveries.deleted });
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      showError(t.deliveries.deleteFailed, error, t);
    },
  });
}
