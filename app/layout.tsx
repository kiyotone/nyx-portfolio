import type { Metadata, Viewport } from 'next';
import '@fontsource/grenze-gotisch/latin-600.css';
import '@fontsource/grenze-gotisch/latin-700.css';
import '@fontsource/alegreya/latin-400.css';
import '@fontsource/alegreya/latin-400-italic.css';
import '@fontsource/alegreya/latin-500.css';
import '@fontsource/alegreya/latin-700.css';
import '@fontsource/alegreya-sc/latin-400.css';
import '@fontsource/alegreya-sc/latin-700.css';
import '@fontsource/atkinson-hyperlegible-mono/400.css';
import './globals.css';

/* Public origin, used only to make the Open Graph image URL absolute. */
/* `||`, not `??`: CI passes unset variables through as empty strings. */
const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://kirtankunwar.com.np');
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

const DESCRIPTION =
  'Kirtan Kunwar, software engineer in Kathmandu: C++ engines and renderers, a rendering paper, and identity systems for a national health platform.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'Kirtan Kunwar',
  description: DESCRIPTION,
  applicationName: 'Kirtan Kunwar',
  authors: [{ name: 'Kirtan Kunwar' }],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    url: `${BASE}/`,
    siteName: 'Kirtan Kunwar',
    title: 'Kirtan Kunwar',
    description: DESCRIPTION,
    images: [{ url: `${BASE}/og.png`, width: 1200, height: 630, alt: 'Kirtan Kunwar, software engineer' }],
  },
  twitter: { card: 'summary_large_image', title: 'Kirtan Kunwar', description: DESCRIPTION, images: [`${BASE}/og.png`] },
};

export const viewport: Viewport = {
  themeColor: '#0a090d',
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" id="top" suppressHydrationWarning>
      <head>
        {/* Before first paint: restore the saved theme (else night in the crypt), and opt in to motion only with JS and no reduced-motion preference. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(d){try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.dataset.theme=t;else d.dataset.theme='dark'}catch(e){}if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion')})(document.documentElement)",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
