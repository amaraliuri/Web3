const crypto = require('crypto');
const { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { s3 } = require('../instances/s3');

const BUCKET = process.env.AWS_S3_BUCKET;
const EXPIRACAO_LINK = Number(process.env.AWS_S3_URL_EXPIRES_IN) || 86400;

const EXTENSOES = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
};

const ehChaveS3 = (valor) => Boolean(valor) && !/^https?:\/\//i.test(valor);

const enviarArquivo = async (buffer, mimetype, pasta) => {
    const chave = `${pasta}/${crypto.randomUUID()}.${EXTENSOES[mimetype]}`;
    await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: chave,
        Body: buffer,
        ContentType: mimetype,
    }));
    return chave;
};

const gerarLink = async (chave) => {
    if (!ehChaveS3(chave)) return chave;
    return await getSignedUrl(
        s3,
        new GetObjectCommand({ Bucket: BUCKET, Key: chave }),
        { expiresIn: EXPIRACAO_LINK }
    );
};

const removerArquivo = async (chave) => {
    if (!ehChaveS3(chave)) return;
    try {
        await s3.send(new DeleteObjectCommand({
            Bucket: BUCKET,
            Key: chave,
        }));
    } catch (error) {
        console.error('Erro ao remover arquivo do bucket:', error);
    }
};

module.exports = {
    EXTENSOES,
    ehChaveS3,
    enviarArquivo,
    gerarLink,
    removerArquivo,
};