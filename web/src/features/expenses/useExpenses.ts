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

export function useExpenses(search: string) {
  return useQuery({
    queryKey: ['expenses', search],
    queryFn: ({ signal }) => apiGet<ExpensePage>(`/expenses?${search}`, signal),
    placeholderData: keepPreviousData,
    networkMode: 'always',
  });
}
