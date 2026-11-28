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
  TextField,
  InputAdornment,
  MenuItem,
  Button,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import { useNavigate } from 'react-router-dom';
import { transferApi, TransferResponse } from '../../api/transferApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from '../../config/designTokens';

export const TransactionsPage: React.FC = () => {
  const [transfers, setTransfers] = useState<TransferResponse[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currencyFilter, setCurrencyFilter] = useState('ALL');

  const { showError, showSuccess } = useNotification();
  const { formatDateTime } = useTimezone();
  const navigate = useNavigate();

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const data = await transferApi.listTransfers(page, rowsPerPage);
      setTransfers(data.content || []);
      setTotalElements(data.totalElements || 0);
    } catch {
      showError('Failed to fetch transaction history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [page, rowsPerPage]);

  const filteredTransfers = transfers.filter((t) => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesCurrency = currencyFilter === 'ALL' || t.currency === currencyFilter;
    const matchesSearch =
      searchTerm.trim() === '' ||
      t.transactionReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.sourceWalletNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.destinationWalletNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesCurrency && matchesSearch;
  });

  const exportCSV = () => {
    if (transfers.length === 0) {
      showError('No transactions available to export');
      return;
    }
    const headers = ['Reference,Source Wallet,Destination Wallet,Amount,Currency,Status,Timestamp,Description\n'];
    const rows = filteredTransfers.map((tx) =>
      `"${tx.transactionReference}","${tx.sourceWalletNumber}","${tx.destinationWalletNumber}",${(tx.amount / 100).toFixed(2)},"${tx.currency}","${tx.status}","${formatDateTime(tx.createdAt)}","${tx.description || ''}"`
    );
    const blob = new Blob([...headers, rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ARBINIK_MONEY_Statement_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showSuccess('Transaction statement exported successfully!');
  };

  const renderStatus = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <Chip
            icon={<CheckCircleOutlineIcon fontSize="small" sx={{ color: `${ARBINIK_COLORS.emeraldGreen} !important` }} />}
            label="COMPLETED"
            size="small"
            sx={{
              bgcolor: 'rgba(22, 163, 106, 0.12)',
              color: ARBINIK_COLORS.emeraldGreen,
              fontWeight: 800,
              border: `1px solid rgba(22, 163, 106, 0.35)`,
            }}
          />
        );
      case 'FAILED':
        return (
          <Chip
            icon={<ErrorOutlineIcon fontSize="small" sx={{ color: `${ARBINIK_COLORS.crimsonRed} !important` }} />}
            label="FAILED"
            size="small"
            sx={{
              bgcolor: 'rgba(220, 53, 69, 0.12)',
              color: '#F87171',
              fontWeight: 800,
              border: '1px solid rgba(220, 53, 69, 0.35)',
            }}
          />
        );
      default:
        return (
          <Chip
            icon={<HourglassEmptyIcon fontSize="small" sx={{ color: `${ARBINIK_COLORS.royalGold} !important` }} />}
            label={status}
            size="small"
            sx={{
              bgcolor: 'rgba(212, 175, 55, 0.12)',
              color: ARBINIK_COLORS.royalGold,
              fontWeight: 800,
              border: `1px solid rgba(212, 175, 55, 0.35)`,
            }}
          />
        );
    }
  };

  return (
    <Box sx={{ color: ARBINIK_COLORS.cloudWhite, pb: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <ReceiptLongIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 32 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
              Transaction Ledger & Statements
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
            Immutable double-entry ledger audit trail of all posted settlements and digital wallet movements.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={exportCSV}
            sx={{
              borderColor: 'rgba(212, 175, 55, 0.4)',
              color: ARBINIK_COLORS.royalGold,
              fontWeight: 700,
              '&:hover': { borderColor: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.1)' },
            }}
          >
            Export CSV
          </Button>
          <Tooltip title="Refresh History">
            <IconButton
              onClick={fetchTransfers}
              sx={{
                bgcolor: ARBINIK_COLORS.midnightBlue,
                border: '1px solid rgba(212, 175, 55, 0.3)',
                color: ARBINIK_COLORS.royalGold,
                '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.15)', borderColor: ARBINIK_COLORS.royalGold },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Card sx={{ borderRadius: 3, bgcolor: ARBINIK_COLORS.midnightBlue, border: '1px solid rgba(212, 175, 55, 0.2)', boxShadow: ARBINIK_SHADOWS.cardElevated }}>
        <CardContent sx={{ p: 3 }}>
          {/* Filter Bar */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Search reference, wallet, description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                minWidth: 280,
                flexGrow: 1,
                '& .MuiOutlinedInput-root': {
                  bgcolor: ARBINIK_COLORS.obsidianBlack,
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                  '&:hover fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                  '&.Mui-focused fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: ARBINIK_COLORS.royalGold }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              select
              size="small"
              label="Currency"
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              sx={{
                minWidth: 140,
                '& .MuiOutlinedInput-root': {
                  bgcolor: ARBINIK_COLORS.obsidianBlack,
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                  '&:hover fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                  '&.Mui-focused fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                },
              }}
            >
              <MenuItem value="ALL">All Currencies</MenuItem>
              <MenuItem value="INR">INR (₹)</MenuItem>
              <MenuItem value="USD">USD ($)</MenuItem>
              <MenuItem value="EUR">EUR (€)</MenuItem>
              <MenuItem value="GBP">GBP (£)</MenuItem>
              <MenuItem value="AED">AED (د.إ)</MenuItem>
              <MenuItem value="JPY">JPY (¥)</MenuItem>
            </TextField>

            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{
                minWidth: 150,
                '& .MuiOutlinedInput-root': {
                  bgcolor: ARBINIK_COLORS.obsidianBlack,
                  borderRadius: 2,
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                  '&:hover fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                  '&.Mui-focused fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                },
              }}
            >
              <MenuItem value="ALL">All Statuses</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="FAILED">Failed</MenuItem>
              <MenuItem value="REVERSED">Reversed</MenuItem>
            </TextField>
          </Box>

          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack, border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'rgba(20, 33, 61, 0.6)' }}>
                  <TableCell sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700 }}>Transaction Reference</TableCell>
                  <TableCell sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700 }}>Source Wallet</TableCell>
                  <TableCell sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700 }}>Destination Wallet</TableCell>
                  <TableCell align="right" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700 }}>Amount</TableCell>
                  <TableCell align="center" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700 }}>Status</TableCell>
                  <TableCell align="right" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700 }}>Timestamp</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                        Loading transaction ledger records...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredTransfers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                        No transactions found matching your criteria.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransfers.map((tx) => (
                    <TableRow
                      key={tx.id}
                      hover
                      sx={{
                        cursor: 'pointer',
                        '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.06) !important' },
                      }}
                      onClick={() => navigate(`/transactions/${tx.id}`)}
                    >
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: ARBINIK_COLORS.royalGold }}>
                        {tx.transactionReference}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: ARBINIK_COLORS.cloudWhite }}>
                        {tx.sourceWalletNumber}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: ARBINIK_COLORS.silver }}>
                        {tx.destinationWalletNumber}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800, color: ARBINIK_COLORS.emeraldGreen }}>
                        {formatMoney(tx.amount, tx.currency)}
                      </TableCell>
                      <TableCell align="center">{renderStatus(tx.status)}</TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.8125rem', color: ARBINIK_COLORS.silver }}>
                        {formatDateTime(tx.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={totalElements}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            sx={{
              color: ARBINIK_COLORS.silver,
              borderTop: '1px solid rgba(255, 255, 255, 0.05)',
              mt: 1,
              '& .MuiTablePagination-selectIcon': { color: ARBINIK_COLORS.silver },
            }}
          />
        </CardContent>
      </Card>
    </Box>
  );
};
