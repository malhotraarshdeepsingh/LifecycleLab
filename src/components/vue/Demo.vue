<script setup>
import { ref } from 'vue';
import Child from './Child.vue';
const show = ref(true), step = ref(1);
</script>
<template>
  <div>
    <Child v-if="show" :step="step" />
    <button @click="step++">Change prop</button>
    <button @click="show = !show">{{ show ? 'Unmount' : 'Mount' }}</button>
  </div>
</template>
