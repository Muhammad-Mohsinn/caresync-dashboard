import {useEffect,useState} from 'react';import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {Users,Stethoscope,CalendarDays,Wallet} from 'lucide-react';import {api} from '../api.js';import {money,badge} from '../ui.jsx';
export default function Dashboard(){
  const [d,setD]=useState(null);const [err,setErr]=useState('');
  async function loadData(){try{setD(await api('/dashboard'));}catch(e){setErr(e.message);}}
  useEffect(()=>{loadData();},[]);
  if(err)return <div className="alert alert-danger">{err}</div>;if(!d)return <p>Loading...</p>;
  const K=[['Patients',d.patients,Users,'#0D9488'],['Doctors',d.doctors,Stethoscope,'#6366F1'],["Today's appointments",d.today,CalendarDays,'#D97706'],['Revenue',money(d.revenue),Wallet,'#2563EB']];
  return(<><div className="row g-3 mb-3">{K.map(([l,v,I,c])=><div key={l} className="col-12 col-sm-6 col-xl-3"><div className="panel p-3 d-flex align-items-center gap-3">
    <div className="kpi-icon" style={{background:c}}><I size={22}/></div><div><div className="text-muted small">{l}</div><div className="h4 m-0">{v}</div></div></div></div>)}</div>
  <div className="row g-3"><div className="col-lg-8"><div className="panel p-3"><h2 className="h6">Appointments, last 7 days</h2><div style={{height:280}}><ResponsiveContainer><BarChart data={d.daily}><XAxis dataKey="day"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" fill="#0D9488" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></div></div>
  <div className="col-lg-4"><div className="panel p-3"><h2 className="h6">By status</h2>{d.status.map(s=><div key={s.status} className="d-flex justify-content-between py-2 border-bottom"><span className={'badge text-capitalize '+badge[s.status]}>{s.status}</span><strong>{s.count}</strong></div>)}</div></div></div></>);
}
