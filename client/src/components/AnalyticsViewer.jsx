import { useState, useEffect, useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { analyticsApi } from '../services/api';
import Card from './Card';

const ETL_STATUS_KEY = 'analytics_etl_last_run';

const LEVEL_COLORS = {
  INFO: 'text-eco-emerald-400',
  WARN: 'text-amber-400',
  ERROR: 'text-red-400',
};

const getEtlStatus = () => {
  try {
    const s = localStorage.getItem(ETL_STATUS_KEY);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
};

const setEtlStatus = (timestamp, count) => {
  localStorage.setItem(ETL_STATUS_KEY, JSON.stringify({ timestamp, count }));
};

export default function AnalyticsViewer() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [etlLoading, setEtlLoading] = useState(false);
  const [filters, setFilters] = useState({ date: '', level: '', action: '' });
  const [appliedFilters, setAppliedFilters] = useState({ date: '', level: '', action: '' });
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [etlStatus, setEtlStatusState] = useState(() => getEtlStatus());

  const fetchDailyStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit };
      if (appliedFilters.date) params.date = appliedFilters.date;
      if (appliedFilters.level) params.level = appliedFilters.level;
      if (appliedFilters.action) params.action = appliedFilters.action;
      const res = await analyticsApi.getDaily(params);
      if (res.success) {
        setData(res.data || []);
        setPagination(res.pagination || { total: 0, pages: 1 });
      } else {
        setError(res.message || 'Error al cargar datos');
        setData([]);
      }
    } catch (err) {
      setError(err.message === 'SESSION_EXPIRED' ? null : (err.message || 'Error de conexión'));
      setData([]);
      if (err.message !== 'SESSION_EXPIRED') {
        toast.error(err.message || 'Error al cargar analytics');
      }
    } finally {
      setLoading(false);
    }
  }, [page, limit, appliedFilters.date, appliedFilters.level, appliedFilters.action]);

  useEffect(() => {
    fetchDailyStats();
  }, [fetchDailyStats]);

  const handleExportCsv = () => {
    if (!data.length) {
      toast.error('No hay datos para exportar');
      return;
    }
    const escape = (v) => {
      const s = String(v ?? '');
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };
    const header = 'date,level,action,count';
    const rows = data.map((r) => [escape(r.date), escape(r.level), escape(r.action), escape(r.count)].join(','));
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-daily-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV descargado');
  };

  const handleRunEtl = async () => {
    setEtlLoading(true);
    try {
      const res = await analyticsApi.runEtl();
      if (res.success) {
        const count = res.data?.count ?? 0;
        const ts = Date.now();
        setEtlStatus(ts, count);
        setEtlStatusState({ timestamp: ts, count });
        toast.success(`ETL ejecutado: ${count} registros generados`);
        fetchDailyStats();
      } else {
        toast.error(res.message || 'Error al ejecutar ETL');
      }
    } catch (err) {
      if (err.message !== 'SESSION_EXPIRED') {
        toast.error(err.message || 'Error al ejecutar ETL');
      }
    } finally {
      setEtlLoading(false);
    }
  };

  const daySummary = useMemo(() => {
    const acc = { total: 0, INFO: 0, WARN: 0, ERROR: 0 };
    data.forEach((r) => {
      acc.total += r.count ?? 0;
      if (r.level && acc[r.level] !== undefined) acc[r.level] += r.count ?? 0;
    });
    return acc;
  }, [data]);

  const chartData = useMemo(() => {
    return [
      { level: 'INFO', count: daySummary.INFO, fill: '#34d399' },
      { level: 'WARN', count: daySummary.WARN, fill: '#fbbf24' },
      { level: 'ERROR', count: daySummary.ERROR, fill: '#f87171' },
    ].filter((d) => d.count > 0);
  }, [daySummary]);

  return (
    <div className="space-y-6">
      {/* ETL Status Card */}
      <Card className="py-4">
        <h3 className="text-sm font-medium text-eco-emerald-400 mb-3">ETL Status</h3>
        <div className="flex flex-wrap gap-6 items-center">
          <div>
            <span className="text-xs text-gray-400 block">Última ejecución</span>
            <span className="text-white font-mono text-sm">
              {etlStatus?.timestamp
                ? new Date(etlStatus.timestamp).toLocaleString('es-ES')
                : 'Nunca'}
            </span>
          </div>
          <div>
            <span className="text-xs text-gray-400 block">Registros generados</span>
            <span className="text-eco-emerald-400 font-semibold">
              {etlStatus?.count ?? '-'}
            </span>
          </div>
          <button
            onClick={handleRunEtl}
            disabled={etlLoading}
            className="px-4 py-2 rounded-lg bg-eco-emerald-600 hover:bg-eco-emerald-500 text-white text-sm font-medium disabled:opacity-50"
          >
            {etlLoading ? 'Ejecutando...' : 'Ejecutar ETL ahora'}
          </button>
        </div>
      </Card>

      {/* Resumen del día */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="py-4">
          <div className="text-sm text-gray-400">Total eventos</div>
          <div className="text-2xl font-bold text-white">{daySummary.total}</div>
        </Card>
        <Card className="py-4">
          <div className="text-sm text-gray-400">INFO</div>
          <div className="text-2xl font-bold text-eco-emerald-400">{daySummary.INFO}</div>
        </Card>
        <Card className="py-4">
          <div className="text-sm text-gray-400">WARN</div>
          <div className="text-2xl font-bold text-amber-400">{daySummary.WARN}</div>
        </Card>
        <Card className="py-4">
          <div className="text-sm text-gray-400">ERROR</div>
          <div className="text-2xl font-bold text-red-400">{daySummary.ERROR}</div>
        </Card>
      </div>

      {/* Gráfico por level */}
      {chartData.length > 0 && (
        <Card>
          <h3 className="text-sm font-medium text-eco-emerald-400 mb-4">
            Eventos por level {appliedFilters.date ? `(${appliedFilters.date})` : '(datos cargados)'}
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a2f" />
                <XAxis dataKey="level" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={{
                    background: '#0f172a',
                    border: '1px solid rgba(5,150,105,0.3)',
                    color: '#e5e7eb',
                  }}
                  itemStyle={{ color: '#e5e7eb' }}
                  labelStyle={{ color: '#e5e7eb' }}
                  cursor={{ stroke: '#334155', strokeWidth: 1 }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} activeBar={{ fillOpacity: 1 }}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card>
        <h3 className="text-lg font-medium text-eco-emerald-400 mb-4">
          Estadísticas diarias (ETL log_stats_daily)
        </h3>
        <div className="flex flex-wrap gap-4 items-end mb-4">
          <button
            onClick={handleExportCsv}
            disabled={loading || !data.length}
            className="px-4 py-2 rounded-lg bg-eco-dark-800 border border-eco-emerald-800/30 text-white text-sm font-medium hover:bg-eco-emerald-900/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Exportar CSV
          </button>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Fecha (YYYY-MM-DD)</label>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm"
            />
          </div>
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
          <button
            onClick={() => {
              setAppliedFilters(filters);
              setPage(1);
            }}
            className="px-4 py-2 rounded-lg bg-eco-emerald-600 hover:bg-eco-emerald-500 text-white text-sm font-medium"
          >
            Buscar
          </button>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Por página</label>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg bg-eco-dark-900 border border-eco-emerald-800/30 text-white text-sm"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto rounded-xl border border-eco-emerald-800/20 bg-eco-dark-900/50">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Cargando...</div>
          ) : error ? (
            <div className="p-8 text-center text-red-400">{error}</div>
          ) : data.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No hay datos. Ejecuta <code className="text-eco-emerald-400">npm run etl:daily</code> para generar estadísticas.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-eco-emerald-800/20 text-left text-gray-400">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Level</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Count</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr
                    key={`${row.date}-${row.level}-${row.action}-${i}`}
                    onClick={() => setSelectedRecord(row)}
                    className="border-b border-eco-emerald-800/10 hover:bg-eco-emerald-900/10 cursor-pointer"
                  >
                    <td className="px-4 py-2 text-gray-300 font-mono text-xs">{row.date}</td>
                    <td className={`px-4 py-2 font-semibold ${LEVEL_COLORS[row.level] || 'text-gray-400'}`}>
                      {row.level}
                    </td>
                    <td className="px-4 py-2 text-eco-emerald-300">{row.action}</td>
                    <td className="px-4 py-2 text-gray-300">{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Paginación */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Mostrando {data.length} de {pagination.total} registros
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="px-4 py-2 rounded-lg bg-eco-dark-800 border border-eco-emerald-800/30 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-eco-emerald-900/30"
            >
              Anterior
            </button>
            <span className="px-4 py-2 text-sm text-gray-400 self-center">
              Página {page} de {Math.max(1, pagination.pages)}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={page >= pagination.pages || loading}
              className="px-4 py-2 rounded-lg bg-eco-dark-800 border border-eco-emerald-800/30 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-eco-emerald-900/30"
            >
              Siguiente
            </button>
          </div>
        </div>
      </Card>

      {/* Modal: detalle del registro */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="max-w-md w-full mx-4 rounded-xl bg-eco-dark-800 border border-eco-emerald-800/30 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-eco-emerald-800/20">
              <span className="text-sm font-medium text-eco-emerald-400">Detalle del registro</span>
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-3 py-1 rounded-lg bg-eco-dark-900 hover:bg-eco-emerald-900/30 text-gray-400 hover:text-white text-sm"
              >
                Cerrar
              </button>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <div>
                <span className="text-gray-500 block mb-0.5">Fecha</span>
                <span className="text-gray-300 font-mono">{selectedRecord.date}</span>
              </div>
              <div>
                <span className="text-gray-500 block mb-0.5">Level</span>
                <span className={`font-semibold ${LEVEL_COLORS[selectedRecord.level] || 'text-gray-400'}`}>
                  {selectedRecord.level}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block mb-0.5">Acción</span>
                <span className="text-eco-emerald-300">{selectedRecord.action}</span>
              </div>
              <div>
                <span className="text-gray-500 block mb-0.5">Ocurrencias</span>
                <span className="text-white font-medium">{selectedRecord.count}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
