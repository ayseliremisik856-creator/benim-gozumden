chrome.runtime.onMessage.addListener(({route,data},sender,reply)=>{
  if(!['recommend','like','profile'].includes(route) || !sender.url?.startsWith('https://tr.wikipedia.org/wiki/')) return;
  (async()=>{
    let {profileKey}=await chrome.storage.local.get('profileKey');
    if(!profileKey){
      profileKey=crypto.randomUUID();
      await chrome.storage.local.set({profileKey});
    }
    const response=await fetch('http://127.0.0.1:3817/api/'+route,{
      method:route==='profile'?'DELETE':'POST',
      headers:{Authorization:'Bearer '+profileKey,'Content-Type':'application/json'},
      body:JSON.stringify(data),signal:AbortSignal.timeout(4000),redirect:'error'
    });
    if(!response.ok) throw Error();
    return response.json();
  })().then(reply,()=>reply({error:true}));
  return true;
});
