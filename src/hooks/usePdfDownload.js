import { useState } from 'react';

export function usePdfDownload() {
  const [loading, setLoading] = useState({});

  const download = async (endpoint, filename, key) => {
    setLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const token = localStorage.getItem('token');
      const res   = await fetch(`/api${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Download failed');
      }
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Failed to download PDF');
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  return { download, loading };
}
