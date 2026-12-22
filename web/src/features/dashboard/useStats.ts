import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '../../api/client.ts';
import type { Expense } from '../expenses/useExpenses.ts';

export interface Stats {
  total: string;
  count: number;
  comparison: { current: string; previous: string };
  months: { total: string; previousTotal: string; count: number }[];
  topDescriptions: { description: string; total: string; count: number }[];
  largest: Expense[];
}

// The keys start with 'expenses', so adding an expense also refreshes these.

export function useStatsYears() {
  return useQuery({
    queryKey: ['expenses', 'years'],
    queryFn: ({ signal }) => apiGet<{ years: number[] }>('/stats/years', signal),
    networkMode: 'always',
  });
}

export function useStats(year: number, currency: string, today: string) {
  return useQuery({
    queryKey: ['expenses', 'stats', year, currency, today],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ year: String(year), currency, today });
      const stats = await apiGet<Stats>(`/stats?${params.toString()}`, signal);

      return { ...stats, year, currency };
    },
    placeholderData: keepPreviousData,
    networkMode: 'always',
  });
}
