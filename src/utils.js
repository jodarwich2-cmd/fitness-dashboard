export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function useLocalStorageState(key, initial) {
  const [state, setState] = React.useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  React.useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }, [key, state]);
  return [state, setState];
}

export function cn(...args) {
  return args.filter(Boolean).join(" ");
}
