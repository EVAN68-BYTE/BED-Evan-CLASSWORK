const authorModel = require('../models/authorModel');

// GET ALL AUTHORS
async function getAllAuthors(req, res) {
    try {
        const authors = await authorModel.getAllAuthors();

        res.status(200).json(authors);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// GET ONE AUTHOR
async function getAuthorById(req, res) {
    const id = Number.parseInt(req.params.id, 10);

    if (!Number.isInteger(id)) {
        return res.status(400).json({
            error: 'Invalid author ID'
        });
    }

    try {
        const author = await authorModel.getAuthorById(id);

        if (author === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// CREATE AUTHOR
async function createAuthor(req, res) {
    const body = req.body || {};

    if (
        !Number.isInteger(body.id) ||
        typeof body.name !== 'string' ||
        !body.name.trim()
    ) {
        return res.status(400).json({
            error: 'A valid id and name are required'
        });
    }

    try {
        const author = await authorModel.createAuthor(
            body.id,
            body.name
        );

        res.status(201).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// UPDATE AUTHOR
async function updateAuthor(req, res) {
    const id = Number.parseInt(req.params.id, 10);
    const body = req.body || {};

    if (
        !Number.isInteger(id) ||
        typeof body.name !== 'string' ||
        !body.name.trim()
    ) {
        return res.status(400).json({
            error: 'A valid author ID and name are required'
        });
    }

    try {
        const author = await authorModel.updateAuthor(
            id,
            body.name
        );

        if (author === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(author);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// DELETE AUTHOR
async function deleteAuthor(req, res) {
    const id = Number.parseInt(req.params.id, 10);

    if (!Number.isInteger(id)) {
        return res.status(400).json({
            error: 'Invalid author ID'
        });
    }

    try {
        const rowsDeleted = await authorModel.deleteAuthor(id);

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