import {useState} from 'react';
import {Link,useNavigate,Navigate} from 'react-router-dom';
import {Eye,EyeOff,ShieldCheck} from 'lucide-react';
import {useStore} from '../context/StoreContext';
export default function AdminLogin(){
 const {login,user}=useStore();const [form,setForm]=useState({email:'',password:''});const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [show,setShow]=useState(false);const navigate=useNavigate();
 if(user?.role==='ADMIN')return <Navigate to="/admin" replace/>;
 if(user?.role==='USER')return <Navigate to="/account" replace/>;
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{await login({...form,role:'ADMIN'});navigate('/admin',{replace:true});}catch(err){setError(err.message);}finally{setBusy(false);}};
 return <section className="section page-section"><div className="account-box admin-login-box"><div className="admin-login-icon"><ShieldCheck size={25}/></div><p className="eyebrow">PETAL & PIN · STORE MANAGEMENT</p><h2>Administrator sign in</h2><p className="admin-login-intro">A separate sign-in space for the people who care for the store.</p><form onSubmit={submit}><label>Admin email<input type="email" required autoComplete="username" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))}/></label><label>Password<div className="password-field"><input type={show?'text':'password'} required autoComplete="current-password" value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))}/><button type="button" className="password-toggle" onClick={()=>setShow(x=>!x)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn primary full" disabled={busy}>{busy?'Signing in…':'Sign in as Admin'}</button></form><small>Demo-only administrator access. Frontend credentials are not secure production authentication.</small><p><Link to="/account">Return to customer sign in</Link></p></div></section>;
}
