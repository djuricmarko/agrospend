import { useHealth } from './useHealth.ts';

export function HealthStatus() {
  const { data, isPending, isError } = useHealth();

  if (isPending) {
    return <p role="status">Checking server…</p>;
  }

  if (isError) {
    return <p role="alert">Server is unreachable.</p>;
  }

  return <p role="status">Server status: {data.status}</p>;
}
