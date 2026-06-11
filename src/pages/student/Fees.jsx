import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { DollarSign, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { usePdfDownload } from '../../hooks/usePdfDownload';
import DownloadButton from '../../components/shared/DownloadButton';

export default function StudentFees() {
  const [fees, setFees]       = useState([]);
  const [loading, setLoading] = useState(true);
  const { download, loading: dlLoading } = usePdfDownload();

  useEffect(() => {
    api.get('/fees/me').then(({ data }) => setFees(data)).finally(() => setLoading(false));
  }, []);

  const total   = fees.reduce((s,f) => s+f.amount, 0);
  const paid    = fees.filter(f=>f.status==='paid').reduce((s,f) => s+f.amount, 0);
  const pending = total - paid;

  const statusIcon = (s) => {
    if (s==='paid')    return <CheckCircle size={14} className="text-green-400" />;
    if (s==='overdue') return <AlertTriangle size={14} className="text-red-400" />;
    return <Clock size={14} className="text-yellow-400" />;
  };
  const statusBadge = (s) => {
    if (s==='paid')    return 'badge-green';
    if (s==='overdue') return 'badge-red';
    return 'badge-yellow';
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs mb-1">Financial</p>
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><DollarSign size={20} style={{color:'#c9a227'}} /> Fee Status</h2>
        </div>
        <DownloadButton label="Fee Receipt" loading={dlLoading['fee-receipt']}
          onClick={() => download('/reports/fee-receipt/me', 'fee-receipt.pdf', 'fee-receipt')} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label:'Total Fees',   value:`₹${total.toLocaleString()}`,   color:'#c9a227', bg:'rgba(201,162,39,0.12)', border:'rgba(201,162,39,0.25)' },
          { label:'Paid',         value:`₹${paid.toLocaleString()}`,    color:'#4ade80', bg:'rgba(74,222,128,0.10)', border:'rgba(74,222,128,0.25)' },
          { label:'Pending',      value:`₹${pending.toLocaleString()}`, color:'#f87171', bg:'rgba(248,113,113,0.10)', border:'rgba(248,113,113,0.25)' },
        ].map((s,i) => (
          <div key={i} className="card text-center" style={{ borderColor:s.border, background:s.bg }}>
            <p className="text-2xl font-bold mb-1" style={{color:s.color}}>{s.value}</p>
            <p className="text-white/40 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="card">
          <div className="flex justify-between text-xs text-white/40 mb-2">
            <span>Payment Progress</span>
            <span>{Math.round((paid/total)*100)}% completed</span>
          </div>
          <div className="w-full h-3 rounded-full" style={{background:'rgba(255,255,255,0.08)'}}>
            <div className="h-3 rounded-full transition-all duration-700"
              style={{ width:`${(paid/total)*100}%`, background:'linear-gradient(90deg,#c9a227,#4ade80)' }} />
          </div>
        </div>
      )}

      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4" style={{borderBottom:'1px solid rgba(255,255,255,0.07)'}}>
          <h3 className="text-white font-semibold">Fee Details</h3>
        </div>
        {fees.length === 0 ? (
          <div className="text-center py-16">
            <DollarSign size={40} className="mx-auto mb-3 text-white/15" />
            <p className="text-white/30">No fee records</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{borderBottom:'1px solid rgba(201,162,39,0.15)'}}>
                {['Type','Amount','Due Date','Paid Date','Status','Transaction'].map(h=>(
                  <th key={h} className="text-left py-3.5 px-4 text-xs font-bold uppercase tracking-wider" style={{color:'rgba(201,162,39,0.65)'}}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f._id} className="table-row" style={{borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
                  <td className="py-3.5 px-4 font-medium text-white/85 capitalize">{f.feeType}</td>
                  <td className="py-3.5 px-4 font-semibold" style={{color:'#c9a227'}}>₹{f.amount.toLocaleString()}</td>
                  <td className="py-3.5 px-4 text-white/50">{new Date(f.dueDate).toLocaleDateString('en-IN')}</td>
                  <td className="py-3.5 px-4 text-white/50">{f.paidDate ? new Date(f.paidDate).toLocaleDateString('en-IN') : '—'}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      {statusIcon(f.status)}
                      <span className={statusBadge(f.status)}>{f.status}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-white/30 text-xs font-mono">{f.transactionId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
