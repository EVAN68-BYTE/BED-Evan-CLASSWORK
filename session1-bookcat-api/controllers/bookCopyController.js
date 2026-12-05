
const Joi = require('joi');

const bookCopyModel = require('../models/bookCopyModel');
const bookModel = require('../models/bookModel');

// VALIDATION FOR EXISTING COPY ROUTES
const copySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required()
});

// LAB 11 - ADD COPY VALIDATION
const addCopySchema = Joi.object({
    isbn: Joi.string().length(10).required(),
    copyNo: Joi.number().integer().min(1).max(255).required(),
    rentalRate: Joi.number().min(2.5).required()
});

// GET ONE BOOK COPY
async function getCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const copy = await bookCopyModel.getCopy(
            value.isbn,
            value.copyNo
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
async function updateRentalRate(req, res) {
    const { error, value } = Joi.object({
        rentalRate: Joi.number().required()
    }).validate(req.body || {});

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    const params = copySchema.validate(req.params);

    if (params.error) {
        return res.status(400).json({
            error: params.error.details[0].message
        });
    }

    try {
        const copy = await bookCopyModel.updateRentalRate(
            params.value.isbn,
            params.value.copyNo,
            value.rentalRate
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
    const { error, value } = copySchema.validate(req.params);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    try {
        const rowsDeleted = await bookCopyModel.deleteCopy(
            value.isbn,
            value.copyNo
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

        const rowsUpdated = await bookCopyModel.markRented(
            value.isbn,
            value.copyNo
        );

        if (rowsUpdated === 0) {
            return res.status(409).json({
                error: 'Copy is already rented'
            });
        }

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

        const rowsUpdated = await bookCopyModel.markReturned(
            value.isbn,
            value.copyNo
        );

        if (rowsUpdated === 0) {
            return res.status(409).json({
                error: 'Copy is not rented'
            });
        }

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

// FIX-IT TASK
// Without the book check, a request for a missing ISBN reaches
// the INSERT statement and causes a foreign-key error (500).
// The fix is to call getBookByIsbn() using await.
// If the result is null, return 404.
// The book check must happen before checking whether the copy exists.

// LAB 11 - CREATE A COPY
async function createCopy(req, res) {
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
    updateRentalRate,
    deleteCopy,
    rentCopy,
    returnCopy,
    createCopy
};
