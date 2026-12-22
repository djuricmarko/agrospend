import { Dialog as SheetPrimitive } from '@base-ui/react/dialog';
import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useI18n } from '../../i18n/i18n.ts';
import { cn } from '../../lib/utils.ts';
import { Button } from './button.tsx';
import styles from './sheet.module.css';

function Sheet(props: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root {...props} />;
}

type SheetContentProps = Omit<SheetPrimitive.Popup.Props, 'className'> & {
  className?: string | undefined;
  side?: 'left' | 'right';
  showCloseButton?: boolean;
};

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}: SheetContentProps) {
  const { t } = useI18n();

  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Backdrop data-slot="sheet-overlay" className={styles.overlay} />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(styles.content, className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            aria-label={t.common.close}
            render={<Button variant="ghost" size="icon-sm" className={styles.close} />}
          >
            <XIcon />
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPrimitive.Portal>
  );
}

function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="sheet-header" className={cn(styles.header, className)} {...props} />;
}

function SheetTitle(props: Omit<SheetPrimitive.Title.Props, 'className'>) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={styles.title} {...props} />;
}

function SheetDescription(props: Omit<SheetPrimitive.Description.Props, 'className'>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={styles.description}
      {...props}
    />
  );
}

export { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle };
