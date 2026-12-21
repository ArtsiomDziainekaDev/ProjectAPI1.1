import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Select,
  MenuItem,
  FormControl
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import axiosInstance from '../api/axios';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/index';
import type { Order, OrderStatus } from '../types';
import { ORDER_STATUSES, orderStatusChipColor, orderStatusLabel } from '../orders/orderStatus';
import { handleApiError } from '../utils/errorHandler';

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAdmin } = useSelector((state: RootState) => state.auth);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get<Order[]>(
        isAdmin ? '/api/admin/orders' : '/api/orders/my'
      );
      setOrders(response.data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: OrderStatus) => {
    try {
      setError(null);
      await axiosInstance.put(`/api/admin/orders/${orderId}/status`, { newStatus });
      await fetchOrders();
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [isAdmin]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ mt: 2 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (orders.length === 0) {
    return (
      <Box sx={{ mt: 2 }}>
        <Alert severity="info">
          {isAdmin ? 'Brak zamówień w systemie' : 'Nie masz jeszcze żadnych zamówień'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
        <Typography variant="h5" component="h2">
          {isAdmin ? 'Wszystkie zamówienia' : 'Moje zamówienia'}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={fetchOrders}
          startIcon={<RefreshIcon />}
          sx={{
            borderRadius: 2,
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            '&:hover': { transform: 'translateY(-1px)', boxShadow: 4 },
          }}
        >
          Odśwież
        </Button>
      </Box>

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          transition: 'box-shadow 0.2s ease',
          '&:hover': { boxShadow: 6 },
        }}
      >
        <Table>
          <TableHead sx={{ backgroundColor: 'rgba(25, 118, 210, 0.06)' }}>
            <TableRow>
              <TableCell>ID</TableCell>
              {isAdmin && <TableCell>Użytkownik</TableCell>}
              <TableCell>Waluta</TableCell>
              <TableCell align="right">Ilość</TableCell>
              <TableCell align="right">Kwota (PLN)</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Data utworzenia</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order.id}
                hover
                sx={{
                  '&:last-child td, &:last-child th': { borderBottom: 0 },
                }}
              >
                <TableCell>{order.id}</TableCell>
                {isAdmin && <TableCell>{order.userEmail}</TableCell>}
                <TableCell>{order.currencyCode}</TableCell>
                <TableCell align="right">{order.amount}</TableCell>
                <TableCell align="right">{(order.totalPrice || 0).toFixed(2)}</TableCell>
                <TableCell>
                  {isAdmin ? (
                    <FormControl size="small" sx={{ minWidth: 180 }}>
                      <Select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <MenuItem key={status} value={status}>{orderStatusLabel(status)}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  ) : (
                    <Chip
                      label={orderStatusLabel(order.status)}
                      color={orderStatusChipColor(order.status)}
                      size="small"
                    />
                  )}
                </TableCell>
                <TableCell>
                  {new Date(order.createdAt).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Orders; 