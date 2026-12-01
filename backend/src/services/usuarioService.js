const Usuario = require('../models/Usuario');
const storageService = require('./storageService');

const paraResposta = async (usuario) => {
    if (!usuario) return usuario;
    const dados = usuario.toJSON();
    dados.foto = await storageService.gerarLink(dados.foto);
    return dados;
};

const atualizarFoto = async (id, arquivo) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) return null;

    const fotoAntiga = usuario.foto;
    const chave = await storageService.enviarArquivo(
        arquivo.buffer,
        arquivo.mimetype,
        `usuarios/${id}`
    );

    await usuario.update({ foto: chave });
    await storageService.removerArquivo(fotoAntiga);
    return await paraResposta(usuario);
};

const removerFoto = async (id) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) return null;

    const fotoAntiga = usuario.foto;
    await usuario.update({ foto: null });
    await storageService.removerArquivo(fotoAntiga);
    return await paraResposta(usuario);
};

const obterTodosUsuario = async () => {
    const usuarios = await Usuario.findAll({
        attributes: ['id', 'nome', 'email', 'foto', 'perfil']
    });
    return await Promise.all(usuarios.map(paraResposta));
};

const obterUsuarioPorId = async (id) => {
    const usuario = await Usuario.findByPk(id);
    return await paraResposta(usuario);
};

const atualizarUsuario = async (id, dados) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    await usuario.update(dados);
    return await paraResposta(usuario);
};

const excluirUsuario = async (id) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    await storageService.removerArquivo(usuario.foto);
    await usuario.destroy();
    return usuario;
};

const criarUsuario = async (dados) => {
    const novo = await Usuario.create(dados);
    return await paraResposta(novo);
};

module.exports = {
    obterTodosUsuario,
    obterUsuarioPorId,
    atualizarUsuario,
    excluirUsuario,
    criarUsuario,
    atualizarFoto,
    removerFoto,
};