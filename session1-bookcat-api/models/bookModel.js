const sql = require('mssql');
const dbConfig = require('../dbConfig');

// GET ALL BOOKS OR SEARCH BY TITLE
async function getAllBooks(title) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const request = pool.request();

        let query = `
            SELECT ISBN, Title, YearPublish, PublisherID, BookCat
            FROM Book
        `;

        if (title) {
            query += " WHERE Title LIKE '%' + @title + '%'";

            request.input('title', sql.VarChar(200), title);
        }

        const result = await request.query(query);

        return result.recordset;

    } finally {
        if (pool) await pool.close();
    }
}

// GET ONE BOOK BY ISBN
async function getBookByIsbn(isbn) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .query(`
                SELECT ISBN, Title, YearPublish, PublisherID, BookCat
                FROM Book
                WHERE ISBN = @isbn
            `);

        return result.recordset[0] || null;

    } finally {
        if (pool) await pool.close();
    }
}

// CREATE BOOK AND AUTHOR
async function createBook(book) {
    let pool;
    let transaction;

    const {
        isbn,
        title,
        yearPublish,
        publisherId,
        bookCat,
        authorId
    } = book;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        transaction = new sql.Transaction(pool);

        await transaction.begin();

        await transaction.request()
            .input('isbn', sql.Char(10), isbn)
            .input('title', sql.VarChar(200), title)
            .input('yearPublish', sql.Char(4), yearPublish)
            .input('publisherId', sql.SmallInt, publisherId)
            .input('bookCat', sql.Char(2), bookCat)
            .query(`
                INSERT INTO Book
                (ISBN, Title, YearPublish, PublisherID, BookCat)
                VALUES
                (@isbn, @title, @yearPublish, @publisherId, @bookCat)
            `);

        await transaction.request()
            .input('isbn', sql.Char(10), isbn)
            .input('authorId', sql.SmallInt, authorId)
            .query(`
                INSERT INTO BookAuthor (ISBN, AuthorID)
                VALUES (@isbn, @authorId)
            `);

        await transaction.commit();

        return { isbn, title };

    } catch (err) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error(rollbackError);
            }
        }

        throw err;

    } finally {
        if (pool) await pool.close();
    }
}

// EXPORT FUNCTIONS
module.exports = {
    getAllBooks,
    getBookByIsbn,
    createBook
};