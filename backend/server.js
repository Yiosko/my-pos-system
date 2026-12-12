const express = require('express');
const cors = require('cors');

let mainWindow = null;

function startServer(win) {
  mainWindow = win;

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/obtenerBarcode', (req, res) => {
    const codigo = req.query.code;

    console.log('Código recibido:', codigo);

    if (mainWindow) {
      mainWindow.webContents.send('barcode-scanned', codigo);
    }

    res.json({ ok: true, codigo });
  });

  app.listen(2812, '127.0.0.1', () => {
    console.log('Servidor escuchando en http://127.0.0.1:2812');
  });
}

module.exports = { startServer };