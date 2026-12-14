/* جسر التطبيق: يشتغل داخل تطبيق الجوال بس (Capacitor)، وفي الموقع ما يسوي شي */
(function(){
  // إعدادات اللاعب (الاهتزاز) محفوظة في جهازه
  window.khSettings=function(){try{return Object.assign({vib:true},JSON.parse(localStorage.getItem('kh-set')||'{}'))}catch(e){return{vib:true}}};
  window.khSetSetting=function(k,v){var s=window.khSettings();s[k]=v;try{localStorage.setItem('kh-set',JSON.stringify(s))}catch(e){}};
  var C=window.Capacitor;
  var APP=!!(C&&C.isNativePlatform&&C.isNativePlatform());
  window.KH_APP=APP;
  // داخل التطبيق: البنك وصوره تنجاب من الموقع عشان الأسئلة الجديدة تطلع بدون تحديث التطبيق
  window.KH_WEB=APP?'https://g3o0osy.github.io/guess-the-name/':'';
  window.khBuzz=function(){};
  // فئات مخفية مؤقتًا في التطبيق لين ينقبل في المتجر (بعدها ترجع كلها)
  window.KH_BLOCK=APP?['أندية كرة القدم', 'المنتخبات', 'الدوريات والبطولات', 'الجهات الحكومية', 'الألعاب', 'الترفيه والموسيقى', 'بوسترات ألعاب']:[];
  // فئات مخفية في الموقع والتطبيق لين تكتمل
  window.KH_HIDE=['الأنمي','أجهزة الألعاب'];
  // فئات تطلع في المعرض بس (مخفية من اللعب)
  window.KH_GALLERY_ONLY=['أجهزة الألعاب'];
  if(!APP)return;
  document.documentElement.classList.add('in-app');
  // داخل التطبيق ما فيه فتح تلقائي لـ index.html، فنكمّل الرابط بأنفسنا
  var fixUrl=function(h){var m=h.match(/^([^#?]*)([?#].*)?$/);if(!m||/^(https?:|mailto:|tel:|#)/.test(h))return h;var p=m[1];if(p===''||p==='.'||/\/$/.test(p))p=(p===''||p==='.'?'./':p)+'index.html';return p+(m[2]||'')};
  window.khGo=function(h){location.href=fixUrl(h)};
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');var f=fixUrl(h);if(f!==h){e.preventDefault();location.href=f}},true);
  var P=C.Plugins||{};
  try{if(P.StatusBar){P.StatusBar.setBackgroundColor({color:'#6e1230'});P.StatusBar.setStyle({style:'DARK'})}}catch(e){}
  addEventListener('load',function(){try{P.SplashScreen&&P.SplashScreen.hide()}catch(e){}});
  // اهتزاز خفيف لما الجواب صح
  window.khBuzz=function(){try{if(window.khSettings&&!window.khSettings().vib)return;if(P.Haptics)P.Haptics.impact({style:'MEDIUM'});else if(navigator.vibrate)navigator.vibrate(30)}catch(e){}};
  // رابط خمّن في قوقل بلاي (للتقييم والمشاركة)
  var STORE='https://play.google.com/store/apps/details?id=com.g3o0osy.khammin';
  // قيّم خمّن: يفتح صفحة اللعبة في قوقل بلاي
  window.khRate=function(){location.href=STORE};
  // شارك خمّن: يفتح قائمة المشاركة حقت الجوال، وإذا ما توفرت ينسخ الرابط
  window.khShare=function(done){
    var t='جرّب خمّن: تطلع لك صورة شعار أو علم وأنت تخمّن اسمه، العبها مع أصدقائك';
    if(P.Share){P.Share.share({title:'خمّن',text:t,url:STORE,dialogTitle:'شارك خمّن'}).catch(function(){});return}
    try{navigator.clipboard.writeText(t+'\n'+STORE).then(function(){done&&done('انتسخ رابط خمّن، الصقه لأصدقائك')})}catch(e){}
  };
  // نافذة تأكيد الخروج لما يضغط رجوع في الشاشة الرئيسية
  var css=document.createElement('style');
  css.textContent='.kh-ex{position:fixed;inset:0;z-index:50;background:#1a0410cc;display:flex;align-items:center;justify-content:center;padding:20px}'
   +'.kh-ex>div{background:#9b1b3f;border:4px solid #2a0613;border-radius:22px;box-shadow:inset 0 -6px 0 #73112c,0 8px 0 #2a061388;padding:22px 18px 20px;max-width:340px;width:100%;text-align:center;font-family:Cairo,sans-serif}'
   +'.kh-ex b{display:block;font:400 28px Lalezar,Cairo,sans-serif;color:#ffd21f;-webkit-text-stroke:5px #2a0613;paint-order:stroke fill;text-shadow:0 3px 0 #2a0613;margin-bottom:6px}'
   +'.kh-ex p{color:#fbe7ec;font-weight:700;margin:0 0 18px}'
   +'.kh-ex .row{justify-content:center}.kh-ex .btn{flex:1}';
  (document.head||document.documentElement).appendChild(css);
  window.khAskExit=function(){
    if(document.querySelector('.kh-ex'))return;
    var o=document.createElement('div');o.className='kh-ex';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    o.innerHTML='<div><b>تبي تطلع؟</b><p>بتقفل خمّن، تقدر ترجع له أي وقت</p><div class="row"><button class="btn" id="kx-n">خلني ألعب</button><button class="btn ghost" id="kx-y">اطلع</button></div></div>';
    document.body.appendChild(o);
    o.querySelector('#kx-n').onclick=function(){o.remove()};
    o.querySelector('#kx-y').onclick=function(){try{P.App.exitApp()}catch(e){}};
    o.onclick=function(e){if(e.target===o)o.remove()};
  };
  // زر الرجوع في الجوال: يضغط زر الرجوع اللي في الصفحة، وإذا ما فيه يرجع للرئيسية أو يقفل التطبيق
  if(P.App)P.App.addListener('backButton',function(){
    var ex=document.querySelector('.kh-ex');if(ex){ex.remove();return}
    var b=document.querySelector('button.back, a.back, #bk, #bh');
    if(b&&b.offsetParent!==null){b.click();return}
    var onHub=/\/index\.html$|\/$/.test(location.pathname)&&!/online/.test(location.pathname)&&(!location.hash||location.hash==='#');
    if(onHub){window.khAskExit();return}
    location.href=/online/.test(location.pathname)?'../index.html':'index.html';
  });
})();
