<script setup>
import { ref, onMounted, onUpdated, onUnmounted } from 'vue';
import { log, subscribe } from '../../lib/lifecycle';
const props = defineProps(['step']);
const count = ref(0);
let stop;
log('Vue', 'init', '<script setup>');
onMounted(() => { log('Vue', 'mount', 'onMounted'); stop = subscribe('Vue'); });
onUpdated(() => log('Vue', 'update', 'onUpdated'));
onUnmounted(() => stop());
</script>
<template><button @click="count += props.step">Count {{ count }} (+{{ step }})</button></template>
