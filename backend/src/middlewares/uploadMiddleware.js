const multer = require('multer');
const { EXTENSOES } = require('../services/storageService');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (EXTENSOES[file.mimetype]) return cb(null, true);
        cb(new Error('TIPO_INVALIDO'));
    },
});

const uploadImagem = (campo) => (req, res, next) => {
    upload.single(campo)(req, res, (err) => {
        if (!err) return next();
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ err: 'A imagem deve ter no máximo 5 MB' });
        }
        if (err.message === 'TIPO_INVALIDO') {
            return res.status(415).json({ err: 'Formato inválido. Use JPG, PNG, WEBP ou GIF' });
        }
        console.error(err);
        return res.status(400).json({ err: 'Erro ao processar o arquivo' });
    });
};

module.exports = { uploadImagem };