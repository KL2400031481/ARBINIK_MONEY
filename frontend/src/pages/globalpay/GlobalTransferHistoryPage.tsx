import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  IconButton,
  CircularProgress,
  TablePagination,
  TextField,
  MenuItem,
  Tooltip,
  Grid,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import RefreshIcon from '@mui/icons-material/Refresh';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SendIcon from '@mui/icons-material/Send';
import { useNavigate } from 'react-router-dom';
import { globalPayApi, GlobalTransferResponse } from '../../api/globalPayApi';
import { formatMoney } from '../../api/client';
import { TransferReceiptModal } from '../../components/globalpay/TransferReceiptModal';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';

export const GlobalTransferHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { showError } = useNotification();
  const { formatDateTime } = useTimezone();

  const [transfers, setTransfers] = useState<GlobalTransferResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filters
  const [currencyFilter, setCurrencyFilter] = useState('');
  const [crossCurrencyFilter, setCrossCurrencyFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState('');

  const [selectedReceipt, setSelectedReceipt] = useState<GlobalTransferResponse | null>(null);

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const crossBool = crossCurrencyFilter === 'ALL' ? undefined : crossCurrencyFilter === 'CROSS';
      const data = await globalPayApi.listTransfers({
        currency: currencyFilter || undefined,
        crossCurrency: crossBool,
        status: statusFilter || undefined,
        page,
        size: pageSize,
      });
      setTransfers(data.content || []);
      setTotalElements(data.totalElements || 0);
    } catch {
      showError('Failed to fetch transfer history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [page, pageSize, currencyFilter, crossCurrencyFilter, statusFilter]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <HistoryIcon sx={{ color: '#60A5FA', fontSize: 32 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
              Global Transfer History
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Authoritative financial ledger history for universal four-currency transfers across INR, USD, GBP, and EUR.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Tooltip title="Refresh History">
            <IconButton
              onClick={fetchTransfers}
              sx={{
                bgcolor: '#142B49',
                border: '1px solid #263B55',
                color: '#60A5FA',
                '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.12)' },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<SendIcon />}
            onClick={() => navigate('/global-pay/send')}
            sx={{
              bgcolor: '#60A5FA',
              color: '#080F1C',
              fontWeight: 800,
              boxShadow: '0 4px 16px rgba(96, 165, 250, 0.35)',
              '&:hover': { bgcolor: '#3B82F6' },
            }}
          >
            New Transfer
          </Button>
        </Box>
      </Box>

      {/* FILTER BAR */}
      <Card sx={{ p: 2.5, mb: 3.5, bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block', mb: 0.5 }}>
              CURRENCY FILTER
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={currencyFilter}
              onChange={(e) => {
                setCurrencyFilter(e.target.value);
                setPage(0);
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#080F1C',
                  color: '#F8FAFC',
                  '& fieldset': { borderColor: '#263B55' },
                },
              }}
            >
              <MenuItem value="">All Currencies</MenuItem>
              <MenuItem value="INR">INR (₹)</MenuItem>
              <MenuItem value="USD">USD ($)</MenuItem>
              <MenuItem value="GBP">GBP (£)</MenuItem>
              <MenuItem value="EUR">EUR (€)</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block', mb: 0.5 }}>
              TRANSFER TYPE
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={crossCurrencyFilter}
              onChange={(e) => {
                setCrossCurrencyFilter(e.target.value);
                setPage(0);
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#080F1C',
                  color: '#F8FAFC',
                  '& fieldset': { borderColor: '#263B55' },
                },
              }}
            >
              <MenuItem value="ALL">All Types</MenuItem>
              <MenuItem value="SAME">Same Currency (Intra-Currency)</MenuItem>
              <MenuItem value="CROSS">Cross-Currency (Automatic FX)</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block', mb: 0.5 }}>
              STATUS
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#080F1C',
                  color: '#F8FAFC',
                  '& fieldset': { borderColor: '#263B55' },
                },
              }}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
              <MenuItem value="PROCESSING">Processing</MenuItem>
              <MenuItem value="FAILED">Failed</MenuItem>
              <MenuItem value="REVERSED">Reversed</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Card>

      {/* TABLE */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#60A5FA' }} />
        </Box>
      ) : transfers.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center', bgcolor: '#142B49', border: '1px dashed #263B55', borderRadius: 4 }}>
          <HistoryIcon sx={{ fontSize: 48, color: '#64748B', mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 1 }}>
            No transfers found
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Try modifying your filters or initiate a new global transfer.
          </Typography>
        </Card>
      ) : (
        <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3.5, overflow: 'hidden' }}>
          <TableContainer component={Paper} sx={{ bgcolor: 'transparent' }}>
            <Table>
              <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.03)' }}>
                <TableRow>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }}>Date & Reference</TableCell>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }}>Wallets</TableCell>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }}>Sender / Recipient</TableCell>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }} align="right">Sent Amount</TableCell>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }} align="right">Received Amount</TableCell>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }}>Type & Status</TableCell>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 800 }} align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transfers.map((tx) => (
                  <TableRow key={tx.transactionId} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' } }}>
                    <TableCell sx={{ borderBottomColor: '#1F344F' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                        {formatDateTime(tx.createdAt)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#60A5FA', fontFamily: 'monospace' }}>
                        {tx.transactionReference}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ borderBottomColor: '#1F344F' }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', fontFamily: 'monospace' }}>
                        From: {tx.sourceWalletNumber}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#10B981', display: 'block', fontFamily: 'monospace' }}>
                        To: {tx.destinationWalletNumber}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ borderBottomColor: '#1F344F' }}>
                      <Typography variant="body2" sx={{ color: '#F8FAFC', fontWeight: 600 }}>
                        {tx.recipientName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                        Country: {tx.recipientCountry}
                      </Typography>
                    </TableCell>

                    <TableCell align="right" sx={{ borderBottomColor: '#1F344F' }}>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                        {formatMoney(tx.sourceAmount, tx.sourceWalletCurrency)}
                      </Typography>
                    </TableCell>

                    <TableCell align="right" sx={{ borderBottomColor: '#1F344F' }}>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#10B981' }}>
                        {formatMoney(tx.destinationAmount, tx.destinationWalletCurrency)}
                      </Typography>
                      {tx.crossCurrency && tx.exchangeRate && (
                        <Typography variant="caption" sx={{ color: '#F59E0B', display: 'block' }}>
                          Rate: {tx.exchangeRate}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell sx={{ borderBottomColor: '#1F344F' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start' }}>
                        <Chip
                          label={tx.crossCurrency ? 'CROSS-CURRENCY' : 'SAME-CURRENCY'}
                          size="small"
                          sx={{
                            bgcolor: tx.crossCurrency ? 'rgba(245, 158, 11, 0.12)' : 'rgba(96, 165, 250, 0.12)',
                            color: tx.crossCurrency ? '#F59E0B' : '#60A5FA',
                            fontWeight: 700,
                            fontSize: '0.65rem',
                          }}
                        />
                        <Chip
                          label={tx.status}
                          size="small"
                          sx={{
                            bgcolor: tx.status === 'COMPLETED' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                            color: tx.status === 'COMPLETED' ? '#22C55E' : '#EF4444',
                            fontWeight: 700,
                            fontSize: '0.65rem',
                          }}
                        />
                      </Box>
                    </TableCell>

                    <TableCell align="center" sx={{ borderBottomColor: '#1F344F' }}>
                      <Tooltip title="View Official Receipt">
                        <IconButton
                          size="small"
                          onClick={() => setSelectedReceipt(tx)}
                          sx={{
                            color: '#60A5FA',
                            bgcolor: 'rgba(96, 165, 250, 0.1)',
                            '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.2)' },
                          }}
                        >
                          <ReceiptLongIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={pageSize}
            onRowsPerPageChange={(e) => {
              setPageSize(parseInt(e.target.value, 10));
              setPage(0);
            }}
            sx={{
              color: '#94A3B8',
              borderTop: '1px solid #1F344F',
              '& .MuiTablePagination-select': { color: '#F8FAFC' },
            }}
          />
        </Card>
      )}

      {/* RECEIPT MODAL */}
      <TransferReceiptModal
        open={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        transfer={selectedReceipt}
      />
    </Box>
  );
};
