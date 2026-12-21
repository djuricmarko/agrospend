import { Button } from '../../components/ui/button.tsx';
import { Field, FieldControl } from '../../components/ui/field.tsx';
import { Input } from '../../components/ui/input.tsx';
import { NativeSelect } from '../../components/ui/native-select.tsx';
import { validateFilters, type ExpenseFilterValues } from './expenseFilters.ts';
import { currencies, descriptionLimit } from './expenseForm.ts';
import styles from './ExpenseFilters.module.css';

export function ExpenseFilters({
  values,
  onChange,
  onReset,
}: {
  values: ExpenseFilterValues;
  onChange: (values: ExpenseFilterValues) => void;
  onReset: () => void;
}) {
  const errors = validateFilters(values);
  const isFiltered = Object.values(values).some(Boolean);

  const bind = (name: keyof ExpenseFilterValues) => ({
    name,
    value: values[name],
    onChange: (event: { currentTarget: { value: string } }) => {
      onChange({ ...values, [name]: event.currentTarget.value });
    },
  });

  return (
    <search aria-label="Filter expenses" className={styles.filters}>
      <div className={styles.search}>
        <Field label="Search">
          <Input
            type="search"
            maxLength={descriptionLimit}
            autoComplete="off"
            placeholder="Search descriptions…"
            {...bind('search')}
          />
        </Field>
      </div>
      <Field label="Currency">
        <FieldControl
          render={
            <NativeSelect>
              <option value="">All currencies</option>
              {currencies.map((currency) => (
                <option key={currency}>{currency}</option>
              ))}
            </NativeSelect>
          }
          {...bind('currency')}
        />
      </Field>
      <Field label="From date">
        <Input type="date" {...bind('dateFrom')} />
      </Field>
      <Field label="To date">
        <Input type="date" {...bind('dateTo')} />
      </Field>
      <Field label="Min amount" error={errors.amountMin}>
        <Input type="text" inputMode="decimal" autoComplete="off" {...bind('amountMin')} />
      </Field>
      <Field label="Max amount" error={errors.amountMax}>
        <Input type="text" inputMode="decimal" autoComplete="off" {...bind('amountMax')} />
      </Field>
      <Button variant="ghost" className={styles.reset} disabled={!isFiltered} onClick={onReset}>
        Reset filters
      </Button>
    </search>
  );
}
