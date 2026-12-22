import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, apiDelete, apiGet, apiPost, apiPut } from '../../api/client.ts';
import { toast } from '../../components/ui/toast.tsx';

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

function showError(title: string, error: Error) {
  toast.add({
    type: 'error',
    priority: 'high',
    title,
    description:
      error instanceof ApiError && error.status < 500
        ? 'The server rejected the data.'
        : 'The server is not available. Try again.',
  });
}

export function useSaveContract({ isNew }: { isNew: boolean }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ year, ...terms }: ContractTerms) =>
      isNew
        ? apiPost<ContractTerms>('/contracts', { year, ...terms })
        : apiPut<ContractTerms>(`/contracts/${String(year)}`, terms),
    networkMode: 'always',
    onSuccess: async ({ year }) => {
      toast.add({ type: 'success', title: 'Contract saved', description: `Year ${String(year)}` });
      // Awaited, so the contract is in the list before the form opens its page.
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      showError('Could not save the contract', error);
    },
  });
}

/** Adds a delivery, or replaces the one with the given id. */
export function useSaveDelivery(year: number, id?: number) {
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
        title: id === undefined ? 'Delivery added' : 'Delivery saved',
        description: `${String(pelts)} ${pelts === 1 ? 'pelt' : 'pelts'}`,
      });
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      showError('Could not save the delivery', error);
    },
  });
}

export function useDeleteDelivery(year: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => apiDelete(`/contracts/${String(year)}/deliveries/${String(id)}`),
    networkMode: 'always',
    onSuccess: async () => {
      toast.add({ type: 'success', title: 'Delivery deleted' });
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => {
      showError('Could not delete the delivery', error);
    },
  });
}
