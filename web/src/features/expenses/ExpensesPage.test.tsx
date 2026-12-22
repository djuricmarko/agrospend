import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App.tsx';
import { signedInClient } from '../../test/queryClient.ts';

const fetchMock = vi.fn<typeof fetch>();

const seeds = {
  id: 1,
  date: '2026-03-14',
  description: 'Seeds',
  amount: '1250.50',
  currency: 'RSD',
};

function respondWith(rows: unknown[], total: number) {
  fetchMock.mockImplementation(() => Promise.resolve(Response.json({ rows, total })));
}

/** The query parameters of the latest request. */
function lastQuery() {
  const url = fetchMock.mock.lastCall?.[0];

  if (typeof url !== 'string') {
    throw new Error('nothing was requested');
  }

  return Object.fromEntries(new URL(url, 'http://localhost').searchParams);
}

function renderPage() {
  render(
    <QueryClientProvider client={signedInClient({ retry: false })}>
      <MemoryRouter initialEntries={['/expenses']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

const defaults = { page: '1', pageSize: '10', sortBy: 'date', sortOrder: 'desc' };

describe('ExpensesPage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    vi.stubGlobal('fetch', fetchMock);
    respondWith([seeds], 25);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('shows the first page of expenses, newest first', async () => {
    renderPage();
    const table = within(screen.getByRole('table', { name: 'Expenses' }));

    expect(await table.findByText('Seeds')).toBeInTheDocument();
    expect(table.getByRole('cell', { name: '14 Mar 2026' })).toBeInTheDocument();
    expect(table.getByRole('cell', { name: '1,250.50' })).toBeInTheDocument();
    expect(table.getByRole('columnheader', { name: 'Date' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    expect(screen.getByText('25 expenses')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(lastQuery()).toEqual(defaults);
  });

  it('requests other pages and page sizes from the server', async () => {
    renderPage();
    await screen.findByText('Seeds');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    click('Next page');
    await vi.waitFor(() => {
      expect(lastQuery()).toEqual({ ...defaults, page: '2' });
    });

    click('Last page');
    await vi.waitFor(() => {
      expect(lastQuery()).toEqual({ ...defaults, page: '3' });
    });
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();

    type('Rows per page', '20');
    await vi.waitFor(() => {
      expect(lastQuery()).toEqual({ ...defaults, pageSize: '20' });
    });
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
  });

  it('sorts on the server and returns to the first page', async () => {
    renderPage();
    await screen.findByText('Seeds');
    click('Next page');

    click('Amount');
    await vi.waitFor(() => {
      expect(lastQuery()).toEqual({ ...defaults, sortBy: 'amount' });
    });

    click('Amount');
    await vi.waitFor(() => {
      expect(lastQuery()).toEqual({ ...defaults, sortBy: 'amount', sortOrder: 'asc' });
    });

    click('Description');
    await vi.waitFor(() => {
      expect(lastQuery()).toEqual({ ...defaults, sortBy: 'description', sortOrder: 'asc' });
    });
  });

  it('filters on the server after typing pauses, from the first page', async () => {
    renderPage();
    await screen.findByText('Seeds');
    click('Next page');
    await vi.waitFor(() => {
      expect(lastQuery().page).toBe('2');
    });
    fetchMock.mockClear();

    type('Search', 'se');
    type('Search', ' seed ');
    type('Currency', 'EUR');
    type('From date', '2026-01-01');
    type('To date', '2026-12-31');
    type('Min amount', '10,5');
    type('Max amount', 'many');

    expect(screen.getByText(/Enter a number/)).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(lastQuery()).toEqual({
      ...defaults,
      search: 'seed',
      currency: 'EUR',
      dateFrom: '2026-01-01',
      dateTo: '2026-12-31',
      amountMin: '10.5',
    });

    click('Reset filters');
    expect(screen.getByLabelText('Search')).toHaveValue('');
  });

  it('says when nothing matches', async () => {
    respondWith([], 0);
    renderPage();
    expect(await screen.findByText('No expenses yet.')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();

    type('Search', 'nothing');
    expect(await screen.findByText('No expenses match the filters.')).toBeInTheDocument();
  });

  it('offers to try again when loading fails', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    renderPage();
    expect(await screen.findByText('Could not load the expenses')).toBeInTheDocument();

    click('Try again');
    expect(await screen.findByText('Seeds')).toBeInTheDocument();
    expect(screen.queryByText('Could not load the expenses')).not.toBeInTheDocument();
  });
});
