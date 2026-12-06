
const express = require('express');

const authorController = require('./controllers/authorController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();
const PORT = 3000;

app.use(express.json());

// =====================================
// SESSION 1 - BASIC ROUTES
// =====================================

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

// =====================================
// SESSION 2 - AUTHORS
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

app.post('/books', bookController.addBook);

// =====================================
// LAB 7, 8, 9 + LAB 11 - BOOK COPIES
// =====================================

// GET ONE BOOK COPY
app.get(
    '/books/:isbn/copies/:copyNo',
    bookCopyController.getCopy
);

// UPDATE RENTAL RATE
app.put(
    '/books/:isbn/copies/:copyNo',
    bookCopyController.updateRentalRate
);

// DELETE BOOK COPY
app.delete(
    '/books/:isbn/copies/:copyNo',
    bookCopyController.deleteCopy
);

// RENT BOOK COPY
app.put(
    '/books/:isbn/copies/:copyNo/rent',
    bookCopyController.rentCopy
);

// RETURN BOOK COPY
app.put(
    '/books/:isbn/copies/:copyNo/return',
    bookCopyController.returnCopy
);

// =====================================
// LAB 11 - ADD A COPY
// =====================================

app.post(
    '/books/:isbn/copies',
    bookCopyController.createCopy
);

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
