const db = require('../../database/db');
const { randomUUID } = require('crypto');

function getProducts (){
    return db.prepare('SELECT * FROM productos').all();
}

module.exports = { getProducts }