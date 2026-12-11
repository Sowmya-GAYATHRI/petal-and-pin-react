import {useEffect,useState} from 'react';
import {getStoredImage} from '../utils/imageStore';

export default function SmartImage({src,alt='',...props}){
 const [resolved,setResolved]=useState(src||'/assets/product-fallback.svg');
 useEffect(()=>{
  let active=true,objectUrl='';
  if(typeof src==='string'&&src.startsWith('idb:')){
   getStoredImage(src.slice(4)).then(blob=>{
    if(!active)return;
    if(blob){objectUrl=URL.createObjectURL(blob);setResolved(objectUrl);}
    else setResolved('/assets/product-fallback.svg');
   }).catch(()=>{if(active)setResolved('/assets/product-fallback.svg');});
  }else setResolved(src||'/assets/product-fallback.svg');
  return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[src]);
 return <img src={resolved} alt={alt} {...props} onError={event=>{if(event.currentTarget.src!==new URL('/assets/product-fallback.svg',window.location.href).href)event.currentTarget.src='/assets/product-fallback.svg';}}/>;
}
