const Cotacao = require('../models/Cotacao');

const MOEDAS_SUPORTADAS = ['BRL', 'USD', 'EUR', 'GBP', 'JPY', 'BTC'];
const PARES_PRINCIPAIS = ['USD-BRL', 'EUR-BRL', 'GBP-BRL', 'JPY-BRL', 'BTC-BRL'];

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

    // 1. Tenta o par direto na AwesomeAPI (ex: USD-BRL, BRL-USD, EUR-USD, GBP-BRL, JPY-BRL, BTC-BRL)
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

    // 2. Fallback cruzando via BRL para pares sem cotação direta na API
    let taxaOrigemBRL = 1;
    let taxaDestinoBRL = 1;
    let dataReferencia = new Date();
    const cotacoesSalvas = [];

    if (de !== 'BRL') {
        const cotOrigem = await consultarAwesomeAPI(`${de}-BRL`);
        if (!cotOrigem) throw new Error('MOEDA_NAO_ENCONTRADA');
        const regOrigem = await salvarNoBanco(cotOrigem);
        cotacoesSalvas.push(regOrigem);
        taxaOrigemBRL = parseFloat(cotOrigem.bid);
        dataReferencia = regOrigem.dataCotacao;
    }

    if (para !== 'BRL') {
        const cotDestino = await consultarAwesomeAPI(`${para}-BRL`);
        if (!cotDestino) throw new Error('MOEDA_NAO_ENCONTRADA');
        const regDestino = await salvarNoBanco(cotDestino);
        cotacoesSalvas.push(regDestino);
        taxaDestinoBRL = parseFloat(cotDestino.bid);
        dataReferencia = regDestino.dataCotacao;
    }

    const taxaCruzada = taxaOrigemBRL / taxaDestinoBRL;

    return {
        origem: de,
        destino: para,
        valorOriginal: quantia,
        valorConvertido: quantia * taxaCruzada,
        taxaUtilizada: taxaCruzada,
        dataCotacao: dataReferencia,
        cotacoesSalvas,
    };
};

const listarCotacoesSalvas = async () => {
    return await Cotacao.findAll({
        order: [['createdAt', 'DESC']],
        limit: 50,
    });
};

const excluirCotacao = async (id) => {
    const cotacao = await Cotacao.findByPk(id);
    if (!cotacao) return null;
    await cotacao.destroy();
    return true;
};

module.exports = {
    buscarESalvarCotacao,
    atualizarPrincipaisMoedas,
    converterMoedas,
    listarCotacoesSalvas,
    excluirCotacao,
};