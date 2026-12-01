const express = require('express');
const cotacaoController = require('../controllers/cotacaoController');
const { autenticar } = require('../middlewares/authMiddleware');
const router = express.Router();

// Rotas protegidas

/**
 * @openapi
 * /cotacoes:
 *   get:
 *     summary: Lista as últimas cotações salvas no banco
 *     tags: [Cotações]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de cotações }
 */
router.get('/', autenticar, cotacaoController.listarCotacoes);

/**
 * @openapi
 * /cotacoes/{moeda}:
 *   post:
 *     summary: Consulta a AwesomeAPI e salva a cotação no banco
 *     tags: [Cotações]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: moeda
 *         required: true
 *         schema: { type: string, example: USD-BRL }
 *     responses:
 *       201: { description: Cotação consultada e salva }
 */
router.post('/:moeda', autenticar, cotacaoController.buscarNovaCotacao);

/**
 * @openapi
 * /cotacoes/{id}:
 *   delete:
 *     summary: Exclui uma cotação salva pelo ID
 *     tags: [Cotações]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Cotação excluída }
 */
router.delete('/:id', autenticar, cotacaoController.excluirCotacao);

module.exports = router;