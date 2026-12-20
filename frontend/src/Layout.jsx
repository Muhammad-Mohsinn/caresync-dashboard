import {useState} from 'react';import {NavLink,Outlet,useLocation,useNavigate} from 'react-router-dom';
import {LayoutDashboard,Users,Stethoscope,CalendarDays,LogOut,Menu,HeartPulse} from 'lucide-react';
const NAV=[['MAIN',[['/','Dashboard',LayoutDashboard]]],['CLINIC',[['/patients','Patients',Users],['/doctors','Doctors',Stethoscope],['/appointments','Appointments',CalendarDays]]]];
export default function Layout(){
  const [open,setOpen]=useState(false);const nav=useNavigate();const loc=useLocation();
  const page=(NAV.flatMap(g=>g[1]).find(n=>n[0]===loc.pathname)||[0,'Dashboard'])[1];
  function handleLogout(){sessionStorage.clear();nav('/login');}
  return(<div>
    <aside className={'sidebar'+(open?' open':'')} aria-label="Main navigation">
      <div className="brand h5 px-3 py-4 m-0 d-flex align-items-center gap-2"><HeartPulse size={24} color="#2DD4BF"/>CareSync</div>
      {NAV.map(([label,items])=><div key={label}><div className="label">{label}</div>
        {items.map(([to,text,I])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setOpen(false)}><I size={18}/>{text}</NavLink>)}</div>)}
      <div className="mt-auto pb-3"><button className="link" onClick={handleLogout}><LogOut size={18}/>Logout</button></div>
    </aside>
    <div className={'backdrop-m'+(open?' show':'')} onClick={()=>setOpen(false)}/>
    <div className="main">
      <header className="topbar d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-3"><button className="btn btn-light menu-btn" aria-label="Open menu" onClick={()=>setOpen(true)}><Menu size={20}/></button>
          <div><h1 className="h5 m-0">{page}</h1><nav aria-label="breadcrumb" className="small text-muted">Apps &rsaquo; {page}</nav></div></div>
        <div className="text-end small"><div className="fw-semibold">{sessionStorage.getItem('name')}</div><span className="badge text-bg-light text-capitalize">{sessionStorage.getItem('role')}</span></div>
      </header>
      <main className="content"><Outlet/></main>
    </div></div>);
}
