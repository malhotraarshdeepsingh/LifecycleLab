import { useState, useEffect } from 'react';
import { log, subscribe } from '../../lib/lifecycle';
const fw = 'React';

function Child({ step }) {
  const [count, setCount] = useState(() => { log(fw, 'init', 'useState initializer'); return 0; });

  useEffect(() => {
    log(fw, 'mount', 'useEffect([])');
    return subscribe(fw);
  }, []);

  useEffect(() => {
    if (count || step > 1) log(fw, 'update', `useEffect([count, step]) ${count}/${step}`);
  }, [count, step]);

  return <button onClick={() => setCount(count + step)}>Count {count} (+{step})</button>;
}

export default function Demo() {
  const [show, setShow] = useState(true);
  const [step, setStep] = useState(1);
  return (
    <div>
      {show && <Child step={step} />}
      <button onClick={() => setStep(step + 1)}>Change prop</button>
      <button onClick={() => setShow(!show)}>{show ? 'Unmount' : 'Mount'}</button>
    </div>
  );
}
