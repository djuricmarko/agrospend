import type { Messages } from '../../i18n/en.ts';
import type { Format } from '../../i18n/format.ts';
import { today } from '../expenses/expenseForm.ts';
import type { Contract, ContractTerms, NewDelivery } from './useContracts.ts';

// The rules match the server's, which validates the requests again.

type Errors<Values> = Partial<Record<keyof Values, string>>;

export type ContractValues = Record<keyof ContractTerms, string>;
export type DeliveryValues = Record<keyof NewDelivery, string>;

/** Trims the input and accepts a comma as the decimal separator. */
const normalize = (value: string) => value.trim().replace(',', '.');

const isCount = (value: string) => /^\d{1,7}$/.test(value) && Number(value) <= 1_000_000;
const isPrice = (value: string) => /^\d{1,8}(\.\d{1,2})?$/.test(value);
const isPercentage = (value: string) => /^\d{1,3}(\.\d{1,2})?$/.test(value) && Number(value) <= 100;

/** The terms rarely change, so a new contract starts with those of the previous one. */
export function newContractValues(
  previous: Contract | undefined,
  year: number,
  format: Format,
): ContractValues {
  return {
    year: String(year),
    quota: '',
    contractBonus: format.input(String(Number(previous?.contractBonus ?? 8))),
    quantityBonus: format.input(String(Number(previous?.quantityBonus ?? 4))),
    skinningPrice: format.input(previous?.skinningPrice ?? '4.50'),
    currency: previous?.currency ?? 'USD',
  };
}

export function contractValues(contract: Contract, format: Format): ContractValues {
  return {
    ...newContractValues(contract, contract.year, format),
    quota: String(contract.quota),
  };
}

/** `otherYears` already have a contract. */
export function validateContract(values: ContractValues, otherYears: number[], t: Messages) {
  const errors: Errors<ContractValues> = {};
  const year = values.year.trim();
  const quota = values.quota.trim();

  if (!/^[1-9]\d{3}$/.test(year)) {
    errors.year = t.contracts.enterYear;
  } else if (otherYears.includes(Number(year))) {
    errors.year = t.contracts.yearTaken(year);
  }

  if (!isCount(quota) || Number(quota) === 0) {
    errors.quota = t.validation.positiveCount;
  }

  if (!isPercentage(normalize(values.contractBonus))) {
    errors.contractBonus = t.validation.percentage;
  }

  if (!isPercentage(normalize(values.quantityBonus))) {
    errors.quantityBonus = t.validation.percentage;
  }

  if (!isPrice(normalize(values.skinningPrice))) {
    errors.skinningPrice = t.validation.price;
  }

  return errors;
}

export function toContractTerms(values: ContractValues): ContractTerms {
  return {
    year: Number(values.year),
    quota: Number(values.quota),
    contractBonus: String(Number(normalize(values.contractBonus))),
    quantityBonus: String(Number(normalize(values.quantityBonus))),
    skinningPrice: normalize(values.skinningPrice),
    currency: values.currency,
  };
}

export function newDeliveryValues(year: number): DeliveryValues {
  const date = today();

  return {
    date: date.startsWith(String(year)) ? date : '',
    pelts: '',
    outOfClass: '0',
    basePrice: '',
    skinning: '',
  };
}

export function deliveryValues(delivery: NewDelivery, format: Format): DeliveryValues {
  return {
    date: delivery.date,
    pelts: String(delivery.pelts),
    outOfClass: String(delivery.outOfClass),
    basePrice: format.input(delivery.basePrice),
    skinning: format.input(delivery.skinning),
  };
}

export function validateDelivery(values: DeliveryValues, year: number, t: Messages) {
  const errors: Errors<DeliveryValues> = {};
  const pelts = values.pelts.trim();
  const outOfClass = values.outOfClass.trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
    errors.date = t.validation.date;
  } else if (Number(values.date.slice(0, 4)) !== year) {
    errors.date = t.deliveries.dateOutsideYear(year);
  }

  if (!isCount(pelts) || Number(pelts) === 0) {
    errors.pelts = t.validation.positiveCount;
  }

  if (!isCount(outOfClass)) {
    errors.outOfClass = t.validation.count;
  } else if (!errors.pelts && Number(outOfClass) > Number(pelts)) {
    errors.outOfClass = t.deliveries.tooManyOutOfClass;
  }

  if (!isPrice(normalize(values.basePrice))) {
    errors.basePrice = t.validation.price;
  }

  if (!isPrice(normalize(values.skinning))) {
    errors.skinning = t.validation.price;
  }

  return errors;
}

export function toDelivery(values: DeliveryValues): NewDelivery {
  return {
    date: values.date,
    pelts: Number(values.pelts),
    outOfClass: Number(values.outOfClass),
    basePrice: normalize(values.basePrice),
    skinning: normalize(values.skinning),
  };
}

/** Moves the focus to the first invalid field. Returns false when there is none. */
export function focusInvalid(form: HTMLFormElement, errors: Record<string, string | undefined>) {
  const [invalid] = Object.keys(errors);

  if (!invalid) {
    return false;
  }

  (form.elements.namedItem(invalid) as HTMLElement).focus();

  return true;
}
