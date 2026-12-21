import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../api/client.ts';

interface Health {
  status: 'ok';
  uptime: number;
}

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => apiGet<Health>('/health', signal),
  });
}
