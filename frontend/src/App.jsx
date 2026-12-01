import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Link, useNavigate, Outlet, Navigate } from 'react-router-dom';
import { ArrowLeftRight, CircleDollarSign, History, User, LogOut, Sun, Moon } from 'lucide-react';
import Conversor from './pages/Conversor/Conversor';
import PrincipaisMoedas from './pages/PrincipaisMoedas/PrincipaisMoedas';
import Historico from './pages/Historico/Historico';
import Perfil from './pages/Perfil/Perfil';
import Login from './pages/login/Login';
import RotaPrivada from './components/RotaPrivada';
import Header from './components/Header';
import { useAuth } from './contexts/AuthContext';

function Layout() {
  const [theme, setTheme] = useState('light');
  const { sair } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSair = (e) => {
    e.preventDefault();
    sair();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CircleDollarSign size={24} color="var(--primary-color)" />
            CâmbioApp
          </div>
        </div>
        <NavLink to="/" end className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeftRight size={20} />
          Conversor
        </NavLink>
        <NavLink to="/moedas" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CircleDollarSign size={20} />
          Principais Moedas
        </NavLink>
        <NavLink to="/historico" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={20} />
          Histórico
        </NavLink>
        <NavLink to="/perfil" className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User size={20} />
          Meu Perfil
        </NavLink>
        <Link to="/login" onClick={handleSair} className="sidebar-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto', marginBottom: '1rem' }}>
          <LogOut size={20} />
          Sair
        </Link>
      </aside>

      <div className="right-area">
        <nav className="top-navbar">
          <div className="navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Header />
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </nav>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <RotaPrivada>
            <Layout />
          </RotaPrivada>
        }
      >
        <Route path="/" element={<Conversor />} />
        <Route path="/moedas" element={<PrincipaisMoedas />} />
        <Route path="/historico" element={<Historico />} />
        <Route path="/perfil" element={<Perfil />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;