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
  window.KH_BLOCK=APP?['أندية كرة القدم', 'المنتخبات', 'الدوريات والبطولات', 'الجهات الحكومية', 'الألعاب', 'الترفيه والموسيقى']:[];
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
  // زر الرجوع في الجوال: يضغط زر الرجوع اللي في الصفحة، وإذا ما فيه يرجع للرئيسية أو يقفل التطبيق
  if(P.App)P.App.addListener('backButton',function(){
    var b=document.querySelector('button.back, a.back, #bk, #bh');
    if(b&&b.offsetParent!==null){b.click();return}
    var onHub=/\/index\.html$|\/$/.test(location.pathname)&&!/online/.test(location.pathname)&&(!location.hash||location.hash==='#');
    if(onHub){P.App.exitApp();return}
    location.href=/online/.test(location.pathname)?'../index.html':'index.html';
  });
})();
