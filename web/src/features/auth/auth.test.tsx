import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../../api/queryClient.ts';
import { App } from '../../App.tsx';
import type { User } from './useAuth.ts';

const anica: User = { username: 'anica', language: 'en' };

const seeds = {
  id: 1,
  date: '2026-03-14',
  description: 'Seeds',
  amount: '1250.50',
  currency: 'RSD',
};

/** A server with one session, whose user can be changed by the tests. */
const server = {
  user: null as User | null,
  signIn: () => Response.json(anica),
};

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>((url) => {
  switch (url) {
    case '/api/auth/me':
      return Promise.resolve(Response.json({ user: server.user }));
    case '/api/auth/login':
    case '/api/auth/register': {
      const response = server.signIn();
      server.user = response.ok ? anica : null;
      return Promise.resolve(response);
    }
    case '/api/auth/logout':
      server.user = null;
      return Promise.resolve(new Response(null, { status: 204 }));
    default:
      return Promise.resolve(
        server.user
          ? Response.json({ rows: [seeds], total: 1 })
          : new Response(null, { status: 401 }),
      );
  }
});

function renderApp(path: string) {
  render(
    <QueryClientProvider client={createQueryClient()}>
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

const requestsTo = (url: string) => fetchMock.mock.calls.filter(([path]) => path === url);

describe('authentication', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    vi.stubGlobal('fetch', fetchMock);
    server.user = null;
    server.signIn = () => Response.json(anica);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockClear();
  });

  it('asks for a login, then opens the requested page', async () => {
    renderApp('/expenses');

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/auth/me']);

    type('Username', ' anica ');
    type('Password', 'password');
    click('Log in');

    expect(await screen.findByRole('heading', { name: 'Expenses' })).toBeInTheDocument();
    expect(await screen.findByText('Seeds')).toBeInTheDocument();
    expect(screen.getByText('anica')).toBeInTheDocument();
    expect(requestsTo('/api/auth/login')[0]?.[1]?.body).toBe(
      JSON.stringify({ username: 'anica', password: 'password' }),
    );
  });

  it('shows a failed login until the input changes', async () => {
    server.signIn = () => new Response(null, { status: 401 });
    renderApp('/login');
    await screen.findByRole('heading', { name: 'Log in' });

    click('Log in');
    expect(screen.getByText('Enter a username.')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toHaveFocus();
    expect(requestsTo('/api/auth/login')).toEqual([]);

    type('Username', 'anica');
    type('Password', 'wrong');
    click('Log in');
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong username or password.');

    type('Password', 'better');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('registers a user after validating the input', async () => {
    renderApp('/login');
    fireEvent.click(await screen.findByRole('link', { name: 'Create one' }));
    expect(screen.getByRole('heading', { name: 'Create an account' })).toBeInTheDocument();

    type('Username', 'a b');
    type('Password', 'short');
    click('Create account');
    expect(screen.getByText(/^Use 3 to 32 letters/)).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(screen.getByText('The passwords do not match.')).toBeInTheDocument();
    expect(requestsTo('/api/auth/register')).toEqual([]);

    type('Username', 'anica');
    type('Password', 'password');
    type('Repeat password', 'password');
    server.signIn = () => new Response(null, { status: 409 });
    click('Create account');
    expect(await screen.findByText('This username is taken.')).toBeInTheDocument();

    type('Username', 'anica2');
    server.signIn = () => Response.json(anica, { status: 201 });
    click('Create account');
    expect(await screen.findByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(requestsTo('/api/auth/register')[1]?.[1]?.body).toBe(
      JSON.stringify({ username: 'anica2', password: 'password', language: 'en' }),
    );
  });

  it('logs out and does not show the old data to the next user', async () => {
    server.user = anica;
    renderApp('/expenses');
    await screen.findByText('Seeds');

    click('Log out');
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();

    type('Username', 'other');
    type('Password', 'password');
    click('Log in');
    expect(await screen.findByRole('heading', { name: 'Expenses' })).toBeInTheDocument();
    expect(screen.queryByText('Seeds')).not.toBeInTheDocument();
    expect(await screen.findByText('Seeds')).toBeInTheDocument();
  });

  it('opens the login page when the session has expired', async () => {
    server.user = anica;
    renderApp('/');
    const link = await screen.findByRole('link', { name: 'Expenses' });

    server.user = null;
    fireEvent.click(link);

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });
});
