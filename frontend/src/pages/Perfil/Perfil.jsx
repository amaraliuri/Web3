import { useState, useEffect } from 'react';
import { Camera } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getUsuario, updateUsuario, uploadFotoUsuario, removerFotoUsuario } from '../../services/usuarioServices';
import { useToast } from '../../contexts/ToastContext';

const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

function Perfil() {
    const { usuario, atualizarUsuarioLocal } = useAuth();
    const [form, setForm] = useState({ nome: usuario?.nome || '', email: usuario?.email || '', senha: '' });
    const [fotoAtual, setFotoAtual] = useState(usuario?.foto || null);
    const [foto, setFoto] = useState({ arquivo: null, preview: null, remover: false });
    const [salvando, setSalvando] = useState(false);
    const [mensagem, setMensagem] = useState('');
    const { showToast } = useToast();

    useEffect(() => {
        const carregarPerfil = async () => {
            if (!usuario?.id) return;
            try {
                const dados = await getUsuario(usuario.id);
                setForm({ nome: dados.nome, email: dados.email, senha: '' });
                setFotoAtual(dados.foto || null);
            } catch (error) {
                console.error('Erro ao carregar perfil:', error);
            }
        };
        carregarPerfil();
    }, [usuario?.id]);

    const handleFotoChange = (e) => {
        const arquivo = e.target.files?.[0];
        e.target.value = '';
        if (!arquivo) return;

        if (!TIPOS_FOTO.includes(arquivo.type)) {
            showToast('Formato inválido.', 'error');
            return;
        }
        if (arquivo.size > TAMANHO_MAXIMO_FOTO) {
            showToast('A imagem deve ter no máximo 5 MB', 'error');
            return;
        }
        setFoto({ arquivo, preview: URL.createObjectURL(arquivo), remover: false });
    };

    const handleSalvar = async (e) => {
        e.preventDefault();
        setSalvando(true);
        setMensagem('');
        try {
            const payload = { nome: form.nome, email: form.email };
            if (form.senha) payload.senha = form.senha;

            let atualizado = await updateUsuario(usuario.id, payload);

            if (foto.arquivo) {
                atualizado = await uploadFotoUsuario(usuario.id, foto.arquivo);
            } else if (foto.remover) {
                atualizado = await removerFotoUsuario(usuario.id);
            }

            setFotoAtual(atualizado.foto || null);
            setFoto({ arquivo: null, preview: null, remover: false });
            setForm((prev) => ({ ...prev, senha: '' }));
            atualizarUsuarioLocal({ nome: atualizado.nome, email: atualizado.email, foto: atualizado.foto });
            showToast('Perfil atualizado', 'success');
        } catch (error) {
            showToast('Erro ao atualizar perfil', 'error');
        } finally {
            setSalvando(false);
        }
    };

    const previewFoto = foto.preview || (foto.remover ? null : fotoAtual);

    return (
        <div className="page-container" style={{ maxWidth: '600px' }}>
            <h1 style={{ marginTop: 0 }}>Meu Perfil</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Gerencie seus dados e sua foto de perfil armazenada no bucket S3 / MinIO.
            </p>

            <div style={styles.card}>
                <form onSubmit={handleSalvar} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        {previewFoto ? (
                            <img
                                src={previewFoto}
                                alt={form.nome}
                                referrerPolicy="no-referrer"
                                style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover' }}
                            />
                        ) : (
                            <div style={styles.avatarFallback}>
                                {form.nome ? form.nome.charAt(0).toUpperCase() : '?'}
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <label style={styles.btnPrimary}>
                                    <Camera size={16} />
                                    {previewFoto ? 'Trocar foto' : 'Escolher foto'}
                                    <input
                                        type="file"
                                        hidden
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        onChange={handleFotoChange}
                                    />
                                </label>
                                {previewFoto && (
                                    <button
                                        type="button"
                                        onClick={() => setFoto({ arquivo: null, preview: null, remover: true })}
                                        style={styles.btnDanger}
                                    >
                                        Remover
                                    </button>
                                )}
                            </div>
                            <small style={{ color: 'var(--text-secondary)' }}>JPG, PNG, WEBP ou GIF até 5 MB</small>
                        </div>
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Nome</label>
                        <input
                            type="text"
                            value={form.nome}
                            onChange={(e) => setForm({ ...form, nome: e.target.value })}
                            style={styles.input}
                            required
                        />
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>E-mail</label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            style={styles.input}
                            required
                        />
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Nova Senha (opcional)</label>
                        <input
                            type="password"
                            placeholder="Deixe em branco para manter a atual"
                            value={form.senha}
                            onChange={(e) => setForm({ ...form, senha: e.target.value })}
                            style={styles.input}
                        />
                    </div>

                    {mensagem && <p style={{ color: '#10b981', margin: 0 }}>{mensagem}</p>}

                    <button type="submit" disabled={salvando} style={styles.btnPrimary}>
                        {salvando ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    card: {
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: 'var(--shadow)',
    },
    avatarFallback: {
        width: 72,
        height: 72,
        borderRadius: '50%',
        background: 'var(--badge-bg)',
        color: 'var(--primary-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '1.8rem',
    },
    field: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
    },
    label: {
        fontSize: '0.85rem',
        fontWeight: '600',
        color: 'var(--text-secondary)',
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
        padding: '9px 14px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '600',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
    },
    btnDanger: {
        background: '#dc3545',
        color: '#fff',
        border: 'none',
        padding: '9px 14px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '600',
    },
};

export default Perfil;