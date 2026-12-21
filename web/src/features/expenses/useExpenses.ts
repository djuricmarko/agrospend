import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '../../api/client.ts';
import type { ExpenseValues } from './expenseForm.ts';

export interface Expense extends ExpenseValues {
  id: number;
}

export interface ExpensePage {
  rows: Expense[];
  total: number;
}

/** One page of expenses. `search` is the query string of `GET /api/expenses`. */
export function useExpenses(search: string) {
  return useQuery({
    queryKey: ['expenses', search],
    queryFn: ({ signal }) => apiGet<ExpensePage>(`/expenses?${search}`, signal),
    // Keep showing the current rows while the next ones load.
    placeholderData: keepPreviousData,
    // Fail when offline instead of silently waiting for the connection.
    networkMode: 'always',
  });
}
