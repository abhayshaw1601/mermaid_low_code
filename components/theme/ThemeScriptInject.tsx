import Script from 'next/script';

export function ThemeScriptInject() {
  const scriptContent = `
    (function() {
      try {
        localStorage.removeItem('mermaid-theme-storage');
        var raw = localStorage.getItem('mermaid-theme-v2');
        var theme = 'dark';
        if (raw) {
          var parsed = JSON.parse(raw);
          var saved = parsed && parsed.state && parsed.state.theme;
          if (saved === 'light') {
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
