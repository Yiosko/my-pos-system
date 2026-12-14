import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router'
import './index.css'
import App from './App.jsx'

import Configuration from './pages/Configuration/Configuration.jsx'

import CreateFacture from './pages/Invoice/CreateFacture.jsx'

import Inventory from './pages/StoreHosue/Inventory.jsx'
import CashAccount from './pages/Account/CashAccount.jsx'
import Sales from './pages/CashRegister/Sales.jsx'
import Clients from './pages/Customers/Clients.jsx'
import IncludeBarCode from './pages/BarCode/IncludeBarCode.jsx'
import Bienvenida from './pages/Bienvenida/Bienvenida.jsx'

import RequiereBienvenida from './component/RequiereBienvenida.jsx'
import RequiereTurno from './component/RequiereTurno.jsx'
import { EscanerProvider } from './context/EscanerContext.jsx'

import { aplicarPaleta, leerPaleta } from './utils/paleta.js'
import { aplicarApariencia } from './utils/apariencia'

aplicarPaleta(leerPaleta());
aplicarApariencia();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <EscanerProvider>
        <Routes>
          <Route path='/bienvenida' element={<Bienvenida />} />
          <Route element={<RequiereBienvenida />}>

            <Route index element={<App />} />

            <Route path='/configuration' element={ <Configuration /> } />
            <Route path='/storehouse' element={ <Inventory />} />
            <Route path="/account" element={<CashAccount />} />
            <Route path='/cash-register' element={<Sales /> } />
            <Route path='/customers' element={<Clients />} />

            <Route element={<RequiereTurno />}>
                <Route path='/create-invoice' element={<CreateFacture />} />
                <Route path='/bar-code' element={<IncludeBarCode />} />
            </Route>

          </Route>

        </Routes>
      </EscanerProvider>
    </HashRouter>
  </StrictMode>,
)
