import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom";
// import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';

import './index.css'
import 'leaflet/dist/leaflet.css';
import App from './App.jsx'
import { UserProvider } from './UseContext/User';
import { TwoFactorProvider } from './UseContext/TwoFactorContext';
import { LoanTypesProvider } from './UseContext/LoanTypesContext';
import Router from './routes/Router';

// ModuleRegistry.registerModules([AllCommunityModule]);
createRoot(document.getElementById('root')).render(
  <BrowserRouter basename="/Paynova">
    <UserProvider>
      <TwoFactorProvider>
        <LoanTypesProvider>
          <Router />
        </LoanTypesProvider>
      </TwoFactorProvider>
    </UserProvider>
  </BrowserRouter>,
)
