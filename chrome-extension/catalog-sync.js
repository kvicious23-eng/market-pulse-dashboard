// Explicit local maintenance import from the HOST's canonical catalogue.
(function(root){
  async function parse(raw,expectedHash){
    if(typeof raw!=='string'||raw.length===0||raw.length>200000||!/^[a-f0-9]{64}$/.test(expectedHash||''))throw Error('sync-invalid-payload');
    const bytes=new TextEncoder().encode(raw);
    const hash=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!==expectedHash)throw Error('sync-source-hash-mismatch');
    let data;try{data=JSON.parse(raw);}catch{throw Error('sync-invalid-json');}
    if(data?.version!==1||!Number.isFinite(Date.parse(data.savedAt))||!Array.isArray(data.products)||!data.products.length||!data.products.some(p=>p?.enabled!==false)||data.products.some(p=>!p||typeof p!=='object'||Array.isArray(p)))throw Error('sync-invalid-catalog');
    return data.products;
  }
  function authorized(message,senderUrl,maintenanceUrl,browser,version,now=Date.now()){
    if(!['whale','edge'].includes(browser)||message?.expected!==version||!/^[a-f0-9]{32}$/.test(message.nonce||''))return false;
    try{const url=new URL(senderUrl),p=url.searchParams;
      return url.href.split('?')[0]===maintenanceUrl&&p.get('mode')==='sync'&&p.get('nonce')===message.nonce&&p.get('version')===version&&p.get('sha256')===message.sha256&&p.get('issuedAt')===message.issuedAt&&Number.isFinite(Date.parse(message.issuedAt))&&Math.abs(now-Date.parse(message.issuedAt))<=120000;
    }catch{return false;}
  }
  // Gzip + base64url retains exact UTF-8 source bytes without a long launch URL.
  async function decodeFragment(fragment){
    if(typeof fragment!=='string'||fragment.length>300000)throw Error('sync-invalid-fragment');
    if(!fragment.startsWith('gz.'))return decodeURIComponent(fragment);
    const encoded=fragment.slice(3);
    if(!/^[A-Za-z0-9_-]+$/.test(encoded)||encoded.length%4===1)throw Error('sync-invalid-fragment');
    const bytes=Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
    let size=0;const chunks=[];
    try{
      while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
        if(size>200000)throw Error('sync-payload-too-large');chunks.push(value);}
    }finally{await reader.cancel().catch(()=>{});}
    return new TextDecoder('utf-8',{fatal:true}).decode(await new Blob(chunks).arrayBuffer());
  }
  const api={parse,authorized,decodeFragment};root.CatalogSync=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
