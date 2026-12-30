import { createSignal, createEffect, on, onMount, onCleanup, Show } from 'solid-js';
import { log, subscribe } from '../../lib/lifecycle';
const fw = 'Solid';

function Child(props) {
  log(fw, 'init', 'component body (runs once)');
  const [count, setCount] = createSignal(0);
  onMount(() => { log(fw, 'mount', 'onMount'); onCleanup(subscribe(fw)); });
  createEffect(on(() => [count(), props.step],
    ([c, s]) => log(fw, 'update', `createEffect ${c}/${s}`), { defer: true }));
  return <button onClick={() => setCount(count() + props.step)}>Count {count()} (+{props.step})</button>;
}

export default function Demo() {
  const [show, setShow] = createSignal(true);
  const [step, setStep] = createSignal(1);
  return (
    <div>
      <Show when={show()}><Child step={step()} /></Show>
      <button onClick={() => setStep(step() + 1)}>Change prop</button>
      <button onClick={() => setShow(!show())}>{show() ? 'Unmount' : 'Mount'}</button>
    </div>
  );
}
