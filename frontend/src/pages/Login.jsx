import {useState} from 'react';import {useNavigate} from 'react-router-dom';import {HeartPulse} from 'lucide-react';import {api} from '../api.js';
export default function Login(){
  const nav=useNavigate();const [f,setF]=useState({email:'',password:''});const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
  async function handleLogin(e){e.preventDefault();setErr('');setBusy(true);
    try{const d=await api('/auth/login',{method:'POST',body:f});sessionStorage.setItem('token',d.token);sessionStorage.setItem('role',d.user.role);sessionStorage.setItem('name',d.user.name);nav('/');}
    catch(x){setErr(x.message);}setBusy(false);}
  return(<div className="d-flex align-items-center justify-content-center min-vh-100 p-3"><form onSubmit={handleLogin} className="panel p-4 w-100" style={{maxWidth:400}}>
    <div className="d-flex align-items-center gap-2 mb-1"><HeartPulse color="#0D9488"/><h1 className="h4 brand m-0" style={{color:'var(--primary)'}}>CareSync</h1></div><p className="text-muted">Sign in to the clinic dashboard</p>
    {err&&<div className="alert alert-danger py-2">{err}</div>}
    <label className="form-label" htmlFor="em">Email</label><input id="em" type="email" className="form-control mb-3" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
    <label className="form-label" htmlFor="pw">Password</label><input id="pw" type="password" className="form-control mb-3" required value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
    <button className="btn btn-brand w-100" disabled={busy}>{busy?'Signing in...':'Sign in'}</button></form></div>);
}
