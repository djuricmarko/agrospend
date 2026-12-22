import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App.tsx';
import { monthRows } from './months.ts';
import type { Stats } from './useStats.ts';
import { signedInClient } from '../../test/queryClient.ts';

const emptyMonth = { total: '0', previousTotal: '0', count: 0 };

const stats: Stats = {
  total: '3000.00',
  count: 3,
  comparison: { current: '3000.00', previous: '2000.00' },
  months: [
    { total: '1000.00', previousTotal: '2000.00', count: 1 },
    emptyMonth,
    { total: '2000.00', previousTotal: '0', count: 2 },
    ...Array.from({ length: 9 }, () => emptyMonth),
  ],
  topDescriptions: [{ description: 'Seeds', total: '2000.00', count: 2 }],
  largest: [{ id: 1, date: '2026-03-14', description: 'Fuel', amount: '1500.00', currency: 'RSD' }],
};

const emptyStats: Stats = {
  total: '0',
  count: 0,
  comparison: { current: '0', previous: '0' },
  months: Array.from({ length: 12 }, () => emptyMonth),
  topDescriptions: [],
  largest: [],
};

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

function respondWith(body: Stats) {
  fetchMock.mockImplementation((url) =>
    Promise.resolve(
      Response.json(
        url === '/api/health'
          ? { status: 'ok', uptime: 1 }
          : url === '/api/stats/years'
            ? { years: [2026, 2025] }
            : body,
      ),
    ),
  );
}

/** The query parameters of the latest statistics request. */
function lastQuery() {
  const url = fetchMock.mock.calls.map(([path]) => path).findLast((path) => path.includes('?'));

  return Object.fromEntries(new URL(url ?? '', 'http://localhost').searchParams);
}

function renderPage() {
  render(
    <QueryClientProvider client={signedInClient({ retry: false })}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 4, 15) });
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    vi.stubGlobal('fetch', fetchMock);
    respondWith(stats);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('shows the current year in RSD first', async () => {
    renderPage();

    expect(await screen.findByText('3,000 RSD')).toBeInTheDocument();
    expect(screen.getByText('+50% vs the same period of 2025')).toBeInTheDocument();
    expect(screen.getByText('600 RSD')).toBeInTheDocument();
    expect(screen.getByText('March')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Spending by month (RSD)' })).toBeInTheDocument();
    const top = within(screen.getByRole('list', { name: 'Top descriptions' }));
    expect(top.getByText('Seeds')).toBeInTheDocument();
    const largest = within(screen.getByRole('table', { name: 'Largest expenses' }));
    expect(largest.getByRole('cell', { name: '14 Mar 2026' })).toBeInTheDocument();
    expect(lastQuery()).toEqual({ year: '2026', currency: 'RSD', today: '2026-05-15' });
  });

  it('requests the selected year and currency', async () => {
    renderPage();
    await screen.findByText('3,000 RSD');

    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2025' } });
    fireEvent.change(screen.getByLabelText('Currency'), { target: { value: 'EUR' } });

    expect(await screen.findByText('3,000 EUR')).toBeInTheDocument();
    expect(screen.getByText('+50% vs 2024')).toBeInTheDocument();
    expect(lastQuery()).toEqual({ year: '2025', currency: 'EUR', today: '2026-05-15' });
  });

  it('says when there are no expenses', async () => {
    respondWith(emptyStats);
    renderPage();

    expect(await screen.findByText('No expenses in RSD for 2026.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('offers to try again when loading fails', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response(null, { status: 500 })));
    renderPage();
    expect(await screen.findByText('Could not load the statistics')).toBeInTheDocument();

    respondWith(stats);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('3,000 RSD')).toBeInTheDocument();
  });
});

describe('monthRows', () => {
  it('ends the running total of the current year with the current month', () => {
    const rows = monthRows(stats, 2026, '2026-05-15', []);

    expect(rows.map((row) => row.cumulative).slice(0, 6)).toEqual([
      1000,
      1000,
      3000,
      3000,
      3000,
      null,
    ]);
    expect(rows[11]?.previousCumulative).toBe(2000);
  });

  it('covers the whole of a past year', () => {
    expect(monthRows(stats, 2025, '2026-05-15', [])[11]?.cumulative).toBe(3000);
  });
});
