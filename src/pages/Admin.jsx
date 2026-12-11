import {useEffect,useMemo,useRef,useState} from 'react';
import {Navigate,Link} from 'react-router-dom';
import {motion} from 'framer-motion';
import {Package,ShoppingBag,Users,IndianRupee,ShieldCheck,Plus,Search,Edit3,Trash2,Upload,X,Boxes,TrendingUp,Eye,EyeOff,RotateCcw,ImagePlus,Star} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {money,makeId} from '../utils/storage';
import SmartImage from '../components/SmartImage';
import {saveStoredImage,deleteStoredImage} from '../utils/imageStore';

const defaultCategories=['Earrings','Rings','Necklaces','Bracelets','Bangles','Hair Accessories','Bows & Ribbons','Clutches','Anklets','Brooches & Charms','Hair Clips','Scrunchies','Fashion Accessories'];
const emptyForm={name:'',description:'',price:'',category:'Earrings',stock:'0',material:'',color:'',pattern:'',newArrival:false,bestSeller:false,available:true};
const statuses=['Order Confirmed','Packed','Shipped','Out for Delivery','Delivered'];
const currency=value=>money(value);
export default function Admin(){
 const {user,allProducts,orders,users,adminCreateProduct,adminUpdateProduct,adminDeleteProduct,advanceOrder,setCustomerActive,logout,stats,bestSelling,resetDemoData}=useStore();
 const [tab,setTab]=useState('overview');const [query,setQuery]=useState('');const [editing,setEditing]=useState(null);
 const [form,setForm]=useState(emptyForm);const [newFiles,setNewFiles]=useState([]);const [previews,setPreviews]=useState([]);const [existingImages,setExistingImages]=useState([]);const [primary,setPrimary]=useState(0);
 const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [selectedCustomer,setSelectedCustomer]=useState(null);
 const previewsRef=useRef([]);
 const clearPreviewUrls=()=>{previewsRef.current.forEach(x=>URL.revokeObjectURL(x.url));previewsRef.current=[];};
 useEffect(()=>()=>clearPreviewUrls(),[]);
 if(!user||user.role!=='ADMIN')return <Navigate to="/admin-login" replace/>;
 const filtered=useMemo(()=>allProducts.filter(p=>`${p.name} ${p.id} ${p.category}`.toLowerCase().includes(query.toLowerCase())),[allProducts,query]);
 const customerOrders=customer=>orders.filter(o=>o.customer?.email===customer.email);
 const openNew=()=>{clearPreviewUrls();setEditing(null);setForm(emptyForm);setExistingImages([]);setNewFiles([]);setPreviews([]);setPrimary(0);setError('');};
 const openEdit=p=>{clearPreviewUrls();setEditing(p);setForm({name:p.name,description:p.description,price:String(p.price),category:p.category,stock:String(p.stock),material:p.material||'',color:p.color||'',pattern:p.pattern||'',newArrival:!!p.newArrival,bestSeller:!!p.bestSeller,available:p.available!==false});setExistingImages(p.images?.length?p.images:[p.image]);setNewFiles([]);setPreviews([]);setPrimary(0);setError('');};
 const chooseFiles=e=>{
  const files=Array.from(e.target.files||[]);
  const valid=files.filter(f=>['image/jpeg','image/png','image/webp'].includes(f.type)&&f.size<=8*1024*1024);
  if(valid.length!==files.length)setError('Only JPG, PNG or WebP images up to 8 MB each are accepted.');
  if(valid.length){const added=valid.map(file=>({file,url:URL.createObjectURL(file),id:makeId('preview')}));setNewFiles(p=>[...p,...valid]);const next=[...previews,...added];previewsRef.current=next;setPreviews(next);}
  e.target.value='';
 };
 const removeExisting=i=>{setExistingImages(p=>p.filter((_,index)=>index!==i));setPrimary(0);};
 const removeNew=i=>{URL.revokeObjectURL(previews[i].url);const next=previews.filter((_,index)=>index!==i);previewsRef.current=next;setPreviews(next);setNewFiles(p=>p.filter((_,index)=>index!==i));setPrimary(0);};
 const saveProduct=async e=>{
  e.preventDefault();setBusy(true);setError('');const uploaded=[];
  try{
   if(!form.name.trim()||!form.category.trim()||Number(form.price)<0||!Number.isFinite(Number(form.price))||!Number.isInteger(Number(form.stock))||Number(form.stock)<0)throw new Error('Enter a product name, category, valid price and whole-number stock.');
   if(!existingImages.length&&!newFiles.length)throw new Error('Add at least one product image.');
   const productId=editing?.id||makeId('PP');
   for(let i=0;i<newFiles.length;i++){const key=`${productId}-${makeId('IMG')}`;uploaded.push(await saveStoredImage(key,newFiles[i]));}
   const gallery=[...existingImages,...uploaded];
   const primaryIndex=Math.min(primary,Math.max(0,gallery.length-1));
   const payload={...form,price:Number(form.price),stock:Number(form.stock),images:gallery,image:gallery[primaryIndex],available:!!form.available};
   if(editing)await adminUpdateProduct(productId,payload);else await adminCreateProduct({...payload,id:productId});
   clearPreviewUrls();setPreviews([]);setNewFiles([]);openNew();setTab('products');
  }catch(err){setError(err.message);for(const ref of uploaded)if(ref?.startsWith('idb:'))await deleteStoredImage(ref.slice(4));}
  finally{setBusy(false);}
 };
 const deleteProduct=async p=>{if(!window.confirm(`Delete ${p.name} from the product catalogue?`))return;try{await adminDeleteProduct(p.id);}catch(e){setError(e.message);}};
 const changeStatus=async(order,status)=>{try{await advanceOrder(order.id,status);}catch(e){setError(e.message);}};
 const handleLogout=async()=>{await logout();};
 const reset=async()=>{if(window.confirm('Reset all demo accounts, products and orders to the original starter data? This cannot be undone.')){await resetDemoData();}};
 const cardStats=[{label:'Products',value:stats.products,icon:Package,sub:'Available in the shop'},{label:'Customers',value:stats.users,icon:Users,sub:'Registered demo accounts'},{label:'Orders',value:stats.orders,icon:ShoppingBag,sub:'All demo orders'},{label:'Sales',value:currency(stats.sales),icon:IndianRupee,sub:'Non-cancelled orders'}];
 return <section className="section page-section admin-page">
  <div className="admin-heading"><div><p className="eyebrow">PETAL & PIN · STORE STUDIO</p><h1>Admin <em>Dashboard</em></h1><p>Good things are growing. Here's your store at a glance.</p></div><div className="admin-heading-actions"><span className="admin-role-tag"><ShieldCheck size={16}/> Administrator</span><button className="btn outline" onClick={handleLogout}>Sign out</button></div></div>
  <div className="admin-stats">{cardStats.map((item,i)=>{const Icon=item.icon;return <motion.article key={item.label} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.06}}><Icon/><span>{item.label}</span><strong>{item.value}</strong><small>{item.sub}</small></motion.article>;})}</div>
  <div className="admin-tabs">
   {['overview','products','orders','customers'].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>{setTab(t);setError('');if(t==='products')openNew();}}>{t==='customers'?'Customers':t[0].toUpperCase()+t.slice(1)}</button>)}
  </div>
  {error&&<p className="form-error" role="alert">{error}</p>}
  {tab==='overview'&&<div className="admin-overview-grid">
   <div className="admin-panel"><div className="admin-panel-head"><div><h2><TrendingUp size={19}/> Best-selling pieces</h2><p>Based on quantities in demo orders.</p></div><button className="text-button" onClick={()=>setTab('products')}>Manage products →</button></div>
    {bestSelling.filter(p=>p.sold>0).length?bestSelling.filter(p=>p.sold>0).map(p=><div className="admin-best-row" key={p.id}><SmartImage src={p.image} alt={p.name}/><div><b>{p.name}</b><small>{p.category}</small></div><strong>{p.sold} sold</strong></div>):<div className="admin-empty">Best sellers will appear after customers place demo orders.</div>}
   </div>
   <div className="admin-panel"><div className="admin-panel-head"><div><h2><ShoppingBag size={19}/> Recent orders</h2><p>Latest customer purchases.</p></div><button className="text-button" onClick={()=>setTab('orders')}>View all →</button></div>
    {orders.slice(0,6).length?orders.slice(0,6).map(o=><div className="admin-recent-order" key={o.id}><div><b>{o.customer?.name||'Customer'}</b><small>#{o.id} · {new Date(o.date).toLocaleDateString('en-IN')}</small></div><div><b>{currency(o.total)}</b><small>{o.status}</small></div></div>):<div className="admin-empty">No orders yet. Your first customer order will appear here.</div>}
   </div>
  </div>}
  {tab==='products'&&<div className="admin-management-layout">
   <div className="admin-panel"><div className="admin-panel-head"><div><h2><Boxes size={19}/> Product catalogue</h2><p>{allProducts.length} products · changes are reflected in the customer shop.</p></div><button className="btn primary" onClick={openNew}><Plus size={15}/> Add product</button></div>
    <label className="admin-search"><Search size={16}/><input placeholder="Search products by name, ID or category" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <div className="admin-product-list">{filtered.map(p=><article className={`admin-product-row ${p.available===false?'is-unavailable':''}`} key={p.id}><SmartImage src={p.image} alt={p.name}/><div className="admin-product-copy"><b>{p.name}</b><small>{p.id} · {p.category}</small><strong>{currency(p.price)} · {p.stock} in stock</strong><small>{p.available===false?'Hidden from shop':'Available in shop'} · {(p.images||[p.image]).length} image(s)</small></div><button className="icon-btn" title="Edit product" onClick={()=>openEdit(p)}><Edit3 size={16}/></button><button className="icon-btn admin-delete" title="Delete product" onClick={()=>deleteProduct(p)}><Trash2 size={16}/></button></article>)}</div>
   </div>
   <div className="admin-panel admin-editor"><div className="admin-panel-head"><div><h2>{editing?'Edit product':'Add a product'}</h2><p>Product details and gallery images are saved in this browser.</p></div>{editing&&<button type="button" className="icon-btn" onClick={openNew}><X/></button>}</div>
    <form onSubmit={saveProduct}>
     <label>Product name<input required value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))}/></label>
     <label>Description<textarea rows="4" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))}/></label>
     <div className="form-grid"><label>Price (₹)<input type="number" min="0" step="0.01" required value={form.price} onChange={e=>setForm(p=>({...p,price:e.target.value}))}/></label><label>Stock quantity<input type="number" min="0" step="1" required value={form.stock} onChange={e=>setForm(p=>({...p,stock:e.target.value}))}/></label></div>
     <label>Category<select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))}>{[...new Set([...defaultCategories,...allProducts.map(p=>p.category)])].map(c=><option key={c}>{c}</option>)}</select></label>
     <div className="form-grid"><label>Material<input value={form.material} onChange={e=>setForm(p=>({...p,material:e.target.value}))}/></label><label>Colour<input value={form.color} onChange={e=>setForm(p=>({...p,color:e.target.value}))}/></label></div>
     <label>Pattern<input value={form.pattern} onChange={e=>setForm(p=>({...p,pattern:e.target.value}))}/></label>
     <label className="upload-label"><ImagePlus size={16}/> Add product photos (JPG, PNG, WebP · max 8 MB each)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={chooseFiles}/></label>
     {(existingImages.length>0||previews.length>0)&&<div className="admin-gallery-preview"><p>Product gallery · choose the primary image</p><div className="admin-gallery-grid">
      {existingImages.map((src,i)=><div className={`admin-gallery-item ${primary===i?'primary':''}`} key={`${src}-${i}`}><SmartImage src={src} alt={`Product image ${i+1}`}/><button type="button" className="gallery-primary" onClick={()=>setPrimary(i)} title="Set primary image">{primary===i?<Star size={15} fill="currentColor"/>:<Star size={15}/>}</button><button type="button" className="gallery-remove" onClick={()=>removeExisting(i)} aria-label="Remove image"><X size={13}/></button></div>)}
      {previews.map((item,i)=><div className={`admin-gallery-item ${primary===existingImages.length+i?'primary':''}`} key={item.id}><img src={item.url} alt={`New product image ${i+1}`}/><button type="button" className="gallery-primary" onClick={()=>setPrimary(existingImages.length+i)} title="Set primary image">{primary===existingImages.length+i?<Star size={15} fill="currentColor"/>:<Star size={15}/>}</button><button type="button" className="gallery-remove" onClick={()=>removeNew(i)} aria-label="Remove image"><X size={13}/></button></div>)}
     </div></div>}
     <label className="admin-check"><input type="checkbox" checked={form.available} onChange={e=>setForm(p=>({...p,available:e.target.checked}))}/> Product available in customer shop</label>
     <label className="admin-check"><input type="checkbox" checked={form.newArrival} onChange={e=>setForm(p=>({...p,newArrival:e.target.checked}))}/> Mark as new arrival</label>
     <label className="admin-check"><input type="checkbox" checked={form.bestSeller} onChange={e=>setForm(p=>({...p,bestSeller:e.target.checked}))}/> Mark as bestseller</label>
     <button className="btn primary full" disabled={busy}>{busy?'Saving…':editing?'Save product changes':'Create product'}</button>
    </form>
   </div>
  </div>}
  {tab==='orders'&&<div className="admin-panel"><div className="admin-panel-head"><div><h2><ShoppingBag size={19}/> Customer orders</h2><p>View purchases and update demo fulfilment status.</p></div></div>{!orders.length?<div className="admin-empty">No orders have been placed yet.</div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Update status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>#{o.id}</td><td>{o.customer?.name}<small>{o.customer?.email}</small></td><td>{new Date(o.date).toLocaleDateString('en-IN')}</td><td>{o.items.reduce((n,x)=>n+x.qty,0)}</td><td>{currency(o.total)}</td><td><span className={`status-pill ${o.cancelled?'cancelled':''}`}>{o.status}</span></td><td>{!o.cancelled&&o.status!=='Delivered'?<select value="" onChange={e=>changeStatus(o,e.target.value)}><option value="">Choose…</option>{statuses.filter(s=>statuses.indexOf(s)>statuses.indexOf(o.status)).map(s=><option key={s}>{s}</option>)}</select>:<small>{o.cancelled?'Cancelled':'Completed'}</small>}</td></tr>)}</tbody></table></div>}</div>}
  {tab==='customers'&&<div className="admin-panel"><div className="admin-panel-head"><div><h2><Users size={19}/> Demo customers</h2><p>Customer accounts and their order history stored in this browser.</p></div></div>{!users.length?<div className="admin-empty">No customers have registered yet.</div>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Email</th><th>Joined</th><th>Orders</th><th>Account</th><th>Actions</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td><td>{customerOrders(u).length}</td><td>{u.active===false?'Disabled':'Active'}</td><td><button className="btn outline admin-action" onClick={()=>setSelectedCustomer(u)}>View history</button> <button className="btn outline admin-action" onClick={()=>setCustomerActive(u.id,u.active===false)}>{u.active===false?'Enable':'Disable'}</button></td></tr>)}</tbody></table></div>}
   {selectedCustomer&&<div className="customer-history"><div className="admin-panel-head"><div><h3>{selectedCustomer.name}'s order history</h3><p>{selectedCustomer.email}</p></div><button className="icon-btn" onClick={()=>setSelectedCustomer(null)}><X/></button></div>{customerOrders(selectedCustomer).length?customerOrders(selectedCustomer).map(o=><div className="admin-recent-order" key={o.id}><div><b>#{o.id}</b><small>{new Date(o.date).toLocaleDateString('en-IN')} · {o.status}</small></div><b>{currency(o.total)}</b></div>):<p>No orders from this customer yet.</p>}</div>}
  </div>}
  <div className="admin-footer-tools"><p><ShieldCheck size={16}/> This is a frontend-only demonstration. Browser roles are not production security.</p><button className="btn outline" onClick={reset}><RotateCcw size={15}/> Reset demo data</button></div>
 </section>;
}
