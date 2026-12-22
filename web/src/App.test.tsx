import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.tsx';
import { signedInClient } from './test/queryClient.ts';

function stubViewport({ mobile }: { mobile: boolean }) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: mobile, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

function renderApp(path = '/') {
  render(
    <QueryClientProvider client={signedInClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function getSidebar() {
  return document.querySelector('[data-slot="sidebar"]');
}

describe('App', () => {
  beforeEach(() => {
    stubViewport({ mobile: false });
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        // The dashboard's statistics stay loading, these tests are about the layout.
        url.startsWith('/api/stats')
          ? new Promise<Response>(() => undefined)
          : Promise.resolve(
              Response.json(
                url === '/api/health' ? { status: 'ok', uptime: 1 } : { rows: [], total: 0 },
              ),
            ),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.cookie = 'sidebar_state=; path=/; max-age=0';
  });

  it('navigates from the sidebar and updates the breadcrumbs', () => {
    renderApp();
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    const breadcrumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));

    expect(nav.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');

    fireEvent.click(nav.getByRole('link', { name: 'Expenses' }));

    expect(screen.getByRole('heading', { name: 'Expenses' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Expenses' })).toHaveAttribute('aria-current', 'page');
    expect(breadcrumbs.getByText('Expenses')).toHaveAttribute('aria-current', 'page');
    expect(breadcrumbs.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
  });

  it('collapses the sidebar and remembers it', () => {
    renderApp();
    expect(getSidebar()).toHaveAttribute('data-state', 'expanded');

    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));

    expect(getSidebar()).toHaveAttribute('data-state', 'collapsed');
    expect(document.cookie).toContain('sidebar_state=false');
  });

  it('opens the sidebar as a dialog on mobile and closes it after navigation', async () => {
    stubViewport({ mobile: true });
    renderApp();
    expect(getSidebar()).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Sidebar' });
    fireEvent.click(within(dialog).getByRole('link', { name: 'Expenses' }));

    expect(await screen.findByRole('heading', { name: 'Expenses' })).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
