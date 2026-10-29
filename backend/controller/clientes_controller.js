const db = require('../../database/db');

function getCustomers () {
    return db.prepare('SELECT * FROM clientes').all();
}

module.exports = { getCustomers }