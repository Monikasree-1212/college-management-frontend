import { Search, Plus } from 'lucide-react';

export default function PageHeader({
  subtitle, title, icon: Icon,
  searchValue, onSearch, searchPlaceholder,
  onAdd, addLabel,
  count, countLabel,
  children,
}) {
  return (
    <div className="space-y-4">
      {/* Title row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {subtitle && (
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#c9a227' }}>
              {subtitle}
            </p>
          )}
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mt-0.5">
            {Icon && <Icon size={20} style={{ color: '#c9a227' }} />}
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {onSearch !== undefined && (
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.28)' }} />
              <input
                className="input pl-9 text-sm"
                style={{ width: 210 }}
                placeholder={searchPlaceholder || 'Search…'}
                value={searchValue}
                onChange={e => onSearch(e.target.value)}
              />
            </div>
          )}
          {onAdd && (
            <button
              onClick={onAdd}
              className="btn-gold flex items-center gap-2 text-sm px-4 py-2.5"
              style={{ background: 'linear-gradient(135deg,#b8901f,#ffca28)' }}
            >
              <Plus size={14} /> {addLabel || 'Add'}
            </button>
          )}
          {children}
        </div>
      </div>

      {/* Count bar */}
      {count !== undefined && (
        <div
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <span className="w-2 h-2 rounded-full" style={{ background: '#c9a227' }} />
          <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.45)' }}>
            <span className="text-white font-bold">{count}</span> {countLabel || 'records'}
          </span>
        </div>
      )}
    </div>
  );
}
