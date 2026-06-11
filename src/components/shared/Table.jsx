export default function Table({ columns, data, loading }) {
  if (loading) return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div
        className="w-10 h-10 rounded-full border-2 border-t-transparent"
        style={{
          borderColor: 'rgba(201,162,39,0.25)',
          borderTopColor: '#c9a227',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <p className="text-xs text-white/30 tracking-wider uppercase">Loading data…</p>
    </div>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(201,162,39,0.18)' }}>
            {columns.map(col => (
              <th key={col.key} className="tbl-head text-left select-none">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    📭
                  </div>
                  <p className="text-white/25 text-sm">No records found</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={i}
                className="tbl-row"
                style={{
                  borderBottom: '1px solid rgba(255,255,255,0.045)',
                  background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
                }}
              >
                {columns.map(col => (
                  <td key={col.key} className="tbl-cell">
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
