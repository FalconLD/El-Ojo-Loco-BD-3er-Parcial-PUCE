import { useState, useEffect, useCallback } from 'react';
import { logsApi } from '../services/api';
import Card from './Card';
import Button from './Button';

const LEVEL_COLORS = {
  INFO: 'text-eco-emerald-400',
  WARN: 'text-amber-400',
  ERROR: 'text-red-400',
};

export default function LogViewer({ onSimularError }) {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    level: '',
    action: '',
    startDate: '',
    endDate: '',
    limit: 50,
  });
  const [total, setTotal] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = useCallback(async () => {
    const params = { limit: filters.limit, skip: 0 };
    if (filters.level) params.level = filters.level;
    if (filters.action) params.action = filters.action;
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    const res = await logsApi.getLogs(params);
    if (res.success) {
      setLogs(res.data);
      setTotal(res.pagination?.total ?? res.data.length);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    const params = {};
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
    const res = await logsApi.getStats(params);
    if (res.success) setStats(res.data);
  }, [filters.startDate, filters.endDate]);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchLogs(), fetchStats()]).finally(() => setLoading(false));
  }, [fetchLogs, fetchStats]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(fetchLogs, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, fetchLogs]);

  const formatDate = (d) => {
    if (!d) return '-';
    const date = new Date(d);
    return date.toLocaleString('es-ES', {
      dateStyle: 'short',
      timeStyle: 'medium',
    });
  };

  return (
    <div className="space-y-6">
      {/* Stats cards - estilo Grafana */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="py-4">
            <div className="text-sm text-gray-400">Total logs</div>
            <div className="text-2xl font-bold text-white">{stats.total}</div>
          </Card>
          <Card className="py-4">
            <div className="text-sm text-gray-400">INFO</div>
            <div className="text-2xl font-bold text-eco-emerald-400">{stats.byLevel?.INFO ?? 0}</div>
          </Card>
          <Card className="py-4">
            <div className="text-sm text-gray-400">WARN</div>
            <div className="text-2xl font-bold text-amber-400">{stats.byLevel?.WARN ?? 0}</div>
          </Card>
          <Card className="py-4">
            <div className="text-sm text-gray-400">ERROR</div>
            <div className="text-2xl font-bold text-red-400">{stats.byLevel?.ERROR ?? 0}</div>
          </Card>
        </div>
      )}

      {/* Filtros */}
      <Card>
        <h3 className="text-lg font-medium text-eco-emerald-400 mb-4">Explorador de Logs</h3>
        <div className="flex flex-wrap gap-4 items-end mb-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Level</label>
            <select
              value={filters.level}
              onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm"
            >
              <option value="">Todos</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Acción</label>
            <input
              type="text"
              placeholder="Filtrar por acción"
              value={filters.action}
              onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm w-40"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Desde</label>
            <input
              type="datetime-local"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Hasta</label>
            <input
              type="datetime-local"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Límite</label>
            <select
              value={filters.limit}
              onChange={(e) => setFilters((f) => ({ ...f, limit: Number(e.target.value) }))}
              className="px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </div>
          <button
            onClick={() => {
              setLoading(true);
              fetchLogs().then(fetchStats).finally(() => setLoading(false));
            }}
            className="px-4 py-2 rounded-lg bg-eco-emerald-600 hover:bg-eco-emerald-500 text-white text-sm font-medium"
          >
            Buscar
          </button>
          {onSimularError && (
            <Button variant="secondary" onClick={onSimularError}>
              Simular Error (Pruebas)
            </Button>
          )}
          <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto-refresh 5s
          </label>
        </div>

        {/* Tabla de logs */}
        <div className="overflow-x-auto rounded-xl border border-eco-emerald-800/20 bg-eco-dark-900/50">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Cargando logs...</div>
          ) : logs.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No hay logs</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-eco-emerald-800/20 text-left text-gray-400">
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-4 py-3 font-medium">Level</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">User ID</th>
                  <th className="px-4 py-3 font-medium">Metadata</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log._id}
                    onClick={() => setSelectedLog(log)}
                    className="border-b border-eco-emerald-800/10 hover:bg-eco-emerald-900/10 cursor-pointer"
                  >
                    <td className="px-4 py-2 text-gray-300 font-mono text-xs">
                      {formatDate(log.timestamp)}
                    </td>
                    <td className={`px-4 py-2 font-semibold ${LEVEL_COLORS[log.level] || 'text-gray-400'}`}>
                      {log.level}
                    </td>
                    <td className="px-4 py-2 text-eco-emerald-300">{log.action}</td>
                    <td className="px-4 py-2 text-gray-300">{log.user_id}</td>
                    <td className="px-4 py-2 max-w-xs truncate text-gray-400" title={JSON.stringify(log.metadata)}>
                      {Object.keys(log.metadata || {}).length > 0
                        ? JSON.stringify(log.metadata)
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="mt-2 text-xs text-gray-500">
          Mostrando {logs.length} de {total} logs
        </div>
      </Card>

      {/* Modal: JSON del log completo */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="max-w-2xl w-full mx-4 max-h-[80vh] rounded-xl bg-eco-dark-800 border border-eco-emerald-800/30 shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-eco-emerald-800/20">
              <span className="text-sm font-medium text-eco-emerald-400">Log completo</span>
              <button
                onClick={() => setSelectedLog(null)}
                className="px-3 py-1 rounded-lg bg-eco-dark-900 hover:bg-eco-emerald-900/30 text-gray-400 hover:text-white text-sm"
              >
                Cerrar
              </button>
            </div>
            <pre className="p-4 overflow-auto text-xs text-gray-300 font-mono flex-1">
              {JSON.stringify(selectedLog, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
