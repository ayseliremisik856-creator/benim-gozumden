const express = require('express');
const {DatabaseSync} = require('node:sqlite');
const {createHash} = require('node:crypto');
const path = require('node:path');
const {rankSections,learn,lenses} = require('./extension/decision');

function createApp(file) {
  const db = new DatabaseSync(file);
  db.exec('CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, interests TEXT NOT NULL)');
  const read = db.prepare('SELECT interests FROM profiles WHERE id=?');
  const write = db.prepare('INSERT OR REPLACE INTO profiles VALUES (?,?)');
  const remove = db.prepare('DELETE FROM profiles WHERE id=?');
  const app = express();
  app.locals.db = db;
  app.disable('x-powered-by');
  app.use((req,res,next)=>{
    if(req.hostname!=='127.0.0.1') return res.sendStatus(403);
    next();
  });
  app.get('/',(_,res)=>res.redirect('/demo/'));
  for(const folder of ['demo','extension']) app.use('/'+folder,express.static(path.join(__dirname,folder)));
  app.get('/api/health',(_,res)=>res.json({ok:true}));
  app.use('/api',express.json({limit:'1mb'}),(req,res,next)=>{
    res.set('Cache-Control','no-store');
    const token=req.get('authorization')||'';
    if(!/^Bearer [a-f0-9-]{36}$/.test(token)) return res.sendStatus(401);
    req.key=createHash('sha256').update(token).digest('hex');
    req.profile=JSON.parse(read.get(req.key)?.interests||'{}');
    next();
  });
  const valid=s=>typeof s?.title==='string' && s.title.length<=512 &&
    typeof s.body==='string' && s.body.length<=900;
  app.post('/api/recommend',(req,res)=>{
    const {sections,lens}=req.body||{};
    if(!Object.hasOwn(lenses,lens)||!Array.isArray(sections)||sections.length>500||!sections.every(valid)) return res.sendStatus(400);
    const [best]=rankSections(sections.map(({title,body,signal},index)=>({title,body,index,signal})),lens,req.profile);
    if(!best?.score) return res.json({pick:null});
    const {index,hits,bonus,score,probability}=best;
    res.json({pick:{index,hits,bonus,score,probability}});
  });
  app.post('/api/like',(req,res)=>{
    if(!valid(req.body)) return res.sendStatus(400);
    write.run(req.key,JSON.stringify(learn(req.profile,req.body.title+' '+req.body.body)));
    res.json({ok:true});
  });
  app.delete('/api/profile',(req,res)=>{
    remove.run(req.key);
    res.json({ok:true});
  });
  app.use((err,req,res,next)=>res.status(err.status||500).json({error:'İşlem tamamlanamadı'}));
  return app;
}
module.exports=createApp;
if(require.main===module){
  const dir=path.join(__dirname,'data');
  require('node:fs').mkdirSync(dir,{recursive:true});
  createApp(path.join(dir,'profiles.sqlite')).listen(3817,'127.0.0.1',()=>console.log('http://127.0.0.1:3817/demo/'));
}
