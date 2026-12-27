import React from 'react';
import {
  Box,
  Card,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import type { Order } from '../types';
import { orderStatusHex, orderStatusLabel } from '../orders/orderStatus';
import CurrencyIcon from '../components/CurrencyIcon';

interface ProfileOrderHistoryProps {
  orders: Order[];
  loading: boolean;
}

const ProfileOrderHistory: React.FC<ProfileOrderHistoryProps> = ({ orders, loading }) => (
  <Card
    sx={{
      p: 0,
      background: 'rgba(255, 255, 255, 0.04)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.06)',
      overflow: 'auto',
      animation: 'fadeInUp 0.4s ease-out',
    }}
  >
    {loading ? (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress sx={{ color: '#e91e8c' }} />
      </Box>
    ) : orders.length > 0 ? (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Crypto</TableCell>
              <TableCell align="right">Amount</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => {
              const statusColor = orderStatusHex(order.status);
              return (
                <TableRow
                  key={order.id}
                  sx={{
                    '&:hover': { background: 'rgba(255,255,255,0.02)' },
                    transition: 'background 0.2s',
                  }}
                >
                  <TableCell sx={{ fontWeight: 600, color: '#fff' }}>
                    #ORD-{order.id.toString().padStart(3, '0')}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CurrencyIcon symbol={order.currencyCode} size={24} />
                      {order.currencyCode}
                    </Box>
                  </TableCell>
                  <TableCell align="right">{order.amount}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#fff' }}>
                    {(order.totalPrice || 0).toFixed(2)} PLN
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={orderStatusLabel(order.status)}
                      size="small"
                      sx={{
                        bgcolor: `${statusColor}15`,
                        color: statusColor,
                        fontWeight: 600,
                        fontSize: '0.7rem',
                        height: 24,
                        border: `1px solid ${statusColor}30`,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem' }}>
                    {new Date(order.createdAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    ) : (
      <Box sx={{ py: 6, textAlign: 'center', color: 'rgba(255,255,255,0.45)' }}>
        No orders yet
      </Box>
    )}
  </Card>
);

export default ProfileOrderHistory;
