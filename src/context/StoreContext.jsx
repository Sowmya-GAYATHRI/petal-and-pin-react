import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import seedProducts from '../data/products.json';
import { readStorage, writeStorage, makeId } from '../utils/storage';
import { DEMO_ADMIN } from '../config/demoAuth';
import { deleteStoredImage } from '../utils/imageStore';

const StoreContext = createContext(null);
const USERS_KEY = 'pp_demo_users_v1';
const PRODUCTS_KEY = 'pp_demo_products_v1';
const ORDERS_KEY = 'pp_demo_orders_v1';
const SESSION_KEY = 'pp_demo_session_v1';
const cartKey = id => `pp_cart_${id}`;
const wishKey = id => `pp_wishlist_${id}`;
const cleanCart = value => Array.isArray(value) ? value.filter(x => x && x.id && Number.isInteger(Number(x.qty)) && Number(x.qty) > 0).map(x => ({id:x.id,qty:Number(x.qty)})) : [];
const cleanWishlist = value => Array.isArray(value) ? [...new Set(value.filter(Boolean))] : [];
const hashDemoPassword = async password => {
  const value=`petal-pin-demo:${String(password)}`;
  if(globalThis.crypto?.subtle){
    const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  // Compatibility fallback for insecure LAN previews; this is not a secure password hash.
  let hash=2166136261;
  for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}
  return `demo-${(hash>>>0).toString(16)}`;
};
const cloneSeed = () => seedProducts.map(p => ({...p, images:Array.isArray(p.images)&&p.images.length?p.images:[p.image], available:p.available !== false}));

