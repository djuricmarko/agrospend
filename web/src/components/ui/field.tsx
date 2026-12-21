import { Field as FieldPrimitive } from '@base-ui/react/field';
import type { ComponentProps, ReactNode } from 'react';
import styles from './field.module.css';

/** A labelled form control. The field is invalid while it has an error message. */
function Field({
  label,
  error,
  children,
}: {
  label: ReactNode;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <FieldPrimitive.Root data-slot="field" className={styles.field} invalid={Boolean(error)}>
      <FieldPrimitive.Label data-slot="field-label" className={styles.label}>
        {label}
      </FieldPrimitive.Label>
      {children}
      <FieldPrimitive.Error data-slot="field-error" className={styles.error} match={Boolean(error)}>
        {error}
      </FieldPrimitive.Error>
    </FieldPrimitive.Root>
  );
}

/** Connects a control other than `Input` to the surrounding field. */
function FieldControl(props: ComponentProps<typeof FieldPrimitive.Control>) {
  return <FieldPrimitive.Control {...props} />;
}

export { Field, FieldControl };
