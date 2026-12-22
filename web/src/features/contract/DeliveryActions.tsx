import { PencilIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../components/ui/alert-dialog.tsx';
import { Button, buttonVariants } from '../../components/ui/button.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import styles from './ContractPage.module.css';
import { useDeleteDelivery, type Delivery } from './useContracts.ts';

/** The buttons that edit and delete one delivery. Deleting asks for confirmation. */
export function DeliveryActions({
  year,
  delivery,
}: {
  year: number;
  delivery: Pick<Delivery, 'id' | 'date' | 'pelts'>;
}) {
  const { t, format } = useI18n();
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useDeleteDelivery(year);
  const date = format.date(delivery.date);

  return (
    <div className={styles.rowActions}>
      <Link
        to={`/contract/deliveries/edit?year=${String(year)}&id=${String(delivery.id)}`}
        aria-label={t.deliveries.editOf(date)}
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
      >
        <PencilIcon />
      </Link>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          aria-label={t.deliveries.deleteOf(date)}
          render={<Button variant="ghost" size="icon-sm" />}
        >
          <Trash2Icon />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deliveries.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deliveries.deleteText(date, delivery.pelts)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>{t.common.cancel}</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={isPending}
              onClick={() => {
                mutate(delivery.id, {
                  onSuccess: () => {
                    setOpen(false);
                  },
                });
              }}
            >
              {isPending ? t.deliveries.deleting : t.deliveries.delete}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
