const Joi = require('joi');

const bookCopyModel = require('../models/bookCopyModel');
const bookModel = require('../models/bookModel');

// VALIDATION FOR EXISTING COPY ROUTES
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).required()
});

// LAB 11 - ADD COPY VALIDATION
const addCopySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required()
});

// GET ONE BOOK COPY
async function getCopy(req, res) {
    try {
        const copy = await bookCopyModel.getCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (copy === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(copy);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// UPDATE RENTAL RATE
async function updateRate(req, res) {
    try {
        const copy = await bookCopyModel.updateRate(
            req.params.isbn,
            req.params.copyNo,
            req.body.rentalRate
        );

        if (copy === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(200).json(copy);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// DELETE BOOK COPY
async function deleteCopy(req, res) {
    try {
        const rowsDeleted = await bookCopyModel.deleteCopy(
            req.params.isbn,
            req.params.copyNo
        );

        if (rowsDeleted === 0) {
            return res.status(404).json({ error: 'Not found' });
        }

        res.status(204).send();

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// RENT BOOK COPY
async function rentCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const available = await bookCopyModel.checkAvailable(
            value.isbn,
            value.copyNo
        );

        if (available === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        if (available === false) {
            return res.status(409).json({
                error: 'Copy is already rented'
            });
        }

        await bookCopyModel.markRented(value.isbn, value.copyNo);

        res.status(200).json({
            ISBN: value.isbn,
            copyNo: value.copyNo,
            Status: 'M'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// RETURN BOOK COPY
async function returnCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const available = await bookCopyModel.checkAvailable(
            value.isbn,
            value.copyNo
        );

        if (available === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        if (available === true) {
            return res.status(409).json({
                error: 'Copy is not rented'
            });
        }

        await bookCopyModel.markReturned(value.isbn, value.copyNo);

        res.status(200).json({
            ISBN: value.isbn,
            copyNo: value.copyNo,
            Status: 'D'
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

// LAB 11 - CREATE A COPY
async function createCopy(req, res) {

    // Fix-it:
    // Without checking the book first, a missing ISBN passes the copy lookup.
    // The INSERT then fails because every BookCopy must belong to a Book,
    // causing a foreign-key error and a 500 response.
    // Add an awaited getBookByIsbn lookup and return 404 if it returns null.
    // Place these two lines before checking whether the copy already exists.

    const body = req.body || {};

    const { error, value } = addCopySchema.validate({
        isbn: req.params.isbn,
        copyNo: body.copyNo,
        rentalRate: body.rentalRate
    });

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        // CHECK WHETHER THE BOOK EXISTS
        const book = await bookModel.getBookByIsbn(value.isbn);

        if (book === null) {
            return res.status(404).json({ error: 'Not found' });
        }

        // CHECK WHETHER THE COPY ALREADY EXISTS
        const existing = await bookCopyModel.getCopy(
            value.isbn,
            value.copyNo
        );

        if (existing !== null) {
            return res.status(409).json({
                error: 'Copy already exists'
            });
        }

        // ADD THE NEW COPY
        const copy = await bookCopyModel.addCopy(
            value.isbn,
            value.copyNo,
            value.rentalRate
        );

        res.status(201).json(copy);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

// EXPORT FUNCTIONS
module.exports = {
    getCopy,
    updateRate,
    deleteCopy,
    rentCopy,
    returnCopy,
    createCopy
};