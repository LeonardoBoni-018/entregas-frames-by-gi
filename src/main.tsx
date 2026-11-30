import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import '@fontsource-variable/jost';
import '@fontsource-variable/playfair-display';
import Admin from './pages/Admin';
import DeliveryPage from './pages/DeliveryPage';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/" element={<Admin />} />
          <Route path="/e/:code" element={<DeliveryPage />} />
          <Route path="*" element={<DeliveryPage />} />
        </Routes>
      </MotionConfig>
    </BrowserRouter>
  </React.StrictMode>
);
