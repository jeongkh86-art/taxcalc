(async function(){
const P=new URLSearchParams(location.search),F=(P.get('f')||'yangdo').split(','),N=+(P.get('n')||400),WS=(P.get('w')||'360').split(',').map(Number),SEED=+(P.get('s')||1),Z=+(P.get('z')||1),FIND=P.get('find')||'',HH=+(P.get('h')||780),VER=P.get('v')||Date.now(),OFFMS=+(P.get('ms')||0),MINP=+(P.get('min')||1),KIND=P.get('k')||'',WAL=P.get('wal')||'';
const $=id=>document.getElementById(id),st=$('st'),out=$('out'),fr=$('fr');const wait=ms=>new Promise(r=>setTimeout(r,ms));
let sd=SEED*7919+13;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
const cv=document.createElement('canvas').getContext('2d');
const BAD=/엑셀|PDF|PPT|받기|인쇄|저장|파일|로그인|새 창|복사|화면 배율|작게 보기|분석 시작|찾기|조회|검색|불러오기|올리기|원문|보고서 만|내보내기|워드/;
const sel=e=>{if(!e||e.nodeType!==1)return'';const c=(typeof e.className==='string'?e.className:(e.className&&e.className.baseVal)||'').trim().split(/\s+/).filter(x=>x&&!/^(on|ok|ng|hi|c)$/.test(x)).slice(0,2).join('.');return e.tagName.toLowerCase()+(e.id&&!/\d/.test(e.id)?'#'+e.id:'')+(c?'.'+c:'')};
const ALL={};let states=0,stepsT=0,Q=new Set(),O=new Set();
function rec(pg,kind,e,box,txt,px,w){const k=pg+'|'+kind+'|'+sel(e)+' < '+sel(box);const a=ALL[k]=ALL[k]||{n:0,t:{},w:{}};a.n++;a.w[w]=1;txt=(txt||'').replace(/\s+/g,' ').trim().slice(0,90);const o=a.t[txt];if(!o||px>o)a.t[txt]=Math.round(px*10)/10}
function measure(win,pg,W){const d=win.document,b=d.body;if(!b)return;states++;const CS=new Map(),cs=e=>{let s=CS.get(e);if(!s){s=win.getComputedStyle(e);CS.set(e,s)}return s};const BR=new Map(),br=e=>{let s=BR.get(e);if(!s){s=e.getBoundingClientRect();BR.set(e,s)}return s};
 const vw=d.documentElement.clientWidth;if(d.documentElement.scrollWidth>win.innerWidth+1)rec(pg,'PAGE',d.documentElement,null,'문서 폭 '+d.documentElement.scrollWidth,d.documentElement.scrollWidth-win.innerWidth,W);
 const tw=d.createTreeWalker(b,4),rg=d.createRange(),leaf=[];let n;
 while(n=tw.nextNode()){if(!/\S/.test(n.data))continue;const e=n.parentElement;if(!e||/^(SCRIPT|STYLE|OPTION|NOSCRIPT|TITLE|TEXTAREA)$/i.test(e.tagName))continue;if(!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;
  rg.selectNodeContents(n);const rs=[...rg.getClientRects()].filter(r=>r.width>0.5);if(!rs.length)continue;let l=1e9,r=-1e9,t=1e9,bt=-1e9;for(const x of rs){l=Math.min(l,x.left);r=Math.max(r,x.right);t=Math.min(t,x.top);bt=Math.max(bt,x.bottom)}
  let abs=false,fix=false,skip=false,hit=false,btn=null,scr=false;
  for(let a=e;a&&a!==b;a=a.parentElement){const s=cs(a),ar=br(a);if((ar.width<=2||ar.height<=2)&&s.overflow!=='visible'){skip=true;break}if(s.clip&&s.clip!=='auto'&&s.position==='absolute'){skip=true;break}
   if(!btn&&/^(BUTTON|TH|TD|SUMMARY|LABEL|H1|H2|H3|H4)$/.test(a.tagName))btn=a;
   const sx=/auto|scroll/.test(s.overflowX),sy=/auto|scroll/.test(s.overflowY);
   if(!hit&&!abs){const hid=s.overflowX==='hidden'||s.overflowX==='clip'||/^svg$/i.test(a.tagName);const box=hid||sx||parseFloat(s.borderLeftWidth)>0||(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent')||s.backgroundImage!=='none'||/^(BUTTON|TD|TH)$/.test(a.tagName);
    if(sx&&a.scrollWidth>a.clientWidth+1){rec(pg,'SCROLLX',a,a.parentElement,a.textContent,a.scrollWidth-a.clientWidth,W);scr=true;hit=true}
    else if(box&&s.display!=='inline'){const ox=Math.max(ar.left-l,r-ar.right);if(ox>MINP){rec(pg,'X',e,a,n.data,ox,W);hit=true}else{const oy=Math.max(ar.top-t,bt-ar.bottom);if(oy>3&&!sy){rec(pg,'Y',e,a,n.data,oy,W);hit=true}
      else if(a.tagName==='BUTTON'&&!hit){const g=Math.min(l-ar.left,ar.right-r);if(g<3)rec(pg,'TIGHT',e,a,a.textContent,3-g,W)}}}}
   if(s.position==='fixed'||s.position==='sticky')fix=true;if(s.position==='absolute'||s.position==='fixed')abs=true;if(sy&&a.scrollHeight>a.clientHeight+1)fix=true}
  if(skip)continue;
  if(!scr&&(r>vw+1||l<-1)&&!hit)rec(pg,'VP',e,null,n.data,Math.max(r-vw,-l),W);
  if(btn&&rs.length>1){const m=n.data.matchAll(/\S+/g);for(const x of m){if(x[0].length<2)continue;rg.setStart(n,x.index);rg.setEnd(n,x.index+x[0].length);const q=rg.getClientRects();let tp=null,brk=false;for(const y of q){if(y.width<0.5)continue;if(tp!==null&&Math.abs(y.top-tp)>4)brk=true;tp=tp===null?y.top:tp}if(brk)rec(pg,'BRK',e,btn,x[0]+'  ← '+btn.textContent.replace(/\s+/g,' ').trim().slice(0,60),1,W)}}
  if(!fix)for(const x of rs)leaf.push({e,l:x.left,r:x.right,t:x.top,b:x.bottom,s:n.data})}
 for(const bt of d.querySelectorAll('button')){if(!bt.checkVisibility({visibilityProperty:true}))continue;rg.selectNodeContents(bt);const lines=new Set([...rg.getClientRects()].filter(r=>r.width>3&&r.height<60).map(r=>Math.round(r.top/8)));const lh=lines.size;if(!bt.querySelector('small,svg,span,br')&&lh>=3)rec(pg,'LINES',bt,bt.parentElement,bt.textContent,lh,W)}
 leaf.sort((a,b)=>a.t-b.t);for(let i=0;i<leaf.length;i++){const a=leaf[i];for(let j=i+1;j<leaf.length;j++){const c=leaf[j];if(c.t>a.b-2)break;if(a.e===c.e||a.e.contains(c.e)||c.e.contains(a.e))continue;const ox=Math.min(a.r,c.r)-Math.max(a.l,c.l),oy=Math.min(a.b,c.b)-Math.max(a.t,c.t);if(ox>2&&oy>0.38*Math.min(a.b-a.t,c.b-c.t)){const m=d.elementFromPoint?1:1;rec(pg,'OVER',a.e,c.e,a.s.trim().slice(0,40)+' × '+c.s.trim().slice(0,40),ox,W)}}}
 for(const i of d.querySelectorAll('input,select,textarea')){if(!i.checkVisibility({visibilityProperty:true}))continue;const s=cs(i);const av=i.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);if(av<=0)continue;cv.font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily;const ls=parseFloat(s.letterSpacing)||0,mw=x=>cv.measureText(x).width+ls*x.length;
  if(i.tagName==='SELECT'){const arrow=/none/.test(s.appearance||s.webkitAppearance)?0:18;for(const o of i.options){const w=mw(o.text)+arrow;if(w>av+1)rec(pg,o.selected?'SELNOW':'SEL',i,i.parentElement,o.text,w-av,W)}}
  else if(i.tagName==='INPUT'&&!/checkbox|radio|range|file|hidden|color|button|submit/.test(i.type)){if(i.value&&mw(i.value)>av+1)rec(pg,'INVAL',i,i.parentElement,i.value,mw(i.value)-av,W);else if(!i.value&&i.placeholder&&mw(i.placeholder)>av+1)rec(pg,'PH',i,i.parentElement,i.placeholder,mw(i.placeholder)-av,W)}}
}
function zoomCss(win){if(Z===1||win.__z)return;win.__z=1;for(const s of win.document.styleSheets){try{(function f(rs){for(const r of rs){if(r.cssRules&&r.cssRules.length)f(r.cssRules);if(!r.style)continue;for(const p of [...r.style]){if(p==='font-size'||/^--/.test(p)){const v=r.style.getPropertyValue(p);if(p==='font-size'||/fs|cap|body|font|h\d|-t\d|num/.test(p)){const q=v.replace(/([\d.]+)px/g,(m,a)=>(+a>=9&&+a<=48)?(a*Z).toFixed(2)+'px':m);if(q!==v)r.style.setProperty(p,q,r.style.getPropertyPriority(p))}}}}})(s.cssRules)}catch(e){}}}
const vis=e=>e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width>2;
function fill(win,q,c){const d=win.document;let any=false;for(const i of d.querySelectorAll('input')){if(/checkbox|radio|range|file|hidden|button|submit|color/.test(i.type)||i.readOnly||i.disabled||!vis(i))continue;const inW=i.closest('.pk-wi,.pk-wm,.pk-wm2,.pk-wst');if(i.value&&i.value!=='0'&&!inW&&rnd()>.12)continue;const wrap=i.closest('.pk-wm,.pk-wi,.uf,label,.fld,.sbz-in,.sbz-in2,td')||i.parentElement;const u=(wrap?wrap.textContent:'')+' '+(i.getAttribute('aria-label')||'')+' '+(i.placeholder||''),lb=q+u;let v;const dt=i.type==='date'||i.classList.contains('dm-date')||/2016\d{4}|날짜/.test(i.placeholder+(i.getAttribute('aria-label')||''));
  if(dt){const late=/잔금 내|파|양도|증여일|상속일|기준|넘기|전환|언제 줘|돌아가/.test(lb)&&!/샀|취득/.test(lb);const L=late?['20261215','20270815','20280320']:['20190520','20100501','20220610'];v=L[(c+Math.floor(rnd()*3))%3];if(i.type==='date')v=v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6)}
  else if(/이름|상호|회사명|고객|제목/.test(lb)&&i.type!=='number')v='남궁민수가나다라';
  else if(/%/.test(u)||/지분율|비율/.test(lb))v=['50','33.33','12.5','100'][(c)%4];else if(/명|채|년|개월|층|대|건수|살|세\b/.test(u)||/몇/.test(q))v=String([2,3,1,12,5][(c+Math.floor(rnd()*5))%5]);else if(/㎡|평/.test(u))v=['84.95','330.58','1234.5'][c%3];
  else if(/억/.test(u))v=['123.45','8.5','350','30','1.2'][(c+Math.floor(rnd()*5))%5];else v=['1234500','85000','3500000','300000','12000'][(c+Math.floor(rnd()*5))%5];
  if(i.value===v)continue;i.focus&&0;i.value=v;i.dispatchEvent(new win.Event('input',{bubbles:true}));i.dispatchEvent(new win.Event('change',{bubbles:true}));any=true}return any}
const C={};
function step(win,pg,S){const d=win.document,wz=[...d.querySelectorAll('#pkWz,#pkRoot,#wz')].find(vis);const qe=[...d.querySelectorAll('.pk-wq,.wq')].find(vis),q=qe?qe.textContent.replace(/\s+/g,' ').trim():'';if(q)Q.add(pg+'|'+q);
 const res=!q&&[...d.querySelectorAll('.pk-wr1')].some(vis);S.res=res?(S.res||0)+1:0;
 if(res&&S.res>10){const r=[...d.querySelectorAll('button')].filter(vis).find(x=>/처음부터/.test(x.textContent));if(r){S.res=0;r.click();return'처음부터'}}
 S.same=S.q===q?(S.same||0)+1:0;S.q=q;fill(win,q,S.same+Math.floor(rnd()*2));
 let best=null,bs=1e9;const add=(e,lab,bias,act)=>{const k=pg+'|'+q+'|'+lab,c=C[k]||0,s=c+bias+rnd()*.5;if(s<bs){bs=s;best={k,lab,act,e}}};
 for(const e of d.querySelectorAll('button,[role=tab],summary,select,input[type=checkbox],input[type=radio]')){if(e.disabled||!vis(e))continue;
  if(e.tagName==='SELECT'){if(e.multiple)continue;for(const o of e.options)if(!o.disabled&&!o.selected)add(e,(e.id||sel(e))+'='+o.text,q?1.5:.3,()=>{e.value=o.value;o.selected=true;e.dispatchEvent(new win.Event('input',{bubbles:true}));e.dispatchEvent(new win.Event('change',{bubbles:true}))});continue}
  let lab=(e.textContent||e.getAttribute('aria-label')||e.id||'').replace(/\s+/g,' ').trim().slice(0,60);if(e.tagName==='INPUT')lab=(e.id||'')+((e.closest('label')||e.parentElement).textContent||'').trim().slice(0,40);if(BAD.test(lab)&&!e.closest('.pk-wo'))continue;
  const opt=!!e.closest('.pk-wo');if(opt)O.add(pg+'|'+q+'|'+lab);let bias=opt?0:e.matches('[data-pkwn],.pk-go')?(q?.2:1):/이전|처음부터|지우기|빼기|삭제|닫기|간단히/.test(lab)?5:e.tagName==='SUMMARY'?((C[pg+'|S|'+lab]||0)*30+.8):/초보|전문가|전체 입력/.test(lab)?8:q?1.4:.6;
  if(/모르겠|몰라/.test(lab))bias=.6;if(/달력/.test(lab))bias=q?12:12;
  add(e,lab,bias,()=>{if(e.tagName==='SUMMARY')C[pg+'|S|'+lab]=(C[pg+'|S|'+lab]||0)+1;e.click()})}
 if(!best)return null;C[best.k]=(C[best.k]||0)+1;try{best.act()}catch(x){}return best.lab}
function show(end){const L=Object.entries(ALL).filter(([k])=>!KIND||KIND.split(',').includes(k.split('|')[1])).sort((a,b)=>a[0]<b[0]?-1:1);let s='합계 묶음 '+L.length+'\n';for(const [k,a] of L){const t=Object.entries(a.t).sort((x,y)=>y[1]-x[1]);s+='■ '+k+'  글 '+t.length+' · 폭 '+Object.keys(a.w).join('/')+'\n';for(const [x,p] of t.slice(0,+(P.get('ex')||6)))s+='   '+p+'px '+x+'\n'}out.textContent=end?s:'';}
try{for(const spec of F){const [file,qs]=spec.split('@'),pg=spec;fr.innerHTML='';const f=document.createElement('iframe');f.style.width=WS[0]+'px';f.style.height=HH+'px';f.src=file+'.html?t='+VER+(qs?'&'+qs.replace(/~/g,'='):'');fr.appendChild(f);await new Promise(r=>{f.onload=r;setTimeout(r,15000)});await wait(900);const win=f.contentWindow;win.alert=()=>{};win.confirm=()=>true;win.prompt=()=>null;win.print=()=>{};win.open=()=>null;try{await win.document.fonts.ready}catch(e){}zoomCss(win);const S={};let found=false,lastSig='';
 for(let i=0;i<N;i++){for(const W of WS){if(WS.length>1){f.style.width=W+'px';await wait(0);win.dispatchEvent(new win.Event('resize'))}measure(win,pg,W)}
  if(FIND&&win.document.body.innerText.includes(FIND)&&[...win.document.querySelectorAll('button,.pk-wq,th,td,label,summary,h2,h3')].some(e=>vis(e)&&e.textContent.includes(FIND))){found=true;const t=[...win.document.querySelectorAll('button,.pk-wq,th,td,label,summary,h2,h3')].filter(e=>vis(e)&&e.textContent.includes(FIND)).pop();t.scrollIntoView({block:'center'});break}
  let lab;try{lab=step(win,pg,S)}catch(e){lab='! '+e.message}stepsT++;if(lab===null){break}await wait(OFFMS||(file==='bigeoju'?60:file==='stock'||file==='stockbiz'?40:4));if(f.contentWindow.location.pathname.indexOf(file)<0)break;if(i%20===0)st.textContent='진행 '+pg+' '+i+'/'+N+' '+(lab||'')}
 if(FIND){st.textContent=found?'찾음':'못 찾음';if(found)return}}
show(1);st.textContent='끝 걸음 '+stepsT+' · 잰 화면 '+states+' · 질문 '+Q.size+' · 선택지 '+O.size}catch(e){show(1);st.textContent='끝(오류) '+e.message+' '+(e.stack||'').slice(0,300)}
})();
