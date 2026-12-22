import type { Messages } from '../../i18n/en.ts';

export const currencies = ['RSD', 'EUR', 'USD'];

export const descriptionLimit = 200;

export interface ExpenseValues {
  date: string;
  description: string;
  amount: string;
  currency: string;
}

export type ExpenseErrors = Partial<Record<keyof ExpenseValues, string>>;

/** Today in the user's time zone, as the `YYYY-MM-DD` a date input expects. */
export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${String(now.getFullYear())}-${month}-${day}`;
}

export function emptyExpense(): ExpenseValues {
  return { date: today(), description: '', amount: '', currency: 'RSD' };
}

/** Trims the input and accepts a comma as the decimal separator. */
export function normalizeExpense(values: ExpenseValues): ExpenseValues {
  return {
    ...values,
    description: values.description.trim(),
    amount: values.amount.trim().replace(',', '.'),
  };
}

/** The rules match the server's, which validates the request again. */
export function validateExpense(values: ExpenseValues, t: Messages): ExpenseErrors {
  const { date, description, amount } = normalizeExpense(values);
  const errors: ExpenseErrors = {};

  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) {
    errors.date = t.validation.date;
  }

  if (!description) {
    errors.description = t.expenses.enterDescription;
  } else if (description.length > descriptionLimit) {
    errors.description = t.expenses.descriptionLength(descriptionLimit);
  }

  if (!amount) {
    errors.amount = t.expenses.enterAmount;
  } else if (!/^\d{1,10}(\.\d{1,2})?$/.test(amount)) {
    errors.amount = t.validation.price;
  } else if (Number(amount) === 0) {
    errors.amount = t.expenses.positiveAmount;
  }

  return errors;
}
