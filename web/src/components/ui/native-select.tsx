import { ChevronDownIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/utils.ts';
import styles from './input.module.css';

function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <div data-slot="native-select-wrapper" className={styles.selectWrapper}>
      <select
        data-slot="native-select"
        className={cn(styles.input, styles.select, className)}
        {...props}
      />
      <ChevronDownIcon aria-hidden="true" className={styles.selectIcon} />
    </div>
  );
}

export { NativeSelect };
