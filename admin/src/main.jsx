import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App';

import { AdminContextProvider } from './context/AdminContext';
import { DoctorContextProvider } from './context/DoctorContext';
import { AppContextProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';

import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ThemeProvider>
      <AdminContextProvider>
        <DoctorContextProvider>
          <AppContextProvider>
            <App />
          </AppContextProvider>
        </DoctorContextProvider>
      </AdminContextProvider>
    </ThemeProvider>
  </BrowserRouter>
);