// ينسخ ملفات اللعبة من المجلد الرئيسي إلى www عشان تنحط داخل التطبيق
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'www');
const KEEP = ['index.html', 'gallery.html', 'logos.js', 'app-bridge.js', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'manifest.webmanifest', 'online', 'icons', 'flags', 'bank'];
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const f of KEEP) {
  const src = path.join(ROOT, f);
  if (!fs.existsSync(src)) { console.log('ما لقيت', f); continue }
  fs.cpSync(src, path.join(OUT, f), { recursive: true });
}
console.log('تم نسخ ملفات اللعبة إلى www');