export function StoreProvider({children}) {
  const [products,setProducts] = useState(() => {
    const saved = readStorage(PRODUCTS_KEY,null);
    return Array.isArray(saved) && saved.length ? saved : cloneSeed();
  });
  const [users,setUsers] = useState(() => {
    const saved = readStorage(USERS_KEY,[]);
    return Array.isArray(saved) ? saved : [];
  });
  const [orders,setOrders] = useState(() => {
    const saved = readStorage(ORDERS_KEY,[]);
    return Array.isArray(saved) ? saved : [];
  });
  const [user,setUser] = useState(() => {
    const id = readStorage(SESSION_KEY,null);
    if (id === 'demo-admin') return {id:'demo-admin',name:DEMO_ADMIN.name,email:DEMO_ADMIN.email,role:'ADMIN'};
    const accounts = readStorage(USERS_KEY,[]);
    const account = Array.isArray(accounts) ? accounts.find(x=>x.id===id && x.active!==false) : null;
    return account ? {id:account.id,name:account.name,email:account.email,role:'USER',phone:account.phone||'',address:account.address||{}} : null;
  });
  const [cart,setCart] = useState(() => {
    const id = readStorage(SESSION_KEY,null);
    return id && id!=='demo-admin' ? cleanCart(readStorage(cartKey(id),[])) : [];
  });
  const [wishlist,setWishlist] = useState(() => {
    const id = readStorage(SESSION_KEY,null);
    return id && id!=='demo-admin' ? cleanWishlist(readStorage(wishKey(id),[])) : [];
  });
  const [coupon,setCoupon] = useState('');
  const [toast,setToast] = useState('');
  const toastTimer = useRef(null);
  const [authLoading,setAuthLoading] = useState(false);

  const notify = useCallback(message => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(()=>setToast(''),2800);
  },[]);
  useEffect(()=>()=>window.clearTimeout(toastTimer.current),[]);
  useEffect(()=>{writeStorage(PRODUCTS_KEY,products);},[products]);
  useEffect(()=>{writeStorage(USERS_KEY,users);},[users]);
  useEffect(()=>{writeStorage(ORDERS_KEY,orders);},[orders]);
  useEffect(()=>{if(user?.role==='USER'){writeStorage(cartKey(user.id),cart);writeStorage(wishKey(user.id),wishlist);}},[cart,wishlist,user]);

  const getStock = id => Math.max(0,Number(products.find(p=>p.id===id)?.stock||0));
  const login = async ({email,password,role='USER'}) => {
    const normalized=String(email||'').trim().toLowerCase();
    if(role==='ADMIN'){
      if(normalized!==DEMO_ADMIN.email.toLowerCase() || String(password)!==DEMO_ADMIN.password) throw new Error('Admin email or password is incorrect.');
      const admin={id:'demo-admin',name:DEMO_ADMIN.name,email:DEMO_ADMIN.email,role:'ADMIN'};
      setUser(admin);setCart([]);setWishlist([]);setCoupon('');writeStorage(SESSION_KEY,'demo-admin');notify(`Welcome back, ${admin.name} ♡`);return admin;
    }
    const passwordHash=await hashDemoPassword(password);
    const account=users.find(x=>x.email.toLowerCase()===normalized && x.active!==false && x.passwordHash===passwordHash);
    if(!account) throw new Error('Email or password is incorrect.');
    const customer={id:account.id,name:account.name,email:account.email,role:'USER',phone:account.phone||'',address:account.address||{}};
    setUser(customer);setCart(cleanCart(readStorage(cartKey(account.id),[])));setWishlist(cleanWishlist(readStorage(wishKey(account.id),[])));setCoupon('');writeStorage(SESSION_KEY,account.id);notify(`Welcome back, ${customer.name} ♡`);return customer;
  };
  const register = async data => {
    const name=String(data.name||'').trim(),email=String(data.email||'').trim().toLowerCase(),password=String(data.password||'');
    if(name.length<2) throw new Error('Please enter your full name.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
    if(password.length<8) throw new Error('Password must contain at least 8 characters.');
    if(email===DEMO_ADMIN.email.toLowerCase()) throw new Error('This email is reserved for the store administrator.');
    if(users.some(x=>x.email.toLowerCase()===email)) throw new Error('An account with this email already exists.');
    const passwordHash=await hashDemoPassword(password);
    const account={id:makeId('USR'),name,email,passwordHash,phone:String(data.phone||''),address:{},role:'USER',active:true,createdAt:new Date().toISOString()};
    setUsers(previous=>[...previous,account]);
    const customer={id:account.id,name,email,role:'USER',phone:account.phone,address:{}};
    setUser(customer);setCart([]);setWishlist([]);setCoupon('');writeStorage(SESSION_KEY,account.id);writeStorage(cartKey(account.id),[]);writeStorage(wishKey(account.id),[]);notify(`Welcome to Petal & Pin, ${name} ♡`);return customer;
  };
  const logout = async () => {
    if(user?.role==='USER'){writeStorage(cartKey(user.id),cart);writeStorage(wishKey(user.id),wishlist);}
    setUser(null);setCart([]);setWishlist([]);setCoupon('');writeStorage(SESSION_KEY,null);notify('You have signed out.'); 
  };
  const updateProfile = async data => {
    if(!user||user.role!=='USER') throw new Error('Sign in with a customer account.');
    const updated={...user,name:String(data.name||'').trim(),phone:String(data.phone||''),address:data.address||{}};
    setUser(updated);setUsers(previous=>previous.map(x=>x.id===user.id?{...x,name:updated.name,phone:updated.phone,address:updated.address}:x));notify('Your profile has been updated ♡');return updated;
  };
  const addToCart = (id,quantity=1) => {
    if(!user||user.role!=='USER'){notify('Please sign in to add items to your bag.');return false;}
    const product=products.find(p=>p.id===id),qty=Math.floor(Number(quantity));
    if(!product||product.available===false||!Number.isInteger(qty)||qty<1){notify('This product is currently unavailable.');return false;}
    const current=cart.find(x=>x.id===id)?.qty||0;
    if(current+qty>getStock(id)){notify(`Only ${getStock(id)} units are available for ${product.name}.`);return false;}
    setCart(previous=>previous.some(x=>x.id===id)?previous.map(x=>x.id===id?{...x,qty:x.qty+qty}:x):[...previous,{id,qty}]);
    notify(`${product.name} added to your bag ♡`);return true;
  };
  const setQuantity = (id,quantity) => {
    const qty=Math.floor(Number(quantity));
    if(!Number.isInteger(qty)||qty<0)return;
    if(qty>getStock(id)){notify(`Only ${getStock(id)} units are available.`);return;}
    setCart(previous=>qty===0?previous.filter(x=>x.id!==id):previous.map(x=>x.id===id?{...x,qty}:x));
  };
  const removeFromCart = id => setQuantity(id,0);
  const toggleWishlist = id => {
    if(!user||user.role!=='USER'){notify('Please sign in to save wishlist items.');return;}
    setWishlist(previous=>{const exists=previous.includes(id);notify(exists?'Removed from your wishlist.':'Saved to your wishlist ♡');return exists?previous.filter(x=>x!==id):[...previous,id];});
  };
  const moveWishToCart = id => {if(addToCart(id)){setWishlist(previous=>previous.filter(x=>x!==id));return true;}return false;};
  const cartItems=useMemo(()=>cart.map(row=>({...row,product:products.find(p=>p.id===row.id)})).filter(row=>row.product),[cart,products]);
  const subtotal=cartItems.reduce((sum,row)=>sum+row.product.price*row.qty,0);
  const discount=coupon==='HELLO10'?Math.round(subtotal*.1):0;
  const shipping=subtotal===0||subtotal>=999?0:79;
  const total=Math.max(0,subtotal-discount+shipping);
  const applyCoupon=value=>{const code=String(value||'').trim().toUpperCase();if(code==='HELLO10'&&subtotal>0){setCoupon(code);notify('HELLO10 applied — 10% off your items ♡');return true;}notify('That code is not valid. Try HELLO10.');return false;};
  const removeCoupon=()=>{setCoupon('');notify('Discount code removed.');};
  const placeOrder=async({customer,address,payment})=>{
    if(!user||user.role!=='USER')throw new Error('Please sign in with a customer account before checkout.');
    if(!cartItems.length)throw new Error('Your bag is empty.');
    for(const row of cartItems){if(row.product.available===false||row.qty>row.product.stock)throw new Error(`Insufficient stock for ${row.product.name}.`);}
    const id=makeId('PP-ORDER'),createdAt=new Date().toISOString();
    const items=cartItems.map(({product,qty})=>({id:product.id,productId:product.id,name:product.name,image:product.image,images:product.images||[product.image],category:product.category,price:product.price,qty,color:product.color,material:product.material}));
    const order={id,date:createdAt,status:'Order Placed',customer:{...customer,email:user.email},address,payment,items,subtotal,discount,shipping,total,coupon,cancelled:false,history:[{status:'Order Placed',date:createdAt}]};
    setOrders(previous=>[order,...previous]);
    setProducts(previous=>previous.map(p=>{const line=cartItems.find(x=>x.id===p.id);return line?{...p,stock:Math.max(0,p.stock-line.qty)}:p;}));
    setCart([]);setCoupon('');writeStorage(cartKey(user.id),[]);notify('Your order has been placed successfully ♡');return order;
  };
  const cancelOrder=async id=>{
    const order=orders.find(o=>o.id===id&&o.customer?.email===user?.email);
    if(!order||order.cancelled||!['Order Placed','Order Confirmed','Packed'].includes(order.status))throw new Error('This order can no longer be cancelled.');
    setProducts(previous=>previous.map(p=>{const line=order.items.find(x=>x.productId===p.id||x.id===p.id);return line?{...p,stock:p.stock+line.qty}:p;}));
    setOrders(previous=>previous.map(o=>o.id===id?{...o,status:'Cancelled',cancelled:true,history:[...(o.history||[]),{status:'Cancelled',date:new Date().toISOString()}]}:o));
    notify('Your order has been cancelled. Stock has been restored.');
  };
  const advanceOrder=async(id,status)=>{
    const allowed=['Order Confirmed','Packed','Shipped','Out for Delivery','Delivered'];
    if(!allowed.includes(status))throw new Error('Invalid order status.');
    setOrders(previous=>previous.map(o=>o.id===id&&!o.cancelled?{...o,status,history:[...(o.history||[]),{status,date:new Date().toISOString()}]}:o));
    notify('Order status updated.');
  };
  const adminCreateProduct=async data=>{
    const product={...data,id:data.id||makeId('PP'),images:data.images?.length?data.images:[data.image],image:data.image||data.images?.[0]||'/assets/product-fallback.svg',stock:Number(data.stock)||0,price:Number(data.price)||0,available:data.available!==false};
    setProducts(previous=>[product,...previous]);notify('New product added to the shop ♡');return product;
  };
  const adminUpdateProduct=async(id,data)=>{
    const old=products.find(p=>p.id===id);
    if(!old)throw new Error('Product not found.');
    const updated={...old,...data,price:Number(data.price),stock:Number(data.stock)};
    if(!updated.images?.length)updated.images=[updated.image];
    setProducts(previous=>previous.map(p=>p.id===id?updated:p));
    const retained=new Set(updated.images);
    const historical=new Set(orders.flatMap(o=>(o.items||[]).flatMap(item=>[item.image,...(item.images||[])])));
    for(const image of old.images||[old.image])if(String(image).startsWith('idb:')&&!retained.has(image)&&!historical.has(image))await deleteStoredImage(String(image).slice(4));
    notify('Product details updated ♡');return updated;
  };
  const adminDeleteProduct=async id=>{
    const product=products.find(p=>p.id===id);
    if(product){const historical=new Set(orders.flatMap(o=>(o.items||[]).flatMap(item=>[item.image,...(item.images||[])])));for(const image of product.images||[product.image])if(String(image).startsWith('idb:')&&!historical.has(image))await deleteStoredImage(String(image).slice(4));}
    setProducts(previous=>previous.filter(p=>p.id!==id));setCart(previous=>previous.filter(x=>x.id!==id));notify('Product removed from the catalogue.');
  };
  const setCustomerActive=(id,active)=>{setUsers(previous=>previous.map(x=>x.id===id?{...x,active}:x));notify(active?'Customer account enabled.':'Customer account disabled.');};
  const resetDemoData=async()=>{
    for(const p of products)for(const image of p.images||[p.image])if(String(image).startsWith('idb:'))await deleteStoredImage(String(image).slice(4));
    setProducts(cloneSeed());setUsers([]);setOrders([]);setCart([]);setWishlist([]);setCoupon('');setUser(null);
    [PRODUCTS_KEY,USERS_KEY,ORDERS_KEY,SESSION_KEY].forEach(k=>localStorage.removeItem(k));
    Object.keys(localStorage).filter(k=>k.startsWith('pp_cart_')||k.startsWith('pp_wishlist_')).forEach(k=>localStorage.removeItem(k));
    notify('Demo data has been reset.');
  };
  const sales=orders.filter(o=>!o.cancelled&&o.status!=='Cancelled').reduce((sum,o)=>sum+Number(o.total||0),0);
  const bestSelling=products.map(p=>({...p,sold:orders.filter(o=>!o.cancelled).flatMap(o=>o.items||[]).filter(x=>(x.productId||x.id)===p.id).reduce((sum,x)=>sum+x.qty,0)})).sort((a,b)=>b.sold-a.sold).slice(0,5);
  const value={products:products.filter(p=>p.available!==false),allProducts:products,cart,cartItems,cartCount:cart.reduce((n,x)=>n+x.qty,0),wishlist,wishlistCount:wishlist.length,orders,user,users,coupon,subtotal,discount,shipping,total,toast,authLoading,apiReady:false,getStock,notify,login,register,logout,updateProfile,addToCart,setQuantity,removeFromCart,toggleWishlist,moveWishToCart,applyCoupon,removeCoupon,placeOrder,cancelOrder,advanceOrder,adminCreateProduct,adminUpdateProduct,adminDeleteProduct,setCustomerActive,resetDemoData,stats:{products:products.length,users:users.length,orders:orders.length,sales},bestSelling};
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore=()=>useContext(StoreContext);
