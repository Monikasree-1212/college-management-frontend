import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { DollarSign, CheckCircle, Clock, AlertTriangle, Download, Loader2 } from 'lucide-react';

const statusIcon  = (s) => {
  if (s === 'paid')    return <CheckCircle  size={14} className="text-green-400" />;
  if (s === 'overdue') return <AlertTriangle size={14} className="text-red-400" />;
  return <Clock size={14} className="text-yellow-400" />;
};
const statusBadge = (s) => {
  if (s === 'paid')    return 'badge-green';
  if (s === 'overdue') return 'badge-red';
  return 'badge-yellow';
};

export default function StudentFees() {
  const { user }                  = useAuth();
  const [fees, setFees]           = useState([]);
  const [profile, setProfile]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [dlLoading, setDlLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/fees/me'),
      api.get('/students/me'),
    ])
      .then(([fRes, pRes]) => { setFees(fRes.data); setProfile(pRes.data); })
      .catch(() => toast.error('Failed to load fee data'))
      .finally(() => setLoading(false));
  }, []);

  // Safe totals — never NaN
  const total   = fees.reduce((s, f) => s + (Number(f.amount) || 0), 0);
  const paid    = fees.filter(f => f.status === 'paid').reduce((s, f) => s + (Number(f.amount) || 0), 0);
  const pending = total - paid;

  // ── PDF receipt generator ──────────────────────────────────────────────────
  const handleDownloadReceipt = async () => {
    if (!fees.length) {
      toast.error('No fee records available to generate receipt');
      return;
    }
    setDlLoading(true);
    try {
      const { default: jsPDF }     = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const W   = doc.internal.pageSize.getWidth();

      // ── Header ────────────────────────────────────────────────────────────
      doc.setFillColor(10, 22, 40);
      doc.rect(0, 0, W, 42, 'F');

      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(201, 162, 39);
      doc.text('EduManage University', W / 2, 14, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(200, 200, 200);
      doc.text('Official Fee Receipt', W / 2, 22, { align: 'center' });

      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Receipt Date: ${new Date().toLocaleString()}`, W / 2, 30, { align: 'center' });

      // Receipt number (timestamp-based)
      const receiptNo = `RCP-${Date.now().toString().slice(-8)}`;
      doc.setFontSize(8);
      doc.setTextColor(201, 162, 39);
      doc.text(`Receipt No: ${receiptNo}`, W / 2, 37, { align: 'center' });

      // ── Student info box ──────────────────────────────────────────────────
      doc.setFillColor(245, 247, 250);
      doc.roundedRect(14, 48, W - 28, 32, 3, 3, 'F');

      const infoRows = [
        ['Student Name', user?.name            || '—', 'Roll Number', profile?.rollNumber       || '—'],
        ['Department',   profile?.department?.name || '—', 'Semester', profile?.semester ? `Semester ${profile.semester}` : '—'],
        ['Email',        user?.email            || '—', 'Academic Year', new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)],
      ];
      infoRows.forEach(([l1, v1, l2, v2], i) => {
        const y  = 56 + i * 9;
        const lX = 20, rX = W / 2 + 6;
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');   doc.setTextColor(120, 120, 120); doc.text(l1 + ':', lX, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(30,  30,  30);  doc.text(String(v1), lX + 28, y);
        doc.setFont('helvetica', 'bold');   doc.setTextColor(120, 120, 120); doc.text(l2 + ':', rX, y);
        doc.setFont('helvetica', 'normal'); doc.setTextColor(30,  30,  30);  doc.text(String(v2), rX + 28, y);
      });

      // ── Summary strip ─────────────────────────────────────────────────────
      doc.setFillColor(10, 22, 40);
      doc.roundedRect(14, 84, W - 28, 18, 2, 2, 'F');

      const summaryItems = [
        { label: 'Total Fees',  value: `Rs.${total.toLocaleString('en-IN')}` },
        { label: 'Paid',        value: `Rs.${paid.toLocaleString('en-IN')}` },
        { label: 'Pending',     value: `Rs.${pending.toLocaleString('en-IN')}` },
      ];
      summaryItems.forEach((s, i) => {
        const x = 28 + i * ((W - 28) / 3);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(i === 0 ? 201 : i === 1 ? 74 : 248, i === 0 ? 162 : i === 1 ? 222 : 113, i === 0 ? 39 : i === 1 ? 128 : 113);
        doc.text(s.value, x, 93, { align: 'center' });
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(160, 160, 160);
        doc.text(s.label, x, 99, { align: 'center' });
      });

      // ── Fee details table ─────────────────────────────────────────────────
      const tableRows = fees.map((f, i) => [
        i + 1,
        f.feeType ? f.feeType.charAt(0).toUpperCase() + f.feeType.slice(1) : '—',
        `Rs.${(Number(f.amount) || 0).toLocaleString('en-IN')}`,
        f.semester ? `Sem ${f.semester}` : '—',
        f.dueDate  ? new Date(f.dueDate).toLocaleDateString('en-IN')  : '—',
        f.paidDate ? new Date(f.paidDate).toLocaleDateString('en-IN') : '—',
        f.status   ? f.status.charAt(0).toUpperCase() + f.status.slice(1) : '—',
        f.transactionId || '—',
      ]);

      autoTable(doc, {
        startY: 108,
        head: [['#', 'Fee Type', 'Amount', 'Semester', 'Due Date', 'Paid Date', 'Status', 'Transaction ID']],
        body: tableRows,
        theme: 'grid',
        headStyles: {
          fillColor:  [10, 22, 40],
          textColor:  [201, 162, 39],
          fontStyle:  'bold',
          fontSize:   8.5,
        },
        bodyStyles: { fontSize: 8, textColor: [40, 40, 40] },
        alternateRowStyles: { fillColor: [248, 249, 252] },
        columnStyles: {
          0: { cellWidth: 8,  halign: 'center' },
          2: { cellWidth: 26, halign: 'right'  },
          3: { cellWidth: 18, halign: 'center' },
          4: { cellWidth: 22, halign: 'center' },
          5: { cellWidth: 22, halign: 'center' },
          6: { cellWidth: 18, halign: 'center', fontStyle: 'bold' },
        },
        // Colour-code the Status column
        didDrawCell: (data) => {
          if (data.section === 'body' && data.column.index === 6) {
            const s = String(data.cell.raw).toLowerCase();
            if      (s === 'paid')    doc.setTextColor(34,  197, 94);
            else if (s === 'overdue') doc.setTextColor(239, 68,  68);
            else                      doc.setTextColor(234, 179, 8);
          }
        },
      });

      // ── Footer ────────────────────────────────────────────────────────────
      const footerY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(160, 160, 160);
      doc.text('* This is a computer-generated receipt and does not require a physical signature.', 14, footerY);
      doc.text('* For queries, contact the finance office at finance@edumanage.edu', 14, footerY + 5);

      // ── Page border ───────────────────────────────────────────────────────
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.4);
      doc.rect(8, 8, W - 16, doc.internal.pageSize.getHeight() - 16);

      const rollNo   = profile?.rollNumber || 'student';
      doc.save(`fee-receipt-${rollNo}-${receiptNo}.pdf`);
      toast.success('Fee receipt downloaded successfully!');
    } catch (err) {
      console.error('Receipt Generation Error:', err);
      toast.error('Failed to generate receipt: ' + (err.message || 'Unknown error'));
    } finally {
      setDlLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-gold-500/30 border-t-gold-400 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="section-subtitle text-xs mb-1">Financial</p>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <DollarSign size={20} style={{ color: '#c9a227' }} /> Fee Status
          </h2>
        </div>
        {/* Always visible — shows error toast when no data */}
        <button
          onClick={handleDownloadReceipt}
          disabled={dlLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
                     transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed
                     hover:brightness-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)', color: '#0a1628' }}
        >
          {dlLoading
            ? <Loader2 size={14} className="animate-spin" />
            : <Download size={14} />}
          {dlLoading ? 'Generating...' : 'Fee Receipt'}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Fees', value: `₹${total.toLocaleString('en-IN')}`,   color: '#c9a227', bg: 'rgba(201,162,39,0.12)',  border: 'rgba(201,162,39,0.25)'  },
          { label: 'Paid',       value: `₹${paid.toLocaleString('en-IN')}`,    color: '#4ade80', bg: 'rgba(74,222,128,0.10)',  border: 'rgba(74,222,128,0.25)'  },
          { label: 'Pending',    value: `₹${pending.toLocaleString('en-IN')}`, color: '#f87171', bg: 'rgba(248,113,113,0.10)', border: 'rgba(248,113,113,0.25)' },
        ].map((s, i) => (
          <div key={i} className="card text-center" style={{ borderColor: s.border, background: s.bg }}>
            <p className="text-2xl font-bold mb-1" style={{ color: s.color }}>{s.value}</p>
            <p className="text-white/40 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="card">
          <div className="flex justify-between text-xs text-white/40 mb-2">
            <span>Payment Progress</span>
            <span>{Math.round((paid / total) * 100)}% completed</span>
          </div>
          <div className="w-full h-3 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-3 rounded-full transition-all duration-700"
              style={{ width: `${(paid / total) * 100}%`, background: 'linear-gradient(90deg,#c9a227,#4ade80)' }} />
          </div>
        </div>
      )}

      {/* Fee table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <h3 className="text-white font-semibold">Fee Details</h3>
        </div>
        {fees.length === 0 ? (
          <div className="text-center py-16">
            <DollarSign size={40} className="mx-auto mb-3 text-white/15" />
            <p className="text-white/30">No fee records available</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(201,162,39,0.15)' }}>
                {['Type', 'Amount', 'Due Date', 'Paid Date', 'Status', 'Transaction'].map(h => (
                  <th key={h} className="text-left py-3.5 px-4 text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'rgba(201,162,39,0.65)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f._id} className="table-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td className="py-3.5 px-4 font-medium text-white/85 capitalize">{f.feeType}</td>
                  <td className="py-3.5 px-4 font-semibold" style={{ color: '#c9a227' }}>
                    ₹{(Number(f.amount) || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-white/50">
                    {f.dueDate ? new Date(f.dueDate).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-white/50">
                    {f.paidDate ? new Date(f.paidDate).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      {statusIcon(f.status)}
                      <span className={statusBadge(f.status)}>{f.status}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-white/30 text-xs font-mono">
                    {f.transactionId || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
