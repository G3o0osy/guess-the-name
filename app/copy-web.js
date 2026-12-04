// ينسخ ملفات اللعبة من المجلد الرئيسي إلى www عشان تنحط داخل التطبيق
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'www');
const KEEP = ['index.html', 'gallery.html', 'privacy.html', 'logos.js', 'app-bridge.js', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'manifest.webmanifest', 'online', 'icons', 'flags', 'bank'];
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const f of KEEP) {
  const src = path.join(ROOT, f);
  if (!fs.existsSync(src)) { console.log('ما لقيت', f); continue }
  fs.cpSync(src, path.join(OUT, f), { recursive: true });
}
// فئات مخفية مؤقتًا في التطبيق لين ينقبل في المتجر، وبعدها ترجع كلها (تبقى في الموقع)
const BLOCK = new Set(['أندية كرة القدم', 'المنتخبات', 'الدوريات والبطولات', 'الجهات الحكومية', 'الألعاب', 'الترفيه والموسيقى']);
const lf = path.join(OUT, 'logos.js'), raw = fs.readFileSync(lf, 'utf8');
const all = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
const kept = all.filter(o => !BLOCK.has(o.c));
fs.writeFileSync(lf, 'const BUILT=' + JSON.stringify(kept) + ';');
console.log('الصور في التطبيق:', kept.length, 'من', all.length);
console.log('تم نسخ ملفات اللعبة إلى www');
