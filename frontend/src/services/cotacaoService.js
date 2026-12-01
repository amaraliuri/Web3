import api from './api';

export const getCotacoes = async () => {
    const response = await api.get('/cotacoes');
    return response.data;
};

export const buscarESalvarNovaCotacao = async (moeda) => {
    const response = await api.post(`/cotacoes/${moeda}`);
    return response.data;
};

export const atualizarPrincipaisCotacoes = async () => {
    const response = await api.post('/cotacoes/principais');
    return response.data;
};

export const converterValores = async (origem, destino, valor) => {
    const response = await api.post('/cotacoes/converter', { origem, destino, valor });
    return response.data;
};

export const deleteCotacao = async (id) => {
    const response = await api.delete(`/cotacoes/${id}`);
    return response.data;
};

export const getMoedasDisponiveis = async () => {
    const response = await api.get('/cotacoes/moedas');
    return response.data;
};