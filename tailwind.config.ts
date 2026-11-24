import type { Config } from 'tailwindcss';

/* Tailwind supplies the reset only. Colours and type are custom properties in
   app/globals.css, so there is one source of truth for the palette. */
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
} satisfies Config;
