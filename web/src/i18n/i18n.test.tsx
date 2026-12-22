import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../api/queryClient.ts';
import { App } from '../App.tsx';
import type { User } from '../features/auth/useAuth.ts';
import { i18n } from './i18n.ts';

const seeds = {
  id: 1,
  date: '2026-03-14',
  description: 'Seme',
  amount: '1250.50',
  currency: 'RSD',
};

const server = { user: null as User | null, saves: true };

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>((url, init) => {
  const body = init?.body ? (JSON.parse(init.body as string) as Partial<User>) : {};
  let response = Response.json({ rows: [seeds], total: 1 });

  if (url === '/api/auth/me' && init?.method === 'PATCH') {
    if (server.user && server.saves) {
      server.user = { ...server.user, ...body };
      response = Response.json(server.user);
    } else {
      response = new Response(null, { status: server.user ? 500 : 401 });
    }
  } else if (url === '/api/auth/me') {
    response = Response.json({ user: server.user });
  } else if (url === '/api/auth/register') {
    server.user = { username: 'anica', language: body.language ?? 'en' };
    response = Response.json(server.user, { status: 201 });
  } else if (url === '/api/auth/logout') {
    server.user = null;
    response = new Response(null, { status: 204 });
  }

  return Promise.resolve(response);
});

function renderApp() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={['/expenses']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe('language', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    vi.stubGlobal('fetch', fetchMock);
    server.user = { username: 'anica', language: 'en' };
    server.saves = true;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('changes the texts, numbers and dates, and is saved for the user', async () => {
    const { unmount } = renderApp();
    await screen.findByText('1,250.50');

    type('Language', 'sr');

    expect(await screen.findByRole('heading', { name: 'Troškovi' })).toBeInTheDocument();
    const table = within(screen.getByRole('table', { name: 'Troškovi' }));
    expect(table.getByRole('columnheader', { name: 'Datum' })).toBeInTheDocument();
    expect(table.getByText('1.250,50')).toBeInTheDocument();
    expect(table.getByText('14. 3. 2026.')).toBeInTheDocument();
    expect(screen.getByText('1 trošak')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('sr-Latn-RS');
    await vi.waitFor(() => {
      expect(server.user?.language).toBe('sr');
    });

    // Another browser, which only has the user's account to go by.
    unmount();
    localStorage.clear();
    renderApp();
    expect(await screen.findByRole('heading', { name: 'Troškovi' })).toBeInTheDocument();
  });

  it('goes back to the previous language when it cannot be saved', async () => {
    server.saves = false;
    renderApp();
    await screen.findByText('Seme');

    type('Language', 'sr');

    expect((await screen.findAllByText('Could not save the language')).length).toBeGreaterThan(0);
    expect(await screen.findByRole('heading', { name: 'Expenses' })).toBeInTheDocument();
    expect(screen.getByLabelText('Language')).toHaveValue('en');
  });

  it('opens the login page when the session has ended', async () => {
    renderApp();
    await screen.findByText('Seme');

    server.user = null;
    type('Language', 'sr');

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('is chosen before registering and stays after logging out', async () => {
    server.user = null;
    renderApp();
    await screen.findByRole('heading', { name: 'Log in' });

    type('Language', 'sr');
    fireEvent.click(screen.getByRole('link', { name: 'Napravi ga' }));
    type('Korisničko ime', 'anica');
    type('Lozinka', 'password');
    type('Ponovi lozinku', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Napravi nalog' }));

    expect(await screen.findByRole('heading', { name: 'Troškovi' })).toBeInTheDocument();
    expect(server.user).toEqual({ username: 'anica', language: 'sr' });

    fireEvent.click(screen.getByRole('button', { name: 'Odjavi se' }));
    expect(await screen.findByRole('heading', { name: 'Prijavi se' })).toBeInTheDocument();
  });

  it('starts with the language of the browser', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('sr-RS');
    server.user = null;
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Prijavi se' })).toBeInTheDocument();
  });

  it('fills forms with a decimal comma in Serbian', () => {
    expect(i18n.sr.format.input('1250.50')).toBe('1250,50');
    expect(i18n.en.format.input('1250.50')).toBe('1250.50');
  });

  it('has the Serbian plurals', () => {
    const { pelts } = i18n.sr.t.deliveries;

    expect([1, 3, 5, 11, 12, 21, 24].map(pelts)).toEqual([
      '1 krzno',
      '3 krzna',
      '5 krzana',
      '11 krzana',
      '12 krzana',
      '21 krzno',
      '24 krzna',
    ]);
  });
});
