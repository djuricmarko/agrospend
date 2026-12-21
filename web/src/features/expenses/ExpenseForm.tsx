import { useState, type SubmitEvent } from 'react';
import { Link } from 'react-router';
import { Button, buttonVariants } from '../../components/ui/button.tsx';
import { Field, FieldControl } from '../../components/ui/field.tsx';
import { Input } from '../../components/ui/input.tsx';
import { NativeSelect } from '../../components/ui/native-select.tsx';
import {
  currencies,
  descriptionLimit,
  emptyExpense,
  normalizeExpense,
  validateExpense,
  type ExpenseValues,
} from './expenseForm.ts';
import styles from './ExpenseForm.module.css';
import { useCreateExpense } from './useCreateExpense.ts';

export function ExpenseForm() {
  const [values, setValues] = useState(emptyExpense);
  const [submitted, setSubmitted] = useState(false);
  const { mutate, isPending } = useCreateExpense();

  // Errors appear on the first submit and then follow the input.
  const errors = submitted ? validateExpense(values) : {};

  const bind = (name: keyof ExpenseValues) => ({
    name,
    value: values[name],
    onChange: (event: { currentTarget: { value: string } }) => {
      const { value } = event.currentTarget;
      setValues((current) => ({ ...current, [name]: value }));
    },
  });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const [invalid] = Object.keys(validateExpense(values));

    if (invalid) {
      const control = event.currentTarget.elements.namedItem(invalid);
      (control as HTMLElement).focus();
      return;
    }

    mutate(normalizeExpense(values), {
      onSuccess: () => {
        // Date and currency stay, which helps when entering several expenses.
        setValues((current) => ({ ...current, description: '', amount: '' }));
        setSubmitted(false);
      },
    });
  };

  return (
    <form aria-label="New expense" noValidate onSubmit={handleSubmit}>
      <fieldset className={styles.fields} disabled={isPending}>
        <Field label="Date" error={errors.date}>
          <Input type="date" required {...bind('date')} />
        </Field>
        <Field label="Description" error={errors.description}>
          <Input
            type="text"
            required
            maxLength={descriptionLimit}
            autoComplete="off"
            {...bind('description')}
          />
        </Field>
        <div className={styles.row}>
          <Field label="Amount" error={errors.amount}>
            {/* Not a number input, which would reject a decimal comma in some browsers. */}
            <Input
              type="text"
              inputMode="decimal"
              required
              autoComplete="off"
              placeholder="0.00"
              {...bind('amount')}
            />
          </Field>
          <Field label="Currency">
            <FieldControl
              render={
                <NativeSelect>
                  {currencies.map((currency) => (
                    <option key={currency}>{currency}</option>
                  ))}
                </NativeSelect>
              }
              {...bind('currency')}
            />
          </Field>
        </div>
        <div className={styles.actions}>
          <Link to="/expenses" className={buttonVariants({ variant: 'outline' })}>
            Cancel
          </Link>
          <Button type="submit">{isPending ? 'Saving…' : 'Save expense'}</Button>
        </div>
      </fieldset>
    </form>
  );
}
