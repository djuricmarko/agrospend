import { Button } from '../../components/ui/button.tsx';
import { Field, FieldControl } from '../../components/ui/field.tsx';
import { Input } from '../../components/ui/input.tsx';
import { NativeSelect } from '../../components/ui/native-select.tsx';
import { useI18n } from '../../i18n/i18n.ts';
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
  const { t } = useI18n();
  const errors = validateFilters(values, t);
  const isFiltered = Object.values(values).some(Boolean);

  const bind = (name: keyof ExpenseFilterValues) => ({
    name,
    value: values[name],
    onChange: (event: { currentTarget: { value: string } }) => {
      onChange({ ...values, [name]: event.currentTarget.value });
    },
  });

  return (
    <search aria-label={t.filters.title} className={styles.filters}>
      <div className={styles.search}>
        <Field label={t.filters.search}>
          <Input
            type="search"
            maxLength={descriptionLimit}
            autoComplete="off"
            placeholder={t.filters.searchPlaceholder}
            {...bind('search')}
          />
        </Field>
      </div>
      <Field label={t.common.currency}>
        <FieldControl
          render={
            <NativeSelect>
              <option value="">{t.filters.allCurrencies}</option>
              {currencies.map((currency) => (
                <option key={currency}>{currency}</option>
              ))}
            </NativeSelect>
          }
          {...bind('currency')}
        />
      </Field>
      <Field label={t.filters.dateFrom}>
        <Input type="date" {...bind('dateFrom')} />
      </Field>
      <Field label={t.filters.dateTo}>
        <Input type="date" {...bind('dateTo')} />
      </Field>
      <Field label={t.filters.amountMin} error={errors.amountMin}>
        <Input type="text" inputMode="decimal" autoComplete="off" {...bind('amountMin')} />
      </Field>
      <Field label={t.filters.amountMax} error={errors.amountMax}>
        <Input type="text" inputMode="decimal" autoComplete="off" {...bind('amountMax')} />
      </Field>
      <Button variant="ghost" className={styles.reset} disabled={!isFiltered} onClick={onReset}>
        {t.filters.reset}
      </Button>
    </search>
  );
}
