import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

export default function Layout({ children }) {
  const { user, isAuth, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-eco-dark-950 via-eco-dark-900 to-eco-emerald-900/10">
      <header className="border-b border-eco-emerald-800/20 bg-eco-dark-900/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-eco-emerald-500 to-eco-emerald-700 flex items-center justify-center shadow-eco">
              <span className="text-xl">♻</span>
            </div>
            <h1 className="text-xl font-semibold text-white tracking-tight">
              Sentinel<span className="text-eco-emerald-400">-Recycle</span>
            </h1>
          </Link>
          <div className="flex items-center gap-4">
            {isAuth ? (
              <>
                <span className="text-sm text-gray-400">
                  Hola, <span className="text-eco-emerald-400">{user?.name}</span>
                </span>
                <Button variant="secondary" onClick={logout} className="py-2 px-4 text-sm">
                  Cerrar sesión
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="secondary" className="py-2 px-4 text-sm">
                    Entrar
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="py-2 px-4 text-sm">Registrarse</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
}
