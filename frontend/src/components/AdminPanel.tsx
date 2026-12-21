import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  Alert,
  CircularProgress
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import axiosInstance from '../api/axios';
import type { Order, OrderStatus } from '../types';
import { ORDER_STATUSES, orderStatusHex, orderStatusLabel } from '../orders/orderStatus';
import { Link } from 'react-router-dom';
import { handleApiError } from '../utils/errorHandler';

const AdminPanel: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);

  const fetchActiveOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get<Order[]>('/api/admin/active-orders');
      setOrders(response.data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: number, newStatus: OrderStatus) => {
    try {
      setUpdating(orderId);
      await axiosInstance.put(`/api/admin/orders/${orderId}/status`, {
        newStatus: newStatus
      });
      await fetchActiveOrders();
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setUpdating(null);
    }
  };

  const handleStatusChange = (orderId: number, event: SelectChangeEvent) => {
    const newStatus = event.target.value as OrderStatus;
    updateOrderStatus(orderId, newStatus);
  };

  useEffect(() => {
    fetchActiveOrders();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
        <Typography variant="h5" component="h2">
          Panel administratora
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            component={Link}
            to="/admin/history"
            sx={{
              borderRadius: 2,
              transition: 'transform 0.2s ease',
              '&:hover': { transform: 'translateY(-1px)' },
            }}
          >
            Historia zamówień
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={fetchActiveOrders}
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
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {orders.length === 0 ? (
        <Alert severity="info">
          Brak aktywnych zamówień
        </Alert>
      ) : (
        <>
          <Typography variant="h6" gutterBottom>
            Aktywne zamówienia ({orders.length})
          </Typography>
          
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
                  <TableCell>Użytkownik</TableCell>
                  <TableCell>Waluta</TableCell>
                  <TableCell align="right">Ilość</TableCell>
                  <TableCell align="right">Kwota (PLN)</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Data utworzenia</TableCell>
                  <TableCell>Akcje</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow
                    key={order.id}
                    hover
                    sx={{ '&:last-child td, &:last-child th': { borderBottom: 0 } }}
                  >
                    <TableCell>{order.id}</TableCell>
                    <TableCell>{order.userEmail}</TableCell>
                    <TableCell>{order.currencyCode}</TableCell>
                    <TableCell align="right">{order.amount}</TableCell>
                    <TableCell align="right">{(order.totalPrice ?? 0).toFixed(2)}</TableCell>
                    <TableCell>
                      <Box sx={{ 
                        display: 'inline-block',
                        px: 2, 
                        py: 0.5, 
                        borderRadius: 1,
                        bgcolor: orderStatusHex(order.status) + '20',
                        color: orderStatusHex(order.status),
                        fontWeight: 'bold',
                        fontSize: '0.875rem'
                      }}>
                        {orderStatusLabel(order.status)}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <FormControl size="small" sx={{ minWidth: 160 }}>
                        <Select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e)}
                          disabled={updating === order.id || order.status === 'COMPLETED' || order.status === 'CANCELLED'}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <MenuItem key={status} value={status}>{orderStatusLabel(status)}</MenuItem>
                          ))}
                        </Select>
                        {updating === order.id && (
                          <Box sx={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' }}>
                            <CircularProgress size={16} />
                          </Box>
                        )}
                      </FormControl>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  );
};

export default AdminPanel; 