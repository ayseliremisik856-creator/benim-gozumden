const assert = require('node:assert/strict');
const {learn,rankSections} = require('./extension/decision');
const html = require('node:fs').readFileSync(__dirname+'/demo/index.html','utf8');
const cards = [...html.matchAll(/<h2>(.*?)<\/h2>\s*<p>(.*?)<\/p>/g)].map(([,title,body])=>({title,body}));
['İnsan hikâyeleri','Kırılma anları','Nasıl çalışır?'].forEach((lens,i)=>{
  const result=rankSections(cards,lens);
  assert.equal(result[0].title,cards[i].title);
  assert.ok(Math.abs(result.reduce((s,c)=>s+c.probability,0)-1)<1e-8);
  console.log(lens,result[0].title);
});
const tie=['ormanlar','fotoğraf'].map(title=>({title,body:'aile'}));
const lens='İnsan hikâyeleri';
assert.equal(rankSections(tie,lens)[0].title,'ormanlar');
assert.equal(rankSections(tie,lens,learn({},'fotoğraf'))[0].title,'fotoğraf');
assert.deepEqual(rankSections([],lens),[]);
assert.equal(rankSections([{title:'Deneme',body:'metin'}],lens)[0].score,0);
console.log('OK');
assert.equal(rankSections([{title:'Deneme',body:'ilkesine'}],'Kırılma anları')[0].score,0);
for(const [name,body] of [
  ['Araştırma bulguları','anket verileri'],
  ['Uygulama adımları','karıştırın ve pişirin'],
  ['Maliyet ve fiyat','bütçe'],
  ['Örnekler','example'],
  ['Nedenler ve sonuçlar','etkiler']
]){
  const card={title:body,body,paragraph:true};
  const [result]=rankSections([card],name);
  assert.ok(result.score>0);
  assert.equal(result.score,rankSections([{title:'',body}],name)[0].score);
}
const signalCards=['A','B'].map((title,i)=>({title,body:'aile',signal:i}));
assert.equal(rankSections(signalCards,'İnsan hikâyeleri')[0].title,'B');
assert.equal(rankSections([{title:'',body:'orman',signal:5}],'İnsan hikâyeleri')[0].score,0);
