import {
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table';
import type { Messages } from '../../i18n/en.ts';
import type { Format } from '../../i18n/format.ts';
import type { Expense } from './useExpenses.ts';

// Sorting and pagination happen on the server, so there are no client side row models.
export const features = tableFeatures({ rowPaginationFeature, rowSortingFeature });

const column = createColumnHelper<typeof features, Expense>();

/** The column ids are the server's `sortBy` values. */
export const createColumns = (t: Messages, format: Format) =>
  column.columns([
    column.accessor('date', {
      header: t.common.date,
      sortDescFirst: true,
      cell: ({ getValue }) => format.date(getValue()),
    }),
    column.accessor('description', { header: t.common.description, sortDescFirst: false }),
    column.accessor('amount', {
      header: t.common.amount,
      sortDescFirst: true,
      cell: ({ getValue }) => format.amount(Number(getValue())),
    }),
    column.accessor('currency', { header: t.common.currency, sortDescFirst: false }),
  ]);
