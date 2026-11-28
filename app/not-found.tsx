import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Under construction",
};

/**
 * Fallback for requests outside a locale segment. The localized version lives
 * at `app/[locale]/not-found.tsx`; this one has to supply its own document
 * because there is no root layout.
 */
export default function RootNotFound() {
  return (
    <html lang="en">
      <body>
        <style>{`
          :root {
            color-scheme: light dark;
            --page-bg: #faf8f4;
            --page-fg: #1c1917;
            --page-muted: #78716c;
            --page-card: #ffffff;
            --page-border: #e7e2da;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --page-bg: #161412;
              --page-fg: #f5f2ec;
              --page-muted: #a8a29e;
              --page-card: #211e1b;
              --page-border: #34302b;
            }
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 2rem;
            background: var(--page-bg);
            color: var(--page-fg);
            font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
          }
          main {
            width: 100%;
            max-width: 28rem;
            padding: 2.5rem 2rem;
            border: 1px solid var(--page-border);
            border-radius: 1rem;
            background: var(--page-card);
            text-align: center;
          }
          .icon {
            display: grid;
            place-items: center;
            width: 4rem;
            height: 4rem;
            margin: 0 auto 1.5rem;
            border-radius: 1rem;
            background: rgba(185, 90, 58, 0.1);
            color: #b95a3a;
          }
          .eyebrow {
            margin: 0;
            color: #b95a3a;
            font-size: 0.75rem;
            font-weight: 600;
            letter-spacing: 0.08em;
            text-transform: uppercase;
          }
          h1 {
            margin: 0.5rem 0 0;
            font-size: clamp(1.75rem, 5vw, 2.25rem);
            line-height: 1.1;
          }
          p {
            margin: 0.75rem 0 0;
            color: var(--page-muted);
            line-height: 1.6;
          }
          a {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            height: 2.75rem;
            margin-top: 2rem;
            padding: 0 1.25rem;
            border-radius: 0.5rem;
            background: #b95a3a;
            color: #ffffff;
            font-size: 0.875rem;
            font-weight: 500;
            text-decoration: none;
          }
          a:hover { opacity: 0.9; }
        `}</style>

        <main>
          <div className="icon" aria-hidden>
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="6" width="20" height="8" rx="1" />
              <path d="M17 14v7M7 14v7M17 3v3M7 3v3M10 14 2.3 6.3M14 6l7.7 7.7M8 6l8 8" />
            </svg>
          </div>
          <p className="eyebrow">404</p>
          <h1>Under construction</h1>
          <p>This page isn&apos;t ready yet. We&apos;re working on it.</p>
          <Link href="/">Back to home</Link>
        </main>
      </body>
    </html>
  );
}
