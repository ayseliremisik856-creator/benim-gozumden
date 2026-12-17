const lenses = {
  'İnsan hikâyeleri':'aile çocuk doğdu hayat yaşam kişi insan arkadaş evlen öğrenci sanatçı yazar kadın işçi anıla tanış born family childhood biography',
  'Kırılma anları':'değiş devrim kriz savaş ilk dönüm dönüş yıkıl yenilik keşif başlangıç sonlan etkiledi history revolution discovery change',
  'Nedenler ve sonuçlar':'neden sebep etki sonuç kaynaklan risk çözüm cause effect impact consequence',
  'Araştırma bulguları':'araştır bulgu deney veri istatistik kanıt anket study research result evidence',
  'Uygulama adımları':'adım kurulum yükley hazırla ekley karıştır pişir talimat uygulama install step setup configure',
  'Örnekler':'örnek mesela senaryo example sample illustration',
  'Maliyet ve fiyat':'fiyat maliyet bütçe indirim ücret lira ödeme price cost budget',
  'Nasıl çalışır?':'sistem yöntem çalışır süreç üret mekanizma yapı teknik enerji oluş işlev hesap tasarım malzeme system mechanism function method technology'
};
function words(text) {
  return text.toLocaleLowerCase('tr').match(/[a-zçğıöşü]+/g) || [];
}
function features(text) {
  const stop = 'olarak sonra ancak kadar bunun tarafından olduğu büyük diğer daha arasında birlikte önce zaman'.split(' ');
  return [...new Set(words(text).filter(w=>w.length>=5 && !stop.includes(w)).map(w=>w.slice(0,5)))];
}
function learn(profile, text) {
  const next = new Map(Object.entries(profile));
  for (const key of features(text).slice(0,15)) {
    const count = next.get(key) || 0;
    next.delete(key);
    next.set(key,Math.min(3,count+1));
  }
  return Object.fromEntries([...next].slice(-120));
}
function rankSections(sections,lens,profile={}) {
  const stems = lenses[lens].split(' ');
  const ranked = sections.map(section=>{
    const hits = text => [...new Set(words(text).filter(w=>stems.some(s=>s==='ilk' ? w===s : w.startsWith(s))))];
    const title = section.paragraph ? [] : hits(section.title), body = hits(section.body);
    const familiar = features(section.title+' '+section.body).filter(k=>Object.hasOwn(profile,k));
    const bonus = Math.min(5,familiar.reduce((sum,k)=>sum+profile[k],0));
    const score = !title.length && !body.length ? 0 : 3*Math.min(2,title.length)+Math.min(6,body.length)+bonus+(Number.isInteger(section.signal)?Math.max(0,Math.min(5,section.signal)):0);
    return {...section,hits:[...new Set([...title,...body])],bonus,score,weight:Math.exp(score/2)};
  }).sort((a,b)=>b.score-a.score);
  const total = ranked.reduce((s,x)=>s+x.weight,0);
  return ranked.map(x=>({...x,probability:x.weight/total}));
}
if(typeof module!=='undefined') module.exports={rankSections,learn,lenses};

