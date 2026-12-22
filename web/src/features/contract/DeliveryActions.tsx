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
import { formatDate, formatRounded } from '../dashboard/format.ts';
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
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useDeleteDelivery(year);
  const date = formatDate(delivery.date);

  return (
    <div className={styles.rowActions}>
      <Link
        to={`/contract/deliveries/edit?year=${String(year)}&id=${String(delivery.id)}`}
        aria-label={`Edit delivery of ${date}`}
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
      >
        <PencilIcon />
      </Link>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          aria-label={`Delete delivery of ${date}`}
          render={<Button variant="ghost" size="icon-sm" />}
        >
          <Trash2Icon />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this delivery?</AlertDialogTitle>
            <AlertDialogDescription>
              The delivery of {date} with {formatRounded(delivery.pelts)}{' '}
              {delivery.pelts === 1 ? 'pelt' : 'pelts'} will be deleted permanently and no longer
              count towards the contract.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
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
              {isPending ? 'Deleting…' : 'Delete delivery'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
