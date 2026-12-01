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
    return await Usuario.findAll({
        attributes: ['id', 'nome', 'email']
    });
};

const obterUsuarioPorId = async (id) => {
    return await Usuario.findByPk(id);
};

const atualizarUsuario = async (id, dados) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    await usuario.update(dados);
    return usuario;
};

const excluirUsuario = async (id) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    await usuario.destroy();
    return usuario;
};

const criarUsuario = async (dados) => {
    return await Usuario.create(dados);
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