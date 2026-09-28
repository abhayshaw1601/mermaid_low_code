import Script from 'next/script';

export function ThemeScriptInject() {
  const scriptContent = `
    (function() {
      try {
        var raw = localStorage.getItem('mermaid-theme-storage');
        var theme = 'dark-tech';
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.state && parsed.state.theme) {
            theme = parsed.state.theme;
          }
        }
        document.documentElement.setAttribute('data-theme', theme);
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'dark-tech');
      }
    })();
  `;

  return (
    <Script id="theme-initializer" strategy="beforeInteractive">
      {scriptContent}
    </Script>
  );
}
