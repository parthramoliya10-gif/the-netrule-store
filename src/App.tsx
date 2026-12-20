import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/ToastContainer';
import { CartDrawer } from './components/cart/CartDrawer';
import { ThemeProvider } from './context/ThemeContext';
import { BeeMotionProvider } from './context/BeeMotionContext';
import { ToastProvider } from './context/ToastContext';
import { StoreDataProvider } from './context/StoreDataContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ThemeProvider>
          <BeeMotionProvider>
            <ToastProvider>
              <StoreDataProvider>
                <AuthProvider>
                  <CartProvider>
                    <WishlistProvider>
                      <AppRoutes />
                      <CartDrawer />
                      <ToastContainer />
                    </WishlistProvider>
                  </CartProvider>
                </AuthProvider>
              </StoreDataProvider>
            </ToastProvider>
          </BeeMotionProvider>
        </ThemeProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
