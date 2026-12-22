import { useState, type SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, buttonVariants } from '../../components/ui/button.tsx';
import { Field, FieldControl } from '../../components/ui/field.tsx';
import { Input } from '../../components/ui/input.tsx';
import { NativeSelect } from '../../components/ui/native-select.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import { currencies } from '../expenses/expenseForm.ts';
import {
  focusInvalid,
  toContractTerms,
  validateContract,
  type ContractValues,
} from './contractForms.ts';
import styles from './forms.module.css';
import { useSaveContract } from './useContracts.ts';

/** `otherYears` already have a contract. Without them the form edits a contract. */
export function ContractForm({
  initialValues,
  otherYears,
}: {
  initialValues: ContractValues;
  otherYears?: number[];
}) {
  const { t } = useI18n();
  const isNew = otherYears !== undefined;
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [submitted, setSubmitted] = useState(false);
  const { mutate, isPending } = useSaveContract({ isNew });

  const validate = () => validateContract(values, otherYears ?? [], t);
  // Errors appear on the first submit and then follow the input. While saving, the new contract
  // may already be in the list, which is not an error.
  const errors = submitted && !isPending ? validate() : {};

  const bind = (name: keyof ContractValues) => ({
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

    if (focusInvalid(event.currentTarget, validate())) {
      return;
    }

    mutate(toContractTerms(values), {
      onSuccess: ({ year }) => {
        void navigate(`/contract?year=${String(year)}`);
      },
    });
  };

  return (
    <form
      aria-label={isNew ? t.pages.newContract : t.contracts.formFor(values.year)}
      noValidate
      onSubmit={handleSubmit}
    >
      <fieldset className={styles.fields} disabled={isPending}>
        <div className={styles.row}>
          <Field label={t.common.year} error={errors.year}>
            <Input
              type="text"
              inputMode="numeric"
              required
              autoComplete="off"
              readOnly={!isNew}
              {...bind('year')}
            />
          </Field>
          <Field label={t.contracts.quota} error={errors.quota}>
            <Input
              type="text"
              inputMode="numeric"
              required
              autoComplete="off"
              placeholder="150"
              {...bind('quota')}
            />
          </Field>
        </div>
        <div className={styles.row}>
          <Field label={t.contracts.contractBonus} error={errors.contractBonus}>
            <Input
              type="text"
              inputMode="decimal"
              required
              autoComplete="off"
              {...bind('contractBonus')}
            />
          </Field>
          <Field label={t.contracts.quantityBonus} error={errors.quantityBonus}>
            <Input
              type="text"
              inputMode="decimal"
              required
              autoComplete="off"
              {...bind('quantityBonus')}
            />
          </Field>
        </div>
        <p className={styles.note}>{t.contracts.bonusNote}</p>
        <div className={styles.row}>
          <Field label={t.contracts.skinningPrice} error={errors.skinningPrice}>
            <Input
              type="text"
              inputMode="decimal"
              required
              autoComplete="off"
              {...bind('skinningPrice')}
            />
          </Field>
          <Field label={t.common.currency}>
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
          <Link
            to={isNew ? '/contract' : `/contract?year=${values.year}`}
            className={buttonVariants({ variant: 'outline' })}
          >
            {t.common.cancel}
          </Link>
          <Button type="submit">{isPending ? t.common.saving : t.contracts.save}</Button>
        </div>
      </fieldset>
    </form>
  );
}
