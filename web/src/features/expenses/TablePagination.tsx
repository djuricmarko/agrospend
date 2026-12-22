import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from 'lucide-react';
import { Button } from '../../components/ui/button.tsx';
import { NativeSelect } from '../../components/ui/native-select.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import styles from './TablePagination.module.css';

const pageSizes = [10, 20, 30, 50, 100];

export function TablePagination({
  total,
  pageIndex,
  pageSize,
  pageCount,
  onPageChange,
  onPageSizeChange,
}: {
  total: number | undefined;
  pageIndex: number;
  pageSize: number;
  pageCount: number;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}) {
  const { t } = useI18n();
  // An empty list still has one, empty page.
  const lastIndex = Math.max(pageCount - 1, 0);
  const isFirst = pageIndex === 0;
  const isLast = pageIndex >= lastIndex;

  return (
    <div className={styles.pagination}>
      <p role="status" className={styles.total}>
        {total !== undefined && t.expenses.count(total)}
      </p>
      <label className={styles.pageSize}>
        {t.pagination.pageSize}
        <NativeSelect
          value={pageSize}
          onChange={(event) => {
            onPageSizeChange(Number(event.currentTarget.value));
          }}
        >
          {pageSizes.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </NativeSelect>
      </label>
      <p>{t.pagination.position(pageIndex + 1, lastIndex + 1)}</p>
      <nav aria-label={t.pagination.title} className={styles.buttons}>
        <Button
          variant="outline"
          size="icon"
          aria-label={t.pagination.first}
          disabled={isFirst}
          onClick={() => {
            onPageChange(0);
          }}
        >
          <ChevronsLeftIcon />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={t.pagination.previous}
          disabled={isFirst}
          onClick={() => {
            onPageChange(pageIndex - 1);
          }}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={t.pagination.next}
          disabled={isLast}
          onClick={() => {
            onPageChange(pageIndex + 1);
          }}
        >
          <ChevronRightIcon />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={t.pagination.last}
          disabled={isLast}
          onClick={() => {
            onPageChange(lastIndex);
          }}
        >
          <ChevronsRightIcon />
        </Button>
      </nav>
    </div>
  );
}
