let opening;
async function database(){
  if(!opening)opening=new Promise((resolve,reject)=>{
    const req=indexedDB.open("mixagevolley",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("clips",{keyPath:"slot"});
    req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();opening=null};resolve(req.result)};
    req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error("Fermez les autres onglets MVB Supporter puis réessayez."));
  }).catch(error=>{opening=null;throw error});
  return opening
}
export async function records(method,...args){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("clips",method==="getAll"?"readonly":"readwrite");
    const request=tx.objectStore("clips")[method](...args);
    tx.oncomplete=()=>resolve(request.result);tx.onabort=()=>reject(tx.error||request.error)
  })
}
