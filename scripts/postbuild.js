const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.warn('[postbuild] dist/index.html not found, skipping PWA injection');
  process.exit(0);
}

let html = fs.readFileSync(indexHtmlPath, 'utf8');

const tags = [
  '<link rel="manifest" href="/manifest.json">',
  '<meta name="theme-color" content="#0EA5E9">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="Card Night">',
  '<link rel="apple-touch-icon" href="/icons/icon-192.png">',
];

const swScript = `<script>
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js').catch(function() {});
  });
}
</script>`;

if (!html.includes('rel="manifest"')) {
  html = html.replace('</head>', tags.join('\n') + '\n</head>');
}

if (!html.includes('serviceWorker')) {
  html = html.replace('</body>', swScript + '\n</body>');
}

fs.writeFileSync(indexHtmlPath, html, 'utf8');
console.log('[postbuild] Injected PWA manifest + service worker into index.html');
