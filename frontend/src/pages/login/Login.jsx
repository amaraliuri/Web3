import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { createUsuario } from '../../services/usuarioServices';

function Login() {
    const [modoCadastro, setModoCadastro] = useState(false);
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erroLocal, setErroLocal] = useState('');

    const { entrar, entrarComGoogle, carregando, erro } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErroLocal('');

        if (modoCadastro) {
            try {
                await createUsuario({ nome, email, senha });
                const deuCerto = await entrar(email, senha);
                if (deuCerto) navigate('/');
            } catch (err) {
                setErroLocal('Não foi possível cadastrar. Verifique se o e-mail já está em uso.');
            }
            return;
        }

        const deuCerto = await entrar(email, senha);
        if (deuCerto) {
            navigate('/');
        }
    };

    const handleGoogle = async (resposta) => {
        const deuCerto = await entrarComGoogle(resposta.credential);
        if (deuCerto) navigate('/');
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '16px' }}>
            <div style={styles.card}>
                <h1 style={{ marginTop: 0, textAlign: 'center' }}>
                    {modoCadastro ? 'Criar Conta' : 'Câmbio & Cotações'}
                </h1>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {modoCadastro && (
                        <input
                            type="text"
                            placeholder="Seu nome"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            style={styles.input}
                            required
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={styles.input}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Senha"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        style={styles.input}
                        required
                    />

                    {(erro || erroLocal) && (
                        <p style={{ color: '#ef4444', margin: 0, fontSize: '0.9rem' }}>{erroLocal || erro}</p>
                    )}

                    <button type="submit" disabled={carregando} style={styles.btnPrimary}>
                        {carregando ? 'Aguarde...' : modoCadastro ? 'Cadastrar e Entrar' : 'Entrar'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '14px' }}>
                    <button
                        type="button"
                        onClick={() => {
                            setModoCadastro(!modoCadastro);
                            setErroLocal('');
                        }}
                        style={styles.linkBtn}
                    >
                        {modoCadastro ? 'Já tenho conta. Fazer login' : 'Não tem conta? Cadastre-se'}
                    </button>
                </div>

                {!modoCadastro && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '18px' }}>
                        <p style={{ margin: '0 0 10px 0', color: 'var(--text-secondary)' }}>ou</p>
                        <GoogleLogin
                            onSuccess={handleGoogle}
                            onError={() => setErroLocal('Login com Google falhou')}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    card: {
        width: '100%',
        maxWidth: '380px',
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '28px',
        boxShadow: 'var(--shadow)',
    },
    input: {
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        background: 'var(--bg-global)',
        color: 'var(--text-primary)',
        fontSize: '0.95rem',
    },
    btnPrimary: {
        background: 'var(--primary-color)',
        color: '#fff',
        border: 'none',
        padding: '10px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '600',
        fontSize: '1rem',
    },
    linkBtn: {
        background: 'none',
        border: 'none',
        color: 'var(--primary-color)',
        cursor: 'pointer',
        textDecoration: 'underline',
        fontSize: '0.9rem',
    },
};

export default Login;