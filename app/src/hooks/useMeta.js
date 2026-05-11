import { useState, useEffect } from 'react';

export function useMeta() {
  const [meta, setMeta] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/meta.json')
      .then(r => r.json())
      .then(data => {
        setMeta(data.pokemon || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return { meta, loading };
}
