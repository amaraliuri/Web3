const express = require('express');
const usuarioController = require('../controllers/usuarioController');
const router = express.Router();
const { autenticar, autorizar } = require('../middlewares/authMiddleware');
const { uploadImagem } = require('../middlewares/uploadMiddleware');

/**
 * @openapi
 * /usuarios:
 *   post:
 *     summary: Cadastra um novo usuário
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nome, email, senha]
 *             properties:
 *               nome: { type: string, example: João Silva }
 *               email: { type: string, example: joao@email.com }
 *               senha: { type: string, example: "123456" }
 *     responses:
 *       201: { description: Usuário criado }
 */
router.post('/', usuarioController.criarUsuario);

/**
 * @openapi
 * /usuarios:
 *   get:
 *     summary: Lista todos os usuários
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de usuários }
 */
router.get('/', autenticar, usuarioController.buscarUsuario);

/**
 * @openapi
 * /usuarios/{id}:
 *   get:
 *     summary: Busca um usuário pelo ID
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Usuário encontrado }
 *       404: { description: Usuário não encontrado }
 */
router.get('/:id', autenticar, usuarioController.buscarUsuarioPorId);

/**
 * @openapi
 * /usuarios/{id}:
 *   put:
 *     summary: Atualiza os dados de um usuário
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Usuário atualizado }
 */
router.put('/:id', autenticar, usuarioController.editarUsuario);

/**
 * @openapi
 * /usuarios/{id}/foto:
 *   put:
 *     summary: Envia ou atualiza a foto de perfil do usuário (S3/MinIO)
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               foto:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200: { description: Foto atualizada }
 */
router.put('/:id/foto', autenticar, uploadImagem('foto'), usuarioController.editarFoto);

/**
 * @openapi
 * /usuarios/{id}/foto:
 *   delete:
 *     summary: Remove a foto de perfil do usuário
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Foto removida }
 */
router.delete('/:id/foto', autenticar, usuarioController.removerFoto);

/**
 * @openapi
 * /usuarios/{id}:
 *   delete:
 *     summary: Exclui um usuário (apenas perfil adm)
 *     tags: [Usuários]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Usuário excluído }
 */
router.delete('/:id', autenticar, autorizar('adm'), usuarioController.excluirUsuario);

module.exports = router;