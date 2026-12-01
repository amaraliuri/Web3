const express = require('express');
const authController = require('../controllers/authController');
const router = express.Router();

/**
 * @openapi
 * /login:
 *   post:
 *     summary: Faz login e devolve o token JWT
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, senha]
 *             properties:
 *               email: { type: string, example: admin@email.com }
 *               senha: { type: string, example: "123456" }
 *     responses:
 *       200: { description: Login ok, copie data.token e use no botão Authorize }
 *       401: { description: Email ou senha inválidos }
 */
router.post('/login', authController.login);

/**
 * @openapi
 * /auth/google:
 *   post:
 *     summary: Faz login utilizando o token do Google OAuth
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [credential]
 *             properties:
 *               credential: { type: string }
 *     responses:
 *       200: { description: Autenticado com sucesso }
 *       401: { description: Falha na autenticação com o Google }
 */
router.post('/auth/google', authController.loginGoogle);

module.exports = router;