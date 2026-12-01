import { useState, useEffect } from 'react';
import { Camera } from 'lucide-react';
import {
    getUsuarios,
    getUsuario,
    updateUsuario,
    deleteUsuario,
    createUsuario,
    uploadFotoUsuario,
    removerFotoUsuario,
} from '../../services/usuarioServices';

const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

function Avatar({ nome, foto, size = 44 }) {
    const inicial = nome ? nome.charAt(0).toUpperCase() : '?';
    if (foto) {
        return (
            <img
                src={foto}
                alt={nome}
                referrerPolicy="no-referrer"
                style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }}
            />
        );
    }
    return (
        <div
            style={{
                width: size,
                height: size,
                borderRadius: '50%',
                background: 'var(--badge-bg)',
                color: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: size * 0.45,
            }}
        >
            {inicial}
        </div>
    );
}

function Usuarios() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [idBusca, setIdBusca] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editandoId, setEditandoId] = useState(null);
    const [form, setForm] = useState({ nome: '', email: '', senha: '' });
    const [fotoAtual, setFotoAtual] = useState(null);
    const [foto, setFoto] = useState({ arquivo: null, preview: null, remover: false });

    const fetchUsuarios = async () => {
        setLoading(true);
        try {
            const data = await getUsuarios();
            setUsers(data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Erro ao buscar usuários');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsuarios();
    }, []);

    const abrirModalCadastro = () => {
        setEditandoId(null);
        setForm({ nome: '', email: '', senha: '' });
        setFotoAtual(null);
        setFoto({ arquivo: null, preview: null, remover: false });
        setIsModalOpen(true);
    };

    const abrirModalEdicao = (user) => {
        setEditandoId(user.id);
        setForm({ nome: user.nome, email: user.email, senha: '' });
        setFotoAtual(user.foto || null);
        setFoto({ arquivo: null, preview: null, remover: false });
        setIsModalOpen(true);
    };

    const fecharModal = () => {
        setIsModalOpen(false);
        setEditandoId(null);
        setFotoAtual(null);
        setFoto({ arquivo: null, preview: null, remover: false });
    };

    const handleFotoChange = (e) => {
        const arquivo = e.target.files?.[0];
        e.target.value = '';
        if (!arquivo) return;

        if (!TIPOS_FOTO.includes(arquivo.type)) {
            alert('Formato inválido. Use JPG, PNG, WEBP ou GIF.');
            return;
        }
        if (arquivo.size > TAMANHO_MAXIMO_FOTO) {
            alert('A imagem deve ter no máximo 5 MB.');
            return;
        }
        setFoto({ arquivo, preview: URL.createObjectURL(arquivo), remover: false });
    };

    const handleRemoverFoto = () => {
        setFoto({ arquivo: null, preview: null, remover: true });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSalvar = async (e) => {
        e.preventDefault();
        try {
            let usuarioSalvo;
            if (editandoId) {
                const payload = { nome: form.nome, email: form.email };
                if (form.senha) payload.senha = form.senha;
                usuarioSalvo = await updateUsuario(editandoId, payload);
            } else {
                usuarioSalvo = await createUsuario(form);
            }

            const idAlvo = usuarioSalvo.id || editandoId;
            try {
                if (foto.arquivo) {
                    await uploadFotoUsuario(idAlvo, foto.arquivo);
                } else if (foto.remover && editandoId) {
                    await removerFotoUsuario(idAlvo);
                }
            } catch (fotoErr) {
                alert('Dados salvos, mas houve erro ao atualizar a foto.');
            }

            fecharModal();
            await fetchUsuarios();
            alert(editandoId ? 'Usuário atualizado com sucesso!' : 'Usuário criado com sucesso!');
        } catch (err) {
            alert('Erro ao salvar usuário');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir este usuário?')) return;
        try {
            await deleteUsuario(id);
            setUsers((usuarios) => usuarios.filter((u) => u.id !== id));
            alert('Usuário excluído com sucesso!');
        } catch (err) {
            alert('Erro ao excluir usuário');
        }
    };

    const handleBuscarPorId = async () => {
        if (!idBusca) return;
        try {
            const usuario = await getUsuario(idBusca);
            setUsers([usuario]);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Usuário não encontrado');
        }
    };

    const previewFoto = foto.preview || (foto.remover ? null : fotoAtual);

    return (
        <div className="page-container">
            <h1>Lista de Usuários</h1>

            <button
                style={{ ...styles.editButton, marginBottom: '20px', background: '#28a745' }}
                onClick={abrirModalCadastro}
            >
                + Cadastrar Novo Usuário
            </button>

            {isModalOpen && (
                <div style={{ padding: '20px', background: 'var(--card-bg)', border: '1px solid var(--border-color)', marginBottom: '20px', borderRadius: '12px' }}>
                    <h2>{editandoId ? 'Editar Usuário' : 'Cadastrar Usuário'}</h2>
                    <form onSubmit={handleSalvar} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <Avatar nome={form.nome} foto={previewFoto} size={64} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <label style={{ ...styles.editButton, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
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
                                        <button type="button" style={styles.deleteButton} onClick={handleRemoverFoto}>
                                            Remover
                                        </button>
                                    )}
                                </div>
                                <small style={{ color: 'var(--text-secondary)' }}>JPG, PNG, WEBP ou GIF até 5 MB</small>
                            </div>
                        </div>

                        <input type="text" name="nome" placeholder="Nome" value={form.nome} onChange={handleChange} required />
                        <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
                        <input
                            type="password"
                            name="senha"
                            placeholder={editandoId ? 'Nova senha (deixe em branco para manter)' : 'Senha'}
                            value={form.senha}
                            onChange={handleChange}
                            required={!editandoId}
                        />
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="submit" style={styles.editButton}>Salvar</button>
                            <button type="button" style={styles.deleteButton} onClick={fecharModal}>Cancelar</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={styles.searchContainer}>
                <input
                    type="number"
                    placeholder="Digite o ID do usuário"
                    value={idBusca}
                    onChange={(e) => setIdBusca(e.target.value)}
                />
                <button onClick={handleBuscarPorId}>Buscar</button>
                <button onClick={() => { setIdBusca(''); fetchUsuarios(); }}>Mostrar todos</button>
            </div>

            {loading && <div style={styles.message}>Carregando usuários...</div>}
            {error && <div style={styles.message}>Ops! {error}</div>}
            {!loading && !error && users.length === 0 && <div style={styles.message}>Nenhum usuário encontrado</div>}

            {!loading && !error && users.length > 0 && (
                <ul style={styles.usersList}>
                    {users.map((user) => (
                        <li key={user.id} style={styles.userCard}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                <Avatar nome={user.nome} foto={user.foto} size={46} />
                                <div style={styles.userInfo}>
                                    <span style={styles.userName}>{user.nome}</span>
                                    <span style={styles.userEmail}>{user.email}</span>
                                </div>
                            </div>

                            <div style={styles.actions}>
                                <span style={styles.statusBadge}>ID #{user.id}</span>
                                <button style={styles.editButton} onClick={() => abrirModalEdicao(user)}>Editar</button>
                                <button style={styles.deleteButton} onClick={() => handleDelete(user.id)}>Excluir</button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const styles = {
    searchContainer: { 
        display: 'flex', 
        gap: '10px', 
        marginBottom: '20px', 
        alignItems: 'center' 
    },
    actions: { 
        display: 'flex', 
        alignItems: 'center',
        gap: '10px' 
    },
    editButton: { 
        background: 'var(--primary-color)', 
        color: '#fff', 
        border: 'none', 
        padding: '6px 12px', 
        borderRadius: '6px', 
        cursor: 'pointer' 
    },
    deleteButton: { 
        background: '#dc3545', 
        color: '#fff', 
        border: 'none', 
        padding: '6px 12px', 
        borderRadius: '6px', 
        cursor: 'pointer' 
    },
    usersList: { 
        listStyleType: 'none', 
        padding: 0, display: 'flex', 
        flexDirection: 'column', 
        gap: '12px', 
        width: '100%' 
    },
    userCard: { 
        background: 'var(--card-bg)', 
        border: '1px solid var(--border-color)', 
        padding: '1rem 1.5rem', 
        borderRadius: '12px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
    },
    userInfo: { 
        display: 'flex', 
        flexDirection: 'column' 
    },
    userName: { 
        fontSize: '1.2rem', 
        fontWeight: '600', 
        color: 'var(--text-primary)', 
        marginBottom: '4px' 
    },
    userEmail: { 
        fontSize: '0.9rem', 
        color: 'var(--text-secondary)'
    },
    statusBadge: { 
        background: 'var(--badge-bg)', 
        color: 'var(--primary-color)', 
        padding: '6px 12px', 
        borderRadius: '20px', 
        fontSize: '0.8rem', 
        fontWeight: '600' 
    },
    message: { 
        fontSize: '1.2rem', 
        color: 'var(--text-secondary)', 
        textAlign: 'center',
        margin: '2rem 0' 
    },
};

export default Usuarios;