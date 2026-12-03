require('dotenv').config({ override: true });

const dbConfig = {
    user: 'npbookstore_user',
    password: process.env.DB_PASSWORD,
    server: '127.0.0.1',
    port: 1433,
    database: 'NPBookstore',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

module.exports = dbConfig;