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
  section,#open{font:15px/1.45 "Segoe UI",sans-serif;color:#332541;background:#fffcf7;padding:20px;border:1px solid #ded5e8;border-radius:22px;width:min(342px,calc(100vw - 48px));box-shadow:0 12px 44px #2e164328;overflow-wrap:anywhere;max-height:85vh;overflow:auto}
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
  #reset{background:none;font-size:12px;color:#665773;padding:10px 0 0}
  [hidden]{display:none!important}
  </style>
  <button id="open">✦ Benim Gözümden</button>
  <section hidden><header>Benim Gözümden<button aria-label="Kapat">×</button></header>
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
  async function select(lens,button){
    root.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const version=++revision;
    const cards=demo?candidates().filter(c=>!c.paragraph):candidates();
    let pick;
    try{
      if(online){
        const result=await api('recommend',{lens,sections:cards.map(({title,body,paragraph})=>({title:paragraph?"":title,body}))});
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
    add(box,'small','ÖNERİLEN BÖLÜM');
    add(box,'strong',pick.title);
    add(box,'p',[pick.hits.slice(0,3).join(' · '),pick.bonus?'Beğendiğin bölümlerle ortak kelimeler var.':''].filter(Boolean).join(' — '));
    const row=add(box,'footer','');
    const go=add(row,'button','Bölüme git ↓');
    go.id='go';
    go.onclick=()=>{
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
    const options=demo?['İnsan hikâyeleri','Kırılma anları','Nasıl çalışır?']:
      Object.keys(lenses).map(lens=>({lens,pick:rankSections(cards,lens)[0]}))
        .filter(x=>x.pick?.score).sort((a,b)=>b.pick.score-a.pick.score);
    const seen=new Set();

    const choices=demo?options:options.filter(({pick})=>{
      if(seen.has(pick.el))return false;
      seen.add(pick.el);return true;
    }).map(x=>x.lens);
    get('p').textContent=cards.length?'Bu yazıda neyi merak ediyorsun?':'Okunabilir bir yazı bulunamadı. Bir makale açıp tekrar dene.';
    for(const lens of choices.slice(0,4)){
      const b=add(get('nav'),'button',lens);
      b.onclick=()=>select(lens,b);
    }
    if(!demo && cards.length && choices.length<2){
      add(get('nav'),'small','YAZIDAN BÖLÜMLER');
      for(const card of cards.slice(0,4)){
        const b=add(get('nav'),'button',card.title);
        b.onclick=()=>{card.el.scrollIntoView({behavior:'smooth',block:'center'});get('header button').click()};
      }
    }
  }
  function openPanel(){refresh();get('#open').hidden=true;get('section').hidden=false}
  if(!demo)globalThis.openReadingPanel=openPanel;
  get('#open').onclick=openPanel;
  get('#reset').onclick=async()=>{
    revision++;
    try{
      if(online)await api('profile');
      else await save({});
    }catch{failed();return}
    box.hidden=false;
    box.textContent='İlgi geçmişin silindi.';
  };

  get('header button').onclick=()=>{get('#open').hidden=false;get('section').hidden=true};
  if(demo){
    get('#open').click();
    get('nav').children[Number(location.search.slice(1))||0]?.click();
  }
})();

