import { Download, Loader2 } from 'lucide-react';

export default function DownloadButton({ onClick, loading, label, icon: Icon = Download, className = '' }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      style={{ background: 'linear-gradient(135deg,#c9a227,#ffca28)', color: '#0a1628' }}
    >
      {loading
        ? <Loader2 size={14} className="animate-spin" />
        : <Icon size={14} />}
      {loading ? 'Generating...' : label}
    </button>
  );
}
