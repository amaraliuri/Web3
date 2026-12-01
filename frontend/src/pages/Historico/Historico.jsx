import { useState, useEffect, useMemo } from 'react';
import { Trash2, Check } from 'lucide-react';
import { getCotacoes, deleteCotacao } from '../../services/cotacaoService';
import { useToast } from '../../contexts/ToastContext';

function formatarValor(valor, codigoMoeda = 'BRL') {
    const num = Number(valor);
    if (isNaN(num)) return '0,00';
    const casas = ['BTC', 'ETH'].includes(codigoMoeda) ? 6 : num < 1 ? 4 : 2;
    return num.toLocaleString('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
    });
}

function Historico() {
    const [historico, setHistorico] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [abaAtiva, setAbaAtiva] = useState('TODAS');
    const [confirmandoId, setConfirmandoId] = useState(null);
    const { showToast } = useToast();

    const carregarHistorico = async () => {
        try {
            const dados = await getCotacoes();
            setHistorico(dados);
        } catch (error) {
            showToast('Erro ao carregar histórico de consultas.', 'error');
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        carregarHistorico();
    }, []);

    // Gera aba pra cada moeda pesquisada
    const abasMoedas = useMemo(() => {
        const mapa = new Map();
        for (const item of historico) {
            const codigoPrincipal = item.codigo;
            if (!mapa.has(codigoPrincipal)) {
                const nomePrincipal = item.nome?.split('/')[0]?.trim() || codigoPrincipal;
                mapa.set(codigoPrincipal, {
                    codigo: codigoPrincipal,
                    nome: nomePrincipal,
                    quantidade: 0,
                });
            }
            mapa.get(codigoPrincipal).quantidade += 1;
        }
        return Array.from(mapa.values());
    }, [historico]);

    const itensFiltrados = useMemo(() => {
        if (abaAtiva === 'TODAS') return historico;
        return historico.filter((item) => item.codigo === abaAtiva);
    }, [historico, abaAtiva]);

    const handleExcluir = async (id) => {
        if (confirmandoId !== id) {
            setConfirmandoId(id);
            setTimeout(() => {
                setConfirmandoId((atual) => (atual === id ? null : atual));
            }, 3000);
            return;
        }

        try {
            await deleteCotacao(id);
            const novaLista = historico.filter((item) => item.id !== id);
            setHistorico(novaLista);
            setConfirmandoId(null);

            if (abaAtiva !== 'TODAS' && !novaLista.some((item) => item.codigo === abaAtiva)) {
                setAbaAtiva('TODAS');
            }
            showToast('Consulta removida do histórico.', 'success');
        } catch (error) {
            showToast('Erro ao excluir cotação.', 'error');
        }
    };

    return (
        <div className="page-container">
            <h1 style={{ marginTop: 0 }}>Histórico de Consultas</h1>

            {!carregando && historico.length > 0 && (
                <div style={styles.tabsBar}>
                    <button
                        type="button"
                        onClick={() => setAbaAtiva('TODAS')}
                        style={{
                            ...styles.tabBtn,
                            ...(abaAtiva === 'TODAS' ? styles.tabBtnActive : {}),
                        }}
                    >
                        Todas ({historico.length})
                    </button>

                    {abasMoedas.map((moeda) => (
                        <button
                            key={moeda.codigo}
                            type="button"
                            onClick={() => setAbaAtiva(moeda.codigo)}
                            style={{
                                ...styles.tabBtn,
                                ...(abaAtiva === moeda.codigo ? styles.tabBtnActive : {}),
                            }}
                        >
                            {moeda.codigo} — {moeda.nome} ({moeda.quantidade})
                        </button>
                    ))}
                </div>
            )}

            {carregando ? (
                <p>Carregando histórico...</p>
            ) : itensFiltrados.length === 0 ? (
                <div style={styles.emptyCard}>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                        Nenhuma consulta encontrada nesta aba. Faça uma conversão para gerar o histórico.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {itensFiltrados.map((c) => {
                        const emConfirmacao = confirmandoId === c.id;
                        return (
                            <div key={c.id} style={styles.historyCard}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <strong style={{ fontSize: '1.05rem' }}>{c.nome}</strong>
                                        <span style={styles.badge}>
                                            {c.codigo}/{c.codigoIn}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        Cotação em {new Date(c.dataCotacao).toLocaleString('pt-BR')}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Compra</div>
                                        <strong style={{ color: '#10b981' }}>
                                            {formatarValor(c.valorCompra, c.codigoIn)} {c.codigoIn}
                                        </strong>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Venda</div>
                                        <strong style={{ color: '#ef4444' }}>
                                            {formatarValor(c.valorVenda, c.codigoIn)} {c.codigoIn}
                                        </strong>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleExcluir(c.id)}
                                        title={emConfirmacao ? 'Clique para confirmar exclusão' : 'Excluir registro'}
                                        style={{
                                            ...styles.deleteBtn,
                                            background: emConfirmacao ? '#b91c1c' : '#dc3545',
                                        }}
                                    >
                                        {emConfirmacao ? (
                                            <>
                                                <Check size={15} />
                                                <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>Confirmar</span>
                                            </>
                                        ) : (
                                            <Trash2 size={16} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

const styles = {
    tabsBar: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        marginBottom: '20px',
        paddingBottom: '12px',
        borderBottom: '1px solid var(--border-color)',
    },
    tabBtn: {
        padding: '8px 14px',
        borderRadius: '20px',
        border: '1px solid var(--border-color)',
        background: 'var(--card-bg)',
        color: 'var(--text-secondary)',
        cursor: 'pointer',
        fontSize: '0.88rem',
        fontWeight: '500',
        transition: 'all 0.2s ease',
    },
    tabBtnActive: {
        background: 'var(--primary-color)',
        color: '#ffffff',
        borderColor: 'var(--primary-color)',
        fontWeight: '600',
    },
    emptyCard: {
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '24px',
    },
    historyCard: {
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '10px',
        padding: '14px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
    },
    badge: {
        background: 'var(--badge-bg)',
        color: 'var(--primary-color)',
        padding: '2px 8px',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: '700',
    },
    deleteBtn: {
        color: '#fff',
        border: 'none',
        padding: '8px 10px',
        borderRadius: '6px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
    },
};

export default Historico;