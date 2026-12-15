import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ProveedorDatos } from '@/utils/ProveedorDatos'
import { App } from '@/App'
import { AutenticacionProvider } from '@/auth/AutenticacionContext'
import 'bootstrap/dist/css/bootstrap.min.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter><AutenticacionProvider><ProveedorDatos><App /></ProveedorDatos></AutenticacionProvider></BrowserRouter>
  </React.StrictMode>,
)
