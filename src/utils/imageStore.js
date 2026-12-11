const DB_NAME='petal-pin-images';
const STORE='product-images';
let dbPromise;
function openDb(){
  if(!('indexedDB' in window)) return Promise.reject(new Error('This browser does not support IndexedDB image storage.'));
  if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,1);
    request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE);};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error('Unable to open image storage.'));
  });
  return dbPromise;
}
export async function saveStoredImage(key,blob){
  const db=await openDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(blob,key);
    tx.oncomplete=()=>resolve(`idb:${key}`);tx.onerror=()=>reject(tx.error||new Error('Unable to save image.'));
  });
}
export async function getStoredImage(key){
  const db=await openDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readonly'),request=tx.objectStore(STORE).get(key);
    request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>reject(request.error);
  });
}
export async function deleteStoredImage(key){
  try{const db=await openDb();return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(key);tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error);});}catch{return false;}
}
