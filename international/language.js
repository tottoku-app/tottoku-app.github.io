'use strict';
const picker=document.getElementById('language');
for(const code of Object.keys(helpCopy)){
  let name=code;
  try{name=new Intl.DisplayNames([code],{type:'language'}).of(code)}catch{}
  picker.add(new Option(name,code));
}
function render(code){
  const t=helpCopy[code];
  document.documentElement.lang=code;
  document.documentElement.dir=/^(ar|he|ur)/.test(code)?'rtl':'ltr';
  document.title='Tottoku · '+t.title;
  for(const [key,value] of Object.entries(t))document.getElementById(key).textContent=value;
  picker.value=code;
  picker.hidden=false;
  document.getElementById('faq').open=code.startsWith('en');
}
picker.onchange=()=>{render(picker.value);history.replaceState(null,'','?lang='+encodeURIComponent(picker.value))};
const wanted=new URLSearchParams(location.search).get('lang')||navigator.language||'en-US';
render(resolveHelpLocale(wanted,Object.keys(helpCopy)));
