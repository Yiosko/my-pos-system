const db = require('../../database/db');
const { randomUUID } = require('crypto');

function getPayments(){
    return db.prepare('SELECT * FROM formas_pagos').all();
}

module.exports = { getPayments }