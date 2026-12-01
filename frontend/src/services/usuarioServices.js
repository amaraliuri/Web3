import api from './api';

export const getUsuarios = async () => {
    const response = await api.get('/usuarios');
    return response.data.Usuario;
};

export const getUsuario = async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
}

export const createUsuario = async (data) => {
    const response = await api.post('/usuarios', data);
    return response.data;
};

export const updateUsuario = async (id, data) => {
    const response = await api.put(`/usuarios/${id}`, data);
    return response.data;
};

export const deleteUsuario = async (id) => {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
};

export const uploadFotoUsuario = async (id, arquivo) => {
    const formData = new FormData();
    formData.append('foto', arquivo);
    const response = await api.put(`/usuarios/${id}/foto`, formData);
    return response.data;
};

export const removerFotoUsuario = async (id) => {
    const response = await api.delete(`/usuarios/${id}/foto`);
    return response.data;
};