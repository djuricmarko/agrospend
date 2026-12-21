import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import { CircleAlertIcon, CircleCheckIcon, XIcon } from 'lucide-react';
import { Button } from './button.tsx';
import styles from './toast.module.css';

/** Shows toasts from anywhere: `toast.add({ type: 'success', title: 'Saved' })`. */
const toast = ToastPrimitive.createToastManager();

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();

  return toasts.map((item) => (
    <ToastPrimitive.Root key={item.id} toast={item} data-slot="toast" className={styles.toast}>
      <ToastPrimitive.Content data-slot="toast-content" className={styles.content}>
        {item.type === 'error' ? (
          <CircleAlertIcon aria-hidden="true" className={styles.icon} />
        ) : (
          <CircleCheckIcon aria-hidden="true" className={styles.icon} />
        )}
        <div className={styles.text}>
          <ToastPrimitive.Title className={styles.title} />
          <ToastPrimitive.Description className={styles.description} />
        </div>
        <ToastPrimitive.Close
          aria-label="Close notification"
          render={<Button variant="ghost" size="icon-sm" />}
        >
          <XIcon />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ));
}

/** Renders the toasts added through `toast`. Mount it once. */
function Toaster() {
  return (
    <ToastPrimitive.Provider toastManager={toast}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport data-slot="toast-viewport" className={styles.viewport}>
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

export { toast, Toaster };
