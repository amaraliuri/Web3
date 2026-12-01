import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, ArrowRightLeft } from 'lucide-react';
import { getCotacoes, buscarESalvarNovaCotacao, atualizarPrincipaisCotacoes } from '../../services/cotacaoService';
import { useToast } from '../../contexts/ToastContext';

const MOEDAS_DESTAQUE = [
    { codigo: 'USD', par: 'USD-BRL', titulo: 'Dólar Americano', sigla: 'US$' },
    { codigo: 'EUR', par: 'EUR-BRL', titulo: 'Euro', sigla: '€' },
    { codigo: 'GBP', par: 'GBP-BRL', titulo: 'Libra Esterlina', sigla: '£' },
    { codigo: 'JPY', par: 'JPY-BRL', titulo: 'Iene Japonês', sigla: '¥' },
    { codigo: 'BTC', par: 'BTC-BRL', titulo: 'Bitcoin', sigla: '₿' },
];

function formatarBRL(valor) {
    const num = Number(valor);
    if (isNaN(num)) return '-';
    const casas = num < 1 ? 4 : 2;
    return num.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
    });
}

function PrincipaisMoedas() {
    const [historico, setHistorico] = useState([]);
    const [loading, setLoading] = useState(true);
    const [atualizando, setAtualizando] = useState(null);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const carregarDados = async () => {
        try {
            const dados = await getCotacoes();
            setHistorico(dados);
        } catch (error) {
            console.error('Erro ao buscar cotações:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        carregarDados();
    }, []);

    const handleAtualizarTodas = async () => {
        setAtualizando('TODAS');
        try {
            await atualizarPrincipaisCotacoes();
            await carregarDados();
            showToast('Cotação das moedas atualizadas', 'success');
        } catch (error) {
            showToast('Erro ao atualizar cotações', 'error');
        } finally {
            setAtualizando(null);
        }
    };

    const handleAtualizarUma = async (par) => {
        setAtualizando(par);
        try {
            await buscarESalvarNovaCotacao(par);
            await carregarDados();
            showToast(`Cotação ${par} atualizada com sucesso!`, 'success');
        } catch (error) {
            showToast(`Erro ao atualizar ${par}.`, 'error');
        } finally {
            setAtualizando(null);
        }
    };

    const obterUltimaCotacao = (codigo) => {
        return historico.find((c) => c.codigo === codigo && c.codigoIn === 'BRL') || null;
    };

    return (
        <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Principais Moedas (vs Real)</h1>
                    <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                        Acompanhe USD, EUR, GBP, JPY e BTC em relação ao Real Brasileiro (BRL).
                    </p>
                </div>

                <button
                    onClick={handleAtualizarTodas}
                    disabled={atualizando !== null}
                    style={styles.btnPrimary}
                >
                    <RefreshCw size={18} />
                    {atualizando === 'TODAS' ? 'Atualizando todas...' : 'Atualizar Todas'}
                </button>
            </div>

            {loading ? (
                <p>Carregando cotações...</p>
            ) : (
                <div style={styles.grid}>
                    {MOEDAS_DESTAQUE.map((moeda) => {
                        const ultima = obterUltimaCotacao(moeda.codigo);
                        return (
                            <div key={moeda.codigo} style={styles.card}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <span style={styles.badge}>{moeda.par}</span>
                                        <h3 style={{ margin: '8px 0 2px 0' }}>{moeda.titulo}</h3>
                                    </div>
                                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                                        {moeda.sigla}
                                    </span>
                                </div>

                                {ultima ? (
                                    <div style={{ margin: '14px 0' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Compra:</span>
                                            <strong style={{ color: '#10b981', fontSize: '1.1rem' }}>
                                                {formatarBRL(ultima.valorCompra)}
                                            </strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Venda:</span>
                                            <strong style={{ color: '#ef4444', fontSize: '1.1rem' }}>
                                                {formatarBRL(ultima.valorVenda)}
                                            </strong>
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                            Atualizado em: {new Date(ultima.dataCotacao).toLocaleString('pt-BR')}
                                        </div>
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-secondary)', margin: '18px 0', fontSize: '0.9rem' }}>
                                        Ainda não consultada. Clique em atualizar.
                                    </p>
                                )}

                                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                                    <button
                                        onClick={() => handleAtualizarUma(moeda.par)}
                                        disabled={atualizando !== null}
                                        style={styles.btnOutline}
                                    >
                                        <RefreshCw size={15} />
                                        {atualizando === moeda.par ? 'Buscando...' : 'Atualizar'}
                                    </button>
                                    <button
                                        onClick={() => navigate('/', { state: { origem: moeda.codigo, destino: 'BRL' } })}
                                        style={styles.btnConvert}
                                    >
                                        <ArrowRightLeft size={15} />
                                        Converter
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
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '18px',
    },
    card: {
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: 'var(--shadow)',
        display: 'flex',
        flexDirection: 'column',
    },
    badge: {
        background: 'var(--badge-bg)',
        color: 'var(--primary-color)',
        padding: '3px 10px',
        borderRadius: '14px',
        fontSize: '0.8rem',
        fontWeight: '700',
    },
    btnPrimary: {
        background: 'var(--primary-color)',
        color: '#fff',
        border: 'none',
        padding: '10px 18px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    btnOutline: {
        flex: 1,
        background: 'transparent',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-color)',
        padding: '8px 12px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
    },
    btnConvert: {
        flex: 1,
        background: 'var(--primary-color)',
        color: '#fff',
        border: 'none',
        padding: '8px 12px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
    },
};

export default PrincipaisMoedas;