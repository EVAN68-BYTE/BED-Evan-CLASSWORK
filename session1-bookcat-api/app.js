const express = require('express');
const app = express();

const authorController = require('./controllers/authorController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

app.use(express.json());

// =====================================
// WELCOME ROUTE
// =====================================

app.get('/', (req, res) => {
    res.send('Welcome to the Book Category API');
});

// =====================================
// CATEGORIES
// =====================================

app.get('/categories', (req, res) => {
    res.json([
        { id: 1, name: 'Fiction' },
        { id: 2, name: 'Non-Fiction' },
        { id: 3, name: 'Biography' }
    ]);
});

// =====================================
// ABOUT
// =====================================

app.get('/about', (req, res) => {
    res.send('My name is Javier. I am a student learning Backend Development.');
});

// =====================================
// LAB 5 - AUTHORS
// =====================================

app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.post('/authors', authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);

// =====================================
// LAB 6 + LAB 10 - BOOKS
// =====================================

app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);

// =====================================
// LAB 7, 8, 9 - BOOK COPIES
// =====================================

app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);

// =====================================
// LAB 11 - ADD A COPY
// =====================================

app.post('/books/:isbn/copies', bookCopyController.createCopy);

// =====================================
// START SERVER
// =====================================

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});