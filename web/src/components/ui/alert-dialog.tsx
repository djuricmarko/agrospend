import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import type { ComponentProps } from 'react';
import { cn } from '../../lib/utils.ts';
import styles from './alert-dialog.module.css';
import { Button } from './button.tsx';

function AlertDialog(props: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root {...props} />;
}

function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

type AlertDialogContentProps = Omit<AlertDialogPrimitive.Popup.Props, 'className'> & {
  className?: string | undefined;
};

function AlertDialogContent({ className, ...props }: AlertDialogContentProps) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop data-slot="alert-dialog-overlay" className={styles.overlay} />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        className={cn(styles.content, className)}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}

function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="alert-dialog-header" className={cn(styles.header, className)} {...props} />
  );
}

function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="alert-dialog-footer" className={cn(styles.footer, className)} {...props} />
  );
}

function AlertDialogTitle(props: Omit<AlertDialogPrimitive.Title.Props, 'className'>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={styles.title}
      {...props}
    />
  );
}

function AlertDialogDescription(props: Omit<AlertDialogPrimitive.Description.Props, 'className'>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={styles.description}
      {...props}
    />
  );
}

function AlertDialogCancel(props: AlertDialogPrimitive.Close.Props) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      render={<Button variant="outline" />}
      {...props}
    />
  );
}

export {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
};
