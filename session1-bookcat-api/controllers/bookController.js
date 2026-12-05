const bookModel = require('../models/bookModel');

// GET ALL BOOKS OR SEARCH BY TITLE
async function getAllBooks(req, res) {
    try {
        const books = await bookModel.getAllBooks(req.query.title);

        res.status(200).json(books);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// GET ONE BOOK
async function getBookByIsbn(req, res) {
    try {
        const book = await bookModel.getBookByIsbn(req.params.isbn);

        if (book === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(book);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// ADD NEW BOOK AND AUTHOR
async function addBook(req, res) {
    try {
        const book = await bookModel.addBook(req.body || {});

        res.status(201).json(book);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// EXPORT FUNCTIONS
module.exports = {
    getAllBooks,
    getBookByIsbn,
    addBook
};