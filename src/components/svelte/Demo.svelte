<script>
  import Child from './Child.svelte';
  let show = $state(true), step = $state(1);
</script>
<div>
  {#if show}<Child {step} />{/if}
  <button onclick={() => step++}>Change prop</button>
  <button onclick={() => (show = !show)}>{show ? 'Unmount' : 'Mount'}</button>
</div>
