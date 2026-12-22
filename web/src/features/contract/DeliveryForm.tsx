import { useState, type SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, buttonVariants } from '../../components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.tsx';
import { Field } from '../../components/ui/field.tsx';
import { Input } from '../../components/ui/input.tsx';
import { useI18n } from '../../i18n/i18n.ts';
import {
  deliveryValues,
  focusInvalid,
  newDeliveryValues,
  toDelivery,
  validateDelivery,
  type DeliveryValues,
} from './contractForms.ts';
import { contractTotals, deliveryAmounts, skinningCents } from './contractTotals.ts';
import styles from './forms.module.css';
import { useSaveDelivery, type Contract, type Delivery } from './useContracts.ts';

/**
 * What the entered delivery is worth. Fields that are still invalid count as zero. `contract` has
 * only the other deliveries.
 */
function Calculation({ contract, values }: { contract: Contract; values: DeliveryValues }) {
  const { t, format } = useI18n();
  const errors = validateDelivery(values, contract.year, t);
  const entered = toDelivery(values);
  const pelts = errors.pelts ? 0 : entered.pelts;
  const remaining = contractTotals(contract).remaining - pelts;
  const fulfilled = remaining <= 0;
  const amounts = deliveryAmounts(
    contract,
    {
      pelts,
      basePrice: errors.basePrice ? '0' : entered.basePrice,
      skinning: errors.skinning ? '0' : entered.skinning,
    },
    fulfilled,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{t.deliveries.calculation(contract.currency)}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className={styles.amounts}>
          <dt>{t.deliveries.basePrice}</dt>
          <dd>{format.cents(amounts.base)}</dd>
          <dt className={fulfilled ? undefined : styles.expected}>
            {(fulfilled ? t.deliveries.contractShare : t.deliveries.contractShareExpected)(
              format.percentage(contract.contractBonus),
            )}
          </dt>
          <dd className={fulfilled ? undefined : styles.expected}>
            {format.cents(amounts.contractBonus)}
          </dd>
          <dt>{t.deliveries.quantityShare(format.percentage(contract.quantityBonus))}</dt>
          <dd>{format.cents(amounts.quantityBonus)}</dd>
          <dt>{t.deliveries.skinning}</dt>
          <dd>{format.cents(amounts.skinning)}</dd>
          <dt className={styles.total}>{t.common.total}</dt>
          <dd className={styles.total}>{format.cents(amounts.total)}</dd>
          <dt>{t.contracts.averagePerPelt}</dt>
          <dd>{pelts ? format.cents(amounts.average) : '—'}</dd>
        </dl>
        <p className={styles.note}>
          {fulfilled ? t.deliveries.fulfils : t.deliveries.remaining(remaining, contract.quota)}
        </p>
      </CardContent>
    </Card>
  );
}

/** The calculated price of skinning. Numbers that are not entered yet count as zero. */
const usualSkinningOf = (
  contract: Contract,
  { pelts, outOfClass }: Pick<Delivery, 'pelts' | 'outOfClass'>,
) => (skinningCents(contract, pelts || 0, outOfClass || 0) / 100).toFixed(2);

/** Edits the given delivery, or adds a new one. */
export function DeliveryForm({ contract, delivery }: { contract: Contract; delivery?: Delivery }) {
  const { t, format } = useI18n();
  const navigate = useNavigate();
  const [entered, setEntered] = useState(() =>
    delivery ? deliveryValues(delivery, format) : newDeliveryValues(contract.year),
  );
  // Skinning follows the number of pelts until it is typed in.
  const [skinningEdited, setSkinningEdited] = useState(
    () => delivery !== undefined && delivery.skinning !== usualSkinningOf(contract, delivery),
  );
  const [submitted, setSubmitted] = useState(false);
  const { mutate, isPending } = useSaveDelivery(contract.year, delivery?.id);

  const usualSkinning = format.input(usualSkinningOf(contract, toDelivery(entered)));
  const values = skinningEdited ? entered : { ...entered, skinning: usualSkinning };

  // Errors appear on the first submit and then follow the input.
  const errors = submitted ? validateDelivery(values, contract.year, t) : {};

  const bind = (name: keyof DeliveryValues) => ({
    name,
    value: values[name],
    onChange: (event: { currentTarget: { value: string } }) => {
      const { value } = event.currentTarget;
      setEntered((current) => ({ ...current, [name]: value }));

      if (name === 'skinning') {
        setSkinningEdited(true);
      }
    },
  });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    if (focusInvalid(event.currentTarget, validateDelivery(values, contract.year, t))) {
      return;
    }

    mutate(toDelivery(values), {
      onSuccess: () => {
        void navigate(`/contract?year=${String(contract.year)}`);
      },
    });
  };

  return (
    <div className={styles.columns}>
      <Card>
        <CardContent>
          <form
            aria-label={delivery ? t.pages.editDelivery : t.deliveries.form}
            noValidate
            onSubmit={handleSubmit}
          >
            <fieldset className={styles.fields} disabled={isPending}>
              <Field label={t.common.date} error={errors.date}>
                <Input
                  type="date"
                  required
                  min={`${String(contract.year)}-01-01`}
                  max={`${String(contract.year)}-12-31`}
                  {...bind('date')}
                />
              </Field>
              <div className={styles.row}>
                <Field label={t.deliveries.peltsLabel} error={errors.pelts}>
                  <Input
                    type="text"
                    inputMode="numeric"
                    required
                    autoComplete="off"
                    {...bind('pelts')}
                  />
                </Field>
                <Field label={t.deliveries.outOfClass} error={errors.outOfClass}>
                  <Input
                    type="text"
                    inputMode="numeric"
                    required
                    autoComplete="off"
                    {...bind('outOfClass')}
                  />
                </Field>
              </div>
              <div className={styles.row}>
                <Field
                  label={`${t.deliveries.basePrice} (${contract.currency})`}
                  error={errors.basePrice}
                >
                  <Input
                    type="text"
                    inputMode="decimal"
                    required
                    autoComplete="off"
                    placeholder={format.amount(0)}
                    {...bind('basePrice')}
                  />
                </Field>
                <Field
                  label={`${t.deliveries.skinning} (${contract.currency})`}
                  error={errors.skinning}
                >
                  <Input
                    type="text"
                    inputMode="decimal"
                    required
                    autoComplete="off"
                    {...bind('skinning')}
                  />
                </Field>
              </div>
              {skinningEdited && (
                <div className={styles.actions}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSkinningEdited(false);
                    }}
                  >
                    {t.deliveries.useCalculatedSkinning(usualSkinning)}
                  </Button>
                </div>
              )}
              <div className={styles.actions}>
                <Link
                  to={`/contract?year=${String(contract.year)}`}
                  className={buttonVariants({ variant: 'outline' })}
                >
                  {t.common.cancel}
                </Link>
                <Button type="submit">{isPending ? t.common.saving : t.deliveries.save}</Button>
              </div>
            </fieldset>
          </form>
        </CardContent>
      </Card>
      <Calculation
        contract={{
          ...contract,
          deliveries: contract.deliveries.filter(({ id }) => id !== delivery?.id),
        }}
        values={values}
      />
    </div>
  );
}
