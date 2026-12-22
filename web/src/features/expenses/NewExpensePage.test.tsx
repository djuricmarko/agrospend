import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App.tsx';
import { signedInClient } from '../../test/queryClient.ts';

const fetchMock = vi.fn<typeof fetch>();

function renderApp() {
  render(
    <QueryClientProvider client={signedInClient()}>
      <MemoryRouter initialEntries={['/expenses']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByRole('link', { name: 'Add expense' }));
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

/** The requests that saved an expense, leaving out the ones for the list. */
function saveRequests() {
  return fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');
}

function respondToSave(response: Response) {
  fetchMock.mockImplementation((_url, init) =>
    Promise.resolve(init?.method === 'POST' ? response : Response.json({ rows: [], total: 0 })),
  );
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Save expense' }));
}

describe('NewExpensePage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    vi.stubGlobal('fetch', fetchMock);
    respondToSave(new Response(null, { status: 500 }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('opens from the header with breadcrumbs back to the list', () => {
    renderApp();
    const breadcrumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));

    expect(screen.getByRole('heading', { name: 'Add expense' })).toBeInTheDocument();
    expect(breadcrumbs.getByRole('link', { name: 'Expenses' })).toHaveAttribute(
      'href',
      '/expenses',
    );
  });

  it('validates the fields and sends nothing while they are invalid', () => {
    renderApp();
    submit();

    expect(screen.getByText('Enter a description.')).toBeInTheDocument();
    expect(screen.getByText('Enter an amount.')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toHaveFocus();
    expect(screen.getByLabelText('Description')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Description')).toHaveAccessibleDescription(
      'Enter a description.',
    );

    type('Description', 'Seeds');
    expect(screen.queryByText('Enter a description.')).not.toBeInTheDocument();

    type('Amount', '0');
    expect(screen.getByText('The amount must be greater than zero.')).toBeInTheDocument();
    type('Amount', '1.250,50');
    expect(screen.getByText(/up to 2 decimals/)).toBeInTheDocument();
    expect(saveRequests()).toEqual([]);
  });

  it('saves the expense, shows a toast and clears the form', async () => {
    respondToSave(
      Response.json(
        { id: 1, date: '2026-03-14', description: 'Seeds', amount: '12.50', currency: 'EUR' },
        { status: 201 },
      ),
    );
    renderApp();
    type('Date', '2026-03-14');
    type('Description', '  Seeds ');
    type('Amount', '12,5');
    type('Currency', 'EUR');
    submit();

    expect(await screen.findByText('Expense added')).toBeInTheDocument();
    expect(saveRequests()).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/expenses',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          date: '2026-03-14',
          description: 'Seeds',
          amount: '12.5',
          currency: 'EUR',
        }),
      }),
    );
    expect(screen.getByLabelText('Description')).toHaveValue('');
    expect(screen.getByLabelText('Amount')).toHaveValue('');
    expect(screen.getByLabelText('Date')).toHaveValue('2026-03-14');
    expect(screen.getByLabelText('Currency')).toHaveValue('EUR');
  });

  it('shows an error toast and keeps the input when saving fails', async () => {
    renderApp();
    type('Description', 'Seeds');
    type('Amount', '10');
    submit();

    // A high priority toast is also repeated in a live region for screen readers.
    expect((await screen.findAllByText('Could not save the expense')).length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Description')).toHaveValue('Seeds');
    expect(screen.getByLabelText('Amount')).toHaveValue('10');
  });
});
