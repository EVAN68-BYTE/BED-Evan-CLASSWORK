const sql = require('mssql');
const dbConfig = require('../dbConfig');

// GET ONE BOOK COPY
async function getCopy(isbn, copyNo) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                SELECT ISBN, CopyNo, RentalRate, Status
                FROM BookCopy
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        return result.recordset[0] || null;

    } finally {
        if (pool) await pool.close();
    }
}

// UPDATE RENTAL RATE
async function updateRentalRate(isbn, copyNo, rentalRate) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .query(`
                UPDATE BookCopy
                SET RentalRate = @rentalRate
                OUTPUT INSERTED.*
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        return result.recordset[0] || null;

    } finally {
        if (pool) await pool.close();
    }
}

// DELETE BOOK COPY
async function deleteCopy(isbn, copyNo) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                DELETE FROM BookCopy
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        return result.rowsAffected[0];

    } finally {
        if (pool) await pool.close();
    }
}

// CHECK IF COPY IS AVAILABLE
async function checkAvailable(isbn, copyNo) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                SELECT Status
                FROM BookCopy
                WHERE ISBN = @isbn AND CopyNo = @copyNo
            `);

        if (result.recordset.length === 0) {
            return null;
        }

        return result.recordset[0].Status === 'D';

    } finally {
        if (pool) await pool.close();
    }
}

// MARK COPY AS RENTED
async function markRented(isbn, copyNo) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                UPDATE BookCopy
                SET Status = 'M'
                WHERE ISBN = @isbn
                  AND CopyNo = @copyNo
                  AND Status = 'D'
            `);

        return result.rowsAffected[0];

    } finally {
        if (pool) await pool.close();
    }
}

// MARK COPY AS RETURNED
async function markReturned(isbn, copyNo) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .query(`
                UPDATE BookCopy
                SET Status = 'D'
                WHERE ISBN = @isbn
                  AND CopyNo = @copyNo
                  AND Status = 'M'
            `);

        return result.rowsAffected[0];

    } finally {
        if (pool) await pool.close();
    }
}

// LAB 11 - ADD A COPY
async function addCopy(isbn, copyNo, rentalRate) {
    let pool;

    try {
        pool = await new sql.ConnectionPool(dbConfig).connect();

        const result = await pool.request()
            .input('isbn', sql.Char(10), isbn)
            .input('copyNo', sql.TinyInt, copyNo)
            .input('rentalRate', sql.SmallMoney, rentalRate)
            .query(`
                INSERT INTO BookCopy
                    (ISBN, CopyNo, RentalRate, Status, DateIn)
                OUTPUT INSERTED.*
                VALUES
                    (
                        @isbn,
                        @copyNo,
                        @rentalRate,
                        'D',
                        CAST(GETDATE() AS date)
                    )
            `);

        return result.recordset[0];

    } finally {
        if (pool) await pool.close();
    }
}

// EXPORT FUNCTIONS
module.exports = {
    getCopy,
    updateRentalRate,
    deleteCopy,
    checkAvailable,
    markRented,
    markReturned,
    addCopy
};