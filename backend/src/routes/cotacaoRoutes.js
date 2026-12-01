const express = require('express');
const cotacaoController = require('../controllers/cotacaoController');
const { autenticar } = require('../middlewares/authMiddleware');
const router = express.Router();

/**
 * @openapi
 * /cotacoes:
 *   get:
 *     summary: Lista o histórico das últimas cotações salvas no banco
 *     tags: [Cotações]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de cotações }
 */
router.get('/', autenticar, cotacaoController.listarCotacoes);

/**
 * @openapi
 * /cotacoes/converter:
 *   post:
 *     summary: Converte um valor entre duas moedas usando a AwesomeAPI e salva a cotação
 *     tags: [Cotações]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [origem, destino, valor]
 *             properties:
 *               origem: { type: string, example: USD }
 *               destino: { type: string, example: BRL }
 *               valor: { type: number, example: 100 }
 *     responses:
 *       200: { description: Resultado da conversão e cotação utilizada }
 */
router.post('/converter', autenticar, cotacaoController.converterMoeda);

/**
 * @openapi
 * /cotacoes/principais:
 *   post:
 *     summary: Atualiza e salva USD, EUR, GBP, JPY e BTC em relação ao Real (BRL)
 *     tags: [Cotações]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Principais cotações atualizadas }
 */
router.post('/principais', autenticar, cotacaoController.atualizarPrincipais);

/**
 * @openapi
 * /cotacoes/moedas:
 *   get:
 *     summary: Lista as moedas suportadas pelo sistema para conversão
 *     tags: [Cotações]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Catálogo de moedas disponíveis }
 */
router.get('/moedas', autenticar, cotacaoController.listarMoedas);

/**
 * @openapi
 * /cotacoes/{moeda}:
 *   post:
 *     summary: Consulta a AwesomeAPI para um par específico e salva no banco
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