const sql = require('mssql');
const dbConfig = require('../dbConfig');

// GET ALL AUTHORS
async function getAllAuthors() {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request().query(
            'SELECT AuthorID AS id, Name AS name FROM Author'
        );

        return result.recordset;

    } finally {
        if (pool) await pool.close();
    }
}

// GET ONE AUTHOR
async function getAuthorById(id) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('id', sql.Int, id)
            .query(
                'SELECT AuthorID AS id, Name AS name FROM Author WHERE AuthorID = @id'
            );

        return result.recordset[0] || null;

    } finally {
        if (pool) await pool.close();
    }
}

// CREATE AUTHOR
async function createAuthor(id, name) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        await pool.request()
            .input('id', sql.Int, id)
            .input('name', sql.VarChar, name)
            .query(`
                INSERT INTO Author (AuthorID, Name)
                VALUES (@id, @name)
            `);

        return { id, name };

    } finally {
        if (pool) await pool.close();
    }
}

// UPDATE AUTHOR
async function updateAuthor(id, name) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('name', sql.VarChar, name)
            .query(`
                UPDATE Author
                SET Name = @name
                WHERE AuthorID = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return null;
        }

        return { id, name };

    } finally {
        if (pool) await pool.close();
    }
}

// DELETE AUTHOR
async function deleteAuthor(id) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Author WHERE AuthorID = @id');

        return result.rowsAffected[0];

    } finally {
        if (pool) await pool.close();
    }
}

// EXPORT FUNCTIONS
module.exports = {
    getAllAuthors,
    getAuthorById,
    createAuthor,
    updateAuthor,
    deleteAuthor
};