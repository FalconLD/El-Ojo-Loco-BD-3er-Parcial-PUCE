import { useState, useEffect, useCallback } from 'react';
import { alertsApi } from '../services/api';

export default function AlertBanner() {
  const [alerts, setAlerts] = useState([]);
  const [generatedAt, setGeneratedAt] = useState(null);

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await alertsApi.getAlerts();
      if (res.success && res.data) {
        setAlerts(res.data.alerts || []);
        setGeneratedAt(res.data.generatedAt || null);
      }
    } catch {
      setAlerts([]);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  useEffect(() => {
    const id = setInterval(fetchAlerts, 10000);
    return () => clearInterval(id);
  }, [fetchAlerts]);

  if (alerts.length === 0) return null;

  return (
    <div className="mb-6 space-y-2">
      {alerts.map((a) => (
        <div
          key={a.id}
          className={`flex items-center justify-between px-4 py-3 rounded-xl border ${
            a.severity === 'high'
              ? 'bg-red-900/30 border-red-500/50 text-red-200'
              : 'bg-amber-900/30 border-amber-500/50 text-amber-200'
          }`}
        >
          <div>
            <span className="font-semibold">{a.rule}</span>
            <span className="ml-2 text-sm opacity-90">{a.message}</span>
          </div>
          {generatedAt && (
            <span className="text-xs opacity-70">
              {new Date(generatedAt).toLocaleTimeString('es-ES')}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
