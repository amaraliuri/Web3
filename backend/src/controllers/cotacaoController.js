const cotacaoService = require('../services/cotacaoService');

const buscarNovaCotacao = async (req, res) => {
    try {
        const { moeda } = req.params;
        if (!moeda) {
            return res.status(400).json({ error: 'É necessário informar a moeda' });
        }

        const novaCotacao = await cotacaoService.buscarESalvarCotacao(moeda);
        return res.status(201).json(novaCotacao);
    } catch (error) {
        if (error.message === 'MOEDA_NAO_ENCONTRADA') {
            return res.status(404).json({ error: 'Par de moedas não encontrado na API' });
        }
        return res.status(500).json({ error: 'Erro ao buscar e salvar cotação na API' });
    }
};

const atualizarPrincipais = async (req, res) => {
    try {
        const cotacoes = await cotacaoService.atualizarPrincipaisMoedas();
        return res.status(201).json(cotacoes);
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao atualizar principais moedas' });
    }
};

const converterMoeda = async (req, res) => {
    try {
        const { origem, destino, valor } = req.body;
        const resultado = await cotacaoService.converterMoedas(origem, destino, valor);
        return res.status(200).json(resultado);
    } catch (error) {
        if (error.message === 'MOEDA_INVALIDA' || error.message === 'VALOR_INVALIDO') {
            return res.status(400).json({ error: 'Informe moedas válidas e um valor maior que zero' });
        }
        return res.status(500).json({ error: 'Erro ao realizar conversão de moedas' });
    }
};

const listarCotacoes = async (req, res) => {
    try {
        const cotacoes = await cotacaoService.listarCotacoesSalvas();
        return res.status(200).json(cotacoes);
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao listar cotações' });
    }
};

const excluirCotacao = async (req, res) => {
    try {
        const deletado = await cotacaoService.excluirCotacao(req.params.id);
        if (!deletado) return res.status(404).json({ error: 'Cotação não encontrada' });
        return res.status(200).json({ mensagem: 'Cotação excluída com sucesso' });
    } catch (error) {
        return res.status(500).json({ error: 'Erro ao excluir cotação' });
    }
};

const listarMoedas = (req, res) => {
    const moedas = cotacaoService.listarMoedasDisponiveis();
    return res.status(200).json(moedas);
};

module.exports = {
    buscarNovaCotacao,
    atualizarPrincipais,
    converterMoeda,
    listarCotacoes,
    excluirCotacao,
    listarMoedas,
};