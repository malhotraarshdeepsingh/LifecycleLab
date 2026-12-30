<script>
  import { onMount } from 'svelte';
  import { log, subscribe } from '../../lib/lifecycle';
  let { step } = $props();
  let count = $state(0);
  let first = true;
  log('Svelte', 'init', '<script> body');
  onMount(() => { log('Svelte', 'mount', 'onMount'); return subscribe('Svelte'); });
  $effect(() => {
    const now = `${count}/${step}`;
    if (!first) log('Svelte', 'update', `$effect ${now}`);
    first = false;
  });
</script>
<button onclick={() => (count += step)}>Count {count} (+{step})</button>
