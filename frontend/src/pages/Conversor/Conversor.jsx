import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, RefreshCw, History } from 'lucide-react';
import { getMoedasDisponiveis, converterValores } from '../../services/cotacaoService';
import { useToast } from '../../contexts/ToastContext';

const MOEDAS_FALLBACK = [
    { codigo: 'BRL', nome: 'Real Brasileiro', simbolo: 'R$' },
    { codigo: 'USD', nome: 'Dólar Americano', simbolo: 'US$' },
    { codigo: 'EUR', nome: 'Euro', simbolo: '€' },
    { codigo: 'GBP', nome: 'Libra Esterlina', simbolo: '£' },
    { codigo: 'JPY', nome: 'Iene Japonês', simbolo: '¥' },
    { codigo: 'CNY', nome: 'Yuan Chinês', simbolo: '¥' },
    { codigo: 'RUB', nome: 'Rublo Russo', simbolo: '₽' },
    { codigo: 'BTC', nome: 'Bitcoin', simbolo: '₿' },
];

function formatarValor(valor, codigoMoeda = 'BRL') {
    const num = Number(valor);
    if (isNaN(num)) return '0,00';
    const casas = ['BTC', 'ETH'].includes(codigoMoeda) ? 6 : num < 1 ? 4 : 2;
    return num.toLocaleString('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
    });
}

function Conversor() {
    const location = useLocation();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [moedas, setMoedas] = useState(MOEDAS_FALLBACK);
    const [valor, setValor] = useState('100');
    const [origem, setOrigem] = useState(location.state?.origem || 'USD');
    const [destino, setDestino] = useState(location.state?.destino || 'BRL');
    const [resultado, setResultado] = useState(null);
    const [convertendo, setConvertendo] = useState(false);

    useEffect(() => {
        const carregarMoedas = async () => {
            try {
                const lista = await getMoedasDisponiveis();
                if (Array.isArray(lista) && lista.length > 0) {
                    setMoedas(lista);
                }
            } catch (error) {
                console.error('Usando lista padrão de moedas:', error);
            }
        };
        carregarMoedas();
    }, []);

    const handleInverter = () => {
        setOrigem(destino);
        setDestino(origem);
        setResultado(null);
    };

    const handleConverter = async (e) => {
        e.preventDefault();
        const valorNumerico = parseFloat(String(valor).replace(',', '.'));

        if (isNaN(valorNumerico) || valorNumerico <= 0) {
            showToast('Digite um valor numérico maior que zero.', 'error');
            return;
        }

        setConvertendo(true);
        try {
            const dados = await converterValores(origem, destino, valorNumerico);
            setResultado(dados);
            showToast(`Conversão ${origem} → ${destino} salva no histórico!`, 'success');
        } catch (error) {
            showToast(error.response?.data?.error || 'Não foi possível realizar a conversão.', 'error');
        } finally {
            setConvertendo(false);
        }
    };

    return (
        <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Conversor de Moedas</h1>
                    <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                        Converta valores entre moedas globais e criptomoedas em tempo real.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/historico')}
                    style={styles.historyLinkBtn}
                >
                    <History size={18} />
                    Ver Histórico
                </button>
            </div>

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
                        <label style={styles.label}>De (Moeda Principal)</label>
                        <select value={origem} onChange={(e) => setOrigem(e.target.value)} style={styles.input}>
                            {moedas.map((m) => (
                                <option key={m.codigo} value={m.codigo}>
                                    {m.nome} ({m.codigo})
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
                        <label style={styles.label}>Para (Moeda Convertida)</label>
                        <select value={destino} onChange={(e) => setDestino(e.target.value)} style={styles.input}>
                            {moedas.map((m) => (
                                <option key={m.codigo} value={m.codigo}>
                                    {m.nome} ({m.codigo})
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
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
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
    historyLinkBtn: {
        background: 'var(--card-bg)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-color)',
        padding: '9px 16px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    resultBox: {
        marginTop: '20px',
        padding: '18px',
        borderRadius: '10px',
        background: 'var(--badge-bg)',
        border: '1px solid var(--primary-color)',
    },
};

export default Conversor;