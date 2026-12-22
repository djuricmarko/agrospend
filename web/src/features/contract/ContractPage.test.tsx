import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App.tsx';
import type { Contract } from './useContracts.ts';
import { signedInClient } from '../../test/queryClient.ts';

const fetchMock = vi.fn<typeof fetch>();

const delivery = (
  id: number,
  date: string,
  pelts: number,
  outOfClass: number,
  basePrice: string,
  skinning: string,
) => ({ id, date, pelts, outOfClass, basePrice, skinning });

// The real figures of 2023.
const contract: Contract = {
  year: 2023,
  quota: 150,
  contractBonus: '8.00',
  quantityBonus: '4.00',
  skinningPrice: '4.50',
  currency: 'USD',
  deliveries: [
    delivery(1, '2023-02-02', 67, 1, '2144.00', '297.00'),
    delivery(2, '2023-03-28', 30, 1, '1037.00', '131.50'),
    delivery(3, '2023-05-15', 23, 0, '754.00', '103.50'),
    delivery(4, '2023-10-10', 30, 0, '920.00', '135.00'),
  ],
};
const unfulfilled = { ...contract, deliveries: contract.deliveries.slice(0, 3) };

function renderApp(path: string, contracts: Contract[]) {
  fetchMock.mockImplementation((_url, init) =>
    Promise.resolve(
      init?.method
        ? Response.json({ ...contract, id: 9, pelts: 30 }, { status: 201 })
        : Response.json({ contracts }),
    ),
  );
  render(
    <QueryClientProvider client={signedInClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

const cells = (row: HTMLElement | undefined) =>
  row
    ? within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent)
    : [];

const saveRequests = () =>
  fetchMock.mock.calls
    .filter(([, init]) => init?.method)
    .map(([url, init]) => [
      init?.method,
      url,
      ...(init?.body ? [JSON.parse(init.body as string) as unknown] : []),
    ]);

describe('contract pages', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('includes both bonuses once the contract is fulfilled', async () => {
    renderApp('/contract', [contract]);
    const rows = within(await screen.findByRole('table')).getAllByRole('row');

    expect(cells(rows[1]).slice(1, -1)).toEqual([
      '67',
      '1',
      '2,144.00',
      '171.52',
      '85.76',
      '297.00',
      '2,698.28',
      '40.27',
    ]);
    expect(cells(rows.at(-1)).slice(0, -1)).toEqual([
      '150',
      '2',
      '4,855.00',
      '388.40',
      '194.20',
      '667.00',
      '6,104.60',
      '40.70',
    ]);
    expect(screen.getByText('Contract fulfilled')).toBeInTheDocument();
    expect(screen.getByText('582.60 USD')).toBeInTheDocument();
  });

  it('leaves the contract bonus out of the totals until then', async () => {
    renderApp('/contract', [unfulfilled]);
    const rows = within(await screen.findByRole('table')).getAllByRole('row');

    expect(screen.getByRole('columnheader', { name: '8% contract (expected)' })).toBeVisible();
    // 2144.00 + 85.76 + 297.00
    expect(cells(rows[1]).at(-3)).toBe('2,526.76');
    expect(screen.getByText('30 to go')).toBeInTheDocument();
    expect(screen.getByText('157.40 USD')).toBeInTheDocument();
  });

  it('switches between the years', async () => {
    renderApp('/contract', [{ ...contract, year: 2024, deliveries: [] }, contract]);
    expect(await screen.findByText('No deliveries yet.')).toBeInTheDocument();

    type('Year', '2023');
    expect(screen.getByText('6,104.60 USD')).toBeInTheDocument();
  });

  it('calculates a delivery while typing and saves it', async () => {
    renderApp('/contract/deliveries/new?year=2023', [unfulfilled]);
    await screen.findByLabelText('Pelts');
    type('Date', '2023-10-10');
    type('Pelts', '29');
    type('Base price (USD)', '920');
    expect(screen.getByLabelText('Skinning (USD)')).toHaveValue('130.50');
    expect(screen.getByText('8% contract (expected)')).toBeInTheDocument();

    type('Pelts', '30');
    expect(screen.getByText('The contract is fulfilled with this delivery.')).toBeInTheDocument();
    expect(screen.getByText('1,165.40')).toBeInTheDocument();

    type('Skinning (USD)', '136,5');
    type('Out of class', '1');
    expect(screen.getByLabelText('Skinning (USD)')).toHaveValue('136,5');
    click('Save delivery');

    expect(await screen.findByRole('heading', { name: 'Contract' })).toBeInTheDocument();
    expect(saveRequests()).toEqual([
      [
        'POST',
        '/api/contracts/2023/deliveries',
        { date: '2023-10-10', pelts: 30, outOfClass: 1, basePrice: '920', skinning: '136.5' },
      ],
    ]);
  });

  it('does not send an invalid delivery', async () => {
    renderApp('/contract/deliveries/new?year=2023', [unfulfilled]);
    await screen.findByLabelText('Pelts');
    type('Date', '2024-10-10');
    type('Pelts', '5');
    type('Out of class', '6');
    click('Save delivery');

    expect(screen.getByText(/The date must be in 2023/)).toBeInTheDocument();
    expect(screen.getByText('There cannot be more than delivered.')).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toHaveFocus();
    expect(saveRequests()).toEqual([]);
  });

  it('edits a delivery', async () => {
    renderApp('/contract', [contract]);
    fireEvent.click(await screen.findByRole('link', { name: 'Edit delivery of 28 Mar 2023' }));

    expect(screen.getByRole('heading', { name: 'Edit delivery' })).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toHaveValue('2023-03-28');
    // The saved amount differs from the calculated one, so it stays.
    expect(screen.getByLabelText('Skinning (USD)')).toHaveValue('131.50');
    expect(screen.getByText('The contract is fulfilled with this delivery.')).toBeInTheDocument();

    // The old number of pelts must not count next to the new one.
    type('Pelts', '29');
    expect(screen.getByText(/With this delivery, 1 of 150 pelts remain/)).toBeInTheDocument();
    click('Use calculated skinning (126.00)');
    click('Save delivery');

    expect(await screen.findByRole('heading', { name: 'Contract' })).toBeInTheDocument();
    expect(saveRequests()).toEqual([
      [
        'PUT',
        '/api/contracts/2023/deliveries/2',
        { date: '2023-03-28', pelts: 29, outOfClass: 1, basePrice: '1037.00', skinning: '126.00' },
      ],
    ]);
  });

  it('recalculates skinning while editing when it was not entered by hand', async () => {
    renderApp('/contract/deliveries/edit?year=2023&id=4', [contract]);
    expect(await screen.findByLabelText('Skinning (USD)')).toHaveValue('135.00');
    type('Pelts', '20');
    expect(screen.getByLabelText('Skinning (USD)')).toHaveValue('90.00');
  });

  it('reports a delivery that does not exist', async () => {
    renderApp('/contract/deliveries/edit?year=2023&id=99', [contract]);
    expect(await screen.findByText('This delivery does not exist.')).toBeInTheDocument();
  });

  it('deletes a delivery only after confirmation', async () => {
    let contracts = [contract];
    renderApp('/contract', contracts);
    const openDialog = async () => {
      fireEvent.click(
        await screen.findByRole('button', { name: 'Delete delivery of 10 Oct 2023' }),
      );

      return within(await screen.findByRole('alertdialog', { name: 'Delete this delivery?' }));
    };

    const cancelled = await openDialog();
    expect(cancelled.getByText(/The delivery of 10 Oct 2023 with 30 pelts/)).toBeInTheDocument();
    fireEvent.click(cancelled.getByRole('button', { name: 'Cancel' }));
    await vi.waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(saveRequests()).toEqual([]);

    fetchMock.mockImplementation((_url, init) => {
      if (init?.method === 'DELETE') {
        contracts = [unfulfilled];

        return Promise.resolve(new Response(null, { status: 204 }));
      }

      return Promise.resolve(Response.json({ contracts }));
    });
    fireEvent.click((await openDialog()).getByRole('button', { name: 'Delete delivery' }));

    expect(await screen.findByText('Delivery deleted')).toBeInTheDocument();
    expect(await screen.findByText('30 to go')).toBeInTheDocument();
    expect(screen.queryByText('10 Oct 2023')).not.toBeInTheDocument();
    expect(saveRequests()).toEqual([['DELETE', '/api/contracts/2023/deliveries/4']]);
  });

  it('creates a contract with the terms of the previous one', async () => {
    renderApp('/contract/new', [{ ...contract, contractBonus: '7.50' }]);
    await screen.findByLabelText('Year');
    type('Year', '2023');
    type('Pelts to deliver', '200');
    click('Save contract');
    expect(screen.getByText('There is already a contract for 2023.')).toBeInTheDocument();

    type('Year', '2024');
    click('Save contract');
    expect(await screen.findByRole('heading', { name: 'Contract' })).toBeInTheDocument();
    expect(saveRequests()).toEqual([
      [
        'POST',
        '/api/contracts',
        {
          year: 2024,
          quota: 200,
          contractBonus: '7.5',
          quantityBonus: '4',
          skinningPrice: '4.50',
          currency: 'USD',
        },
      ],
    ]);
  });

  it('edits the terms of a contract', async () => {
    renderApp('/contract/edit?year=2023', [contract]);
    expect(await screen.findByLabelText('Year')).toHaveAttribute('readonly');
    type('Pelts to deliver', '160');
    click('Save contract');

    expect(await screen.findByRole('heading', { name: 'Contract' })).toBeInTheDocument();
    expect(saveRequests()).toMatchObject([['PUT', '/api/contracts/2023', { quota: 160 }]]);
  });
});
