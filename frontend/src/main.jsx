import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router'
import './index.css'
import App from './App.jsx'
import CreateFacture from './pages/Invoice/CreateFacture.jsx'
import Inventory from './pages/StoreHosue/Inventory.jsx'
import CashAccount from './pages/Account/CashAccount.jsx'
import Sales from './pages/CashRegister/Sales.jsx'
import Clients from './pages/Customers/Clients.jsx'
import IncludeBarCode from './pages/BarCode/IncludeBarCode.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>

      <Routes>
        <Route index element={<App />} />

        <Route path='/create-invoice' element={ <CreateFacture /> } />

        <Route path='/storehouse' element={ <Inventory />} />

        <Route path="/account" element={<CashAccount />} />

        <Route path='/cash-register' element={<Sales /> } />

        <Route path='/bar-code' element={<IncludeBarCode />} />

        <Route path='/customers' element={<Clients />} />
      </Routes>
      
    </BrowserRouter>
  </StrictMode>,
)
