const db = require('../../database/db');
const { randomUUID } = require('crypto');

function getCustomers () {
    return db.prepare('SELECT * FROM clientes').all();
}

module.exports = { getCustomers }