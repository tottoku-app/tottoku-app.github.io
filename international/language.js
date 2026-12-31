'use strict';
const picker=document.getElementById('language');
for(const code of Object.keys(helpCopy)){
  let name=code;
  try{name=new Intl.DisplayNames([code],{type:'language'}).of(code)}catch{}
  picker.add(new Option(name,code));
}
const faq=document.getElementById('faq');
const englishFaq=[...faq.childNodes];
let revision=0;
async function showFaq(code){
  const request=++revision;
  faq.replaceChildren(...englishFaq);
  faq.lang='en';
  faq.dir='ltr';
  faq.open=code.startsWith('en');
  if(faq.open||code==='ja')return;
  try{
    const response=await fetch('faq/'+code+'.json');
    if(!response.ok)return;
    const {summary,items}=await response.json();
    if(request!==revision||!Array.isArray(items)||items.length!==9)return;
    const valid=s=>typeof s==='string'&&s.trim()&&!/[{}<>]/.test(s);
    if(!valid(summary))return;
    function element(tag,text){
      const node=document.createElement(tag);
      node.textContent=text;
      return node;
    }
    const nodes=[element('summary',summary)];
    for(const [i,pair] of items.entries()){
      if(!Array.isArray(pair)||pair.length!==2)return;
      const [question,answer]=pair;
      if(!valid(question)||typeof answer!=='string')return;
      const marker=i===5?/\{refund\}/:i===8?/\{preview:([^{}<>]+)\}/:null;
      const match=marker&&marker.exec(answer);
      if(marker&&!match||!valid(marker?answer.replace(marker,'link'):answer))return;
      const p=element('p',answer);
      if(match){
        const label=match[1]??'reportaproblem.apple.com';
        if(!valid(label))return;
        const link=element('a',label);
        link.setAttribute('href',i===5?'https://reportaproblem.apple.com':'../app/');
        p.textContent=answer.slice(0,match.index);
        p.append(link,answer.slice(match.index+match[0].length));
      }
      nodes.push(element('h2',question),p);
    }
    faq.lang=code;
    faq.dir=document.documentElement.dir;
    faq.replaceChildren(...nodes);
  }catch{
    // The original English FAQ remains available offline.
  }
}
function render(code){
  const t=helpCopy[code];
  document.documentElement.lang=code;
  document.documentElement.dir=/^(ar|he|ur)/.test(code)?'rtl':'ltr';
  document.title='Tottoku · '+t.title;
  for(const [key,value] of Object.entries(t))document.getElementById(key).textContent=value;
  picker.value=code;
  picker.hidden=false;
  showFaq(code);
}
picker.onchange=()=>{render(picker.value);history.replaceState(null,'','?lang='+encodeURIComponent(picker.value))};
const wanted=new URLSearchParams(location.search).get('lang')||navigator.language||'en-US';
render(resolveHelpLocale(wanted,Object.keys(helpCopy)));
