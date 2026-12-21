import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { checkAuth } from './store/slices/authSlice';
import { loadCart } from './store/slices/cartSlice';
import Login from './components/Login';
import Register from './components/Register';
import Home from './components/Home';
import CryptoList from './components/CryptoList';
import NewsPage from './components/NewsPage';
import ProfilePage from './components/ProfilePage';
import Cart from './components/Cart';
import Orders from './components/Orders';
import AdminPanel from './components/AdminPanel';
import OrderHistory from './components/OrderHistory';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import { BadRequest, Unauthorized, Forbidden, NotFound, InternalServerError } from './components/ErrorPages';
import axiosInstance from './api/axios';
import { useAppDispatch } from './hooks/useAppDispatch';

const App: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      dispatch(checkAuth())
        .then(() => {
          // Успешная авторизация
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('userId');
          delete axiosInstance.defaults.headers.common['Authorization'];
        });
    }
    dispatch(loadCart());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Error pages */}
      <Route path="/error/400" element={<BadRequest />} />
      <Route path="/error/401" element={<Unauthorized />} />
      <Route path="/error/403" element={<Forbidden />} />
      <Route path="/error/404" element={<NotFound />} />
      <Route path="/error/500" element={<InternalServerError />} />
      
      <Route element={<Layout />}>
        <Route index element={<PrivateRoute element={<Home />} />} />
        <Route path="/crypto" element={<PrivateRoute element={<CryptoList />} />} />
        <Route path="/news" element={<PrivateRoute element={<NewsPage />} />} />
        <Route path="/profile" element={<PrivateRoute element={<ProfilePage />} />} />
        <Route path="/cart" element={<PrivateRoute element={<Cart />} />} />
        <Route path="/orders" element={<PrivateRoute element={<Orders />} />} />
        <Route path="/admin" element={<AdminRoute element={<AdminPanel />} />} />
        <Route path="/admin/history" element={<AdminRoute element={<OrderHistory />} />} />
      </Route>
      
      {/* Catch all - 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;