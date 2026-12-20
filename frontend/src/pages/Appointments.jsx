import {useEffect,useState} from 'react';import {api} from '../api.js';import {money,badge} from '../ui.jsx';
export default function Appointments(){
  const [d,setD]=useState({a:[],p:[],doc:[]});const [msg,setMsg]=useState('');const [f,setF]=useState({patient_id:'',doctor_id:'',appt_date:'',appt_time:'',reason:''});
  async function loadData(){try{const [a,p,doc]=await Promise.all([api('/appointments'),api('/patients'),api('/doctors')]);setD({a,p,doc});}catch(e){setMsg('Error: '+e.message);}}
  useEffect(()=>{loadData();},[]);
  async function bookAppointment(e){e.preventDefault();try{await api('/appointments',{method:'POST',body:{...f,patient_id:+f.patient_id,doctor_id:+f.doctor_id}});setMsg('Appointment booked');loadData();}catch(x){setMsg('Error: '+x.message);}}
  async function changeStatus(id,status){try{await api('/appointments/'+id,{method:'PATCH',body:{status}});loadData();}catch(x){setMsg('Error: '+x.message);}}
  const set=k=>e=>setF({...f,[k]:e.target.value});
  return(<>{msg&&<div className={'alert py-2 '+(msg.startsWith('Error')?'alert-danger':'alert-success')}>{msg}</div>}
  <form onSubmit={bookAppointment} className="panel p-3 mb-3 row g-2">
    <div className="col-12 col-md-3"><select className="form-select" required value={f.patient_id} onChange={set('patient_id')} aria-label="Patient"><option value="">Patient</option>{d.p.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
    <div className="col-12 col-md-3"><select className="form-select" required value={f.doctor_id} onChange={set('doctor_id')} aria-label="Doctor"><option value="">Doctor</option>{d.doc.map(x=><option key={x.id} value={x.id}>{x.name} ({x.department})</option>)}</select></div>
    <div className="col-6 col-md-2"><input type="date" className="form-control" required value={f.appt_date} onChange={set('appt_date')} aria-label="Date"/></div>
    <div className="col-6 col-md-2"><input type="time" className="form-control" required value={f.appt_time} onChange={set('appt_time')} aria-label="Time"/></div>
    <div className="col-12 col-md-2"><button className="btn btn-brand w-100">Book</button></div>
    <div className="col-12"><input className="form-control" placeholder="Reason (optional)" maxLength={100} value={f.reason} onChange={set('reason')}/></div></form>
  <div className="panel table-responsive"><table className="table align-middle mb-0"><thead><tr><th>Date</th><th>Time</th><th>Patient</th><th>Doctor</th><th>Fee</th><th>Status</th></tr></thead><tbody>
    {d.a.map(a=><tr key={a.id}><td>{a.appt_date}</td><td>{a.appt_time.slice(0,5)}</td><td>{a.patient}</td><td>{a.doctor}</td><td>{money(a.fee)}</td>
      <td><select className="form-select form-select-sm" value={a.status} onChange={e=>changeStatus(a.id,e.target.value)} aria-label="Status"><option>scheduled</option><option>completed</option><option>cancelled</option></select></td></tr>)}</tbody></table></div></>);
}
