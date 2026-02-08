import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import Button from '../components/Button';
import Card from '../components/Card';
import Layout from '../components/Layout';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuth) navigate('/', { replace: true });
  }, [isAuth, navigate]);

  useEffect(() => {
    if (localStorage.getItem('sessionExpired') === '1') {
      localStorage.removeItem('sessionExpired');
      toast.error('Tu sesión expiró, inicia sesión de nuevo');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      if (res.success) {
        login(res.data.user, res.data.token);
        toast.success('Bienvenido');
        navigate('/');
      } else {
        toast.error(res.message || 'Error al iniciar sesión');
      }
    } catch (err) {
      toast.error(err.message?.includes('fetch') ? 'Servidor no disponible. ¿Está corriendo el backend?' : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto">
        <Card>
          <h2 className="text-xl font-semibold text-white mb-1">Iniciar sesión</h2>
          <p className="text-gray-400 text-sm mb-6">Accede a tu cuenta Sentinel-Recycle</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-eco-dark-900 border border-eco-emerald-800/30 text-white focus:border-eco-emerald-500 focus:ring-1 focus:ring-eco-emerald-500 outline-none"
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-eco-dark-900 border border-eco-emerald-800/30 text-white focus:border-eco-emerald-500 focus:ring-1 focus:ring-eco-emerald-500 outline-none"
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
          <p className="mt-4 text-sm text-gray-400">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-eco-emerald-400 hover:underline">
              Registrarse
            </Link>
          </p>
        </Card>
      </div>
    </Layout>
  );
}
