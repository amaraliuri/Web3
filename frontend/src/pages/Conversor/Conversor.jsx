import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeftRight, RefreshCw, Trash2 } from 'lucide-react';
import { getCotacoes, converterValores, deleteCotacao } from '../../services/cotacaoService';

const MOEDAS = [
    { codigo: 'BRL', nome: 'Real Brasileiro (BRL)', simbolo: 'R$' },
    { codigo: 'USD', nome: 'Dólar Americano (USD)', simbolo: 'US$' },
    { codigo: 'EUR', nome: 'Euro (EUR)', simbolo: '€' },
    { codigo: 'GBP', nome: 'Libra Esterlina (GBP)', simbolo: '£' },
    { codigo: 'JPY', nome: 'Iene Japonês (JPY)', simbolo: '¥' },
    { codigo: 'BTC', nome: 'Bitcoin (BTC)', simbolo: '₿' },
];

function formatarValor(valor, codigoMoeda = 'BRL') {
    const num = Number(valor);
    if (isNaN(num)) return '0,00';
    const casas = codigoMoeda === 'BTC' ? 6 : num < 1 ? 4 : 2;
    return num.toLocaleString('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
    });
}

function Conversor() {
    const location = useLocation();
    const [valor, setValor] = useState('100');
    const [origem, setOrigem] = useState(location.state?.origem || 'USD');
    const [destino, setDestino] = useState(location.state?.destino || 'BRL');
    const [resultado, setResultado] = useState(null);
    const [convertendo, setConvertendo] = useState(false);
    const [erroConversao, setErroConversao] = useState('');

    const [historico, setHistorico] = useState([]);
    const [carregandoHistorico, setCarregandoHistorico] = useState(true);

    const carregarHistorico = async () => {
        try {
            const dados = await getCotacoes();
            setHistorico(dados);
        } catch (error) {
            console.error('Erro ao carregar histórico:', error);
        } finally {
            setCarregandoHistorico(false);
        }
    };

    useEffect(() => {
        carregarHistorico();
    }, []);

    const handleInverter = () => {
        setOrigem(destino);
        setDestino(origem);
        setResultado(null);
    };

    const handleConverter = async (e) => {
        e.preventDefault();
        setErroConversao('');
        const valorNumerico = parseFloat(String(valor).replace(',', '.'));

        if (isNaN(valorNumerico) || valorNumerico <= 0) {
            setErroConversao('Digite um valor numérico maior que zero.');
            return;
        }

        setConvertendo(true);
        try {
            const dados = await converterValores(origem, destino, valorNumerico);
            setResultado(dados);
            await carregarHistorico();
        } catch (error) {
            setErroConversao(error.response?.data?.error || 'Não foi possível realizar a conversão.');
        } finally {
            setConvertendo(false);
        }
    };

    const handleExcluir = async (id) => {
        if (!window.confirm('Deseja excluir esta consulta do histórico?')) return;
        try {
            await deleteCotacao(id);
            setHistorico((prev) => prev.filter((item) => item.id !== id));
        } catch (error) {
            alert('Erro ao excluir cotação');
        }
    };

    return (
        <div className="page-container">
            <h1 style={{ marginTop: 0 }}>Conversor de Moedas</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Converta valores em tempo real via AwesomeAPI e acompanhe o histórico salvo no banco.
            </p>

            {/* CARD DO CONVERSOR */}
            <div style={styles.card}>
                <form onSubmit={handleConverter} style={styles.formGrid}>
                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Valor</label>
                        <input
                            type="number"
                            step="any"
                            min="0.000001"
                            value={valor}
                            onChange={(e) => setValor(e.target.value)}
                            placeholder="Ex: 100.00"
                            style={styles.input}
                            required
                        />
                    </div>

                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>De (Origem)</label>
                        <select value={origem} onChange={(e) => setOrigem(e.target.value)} style={styles.input}>
                            {MOEDAS.map((m) => (
                                <option key={m.codigo} value={m.codigo}>
                                    {m.nome}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                        <button
                            type="button"
                            onClick={handleInverter}
                            title="Inverter moedas"
                            style={styles.swapBtn}
                        >
                            <ArrowLeftRight size={20} />
                        </button>
                    </div>

                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Para (Destino)</label>
                        <select value={destino} onChange={(e) => setDestino(e.target.value)} style={styles.input}>
                            {MOEDAS.map((m) => (
                                <option key={m.codigo} value={m.codigo}>
                                    {m.nome}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                        <button type="submit" disabled={convertendo} style={styles.convertBtn}>
                            <RefreshCw size={18} />
                            {convertendo ? 'Convertendo...' : 'Converter'}
                        </button>
                    </div>
                </form>

                {erroConversao && (
                    <p style={{ color: '#ef4444', marginTop: '12px', marginBottom: 0 }}>{erroConversao}</p>
                )}

                {resultado && (
                    <div style={styles.resultBox}>
                        <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                            {formatarValor(resultado.valorOriginal, resultado.origem)} {resultado.origem} equivale a
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)', margin: '6px 0' }}>
                            {formatarValor(resultado.valorConvertido, resultado.destino)} {resultado.destino}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            <strong>Cotação utilizada:</strong> 1 {resultado.origem} ={' '}
                            {formatarValor(resultado.taxaUtilizada, resultado.destino)} {resultado.destino} •{' '}
                            {new Date(resultado.dataCotacao).toLocaleString('pt-BR')}
                        </div>
                    </div>
                )}
            </div>

            {/* HISTÓRICO DAS ÚLTIMAS CONSULTAS */}
            <h2 style={{ marginTop: '32px', marginBottom: '16px' }}>Histórico das Últimas Consultas</h2>

            {carregandoHistorico ? (
                <p>Carregando histórico...</p>
            ) : historico.length === 0 ? (
                <div style={styles.card}>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                        Nenhuma consulta registrada ainda. Faça uma conversão acima para salvar no banco.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {historico.map((c) => (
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
                                    onClick={() => handleExcluir(c.id)}
                                    title="Excluir registro"
                                    style={styles.deleteBtn}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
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
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '14px',
    },
    fieldGroup: {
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
    swapBtn: {
        padding: '10px 14px',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        background: 'var(--hover-bg)',
        color: 'var(--text-primary)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    convertBtn: {
        width: '100%',
        padding: '10px 18px',
        borderRadius: '8px',
        border: 'none',
        background: 'var(--primary-color)',
        color: '#fff',
        fontWeight: '600',
        fontSize: '0.95rem',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
    },
    resultBox: {
        marginTop: '20px',
        padding: '18px',
        borderRadius: '10px',
        background: 'var(--badge-bg)',
        border: '1px solid var(--primary-color)',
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
        background: '#dc3545',
        color: '#fff',
        border: 'none',
        padding: '8px 10px',
        borderRadius: '6px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
    },
};

export default Conversor;