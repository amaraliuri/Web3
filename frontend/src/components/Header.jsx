import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Header() {
    const { usuario, sair } = useAuth();
    const navigate = useNavigate();

    const handleSair = () => {
        sair();
        navigate('/login');
    };

    if (!usuario) return null;

    return (
        <header style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {usuario.foto ? (
                <img
                    src={usuario.foto}
                    alt={usuario.nome}
                    referrerPolicy="no-referrer"
                    style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }}
                />
            ) : (
                <div
                    style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        background: 'var(--badge-bg)',
                        color: 'var(--primary-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                    }}
                >
                    {usuario.nome?.charAt(0).toUpperCase()}
                </div>
            )}

            <span style={{ fontWeight: '500' }}>Olá, {usuario.nome}</span>
            <button
                onClick={handleSair}
                style={{ padding: '6px 12px', cursor: 'pointer', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '6px' }}
            >
                Sair
            </button>
        </header>
    );
}

export default Header;