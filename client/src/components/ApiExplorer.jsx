import { useState } from 'react';
import toast from 'react-hot-toast';
import Card from './Card';

const ENDPOINTS = [
  { label: 'GET /api/logs?limit=20', url: '/api/logs?limit=20' },
  { label: 'GET /api/logs/stats', url: '/api/logs/stats' },
  { label: 'GET /api/alerts', url: '/api/alerts' },
  { label: 'GET /api/analytics/daily?page=1&limit=50', url: '/api/analytics/daily?page=1&limit=50' },
];

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export default function ApiExplorer() {
  const [tokenVisible, setTokenVisible] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState(ENDPOINTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const token = localStorage.getItem('token') || '';

  const handleCopyToken = () => {
    if (!token) {
      toast.error('No hay token');
      return;
    }
    navigator.clipboard.writeText(token);
    toast.success('Token copiado');
  };

  const handleExecute = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const r = await fetch(selectedEndpoint.url, { headers: getAuthHeaders() });
      const text = await r.text();
      let jsonStr = text;
      try {
        const parsed = text ? JSON.parse(text) : null;
        jsonStr = JSON.stringify(parsed, null, 2);
      } catch {
        // mantener texto plano si no es JSON
      }
      setResult({
        status: r.status,
        statusText: r.statusText,
        body: jsonStr,
      });
    } catch (err) {
      setError(err.message || 'Error de conexión');
      setResult(null);
      toast.error(err.message || 'Error al ejecutar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <h3 className="text-lg font-medium text-eco-emerald-400 mb-4">API Explorer</h3>

        {/* Token */}
        <div className="mb-6">
          <label className="block text-xs text-gray-400 mb-2">Token actual</label>
          <div className="flex flex-wrap gap-2 items-center">
            <code className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-gray-300 text-xs font-mono truncate">
              {tokenVisible ? (token || '(vacío)') : '••••••••••••••••'}
            </code>
            <button
              onClick={() => setTokenVisible((v) => !v)}
              className="px-3 py-2 rounded-lg bg-eco-dark-800 border border-eco-emerald-800/30 text-white text-sm hover:bg-eco-emerald-900/30"
            >
              {tokenVisible ? 'Ocultar' : 'Mostrar'}
            </button>
            <button
              onClick={handleCopyToken}
              className="px-3 py-2 rounded-lg bg-eco-dark-800 border border-eco-emerald-800/30 text-white text-sm hover:bg-eco-emerald-900/30"
            >
              Copiar token
            </button>
          </div>
        </div>

        {/* Endpoint selector */}
        <div className="mb-4">
          <label className="block text-xs text-gray-400 mb-2">Endpoint</label>
          <select
            value={selectedEndpoint.url}
            onChange={(e) => {
              const ep = ENDPOINTS.find((x) => x.url === e.target.value);
              if (ep) setSelectedEndpoint(ep);
            }}
            className="w-full px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm"
          >
            {ENDPOINTS.map((ep) => (
              <option key={ep.url} value={ep.url}>
                {ep.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleExecute}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-eco-emerald-600 hover:bg-eco-emerald-500 text-white text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Ejecutando...' : 'Ejecutar'}
        </button>
      </Card>

      {/* Resultado */}
      {(result || error) && (
        <Card>
          <h4 className="text-sm font-medium text-eco-emerald-400 mb-3">Respuesta</h4>
          {error ? (
            <p className="text-red-400 text-sm">{error}</p>
          ) : (
            <>
              <div className="mb-2 text-sm text-gray-400">
                Status: <span className="text-white font-mono">{result.status} {result.statusText}</span>
              </div>
              <pre className="p-4 rounded-xl bg-eco-dark-900 border border-eco-emerald-800/20 text-xs text-gray-300 font-mono overflow-auto max-h-96">
                <code>{result.body}</code>
              </pre>
            </>
          )}
        </Card>
      )}
    </div>
  );
}
