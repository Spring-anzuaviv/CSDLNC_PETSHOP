import sql from 'mssql';
import dotenv from 'dotenv';
dotenv.config();

// configuration for sql server
const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE || process.env.DB_NAME,
    user: process.env.DB_USERNAME || process.env.DB_USER,
    password: process.env.DB_PASSWORD || process.env.DB_PASS,
    options: {
        encrypt: false,
        enableArithAbort: true,
        trustServerCertificate: true,
        useUTC: false // Fix timezone mismatch
    },
    port: parseInt(process.env.DB_PORT)
};

// create a connection pool and export it as a promise
export const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Connected to database');
        return pool;
    })
    .catch(err => {
        console.error('Database connection failed: ', err);
        throw err;
    });

export { sql };


