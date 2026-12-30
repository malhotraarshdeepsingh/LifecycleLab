import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import preact from '@astrojs/preact';
import solid from '@astrojs/solid-js';
import vue from '@astrojs/vue';
import svelte from '@astrojs/svelte';
import alpine from '@astrojs/alpinejs';
import angular from '@analogjs/astro-angular';

export default defineConfig({
  integrations: [
    react({ include: ['**/react/*'] }),
    preact({ include: ['**/preact/*'] }),
    solid({ include: ['**/solid/*'] }),
    vue(), svelte(), angular(),
    alpine({ entrypoint: '/src/components/alpine/setup.js' }),
  ],
});
