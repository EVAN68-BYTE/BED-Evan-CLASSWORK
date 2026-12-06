const authorModel = require('../models/authorModel');

// GET ALL AUTHORS
async function getAllAuthors(req, res) {
    try {
        const authors = await authorModel.getAllAuthors();

        res.json(authors);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// GET AUTHOR BY ID
async function getAuthorById(req, res) {
    try {
        const authorId = parseInt(req.params.id);

        const author = await authorModel.getAuthorById(authorId);

        if (author === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// CREATE AUTHOR
async function createAuthor(req, res) {
    try {
        const { id, name } = req.body;

        const author = await authorModel.createAuthor(id, name);

        res.status(201).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// UPDATE AUTHOR
async function updateAuthor(req, res) {
    try {
        const authorId = parseInt(req.params.id);
        const { name } = req.body;

        const rowsUpdated = await authorModel.updateAuthor(
            authorId,
            name
        );

        if (rowsUpdated === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.json({ id: authorId, name });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// DELETE AUTHOR
async function deleteAuthor(req, res) {
    try {
        const authorId = parseInt(req.params.id);

        const rowsDeleted = await authorModel.deleteAuthor(authorId);

        if (rowsDeleted === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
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