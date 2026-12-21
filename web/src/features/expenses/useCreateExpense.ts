import { useMutation } from '@tanstack/react-query';
import { ApiError, apiPost } from '../../api/client.ts';
import { toast } from '../../components/ui/toast.tsx';
import type { ExpenseValues } from './expenseForm.ts';

interface Expense extends ExpenseValues {
  id: number;
}

export function useCreateExpense() {
  return useMutation({
    mutationFn: (values: ExpenseValues) => apiPost<Expense>('/expenses', values),
    // Fail right away when offline instead of silently waiting for the connection.
    networkMode: 'always',
    // Declared here, not in `mutate`, so the toast shows even after leaving the page.
    onSuccess: (expense) => {
      toast.add({
        type: 'success',
        title: 'Expense added',
        description: `${expense.description}: ${expense.amount} ${expense.currency}`,
      });
    },
    onError: (error) => {
      toast.add({
        type: 'error',
        priority: 'high',
        title: 'Could not save the expense',
        description:
          error instanceof ApiError && error.status < 500
            ? 'The server rejected the data.'
            : 'The server is not available. Try again.',
      });
    },
  });
}
