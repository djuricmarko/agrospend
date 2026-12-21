import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HealthStatus } from './HealthStatus.tsx';

function renderHealthStatus() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  render(
    <QueryClientProvider client={queryClient}>
      <HealthStatus />
    </QueryClientProvider>,
  );
}

function stubFetch(response: Response) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
}

describe('HealthStatus', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the server status', async () => {
    stubFetch(Response.json({ status: 'ok', uptime: 1 }));

    renderHealthStatus();

    expect(await screen.findByText('Server status: ok')).toBeInTheDocument();
  });

  it('shows an error when the request fails', async () => {
    stubFetch(new Response(null, { status: 500 }));

    renderHealthStatus();

    expect(await screen.findByRole('alert')).toHaveTextContent('Server is unreachable.');
  });
});
