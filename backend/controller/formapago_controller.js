const db = require('../../database/db');

function getPayments(){
    return db.prepare('SELECT * FROM formas_pagos').all();
}

module.exports = { getPayments }