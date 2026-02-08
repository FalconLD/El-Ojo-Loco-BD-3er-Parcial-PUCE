import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import Button from '../components/Button';
import Layout from '../components/Layout';
import LogViewer from '../components/LogViewer';
import AnalyticsViewer from '../components/AnalyticsViewer';
import ApiExplorer from '../components/ApiExplorer';
import AlertBanner from '../components/AlertBanner';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import { recyclingApi } from '../services/api';
import { sendLog } from '../services/logService';

const MATERIALES = ['Plástico', 'Papel', 'Vidrio', 'Metal', 'Orgánico'];

function DashboardContent() {
  const [material, setMaterial] = useState('');
  const [peso, setPeso] = useState('');
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [totalPuntos, setTotalPuntos] = useState(0);
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('reciclar');

  const loadRecords = () => {
    recyclingApi.getMyRecords().then((res) => {
      if (res.success) {
        setRecords(res.data.records);
        setTotalPuntos(res.data.totalPuntos);
      }
    });
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleRegistrarReciclaje = async (e) => {
    e.preventDefault();
    if (!material || !peso || peso <= 0) {
      toast.error('Completa todos los campos correctamente');
      return;
    }

    setLoading(true);
    try {
      const res = await recyclingApi.register(material, parseFloat(peso));
      if (res.success) {
        toast.success(`¡Reciclaje registrado! +${res.data.puntos} puntos`);
        setMaterial('');
        setPeso('');
        loadRecords();
      } else {
        toast.error(res.message || 'Error al registrar');
      }
    } catch {
      toast.error('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleSimularError = async () => {
    try {
      await sendLog({
        level: 'ERROR',
        action: 'simulacion_error_sistema',
        user_id: user?.id || 'anonymous',
        metadata: {
          tipo: 'SYSTEM_FAILURE',
          descripcion: 'Error simulado para pruebas de observabilidad',
          componente: 'frontend-chaos-button',
        },
      });
      toast.error('Error simulado. Revisa el visor de logs.');
    } catch {
      toast.error('No se pudo enviar el log');
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <AlertBanner />
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-white mb-1">Dashboard</h2>
            <p className="text-gray-400">Registra reciclajes y revisa la trazabilidad</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('reciclar')}
              className={`px-4 py-2 rounded-xl font-medium transition ${
                activeTab === 'reciclar'
                  ? 'bg-eco-emerald-600 text-white'
                  : 'bg-eco-dark-800 text-gray-400 hover:text-white'
              }`}
            >
              Reciclar
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-4 py-2 rounded-xl font-medium transition ${
                activeTab === 'logs'
                  ? 'bg-eco-emerald-600 text-white'
                  : 'bg-eco-dark-800 text-gray-400 hover:text-white'
              }`}
            >
              Logs (Grafana)
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-xl font-medium transition ${
                activeTab === 'analytics'
                  ? 'bg-eco-emerald-600 text-white'
                  : 'bg-eco-dark-800 text-gray-400 hover:text-white'
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveTab('api-explorer')}
              className={`px-4 py-2 rounded-xl font-medium transition ${
                activeTab === 'api-explorer'
                  ? 'bg-eco-emerald-600 text-white'
                  : 'bg-eco-dark-800 text-gray-400 hover:text-white'
              }`}
            >
              API Explorer
            </button>
          </div>
        </div>

        {activeTab === 'reciclar' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="py-4">
                <div className="text-sm text-gray-400">Total puntos</div>
                <div className="text-3xl font-bold text-eco-emerald-400">{totalPuntos}</div>
              </Card>
              <Card className="py-4">
                <div className="text-sm text-gray-400">Registros</div>
                <div className="text-3xl font-bold text-white">{records.length}</div>
              </Card>
              <Card className="py-4">
                <div className="text-sm text-gray-400">Usuario</div>
                <div className="text-lg font-medium text-white truncate">{user?.email}</div>
              </Card>
            </div>

            <Card>
              <h3 className="text-lg font-medium text-eco-emerald-400 mb-4">Registrar Reciclaje</h3>
              <form onSubmit={handleRegistrarReciclaje} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Material</label>
                    <select
                      value={material}
                      onChange={(e) => setMaterial(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-eco-dark-900 border border-eco-emerald-800/30 text-white focus:border-eco-emerald-500 focus:ring-1 focus:ring-eco-emerald-500 outline-none"
                    >
                      <option value="">Selecciona un material</option>
                      {MATERIALES.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Peso (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={peso}
                      onChange={(e) => setPeso(e.target.value)}
                      placeholder="Ej: 2.5"
                      className="w-full px-4 py-3 rounded-xl bg-eco-dark-900 border border-eco-emerald-800/30 text-white placeholder-gray-500 focus:border-eco-emerald-500 focus:ring-1 focus:ring-eco-emerald-500 outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Registrando...' : 'Registrar Reciclaje'}
                  </Button>
                </div>
              </form>
            </Card>

            {records.length > 0 && (
              <Card>
                <h3 className="text-lg font-medium text-eco-emerald-400 mb-4">Mis registros</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-400 border-b border-eco-emerald-800/20">
                        <th className="px-4 py-2">Fecha</th>
                        <th className="px-4 py-2">Material</th>
                        <th className="px-4 py-2">Peso (kg)</th>
                        <th className="px-4 py-2">Puntos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((r) => (
                        <tr key={r._id} className="border-b border-eco-emerald-800/10">
                          <td className="px-4 py-2 text-gray-300">
                            {new Date(r.createdAt).toLocaleString('es-ES')}
                          </td>
                          <td className="px-4 py-2 text-eco-emerald-300">{r.material}</td>
                          <td className="px-4 py-2 text-gray-300">{r.peso_kg}</td>
                          <td className="px-4 py-2 text-eco-emerald-400 font-medium">+{r.puntos}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        )}

        {activeTab === 'logs' && <LogViewer onSimularError={handleSimularError} />}
        {activeTab === 'analytics' && <AnalyticsViewer />}
        {activeTab === 'api-explorer' && <ApiExplorer />}
      </div>
    </Layout>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
