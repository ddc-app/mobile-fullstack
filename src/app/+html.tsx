import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * Web-only HTML shell for the static export.
 * The gradient backdrop shows around the centered app frame on wide screens
 * (see WebFrame in _layout.tsx).
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>shadow360</title>
        <meta
          name="description"
          content="shadow360, your path to a healthcare career starts here. Learn, shadow real professionals, and build your portfolio."
        />
        <meta name="theme-color" content="#1E3A8A" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const pageCss = `
html, body, #root {
  height: 100%;
  width: 100%;
}
body {
  background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #3b82f6 100%);
  background-attachment: fixed;
  overflow: hidden;
}
`;
