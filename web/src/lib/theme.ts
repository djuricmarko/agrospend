/** Keeps shadcn's `.dark` class on the root element in step with the system color scheme. */
export function followSystemTheme() {
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => document.documentElement.classList.toggle('dark', query.matches);

  apply();
  query.addEventListener('change', apply);
}
