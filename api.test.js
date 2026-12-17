const test=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const app=require('./server')(':memory:');
test('API, profil ayrımı ve sıfırlama',async t=>{
  const server=app.listen(0,'127.0.0.1');
  await require('node:events').once(server,'listening');
  t.after(()=>{server.close();app.locals.db.close()});
  const key=randomUUID();
  const send=(route,data,id=key)=>fetch('http://127.0.0.1:'+server.address().port+'/api/'+route,{
    method:route==='profile'?'DELETE':'POST',headers:{Authorization:'Bearer '+id,'Content-Type':'application/json'},body:JSON.stringify(data)
  });
  const sections=['ormanlar','fotoğraf'].map(title=>({title,body:'aile'}));
  const payload={sections,lens:'İnsan hikâyeleri'};
  const pick=async id=>(await (await send('recommend',payload,id)).json()).pick.index;
  assert.equal(await pick(),0);
  assert.equal((await send('like',{title:'fotoğraf',body:''})).status,200);
  assert.equal(await pick(),1);
  assert.equal(await pick(randomUUID()),0);
  await send('profile');
  assert.equal(await pick(),0);
  assert.equal((await send('recommend',{})).status,400);
  assert.equal((await send('like',{},'bad')).status,401);
});
