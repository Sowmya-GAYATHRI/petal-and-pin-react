import {useEffect,useState} from 'react';
import {Link,useNavigate,useSearchParams,Navigate} from 'react-router-dom';
import {Eye,EyeOff,Heart,Package,ShoppingBag,UserRound} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export default function Account(){
 const {user,login,register,logout,updateProfile,orders,authLoading}=useStore();
 const [params]=useSearchParams();const [mode,setMode]=useState(params.get('mode')||'login');
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [showPassword,setShowPassword]=useState(false);const [showConfirm,setShowConfirm]=useState(false);
 const [form,setForm]=useState({name:'',email:'',password:'',confirmPassword:'',phone:'',line1:'',city:'',state:'',pin:''});
 const navigate=useNavigate();
 useEffect(()=>{if(user)setForm(p=>({...p,name:user.name||'',email:user.email||'',phone:user.phone||'',line1:user.address?.line1||'',city:user.address?.city||'',state:user.address?.state||'',pin:user.address?.pin||''}));},[user]);
 const change=e=>setForm(p=>({...p,[e.target.name]:e.target.value}));
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{
  if(mode==='register'){if(form.password!==form.confirmPassword)throw new Error('Your passwords do not match.');await register({name:form.name,email:form.email,password:form.password,phone:form.phone});}
  else await login({email:form.email,password:form.password,role:'USER'});
  navigate('/account',{replace:true});
 }catch(err){setError(err.message);}finally{setBusy(false);}};
 const save=async e=>{e.preventDefault();setBusy(true);setError('');try{await updateProfile({name:form.name,phone:form.phone,address:{line1:form.line1,city:form.city,state:form.state,pin:form.pin}});}catch(err){setError(err.message);}finally{setBusy(false);}};
 if(user?.role==='ADMIN')return <Navigate to="/admin" replace/>;
 if(authLoading)return <section className="section empty-card">Loading your account…</section>;
 if(user)return <section className="section page-section"><div className="account-dashboard">
  <div className="account-welcome"><p className="eyebrow">YOUR LITTLE CORNER</p><h1>Hello, <em>{user.name||'lovely'}!</em> ♡</h1><p>Signed in as {user.email}</p></div>
  <div className="account-role-pill">Account role: <b>Customer</b></div>
  <div className="account-links"><Link to="/orders"><b><Package size={17}/> My Orders</b><span>{orders.filter(o=>o.customer?.email===user.email).length} saved orders →</span></Link><Link to="/wishlist"><b><Heart size={17}/> Wishlist</b><span>Your saved favourites →</span></Link><Link to="/cart"><b><ShoppingBag size={17}/> Shopping bag</b><span>Continue shopping →</span></Link></div>
  <form className="profile-form" onSubmit={save}><h2><UserRound size={19}/> My profile</h2>
   <label>Full name<input name="name" value={form.name} onChange={change} required minLength="2"/></label><label>Email address<input value={user.email} readOnly/></label><label>Contact number<input name="phone" value={form.phone} onChange={change}/></label>
   <label>Delivery address<input name="line1" value={form.line1} onChange={change}/></label><div className="form-grid"><label>City<input name="city" value={form.city} onChange={change}/></label><label>State<input name="state" value={form.state} onChange={change}/></label><label>PIN code<input name="pin" value={form.pin} onChange={change} maxLength="6" inputMode="numeric"/></label></div>
   {error&&<p className="form-error">{error}</p>}<button className="btn primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button>
  </form>
  <button className="btn outline logout-btn" onClick={async()=>{await logout();navigate('/');}}>Sign out</button>
 </div></section>;
 return <section className="section page-section"><div className="account-box"><p className="eyebrow">WELCOME TO PETAL & PIN</p><h2>{mode==='register'?'Create your account':'Sign in to your account'}</h2>
  <div className="auth-tabs"><button type="button" className={mode==='login'?'active':''} onClick={()=>{setMode('login');setError('');}}>Sign in</button><button type="button" className={mode==='register'?'active':''} onClick={()=>{setMode('register');setError('');}}>Create account</button></div>
  <form onSubmit={submit}>{mode==='register'&&<label>Your name<input name="name" value={form.name} onChange={change} required minLength="2" autoComplete="name"/></label>}
   <label>Email address<input name="email" type="email" value={form.email} onChange={change} required autoComplete="email"/></label>
   {mode==='register'&&<label>Phone number<input name="phone" value={form.phone} onChange={change} autoComplete="tel"/></label>}
   <label>Password<div className="password-field"><input name="password" type={showPassword?'text':'password'} value={form.password} onChange={change} minLength="8" required autoComplete={mode==='register'?'new-password':'current-password'}/><button type="button" className="password-toggle" onClick={()=>setShowPassword(x=>!x)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
   {mode==='register'&&<label>Confirm password<div className="password-field"><input name="confirmPassword" type={showConfirm?'text':'password'} value={form.confirmPassword} onChange={change} minLength="8" required autoComplete="new-password"/><button type="button" className="password-toggle" onClick={()=>setShowConfirm(x=>!x)} aria-label={showConfirm?'Hide confirm password':'Show confirm password'}>{showConfirm?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>}
   {error&&<p className="form-error" role="alert">{error}</p>}
   <button className="btn primary full" disabled={busy}>{busy?'Please wait…':mode==='register'?'Create account':'Sign in'}</button>
  </form>
  <small>Demo account details are saved in this browser. Use a unique password for this demonstration.</small>
  <p className="admin-login-link"><Link to="/admin-login">Store administrator? Sign in here</Link></p>
 </div></section>;
}
