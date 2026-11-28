import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { adminApi, AdminTransaction } from '../../api/adminApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';

export const AdminTransactionsPage: React.FC = () => {
  const [transfers, setTransfers] = useState<AdminTransaction[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const { showError } = useNotification();
  const { formatDateTime } = useTimezone();

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const data = await adminApi.listTransfers(page, rowsPerPage);
      setTransfers(data.content || []);
      setTotalElements(data.totalElements || 0);
    } catch {
      showError('Failed to fetch system transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [page, rowsPerPage]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#0A2540', fontFamily: '"Outfit", sans-serif' }}>
            Transaction Monitoring
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Authoritative ledger postings and payment processing telemetry.
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={fetchTransfers} sx={{ bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Reference</TableCell>
                  <TableCell>Source Wallet</TableCell>
                  <TableCell>Destination Wallet</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="right">Timestamp</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      Loading system transactions...
                    </TableCell>
                  </TableRow>
                ) : transfers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      No transactions recorded.
                    </TableCell>
                  </TableRow>
                ) : (
                  transfers.map((tx) => (
                    <TableRow key={tx.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#0066FF' }}>
                        {tx.transactionReference}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>
                        {tx.sourceWalletNumber}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>
                        {tx.destinationWalletNumber}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        {formatMoney(tx.amount, tx.currency)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={tx.status}
                          size="small"
                          color={tx.status === 'COMPLETED' ? 'success' : tx.status === 'FAILED' ? 'error' : 'warning'}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.8125rem', color: '#64748B' }}>
                        {formatDateTime(tx.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            onPageChange={(_e, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </CardContent>
      </Card>
    </Box>
  );
};
