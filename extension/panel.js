(() => {
  const demo = typeof chrome === 'undefined' || !chrome.runtime?.id;
  const host = document.createElement('div');
  host.style.cssText='position:fixed;right:24px;bottom:24px;z-index:2147483646';
  document.body.append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`
  <style>
  *{box-sizing:border-box;font:inherit}
  button{cursor:pointer;border:0;border-radius:10px;padding:10px 12px;color:inherit;background:#eee9f7;font-weight:600}
  button:hover{filter:brightness(.94)}
  section,aside,#open{font:15px/1.45 "Segoe UI",sans-serif;color:#332541;background:#fffcf7;padding:20px;border:1px solid #ded5e8;border-radius:22px;width:min(342px,calc(100vw - 48px));box-shadow:0 12px 44px #2e164328;overflow-wrap:anywhere;max-height:85vh;overflow:auto}
  header{display:flex;align-items:center;font: bold 23px Georgia}
  header button{margin-left:auto;padding:0 6px;background:none}
  p{margin:12px 0;color:#65586f}
  nav{display:grid;gap:5px}nav button{text-align:left}
  [aria-pressed=true],#go,#open{background:#583798;color:white}
  #open{font-weight:600;width:auto;padding:13px 19px}
  article{margin-top:16px;border-top:1px solid #ded5e8;padding-top:12px}
  small{color:#7246aa;font-size:12px;font-weight:700;letter-spacing:1px}
  strong{display:block;font: bold 21px Georgia;margin-top:6px}
  footer{display:flex;gap:6px}footer button{flex:1}
  .quiet,#reset{background:none;font-size:12px;color:#665773;padding:10px 0 0}
  aside{position:absolute;right:0;bottom:0;z-index:3} aside blockquote{margin:8px 0;padding-left:10px;border-left:3px solid #9575c9} section:has(~ aside:not([hidden])){visibility:hidden} [hidden]{display:none!important}
  </style>
  <button id="open">✦ Benim Gözümden</button>
  <section hidden><header>Benim Gözümden <small style="margin-left:7px">1.4</small><button aria-label="Kapat">×</button></header>
  <p>Bu yazıda neyi merak ediyorsun?</p>
  <nav></nav><article aria-live="polite" hidden></article>
  <button id="reset">Öğrendiklerimi sıfırla</button></section>`;
  const get=s=>root.querySelector(s);
  const box=get('article');
  const add=(parent,tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  };

  function candidates(){
    const tiles=[...document.querySelectorAll('#mw-content-text th[id^="mp-"], #mw-content-text [id^="mp-"][id$="-h2"]')];
    if(tiles.length){
      const seen=new Set(), cards=[];
      for(const el of tiles){
        const title=el.innerText.trim();
        const content=el.closest('tr')?.nextElementSibling;
        if(!title||!content||seen.has(title)||!el.getClientRects().length)continue;
        const body=content.innerText.trim().replace(/\s+/g,' ').slice(0,900);
        if(!body)continue;
        seen.add(title);
        cards.push({title,body,el,last:content,nodes:[...content.querySelectorAll('p,li')],tile:true});
      }
      if(cards.length)return cards.sort((a,b)=>a.el.getBoundingClientRect().top-b.el.getBoundingClientRect().top);
    }
    const ignore='nav,aside,footer,form,table,[hidden],[aria-hidden="true"],[contenteditable],.navbox,.reflist,.infobox,.comments,.related,.advertisement,[role="navigation"]';
    const roots=[...document.querySelectorAll('article,main,[role="main"],[itemprop="articleBody"],.entry-content,.post-content')];
    const size=node=>Array.from(node.querySelectorAll('p')).reduce((n,p)=>n+(p.closest(ignore)?0:p.textContent.length),0);
    const page=document.querySelector('#mw-content-text .mw-parser-output,#mw-content-text') ||
      roots.map(el=>({el,n:size(el)})).filter(x=>x.n>=40).sort((a,b)=>b.n-a.n)[0]?.el || document.body;
    const list=[];
    let current, skip=false;
    for(const el of page.querySelectorAll('h2,h3,h4,[role="heading"],p,li')){
      if(el.closest(ignore)||!el.getClientRects().length||el.matches('li:has(p),li:has(li)'))continue;
      const text=el.innerText?.replace(/\s+/g,' ').trim();
      if(!text)continue;
      if(el.matches('h2,h3,h4,[role="heading"]')){
        skip=/^(kaynakça|notlar|dış bağlantılar|ayrıca bakınız|dipnotlar|yorumlar|ilgili yazılar|references|see also|comments|related articles)/i.test(text);
        current={title:text.replace(/\[düzenle\]/gi,'').slice(0,240),el,body:''};
        if(!skip)list.push(current);
      }else if(!skip){
        if(!current || current.body.length>=900 || (current.paragraph && text.length>=40)){
          if(text.length<40)continue;
          current={title:text.length>70?text.slice(0,67)+'…':text,el,body:'',paragraph:true};
          list.push(current);
        }
        (current.nodes??=[]).push(el);current.last=el;
        current.body=(current.body+' '+text).trim().slice(0,900);
      }
      if(list.length>=450)break;
    }
    return list.filter(s=>s.body.length>=40);
  }
  const localDemo=demo && location.origin==='http://127.0.0.1:3817';
  let online=localDemo, revision=0;
  const mode=add(get('section'),'button',localDemo?'Yerel sunucu etkin':'Yerel sunucuyu kullan');
  mode.hidden=demo&&!localDemo;
  mode.disabled=localDemo;
  mode.style.cssText='display:block;margin-top:10px;font-size:12px';
  mode.onclick=()=>{
    online=!online;
    revision++;
    box.hidden=false;
    box.textContent=online?'Bölümler bu bilgisayardaki sunucuya gönderilecek. Sunucunun ayrı bir ilgi geçmişi var.':'Tarayıcıdaki ilgi geçmişine dönüldü.';
    mode.textContent=online?'Tarayıcı moduna dön':'Yerel sunucuyu kullan';
  };
  async function api(route,data){
    if(!demo){
      const result=await chrome.runtime.sendMessage({route,data});
      if(!result||result.error)throw Error();
      return result;
    }
    const key=localStorage.profileKey ||= crypto.randomUUID();
    const response=await fetch('/api/'+route,{
      method:route==='profile'?'DELETE':'POST',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify(data),signal:AbortSignal.timeout(4000)
    });
    if(!response.ok)throw Error();
    return response.json();
  }
  function failed(){
    box.hidden=false;
    box.textContent='İşlem tamamlanamadı. Yerel sunucunun çalıştığını kontrol et.';
  }
  let memory={};
  async function load(){
    return demo?memory:(await chrome.storage.local.get('interests')).interests||{};
  }
  async function save(value){
    if(demo)memory=value;
    else await chrome.storage.local.set({interests:value});
  }
  async function select(lens,button,direct){
    root.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const version=++revision;
    const cards=candidates();
    for(const c of cards)c.signal=signals(c);
    let pick;
    try{
      if(direct)pick={...direct,score:1,hits:[],direct:true};
      else if(online){
        const result=await api('recommend',{lens,sections:cards.map(({title,body,paragraph,signal})=>({signal,title:paragraph?"":title,body}))});
        if(result.pick)pick={...cards[result.pick.index],...result.pick};
      }else [pick]=rankSections(cards,lens,await load());
    }catch{if(version===revision)failed();return}
    if(version!==revision)return;
    box.hidden=false;
    box.replaceChildren();
    if(!pick?.score){
      box.textContent='Bu bakış açısına uygun bölüm bulamadım. Başka bir açı veya madde dene.';
      return;
    }
    add(box,'small',pick.direct?'BÖLÜMDEN':'ÖNERİLEN BÖLÜM');
    add(box,'strong',pick.title);
    add(box,'p',pick.direct?pick.body.slice(0,160)+(pick.body.length>160?'…':''):[pick.hits.slice(0,3).join(' · '),pick.signal?'Okuma hareketlerinle eşleşti.':'',pick.bonus?'Beğendiğin bölümlerle ortak kelimeler var.':''].filter(Boolean).join(' — '));
    const row=add(box,'footer','');
    const go=add(row,'button','Bölüme git ↓');
    go.id='go';
    go.onclick=()=>{
      ignoreUntil=performance.now()+1500;
      pick.el.scrollIntoView({behavior:'smooth',block:'center'});
      pick.el.animate([{backgroundColor:'#ffe190'},{backgroundColor:'transparent'}],2800);
      get('header button').click();
    };
    const like=add(row,'button','♡ İlgimi çekti');
    like.onclick=async()=>{
      like.disabled=true;
      try{
        if(online)await api('like',{title:pick.title,body:pick.body});
        else await save(learn(await load(),pick.title+' '+pick.body));
      }catch{if(version===revision)failed();return}
      like.textContent='♥ Kaydedildi';
    };
  }

  function refresh(){
    revision++;
    box.hidden=true;
    get('nav').replaceChildren();
    const cards=candidates();
    cached=cards;
    const headings=cards.filter(c=>!c.paragraph);
    const items=headings.length?headings:cards;
    get('p').textContent=!items.length?'Okunabilir bir yazı bulunamadı.':items[0].tile?'Vikipedi ana sayfasında neye bakalım?':'Hangi bölümü okumak istersin?';
    const nav=get('nav');
    nav.style.maxHeight='32vh';
    nav.style.overflowY='auto';
    const seen=new Set();
    for(const card of items){
      if(seen.has(card.title))continue;
      seen.add(card.title);
      const b=add(nav,'button',card.title);
      b.onclick=()=>select(null,b,card);
    }
    if(cards.length){
      const best=Object.keys(lenses).map(lens=>({lens,pick:rankSections(cards,lens)[0]}))
        .sort((a,b)=>b.pick.score-a.pick.score)[0];
      if(best?.pick.score){
        const suggest=add(nav,'button','✦ Bana bir bölüm öner');
        suggest.onclick=()=>select(best.lens,suggest);
      }
    }

  }
  function openPanel(){dismiss();refresh();get('#open').hidden=true;get('section').hidden=false}
  if(!demo)globalThis.openReadingPanel=openPanel;
  get('#open').onclick=openPanel;
  get('#reset').onclick=async()=>{
    revision++;
    try{
      if(online)await api('profile');
      else await save({});
    }catch{failed();return}
    box.hidden=false;
    clearSignals();
    box.textContent='İlgi geçmişin silindi.';
  };

  get('header button').onclick=()=>{get('#open').hidden=false;get('section').hidden=true};
  // Reading signals live only for the current document.
  const help=add(root,'aside','');
  help.hidden=true;
  help.setAttribute('aria-live','polite');
  const panel=get('section');
  let visits=new WeakMap(), asked=new WeakSet(), interests=[], active=null;
  let muted=false, idle, settle, selectedTimer, lastFast=-Infinity, lastY=scrollY, start=performance.now();
  let previousY=scrollY, previousTime=performance.now(); let previousURL=location.href, ignoreUntil=0, cached=[];
  function clearSignals(){
    visits=new WeakMap(); asked=new WeakSet(); interests=[]; active=null; cached=[];
    dismiss();
  }
  function signals(card){
    const keys=features(card.title+' '+card.body);
    return (visits.get(card.el)||0)+Math.min(3,interests.filter(k=>keys.includes(k)).length);
  }
  function dismiss(){
    help.hidden=true;
    get('#open').hidden=!panel.hidden;
  }
  function jump(card){
    ignoreUntil=performance.now()+1500;
    dismiss();
    get('header button').click();
    card.el.scrollIntoView({behavior:'smooth',block:'center'});
    card.el.animate([{backgroundColor:'#ffe190'},{backgroundColor:'transparent'}],2400);
  }
  function promptReader(title,subtitle){
    help.replaceChildren();
    const heading=add(help,'header','');add(heading,'span',title);
    const close=add(heading,'button','×');
    close.setAttribute('aria-label','Yardımı kapat');
    close.onclick=dismiss;
    add(help,'p',subtitle);
    const actions=add(help,'nav','');
    const off=add(help,'button','Bu sayfada tekrar sorma');
    off.className='quiet';
    off.onclick=()=>{muted=true;dismiss()};
    help.hidden=false;
    get('#open').hidden=true;
    return actions;
  }
  function explain(card){
    const actions=promptReader('Neyi anlamadın?',card.title);
    const sentences=card.body.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[card.body];
    const excerpt=(label,text)=>{
      actions.replaceChildren();
      add(actions,'small',label);
      add(actions,'blockquote',text.trim());
      add(actions,'button','Metinde göster').onclick=()=>jump(card);
      add(actions,'button','Geri').onclick=()=>explain(card);
    };
    add(actions,'button','Bu bölüm ne anlatıyor?').onclick=()=>excerpt('BÖLÜMDEN İLK CÜMLE',sentences[0]);
    add(actions,'button','Bir kelimeye takıldım').onclick=()=>{
      actions.replaceChildren();
      add(actions,'p','Metindeki kelimeyi seç. Geçtiği cümleyi ve varsa ilgili bölümü göstereyim.');
      add(actions,'button','Geri').onclick=()=>explain(card);
    };
    add(actions,'button','Diğer bölümlere bak').onclick=openPanel;
    add(actions,'button','Anladım, okuyorum').onclick=dismiss;
  }
  function readingPosition(){
    if(location.href!==previousURL){previousURL=location.href;clearSignals();muted=false}
    if(!cached.length||!cached[0].el.isConnected)cached=candidates();
    const line=innerHeight*.38;
    let best, distance=Infinity;
    for(const card of cached){
      const a=card.el.getBoundingClientRect(), b=(card.last||card.el).getBoundingClientRect();
      if(b.bottom<0||a.top>innerHeight||!a.width)continue;
      const d=Math.max(0,a.top-line,line-b.bottom);
      if(d<distance){best=card;distance=d}
    }
    return distance<innerHeight*.32?best:null;
  }
  function watching(){return !document.hidden && document.hasFocus() && !muted}
  function observe(){
    clearTimeout(idle);
    if(!watching())return;
    const card=readingPosition();
    if(!card){active=null;return}
    if(card.el!==active){
      active=card.el;
      visits.set(active,Math.min(2,(visits.get(active)??-1)+1));
    }
    if(asked.has(active))return;
    idle=setTimeout(()=>{
      if(!watching()||!help.hidden||readingPosition()?.el!==card.el||!getSelection().isCollapsed||
         document.activeElement?.matches('input,textarea,[contenteditable]'))return;
      asked.add(card.el);
      explain(card);
    },15000);
  }
  function pause(){
    clearTimeout(idle);clearTimeout(settle);clearTimeout(selectedTimer);
  }
  window.addEventListener('blur',pause);
  window.addEventListener('focus',observe);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():observe());
  window.addEventListener('scroll',()=>{
    clearTimeout(idle);clearTimeout(settle);
    const now=performance.now();
    if(now-start>850){start=previousTime;lastY=previousY} previousY=scrollY; previousTime=now;
    if(watching()&&now>ignoreUntil&&now-lastFast>30000&&Math.abs(scrollY-lastY)>Math.max(240,Math.min(innerHeight*1.4,(document.documentElement.scrollHeight-innerHeight)*.75))&&help.hidden){
      lastFast=now;
      const actions=promptReader('Bir şey mi arıyorsun?','Yazıdaki bölümlere göz atabilirsin.');
      add(actions,'button','Bölümleri göster').onclick=openPanel;
      add(actions,'button','Okumaya devam et').onclick=dismiss;
    }
    settle=setTimeout(observe,450);
  },{passive:true});
  document.addEventListener('selectionchange',()=>{
    clearTimeout(selectedTimer);
    selectedTimer=setTimeout(()=>{
      const selection=getSelection();
      if(!watching()||!selection?.rangeCount||selection.isCollapsed)return;
      const range=selection.getRangeAt(0);
      const parent=range.commonAncestorContainer;
      const el=parent.nodeType===1?parent:parent.parentElement;
      if(!el||el.closest('input,textarea,form,[contenteditable],nav,aside,footer'))return;
      const paragraph=el.closest('p,li,h2,h3,h4');
      const cards=candidates();
      const source=cards.find(c=>c.el===paragraph||c.nodes?.includes(paragraph));
      if(!source)return;
      const text=selection.toString().trim();
      if(text.length<2||text.length>120)return;
      interests=features(text).slice(0,10);
      const sentence=paragraph.innerText.split(/(?<=[.!?])\s+/).find(s=>s.includes(text))||text;
      const actions=promptReader('Seçtiğin ifade',sentence.slice(0,360));
      const related=cards.filter(c=>c.el!==source.el).map(c=>({c,n:features(c.title+' '+c.body).filter(k=>interests.includes(k)).length}))
        .sort((a,b)=>b.n-a.n)[0];
      if(related?.n)add(actions,'button','İlgili bölüm · '+related.c.title).onclick=()=>jump(related.c);
      add(actions,'button','Bölüm seçenekleri').onclick=openPanel;
    },350);
  });
  observe();

  if(demo){
    get('#open').click();
    get('nav').children[Number(location.search.slice(1))||0]?.click();
  }
})();




