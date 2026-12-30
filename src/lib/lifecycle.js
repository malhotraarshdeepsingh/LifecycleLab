const browser = typeof window !== 'undefined';
let live = 0;

export function log(fw, phase, hook) {
  if (!browser) return;
  const entry = { fw, phase, hook, live };
  (window.__lc ||= []).push(entry);
  window.dispatchEvent(new CustomEvent('lc'));
}

// A timer + listener every demo must release on unmount.
export function subscribe(fw) {
  if (!browser) return () => {};
  const id = setInterval(() => {}, 1000);
  const onResize = () => {};
  window.addEventListener('resize', onResize);
  live++;
  log(fw, 'mount', 'timer + listener started');
  return () => {
    clearInterval(id);
    window.removeEventListener('resize', onResize);
    live--;
    log(fw, 'unmount', 'timer + listener cleared');
  };
}
