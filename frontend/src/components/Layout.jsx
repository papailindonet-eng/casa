import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header>
        <h1>Casa Sportsbook</h1>
        <nav>
          <Link to="/">Eventos</Link>
          {user && <Link to="/dashboard">Painel</Link>}
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user ? <button onClick={logout}>Sair</button> : <Link to="/auth">Entrar</Link>}
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
