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
export function validateExpense(values: ExpenseValues): ExpenseErrors {
  const { date, description, amount } = normalizeExpense(values);
  const errors: ExpenseErrors = {};

  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) {
    errors.date = 'Enter a valid date.';
  }

  if (!description) {
    errors.description = 'Enter a description.';
  } else if (description.length > descriptionLimit) {
    errors.description = `Use at most ${String(descriptionLimit)} characters.`;
  }

  if (!amount) {
    errors.amount = 'Enter an amount.';
  } else if (!/^\d{1,10}(\.\d{1,2})?$/.test(amount)) {
    errors.amount = 'Enter a number with up to 2 decimals, such as 1250,50.';
  } else if (Number(amount) === 0) {
    errors.amount = 'The amount must be greater than zero.';
  }

  return errors;
}
