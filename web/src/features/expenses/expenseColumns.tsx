import {
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table';
import type { Expense } from './useExpenses.ts';

// Sorting and pagination happen on the server, so there are no client side row models.
export const features = tableFeatures({ rowPaginationFeature, rowSortingFeature });

const column = createColumnHelper<typeof features, Expense>();

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const amountFormat = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** The column ids are the server's `sortBy` values. */
export const columns = column.columns([
  column.accessor('date', {
    header: 'Date',
    sortDescFirst: true,
    cell: ({ getValue }) => dateFormat.format(new Date(getValue())),
  }),
  column.accessor('description', { header: 'Description', sortDescFirst: false }),
  column.accessor('amount', {
    header: 'Amount',
    sortDescFirst: true,
    cell: ({ getValue }) => amountFormat.format(Number(getValue())),
  }),
  column.accessor('currency', { header: 'Currency', sortDescFirst: false }),
]);
