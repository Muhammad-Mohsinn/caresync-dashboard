import {useEffect,useState} from 'react';import {api} from '../api.js';import {Avatar,money} from '../ui.jsx';
export default function Doctors(){
  const [list,setList]=useState([]);const [err,setErr]=useState('');
  async function loadData(){try{setList(await api('/doctors'));}catch(e){setErr(e.message);}}
  useEffect(()=>{loadData();},[]);
  return(<>{err&&<div className="alert alert-danger">{err}</div>}<div className="row g-3">{list.map(d=><div key={d.id} className="col-12 col-md-6 col-xl-3"><div className="panel p-4 text-center h-100">
    <Avatar id={d.id+2} name={d.name}/><h3 className="h6 mt-3">{d.name}</h3><span className="badge text-bg-light mb-2">{d.department}</span>
    <div className="small text-muted">{d.available_days}</div><div className="small text-muted">{d.phone}</div><div className="fw-semibold mt-2" style={{color:'var(--primary)'}}>{money(d.fee)} / visit</div></div></div>)}</div></>);
}
