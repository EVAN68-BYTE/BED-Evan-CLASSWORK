const express = require('express');
const sql = require('mssql');
const dbConfig = require('./dbConfig');

const authorController = require('./controllers/authorController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();

app.use(express.json());

// WELCOME ROUTE
app.get('/', (req, res) => {
    res.send('Welcome to the Book Category API');
});

// CATEGORIES
app.get('/categories', (req, res) => {
    res.json([
        { id: 1, name: 'Fiction' },
        { id: 2, name: 'Non-Fiction' },
        { id: 3, name: 'Biography' }
    ]);
});

// ABOUT
app.get('/about', (req, res) => {
    res.send('My name is Evan. I am a student learning Backend Development.');
});

// LAB 4 - DATABASE CONNECTION TEST
app.get('/db-test', async (req, res) => {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .query('SELECT COUNT(*) AS Total FROM Author');

        res.json({
            connected: true,
            authors: result.recordset[0].Total
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            connected: false,
            error: 'Database error'
        });

    } finally {
        if (pool) await pool.close();
    }
});

// LAB 5 - AUTHORS
app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.post('/authors', authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);

// LAB 6 + LAB 10 - BOOKS
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.addBook);

// LAB 7, 8, 9 + LAB 11 - BOOK COPIES
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);

app.put(
    '/books/:isbn/copies/:copyNo',
    bookCopyController.updateRentalRate
);

app.delete(
    '/books/:isbn/copies/:copyNo',
    bookCopyController.deleteCopy
);

app.put(
    '/books/:isbn/copies/:copyNo/rent',
    bookCopyController.rentCopy
);

app.put(
    '/books/:isbn/copies/:copyNo/return',
    bookCopyController.returnCopy
);

// LAB 11 - ADD A COPY
app.post('/books/:isbn/copies', bookCopyController.createCopy);

// START SERVER
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});