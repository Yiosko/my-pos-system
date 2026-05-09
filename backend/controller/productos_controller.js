const db = require('../../database/db');

function getProducts (){
    return db.prepare('SELECT * FROM productos').all();
}

module.exports = { getProducts }