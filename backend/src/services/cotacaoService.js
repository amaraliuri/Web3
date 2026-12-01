const Cotacao = require('../models/Cotacao');

const CATALOGO_MOEDAS = [
    { codigo: 'BRL', nome: 'Real Brasileiro', simbolo: 'R$' },
    { codigo: 'USD', nome: 'Dólar Americano', simbolo: 'US$' },
    { codigo: 'EUR', nome: 'Euro', simbolo: '€' },
    { codigo: 'GBP', nome: 'Libra Esterlina', simbolo: '£' },
    { codigo: 'JPY', nome: 'Iene Japonês', simbolo: '¥' },
    { codigo: 'CNY', nome: 'Yuan Chinês', simbolo: '¥' },
    { codigo: 'RUB', nome: 'Rublo Russo', simbolo: '₽' },
    { codigo: 'CAD', nome: 'Dólar Canadense', simbolo: 'C$' },
    { codigo: 'AUD', nome: 'Dólar Australiano', simbolo: 'A$' },
    { codigo: 'CHF', nome: 'Franco Suíço', simbolo: 'CHF' },
    { codigo: 'ARS', nome: 'Peso Argentino', simbolo: '$' },
    { codigo: 'MXN', nome: 'Peso Mexicano', simbolo: 'Mex$' },
    { codigo: 'KRW', nome: 'Won Sul-Coreano', simbolo: '₩' },
    { codigo: 'INR', nome: 'Rúpia Indiana', simbolo: '₹' },
    { codigo: 'BTC', nome: 'Bitcoin', simbolo: '₿' },
    { codigo: 'ETH', nome: 'Ethereum', simbolo: 'Ξ' },
];

const MOEDAS_SUPORTADAS = CATALOGO_MOEDAS.map((m) => m.codigo);
const PARES_PRINCIPAIS = ['USD-BRL', 'EUR-BRL', 'GBP-BRL', 'JPY-BRL', 'BTC-BRL'];

const listarMoedasDisponiveis = () => CATALOGO_MOEDAS;

const obterNomeMoeda = (codigo) => {
    return CATALOGO_MOEDAS.find((m) => m.codigo === codigo)?.nome || codigo;
};

const consultarAwesomeAPI = async (par) => {
    const url = `https://economia.awesomeapi.com.br/json/last/${par}`;
    const resposta = await fetch(url);
    if (!resposta.ok) return null;

    const dados = await resposta.json();
    const chave = par.replace('-', '');
    return dados[chave] || null;
};

const salvarNoBanco = async (cotacaoAPI) => {
    return await Cotacao.create({
        codigo: cotacaoAPI.code,
        codigoIn: cotacaoAPI.codein,
        nome: cotacaoAPI.name,
        valorCompra: parseFloat(cotacaoAPI.bid),
        valorVenda: parseFloat(cotacaoAPI.ask),
        dataCotacao: new Date(cotacaoAPI.create_date),
    });
};

const buscarESalvarCotacao = async (moeda) => {
    const par = moeda.toUpperCase();
    const cotacaoAPI = await consultarAwesomeAPI(par);

    if (!cotacaoAPI) {
        throw new Error('MOEDA_NAO_ENCONTRADA');
    }

    return await salvarNoBanco(cotacaoAPI);
};

const atualizarPrincipaisMoedas = async () => {
    const url = `https://economia.awesomeapi.com.br/json/last/${PARES_PRINCIPAIS.join(',')}`;
    const resposta = await fetch(url);
    if (!resposta.ok) {
        throw new Error('ERRO_API_EXTERNA');
    }

    const dados = await resposta.json();
    const salvas = [];

    for (const par of PARES_PRINCIPAIS) {
        const chave = par.replace('-', '');
        if (dados[chave]) {
            const registro = await salvarNoBanco(dados[chave]);
            salvas.push(registro);
        }
    }

    return salvas;
};

const converterMoedas = async (origem, destino, valor) => {
    const de = String(origem || '').toUpperCase();
    const para = String(destino || '').toUpperCase();
    const quantia = Number(valor);

    if (!MOEDAS_SUPORTADAS.includes(de) || !MOEDAS_SUPORTADAS.includes(para)) {
        throw new Error('MOEDA_INVALIDA');
    }
    if (isNaN(quantia) || quantia <= 0) {
        throw new Error('VALOR_INVALIDO');
    }

    if (de === para) {
        return {
            origem: de,
            destino: para,
            valorOriginal: quantia,
            valorConvertido: quantia,
            taxaUtilizada: 1,
            dataCotacao: new Date(),
            cotacoesSalvas: [],
        };
    }

    // 1. Tenta o par direto na AwesomeAPI
    const direto = await consultarAwesomeAPI(`${de}-${para}`);
    if (direto) {
        const registro = await salvarNoBanco(direto);
        const taxa = parseFloat(direto.bid);
        return {
            origem: de,
            destino: para,
            valorOriginal: quantia,
            valorConvertido: quantia * taxa,
            taxaUtilizada: taxa,
            dataCotacao: registro.dataCotacao,
            cotacoesSalvas: [registro],
        };
    }

    // 2. Fallback cruzando via BRL e salvando o par com a moeda de origem como principal
    let compraOrigemBRL = 1;
    let vendaOrigemBRL = 1;
    let compraDestinoBRL = 1;
    let vendaDestinoBRL = 1;
    let dataReferencia = new Date();

    if (de !== 'BRL') {
        const cotOrigem = await consultarAwesomeAPI(`${de}-BRL`);
        if (!cotOrigem) throw new Error('MOEDA_NAO_ENCONTRADA');
        compraOrigemBRL = parseFloat(cotOrigem.bid);
        vendaOrigemBRL = parseFloat(cotOrigem.ask);
        dataReferencia = new Date(cotOrigem.create_date);
    }

    if (para !== 'BRL') {
        const cotDestino = await consultarAwesomeAPI(`${para}-BRL`);
        if (!cotDestino) throw new Error('MOEDA_NAO_ENCONTRADA');
        compraDestinoBRL = parseFloat(cotDestino.bid);
        vendaDestinoBRL = parseFloat(cotDestino.ask);
        dataReferencia = new Date(cotDestino.create_date);
    }

    const taxaCompraCruzada = compraOrigemBRL / compraDestinoBRL;
    const taxaVendaCruzada = vendaOrigemBRL / vendaDestinoBRL;

    const registroCruzado = await Cotacao.create({
        codigo: de,
        codigoIn: para,
        nome: `${obterNomeMoeda(de)}/${obterNomeMoeda(para)}`,
        valorCompra: taxaCompraCruzada,
        valorVenda: taxaVendaCruzada,
        dataCotacao: dataReferencia,
    });

    return {
        origem: de,
        destino: para,
        valorOriginal: quantia,
        valorConvertido: quantia * taxaCompraCruzada,
        taxaUtilizada: taxaCompraCruzada,
        dataCotacao: dataReferencia,
        cotacoesSalvas: [registroCruzado],
    };
};

const listarCotacoesSalvas = async () => {
    return await Cotacao.findAll({
        order: [['createdAt', 'DESC']],
        limit: 100,
    });
};

const excluirCotacao = async (id) => {
    const cotacao = await Cotacao.findByPk(id);
    if (!cotacao) return null;
    await cotacao.destroy();
    return true;
};

module.exports = {
    listarMoedasDisponiveis,
    buscarESalvarCotacao,
    atualizarPrincipaisMoedas,
    converterMoedas,
    listarCotacoesSalvas,
    excluirCotacao,
};