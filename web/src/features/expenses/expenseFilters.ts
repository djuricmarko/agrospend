import type { Messages } from '../../i18n/en.ts';

export interface ExpenseFilterValues {
  search: string;
  currency: string;
  dateFrom: string;
  dateTo: string;
  amountMin: string;
  amountMax: string;
}

export type ExpenseFilterErrors = Partial<Record<keyof ExpenseFilterValues, string>>;

export const noFilters: ExpenseFilterValues = {
  search: '',
  currency: '',
  dateFrom: '',
  dateTo: '',
  amountMin: '',
  amountMax: '',
};

// A date input reports years such as 0002 while the year is being typed.
const completeDate = /^[1-9]\d{3}-\d{2}-\d{2}$/;

/** Accepts a comma as the decimal separator, like the expense form. */
function normalizeAmount(value: string) {
  return value.trim().replace(',', '.');
}

function isAmount(value: string) {
  return /^\d{1,10}(\.\d{1,2})?$/.test(value);
}

export function validateFilters(filters: ExpenseFilterValues, t: Messages): ExpenseFilterErrors {
  const errors: ExpenseFilterErrors = {};

  for (const name of ['amountMin', 'amountMax'] as const) {
    const amount = normalizeAmount(filters[name]);

    if (amount && !isAmount(amount)) {
      errors[name] = t.validation.number;
    }
  }

  return errors;
}

/** The query parameters for the filled in filters. Invalid values are left out. */
export function filterParams(filters: ExpenseFilterValues) {
  const params: Partial<ExpenseFilterValues> = {};
  const search = filters.search.trim();

  if (search) {
    params.search = search;
  }

  if (filters.currency) {
    params.currency = filters.currency;
  }

  for (const name of ['dateFrom', 'dateTo'] as const) {
    if (completeDate.test(filters[name])) {
      params[name] = filters[name];
    }
  }

  for (const name of ['amountMin', 'amountMax'] as const) {
    const amount = normalizeAmount(filters[name]);

    if (isAmount(amount)) {
      params[name] = amount;
    }
  }

  return params;
}
