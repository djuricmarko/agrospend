import { useState, type SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, buttonVariants } from '../../components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.tsx';
import { Field } from '../../components/ui/field.tsx';
import { Input } from '../../components/ui/input.tsx';
import {
  deliveryValues,
  focusInvalid,
  newDeliveryValues,
  toDelivery,
  validateDelivery,
  type DeliveryValues,
} from './contractForms.ts';
import { contractTotals, deliveryAmounts, skinningCents } from './contractTotals.ts';
import { formatCents, formatPercentage } from './format.ts';
import styles from './forms.module.css';
import { useSaveDelivery, type Contract, type Delivery } from './useContracts.ts';

/**
 * What the entered delivery is worth. Fields that are still invalid count as zero. `contract` has
 * only the other deliveries.
 */
function Calculation({ contract, values }: { contract: Contract; values: DeliveryValues }) {
  const errors = validateDelivery(values, contract.year);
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
          <h2>Calculation ({contract.currency})</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className={styles.amounts}>
          <dt>Base price</dt>
          <dd>{formatCents(amounts.base)}</dd>
          <dt className={fulfilled ? undefined : styles.expected}>
            {formatPercentage(contract.contractBonus)} contract{fulfilled ? '' : ' (expected)'}
          </dt>
          <dd className={fulfilled ? undefined : styles.expected}>
            {formatCents(amounts.contractBonus)}
          </dd>
          <dt>{formatPercentage(contract.quantityBonus)} quantity</dt>
          <dd>{formatCents(amounts.quantityBonus)}</dd>
          <dt>Skinning</dt>
          <dd>{formatCents(amounts.skinning)}</dd>
          <dt className={styles.total}>Total</dt>
          <dd className={styles.total}>{formatCents(amounts.total)}</dd>
          <dt>Average per pelt</dt>
          <dd>{pelts ? formatCents(amounts.average) : '—'}</dd>
        </dl>
        <p className={styles.note}>
          {fulfilled
            ? 'The contract is fulfilled with this delivery.'
            : `With this delivery, ${String(remaining)} of ${String(contract.quota)} pelts remain. The contract bonus is not in the total until then.`}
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
  const navigate = useNavigate();
  const [entered, setEntered] = useState(() =>
    delivery ? deliveryValues(delivery) : newDeliveryValues(contract.year),
  );
  // Skinning follows the number of pelts until it is typed in.
  const [skinningEdited, setSkinningEdited] = useState(
    () => delivery !== undefined && delivery.skinning !== usualSkinningOf(contract, delivery),
  );
  const [submitted, setSubmitted] = useState(false);
  const { mutate, isPending } = useSaveDelivery(contract.year, delivery?.id);

  const usualSkinning = usualSkinningOf(contract, toDelivery(entered));
  const values = skinningEdited ? entered : { ...entered, skinning: usualSkinning };

  // Errors appear on the first submit and then follow the input.
  const errors = submitted ? validateDelivery(values, contract.year) : {};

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

    if (focusInvalid(event.currentTarget, validateDelivery(values, contract.year))) {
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
            aria-label={delivery ? 'Edit delivery' : 'New delivery'}
            noValidate
            onSubmit={handleSubmit}
          >
            <fieldset className={styles.fields} disabled={isPending}>
              <Field label="Date" error={errors.date}>
                <Input
                  type="date"
                  required
                  min={`${String(contract.year)}-01-01`}
                  max={`${String(contract.year)}-12-31`}
                  {...bind('date')}
                />
              </Field>
              <div className={styles.row}>
                <Field label="Pelts" error={errors.pelts}>
                  <Input
                    type="text"
                    inputMode="numeric"
                    required
                    autoComplete="off"
                    {...bind('pelts')}
                  />
                </Field>
                <Field label="Out of class" error={errors.outOfClass}>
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
                <Field label={`Base price (${contract.currency})`} error={errors.basePrice}>
                  <Input
                    type="text"
                    inputMode="decimal"
                    required
                    autoComplete="off"
                    placeholder="0.00"
                    {...bind('basePrice')}
                  />
                </Field>
                <Field label={`Skinning (${contract.currency})`} error={errors.skinning}>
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
                    Use calculated skinning ({usualSkinning})
                  </Button>
                </div>
              )}
              <div className={styles.actions}>
                <Link
                  to={`/contract?year=${String(contract.year)}`}
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Cancel
                </Link>
                <Button type="submit">{isPending ? 'Saving…' : 'Save delivery'}</Button>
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
