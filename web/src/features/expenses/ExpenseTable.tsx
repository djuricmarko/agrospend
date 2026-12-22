import { useTable, type PaginationState, type SortingState } from '@tanstack/react-table';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { createColumns, features } from './expenseColumns.tsx';
import { ExpenseFilters } from './ExpenseFilters.tsx';
import { filterParams, noFilters } from './expenseFilters.ts';
import styles from './ExpenseTable.module.css';
import { TablePagination } from './TablePagination.tsx';
import { useExpenses, type Expense } from './useExpenses.ts';

/** How long typing has to pause before the filters are applied. */
const filterDelay = 300;

const noRows: Expense[] = [];

export function ExpenseTable() {
  const { t, format } = useI18n();
  const columns = useMemo(() => createColumns(t, format), [t, format]);
  const [filters, setFilters] = useState(noFilters);
  const [appliedFilters, setAppliedFilters] = useState(noFilters);
  const [sorting, setSorting] = useState<SortingState>([{ id: 'date', desc: true }]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });

  const showFirstPage = () => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  useEffect(() => {
    if (filters === appliedFilters) {
      return;
    }

    const timeout = setTimeout(() => {
      setAppliedFilters(filters);
      showFirstPage();
    }, filterDelay);

    return () => {
      clearTimeout(timeout);
    };
  }, [filters, appliedFilters]);

  const [sort] = sorting;
  const params = new URLSearchParams({
    page: String(pagination.pageIndex + 1),
    pageSize: String(pagination.pageSize),
    sortBy: sort?.id ?? 'date',
    sortOrder: (sort?.desc ?? true) ? 'desc' : 'asc',
    ...filterParams(appliedFilters),
  });
  const { data, isError, isPlaceholderData, refetch } = useExpenses(params.toString());

  const table = useTable({
    features,
    columns,
    data: data?.rows ?? noRows,
    rowCount: data?.total ?? 0,
    getRowId: (expense) => String(expense.id),
    manualPagination: true,
    manualSorting: true,
    enableSortingRemoval: false,
    enableMultiSort: false,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: (updater) => {
      setSorting(updater);
      showFirstPage();
    },
  });

  const rows = table.getRowModel().rows;

  const message = () => {
    if (isError) {
      return null;
    }

    if (!data) {
      return t.common.loading;
    }

    return Object.keys(filterParams(appliedFilters)).length
      ? t.expenses.noMatches
      : t.expenses.empty;
  };

  return (
    <div className={styles.root}>
      <ExpenseFilters
        values={filters}
        onChange={setFilters}
        onReset={() => {
          setFilters(noFilters);
        }}
      />
      {isError && (
        <Alert variant="destructive">
          <AlertTitle>{t.expenses.loadFailed}</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              {t.common.tryAgain}
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <div className={styles.frame} data-stale={isPlaceholderData || undefined}>
        <Table aria-label={t.pages.expenses} aria-busy={!isError && (!data || isPlaceholderData)}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const Icon =
                    sorted === 'asc'
                      ? ArrowUpIcon
                      : sorted === 'desc'
                        ? ArrowDownIcon
                        : ArrowUpDownIcon;

                  return (
                    <TableHead
                      key={header.id}
                      className={styles[header.column.id]}
                      aria-sort={
                        sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined
                      }
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className={styles.sortButton}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        <Icon data-icon="inline-end" aria-hidden="true" />
                      </Button>
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} className={styles[cell.column.id]}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className={styles.message}>
                  {message()}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <TablePagination
        total={data?.total}
        pageIndex={pagination.pageIndex}
        pageSize={pagination.pageSize}
        pageCount={table.getPageCount()}
        onPageChange={(pageIndex) => {
          table.setPageIndex(pageIndex);
        }}
        onPageSizeChange={(pageSize) => {
          setPagination({ pageIndex: 0, pageSize });
        }}
      />
    </div>
  );
}
