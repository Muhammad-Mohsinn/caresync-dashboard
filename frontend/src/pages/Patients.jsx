import {useEffect,useState} from 'react';import {MapPin,Phone,Plus,Search,Trash2} from 'lucide-react';import {api} from '../api.js';import {Avatar,Modal} from '../ui.jsx';
const EMPTY={name:'',gender:'Male',dob:'',blood_group:'O+',phone:'',email:'',city:''};
export default function Patients(){
  const [list,setList]=useState([]);const [search,setSearch]=useState('');const [sel,setSel]=useState(null);const [adding,setAdding]=useState(false);const [f,setF]=useState(EMPTY);const [msg,setMsg]=useState('');
  const isAdmin=sessionStorage.getItem('role')==='admin';
  async function loadData(){try{setList(await api('/patients?search='+encodeURIComponent(search)));}catch(e){setMsg(e.message);}}
  useEffect(()=>{const t=setTimeout(loadData,300);return()=>clearTimeout(t);},[search]);
  async function addPatient(e){e.preventDefault();try{await api('/patients',{method:'POST',body:f});setAdding(false);setF(EMPTY);setMsg('Patient added');loadData();}catch(x){setMsg('Error: '+x.message);}}
  async function deletePatient(id){if(!window.confirm('Delete this patient and their appointments?'))return;try{await api('/patients/'+id,{method:'DELETE'});setSel(null);loadData();}catch(x){setMsg(x.message);}}
  const set=k=>e=>setF({...f,[k]:e.target.value});
  return(<><div className="d-flex flex-wrap gap-2 justify-content-between mb-3">
    <div className="position-relative flex-grow-1" style={{maxWidth:360}}><Search size={16} className="position-absolute" style={{left:12,top:12,color:'#64748B'}}/><input className="form-control ps-5" placeholder="Search name or city" aria-label="Search patients" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    <button className="btn btn-brand d-flex align-items-center gap-1" onClick={()=>{setAdding(true);setMsg('');}}><Plus size={16}/>Add patient</button></div>
  {msg&&<div className={'alert py-2 '+(msg.startsWith('Error')?'alert-danger':'alert-success')}>{msg}</div>}
  <div className="row g-3">{list.map(p=><div key={p.id} className="col-12 col-sm-6 col-xl-3"><div className="panel p-4 text-center h-100">
    <Avatar id={p.id} name={p.name}/><h3 className="h6 mt-3">{p.name}</h3>
    <div className="small text-muted"><MapPin size={14}/> {p.city}</div><div className="small text-muted mb-3"><Phone size={14}/> {p.phone}</div>
    <button className="btn btn-sm btn-outline-brand" onClick={()=>setSel(p)}>View Profile</button></div></div>)}
    {list.length===0&&<p className="text-muted">No patients found.</p>}</div>
  {sel&&<Modal title="Patient profile" onClose={()=>setSel(null)}><Avatar id={sel.id} name={sel.name}/><h3 className="h5 text-center mt-3">{sel.name}</h3>
    <table className="table table-sm mt-3"><tbody>{[['Gender',sel.gender],['Date of birth',sel.dob],['Blood group',sel.blood_group],['Phone',sel.phone],['Email',sel.email||'N/A'],['City',sel.city]].map(([k,v])=><tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
    {isAdmin&&<button className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1" onClick={()=>deletePatient(sel.id)}><Trash2 size={14}/>Delete patient</button>}</Modal>}
  {adding&&<Modal title="Add patient" onClose={()=>setAdding(false)}><form onSubmit={addPatient} className="row g-2">
    <div className="col-12"><input className="form-control" placeholder="Full name" required minLength={3} maxLength={40} value={f.name} onChange={set('name')}/></div>
    <div className="col-6"><select className="form-select" value={f.gender} onChange={set('gender')}><option>Male</option><option>Female</option><option>Other</option></select></div>
    <div className="col-6"><select className="form-select" value={f.blood_group} onChange={set('blood_group')}>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b=><option key={b}>{b}</option>)}</select></div>
    <div className="col-6"><input type="date" className="form-control" required value={f.dob} onChange={set('dob')} aria-label="Date of birth"/></div>
    <div className="col-6"><input className="form-control" placeholder="City" required value={f.city} onChange={set('city')}/></div>
    <div className="col-6"><input className="form-control" placeholder="Phone" required value={f.phone} onChange={set('phone')}/></div>
    <div className="col-6"><input type="email" className="form-control" placeholder="Email (optional)" value={f.email} onChange={set('email')}/></div>
    <div className="col-12"><button className="btn btn-brand w-100">Save patient</button></div></form></Modal>}</>);
}
