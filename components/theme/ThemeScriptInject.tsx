import Script from 'next/script';

export function ThemeScriptInject() {
  const scriptContent = `
    (function() {
      try {
        var raw = localStorage.getItem('mermaid-theme-storage');
        var theme = 'dark';
        if (raw) {
          var parsed = JSON.parse(raw);
          var saved = parsed && parsed.state && parsed.state.theme;
          if (saved === 'light' || saved === 'arctic' || saved === 'monochrome') {
            theme = 'light';
          }
        }
        document.documentElement.setAttribute('data-theme', theme);
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'dark');
      }
    })();
  `;

  return (
    <Script id="theme-initializer" strategy="beforeInteractive">
      {scriptContent}
    </Script>
  );
}
