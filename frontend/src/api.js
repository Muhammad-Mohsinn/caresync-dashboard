const API=import.meta.env.VITE_API||'http://localhost:5001/api';
export async function api(path,o={}){
  const t=sessionStorage.getItem('token');
  const r=await fetch(API+path,{method:o.method||'GET',headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:o.body?JSON.stringify(o.body):undefined});
  const d=await r.json().catch(()=>({}));
  if(r.status===401&&path!=='/auth/login'){sessionStorage.clear();window.location.href='/login';}
  if(!r.ok)throw new Error(d.error||'Request failed');return d;
}
