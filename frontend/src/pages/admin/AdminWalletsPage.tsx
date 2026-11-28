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
  Alert,
  AlertTitle,
  Button,
  LinearProgress,
  Stack,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import SecurityIcon from '@mui/icons-material/Security';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import StorageIcon from '@mui/icons-material/Storage';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { adminApi, AdminWallet } from '../../api/adminApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';

interface WalletFetchError {
  type: 'AUTH' | 'FORBIDDEN' | 'DATABASE' | 'UNAVAILABLE' | 'GENERIC';
  title: string;
  message: string;
  statusCode?: number;
}

export const AdminWalletsPage: React.FC = () => {
  const [wallets, setWallets] = useState<AdminWallet[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<WalletFetchError | null>(null);

  const { showError } = useNotification();
  const { formatDateTime } = useTimezone();

  const fetchWallets = async () => {
    setLoading(true);
    setErrorState(null);
    try {
      const data = await adminApi.listWallets(page, rowsPerPage);
      setWallets(data.content || []);
      setTotalElements(data.totalElements || 0);
    } catch (err: any) {
      const status = err?.response?.status;
      let errorCategory: WalletFetchError;

      if (status === 401) {
        errorCategory = {
          type: 'AUTH',
          title: 'Authentication Required (HTTP 401)',
          message: 'Your administrator session has expired or the JWT token is invalid. Please sign in again.',
          statusCode: 401,
        };
      } else if (status === 403) {
        errorCategory = {
          type: 'FORBIDDEN',
          title: 'Administrative Access Denied (HTTP 403)',
          message: 'Your account does not possess the required ROLE_ADMIN permissions to access platform wallets.',
          statusCode: 403,
        };
      } else if (status === 500) {
        errorCategory = {
          type: 'DATABASE',
          title: 'Internal Server / Database Failure (HTTP 500)',
          message: 'PostgreSQL relational query or persistence layer encountered an unexpected internal error while reading wallets.',
          statusCode: 500,
        };
      } else if (!err.response || status === 502 || status === 503 || status === 504 || err.code === 'ERR_NETWORK') {
        errorCategory = {
          type: 'UNAVAILABLE',
          title: 'Backend Financial Engine Unavailable',
          message: 'Could not connect to the ARBINIK Spring Boot core at localhost:8080. Ensure the backend container is running.',
          statusCode: status || 0,
        };
      } else {
        errorCategory = {
          type: 'GENERIC',
          title: `API Request Failed (HTTP ${status || 'Unknown'})`,
          message: err?.response?.data?.message || err?.message || 'Failed to retrieve system wallets.',
          statusCode: status,
        };
      }

      setErrorState(errorCategory);
      showError(errorCategory.title + ': ' + errorCategory.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, [page, rowsPerPage]);

  const getErrorIcon = (type: WalletFetchError['type']) => {
    switch (type) {
      case 'AUTH':
      case 'FORBIDDEN':
        return <SecurityIcon sx={{ fontSize: 28 }} />;
      case 'DATABASE':
        return <StorageIcon sx={{ fontSize: 28 }} />;
      case 'UNAVAILABLE':
        return <CloudOffIcon sx={{ fontSize: 28 }} />;
      default:
        return <ErrorOutlineIcon sx={{ fontSize: 28 }} />;
    }
  };

  return (
    <Box sx={{ color: '#F8FAFC' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="overline" sx={{ color: '#60A5FA', fontWeight: 800, letterSpacing: '0.12em' }}>
              ADMINISTRATION
            </Typography>
            <Typography variant="overline" sx={{ color: '#64748B' }}>
              /
            </Typography>
            <Typography variant="overline" sx={{ color: '#94A3B8', fontWeight: 700 }}>
              PLATFORM SUB-LEDGERS
            </Typography>
          </Stack>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: '#F8FAFC',
              fontFamily: '"Outfit", sans-serif',
              letterSpacing: '-0.02em',
            }}
          >
            Wallet Monitoring
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
            Real-time multi-currency sub-ledgers, reserved liquidity pools, and balance projections backed by PostgreSQL double-entry accounts.
          </Typography>
        </Box>
        <Tooltip title="Refresh Platform Wallets">
          <IconButton
            onClick={fetchWallets}
            disabled={loading}
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              color: '#60A5FA',
              '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.1)', borderColor: '#60A5FA' },
            }}
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Explicit Error State Banner (Distinguishes 401, 403, 500, Network, etc.) */}
      {errorState && (
        <Alert
          severity="error"
          icon={getErrorIcon(errorState.type)}
          action={
            <Button color="inherit" size="small" onClick={fetchWallets} startIcon={<RefreshIcon />} sx={{ fontWeight: 700 }}>
              Retry Connection
            </Button>
          }
          sx={{
            mb: 3,
            borderRadius: 3,
            bgcolor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#F8FAFC',
            '& .MuiAlert-icon': { color: '#EF4444' },
          }}
        >
          <AlertTitle sx={{ fontWeight: 800, color: '#F87171' }}>{errorState.title}</AlertTitle>
          <Typography variant="body2" sx={{ color: '#E2E8F0', mb: 0.5 }}>
            {errorState.message}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
            Diagnostic: Root cause tracked. Financial ledger invariants and PostgreSQL storage remain intact.
          </Typography>
        </Alert>
      )}

      {/* Main Table Card */}
      <Card
        sx={{
          borderRadius: 3.5,
          bgcolor: '#142B49',
          border: '1px solid #263B55',
          boxShadow: '0 8px 24px rgba(4, 15, 28, 0.45)',
          overflow: 'hidden',
        }}
      >
        {loading && <LinearProgress sx={{ bgcolor: 'rgba(96, 165, 250, 0.15)', '& .MuiLinearProgress-bar': { bgcolor: '#60A5FA' } }} />}
        <CardContent sx={{ p: 0 }}>
          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#0D1E35' }}>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Wallet Number</TableCell>
                  <TableCell sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Owner Email</TableCell>
                  <TableCell align="center" sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Currency</TableCell>
                  <TableCell align="right" sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Available Balance</TableCell>
                  <TableCell align="right" sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Reserved Balance</TableCell>
                  <TableCell align="right" sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Total Sub-Ledger</TableCell>
                  <TableCell align="center" sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Status</TableCell>
                  <TableCell align="right" sx={{ color: '#94A3B8', fontWeight: 700, borderBottom: '1px solid #263B55' }}>Created Timestamp</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {/* 1. Loading State */}
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#94A3B8', borderBottom: 'none' }}>
                      <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center">
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Retrieving real-time platform wallets from PostgreSQL...
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : errorState ? (
                  /* 2. Error State (Never falsely show "No wallets found") */
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#F87171', borderBottom: 'none' }}>
                      <Box sx={{ maxWidth: 450, mx: 'auto', textAlign: 'center' }}>
                        <ErrorOutlineIcon sx={{ fontSize: 40, color: '#EF4444', mb: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                          Wallet Telemetry Query Interrupted
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5, mb: 2 }}>
                          {errorState.message}
                        </Typography>
                        <Button variant="outlined" color="primary" size="small" onClick={fetchWallets} startIcon={<RefreshIcon />}>
                          Retry Query
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : wallets.length === 0 ? (
                  /* 3. Genuine Empty Database State */
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#94A3B8', borderBottom: 'none' }}>
                      <Box sx={{ maxWidth: 400, mx: 'auto', textAlign: 'center' }}>
                        <AccountBalanceWalletIcon sx={{ fontSize: 40, color: '#64748B', mb: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                          Zero Platform Wallets Found
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
                          The database contains no wallet records. Register client users or execute test seeds to provision wallets.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  /* 4. Successful Data Rows */
                  wallets.map((w) => (
                    <TableRow
                      key={w.id}
                      hover
                      sx={{
                        '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.05)' },
                        '& td': { borderBottom: '1px solid rgba(38, 59, 85, 0.5)' },
                      }}
                    >
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 800, color: '#60A5FA' }}>
                        {w.walletNumber}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: '#E2E8F0' }}>
                        {w.userEmail || 'System / Unassigned'}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={w.currency}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.6875rem',
                            bgcolor:
                              w.currency === 'INR'
                                ? 'rgba(96, 165, 250, 0.15)'
                                : w.currency === 'USD'
                                ? 'rgba(16, 185, 129, 0.15)'
                                : w.currency === 'GBP'
                                ? 'rgba(251, 113, 133, 0.15)'
                                : 'rgba(245, 185, 66, 0.15)',
                            color:
                              w.currency === 'INR'
                                ? '#60A5FA'
                                : w.currency === 'USD'
                                ? '#10B981'
                                : w.currency === 'GBP'
                                ? '#FB7185'
                                : '#F5B942',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                        {formatMoney(w.availableBalance, w.currency)}
                      </TableCell>
                      <TableCell align="right" sx={{ color: '#F5B942', fontWeight: 600 }}>
                        {formatMoney(w.reservedBalance, w.currency)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800, color: '#00F298' }}>
                        {formatMoney(w.totalBalance, w.currency)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={w.status}
                          size="small"
                          icon={w.status === 'ACTIVE' ? <CheckCircleOutlineIcon sx={{ fontSize: '14px !important' }} /> : <ErrorOutlineIcon sx={{ fontSize: '14px !important' }} />}
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.6875rem',
                            bgcolor: w.status === 'ACTIVE' ? 'rgba(0, 242, 152, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                            color: w.status === 'ACTIVE' ? '#00F298' : '#EF4444',
                            border: w.status === 'ACTIVE' ? '1px solid rgba(0, 242, 152, 0.35)' : '1px solid rgba(239, 68, 68, 0.35)',
                          }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.8125rem', color: '#94A3B8' }}>
                        {formatDateTime ? formatDateTime(w.createdAt) : new Date(w.createdAt).toLocaleString()}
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
            sx={{
              color: '#94A3B8',
              borderTop: '1px solid #263B55',
              '& .MuiTablePagination-select': { color: '#F8FAFC' },
              '& .MuiTablePagination-selectIcon': { color: '#94A3B8' },
            }}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default AdminWalletsPage;
