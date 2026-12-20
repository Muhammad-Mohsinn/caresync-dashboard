const COLORS=['#0D9488','#6366F1','#D97706','#DB2777','#2563EB','#7C3AED'];
export const initials=n=>n.split(' ').filter(w=>!/^dr\.?$/i.test(w)).map(w=>w[0]).join('').slice(0,2).toUpperCase();
export const Avatar=({id,name})=><div className="avatar" style={{background:COLORS[id%COLORS.length]}}>{initials(name)}</div>;
export const money=n=>'PKR '+Number(n).toLocaleString();
export const badge={scheduled:'text-bg-primary',completed:'text-bg-success',cancelled:'text-bg-danger'};
export function Modal({title,onClose,children}){return(<><div className="modal d-block" role="dialog" aria-modal="true" onClick={onClose}><div className="modal-dialog modal-dialog-centered" onClick={e=>e.stopPropagation()}><div className="modal-content">
  <div className="modal-header"><h2 className="modal-title fs-5">{title}</h2><button type="button" className="btn-close" aria-label="Close" onClick={onClose}/></div><div className="modal-body">{children}</div></div></div></div><div className="modal-backdrop show"/></>);}
