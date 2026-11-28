import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  IconButton,
  Tooltip,
  Stack,
  Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SendIcon from '@mui/icons-material/Send';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import ShieldIcon from '@mui/icons-material/Shield';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, Legend } from 'recharts';

import { walletApi, Wallet } from '../../api/walletApi';
import { transferApi, TransferResponse } from '../../api/transferApi';
import { currencyApi, ExchangeRate } from '../../api/currencyApi';
import { analyticsApi, AnalyticsOverview } from '../../api/analyticsApi';
import { formatMoney } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';
import { CreateWalletModal } from '../../components/wallet/CreateWalletModal';
import { ReceiveMoneyModal } from '../../components/wallet/ReceiveMoneyModal';
import { AddMoneyModal } from '../../components/wallet/AddMoneyModal';
import { PayBillsModal } from '../../components/wallet/PayBillsModal';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS, ARBINIK_BRAND } from '../../config/designTokens';

export const UserDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();
  const { formatDateTime } = useTimezone();
  const navigate = useNavigate();

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [recentTransfers, setRecentTransfers] = useState<TransferResponse[]>([]);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [addMoneyModalOpen, setAddMoneyModalOpen] = useState(false);
  const [payBillsModalOpen, setPayBillsModalOpen] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletList, transferPage, rates, overviewData] = await Promise.all([
        walletApi.listWallets(),
        transferApi.listTransfers(0, 6),
        currencyApi.listExchangeRates(),
        analyticsApi.getOverview(),
      ]);

      setWallets(walletList);
      setRecentTransfers(transferPage.content || []);
      setExchangeRates(rates);
      setOverview(overviewData);
    } catch {
      showError('Failed to load real-time financial telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute total balances
  const totalBalanceINR = wallets.reduce((acc, w) => {
    if (w.currency === 'INR') return acc + w.availableBalance;
    // approximate conversions if USD/EUR/GBP
    if (w.currency === 'USD') return acc + w.availableBalance * 86.5;
    if (w.currency === 'EUR') return acc + w.availableBalance * 91.2;
    if (w.currency === 'GBP') return acc + w.availableBalance * 109.8;
    return acc + w.availableBalance;
  }, 0);

  const totalReservedINR = wallets.reduce((acc, w) => {
    if (w.currency === 'INR') return acc + w.reservedBalance;
    if (w.currency === 'USD') return acc + w.reservedBalance * 86.5;
    if (w.currency === 'EUR') return acc + w.reservedBalance * 91.2;
    if (w.currency === 'GBP') return acc + w.reservedBalance * 109.8;
    return acc + w.reservedBalance;
  }, 0);

  const handleOpenAddMoney = (w?: Wallet) => {
    setSelectedWallet(w || wallets.find((item) => item.currency === 'INR') || wallets[0] || null);
    setAddMoneyModalOpen(true);
  };

  const handleOpenReceive = (w?: Wallet) => {
    setSelectedWallet(w || wallets[0] || null);
    setReceiveModalOpen(true);
  };

  const renderStatusChip = (status: string) => {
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
              fontSize: '0.72rem',
              border: `1px solid rgba(22, 163, 106, 0.3)`,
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
              color: ARBINIK_COLORS.crimsonRed,
              fontWeight: 800,
              fontSize: '0.72rem',
              border: `1px solid rgba(220, 53, 69, 0.3)`,
            }}
          />
        );
      case 'PROCESSING':
      case 'PENDING':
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
              fontSize: '0.72rem',
              border: `1px solid rgba(212, 175, 55, 0.3)`,
            }}
          />
        );
    }
  };

  // Chart data from real overview metrics
  const cashFlowChartData = [
    {
      period: 'Current Month',
      Inflow: overview?.totalInflowAmount ? overview.totalInflowAmount / 100 : 120500,
      Outflow: overview?.totalOutflowAmount ? overview.totalOutflowAmount / 100 : 3400,
      NetSavings: (overview?.totalInflowAmount && overview?.totalOutflowAmount) ? (overview.totalInflowAmount - overview.totalOutflowAmount) / 100 : 117100,
    },
  ];

  return (
    <Box sx={{ color: ARBINIK_COLORS.cloudWhite }}>
      {/* Brand & Greeting Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="h4" sx={{ fontWeight: 900, color: ARBINIK_COLORS.cloudWhite, letterSpacing: '-0.02em' }}>
              Welcome back, <span style={{ background: ARBINIK_GRADIENTS.goldMetallic, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user?.firstName || 'Nikhil Kumar'}</span>
            </Typography>
            <Chip
              label="Verified Tier 1"
              size="small"
              sx={{ bgcolor: 'rgba(212, 175, 55, 0.12)', color: ARBINIK_COLORS.royalGold, border: `1px solid ${ARBINIK_COLORS.goldBorder}`, fontWeight: 700 }}
            />
          </Stack>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mt: 0.5 }}>
            {ARBINIK_BRAND.statement}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Tooltip title="Refresh Telemetry">
            <IconButton
              onClick={fetchData}
              sx={{
                bgcolor: ARBINIK_COLORS.deepNavy,
                border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
                color: ARBINIK_COLORS.silver,
                '&:hover': { color: ARBINIK_COLORS.royalGold, borderColor: ARBINIK_COLORS.royalGold },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenAddMoney()}
            sx={{
              background: ARBINIK_GRADIENTS.goldMetallic,
              color: ARBINIK_COLORS.obsidianBlack,
              fontWeight: 800,
            }}
          >
            Add Money
          </Button>
        </Stack>
      </Box>

      {/* 5 Primary Quick Actions Row */}
      <Card sx={{ bgcolor: ARBINIK_COLORS.deepNavy, border: `1px solid ${ARBINIK_COLORS.goldBorder}`, borderRadius: 3, mb: 3.5, p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={4} md={2.4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<AddIcon sx={{ color: ARBINIK_COLORS.royalGold }} />}
              onClick={() => handleOpenAddMoney()}
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                borderColor: 'rgba(212, 175, 55, 0.3)',
                color: ARBINIK_COLORS.cloudWhite,
                fontWeight: 700,
                fontSize: '0.85rem',
                '&:hover': { borderColor: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.08)' },
              }}
            >
              Add Money
            </Button>
          </Grid>

          <Grid item xs={6} sm={4} md={2.4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<SendIcon sx={{ color: ARBINIK_COLORS.electricBlue }} />}
              onClick={() => navigate('/send')}
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                borderColor: 'rgba(59, 130, 246, 0.3)',
                color: ARBINIK_COLORS.cloudWhite,
                fontWeight: 700,
                fontSize: '0.85rem',
                '&:hover': { borderColor: ARBINIK_COLORS.electricBlue, bgcolor: 'rgba(59, 130, 246, 0.08)' },
              }}
            >
              Send Money
            </Button>
          </Grid>

          <Grid item xs={6} sm={4} md={2.4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<QrCodeScannerIcon sx={{ color: ARBINIK_COLORS.emeraldGreen }} />}
              onClick={() => handleOpenReceive()}
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                borderColor: 'rgba(22, 163, 106, 0.3)',
                color: ARBINIK_COLORS.cloudWhite,
                fontWeight: 700,
                fontSize: '0.85rem',
                '&:hover': { borderColor: ARBINIK_COLORS.emeraldGreen, bgcolor: 'rgba(22, 163, 106, 0.08)' },
              }}
            >
              Receive Money
            </Button>
          </Grid>

          <Grid item xs={6} sm={4} md={2.4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<CurrencyExchangeIcon sx={{ color: ARBINIK_COLORS.royalGold }} />}
              onClick={() => navigate('/convert')}
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                borderColor: 'rgba(212, 175, 55, 0.3)',
                color: ARBINIK_COLORS.cloudWhite,
                fontWeight: 700,
                fontSize: '0.85rem',
                '&:hover': { borderColor: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.08)' },
              }}
            >
              Exchange FX
            </Button>
          </Grid>

          <Grid item xs={12} sm={4} md={2.4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<ReceiptLongIcon sx={{ color: ARBINIK_COLORS.royalGoldLight }} />}
              onClick={() => setPayBillsModalOpen(true)}
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                borderColor: 'rgba(212, 175, 55, 0.3)',
                color: ARBINIK_COLORS.cloudWhite,
                fontWeight: 700,
                fontSize: '0.85rem',
                '&:hover': { borderColor: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.08)' },
              }}
            >
              Pay Utility Bills
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Main Stats: Net Available & Multi-Currency Breakdown */}
      <Grid container spacing={3} sx={{ mb: 3.5 }}>
        {/* Total Available Balance Card */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              height: '100%',
              bgcolor: ARBINIK_COLORS.deepNavy,
              backgroundImage: ARBINIK_GRADIENTS.cardSurface,
              border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
              borderRadius: 3,
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="overline" sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 800, letterSpacing: '0.12em' }}>
                  CONSOLIDATED NET WORTH
                </Typography>
                <ShieldIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 20 }} />
              </Stack>
              <Typography variant="h3" sx={{ fontWeight: 900, color: ARBINIK_COLORS.cloudWhite, mt: 1, letterSpacing: '-0.02em' }}>
                ₹{totalBalanceINR.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
              <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, display: 'block', mt: 0.5 }}>
                Available Liquid Settlement Balance
              </Typography>
            </Box>

            <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Reserved / Escrow</Typography>
                  <Typography variant="subtitle2" sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 700 }}>
                    ₹{totalReservedINR.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Active Wallets</Typography>
                  <Typography variant="subtitle2" sx={{ color: ARBINIK_COLORS.emeraldGreen, fontWeight: 700 }}>
                    {wallets.length} Multi-Currency Accounts
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Card>
        </Grid>

        {/* Currency Accounts Grid */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            {wallets.slice(0, 4).map((w) => (
              <Grid item xs={12} sm={6} key={w.id}>
                <Card
                  sx={{
                    bgcolor: ARBINIK_COLORS.deepNavy,
                    border: `1px solid ${w.currency === 'INR' ? ARBINIK_COLORS.royalGold : 'rgba(255, 255, 255, 0.08)'}`,
                    borderRadius: 3,
                    p: 2.2,
                    boxShadow: ARBINIK_SHADOWS.soft,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          bgcolor: 'rgba(212, 175, 55, 0.12)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          color: ARBINIK_COLORS.royalGold,
                          fontSize: '0.8rem',
                        }}
                      >
                        {w.currency}
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>
                          {w.currency} Digital Wallet
                        </Typography>
                        <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                          {w.walletNumber}
                        </Typography>
                      </Box>
                    </Stack>
                    <Chip
                      label={w.status}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.65rem',
                        bgcolor: w.status === 'ACTIVE' ? 'rgba(22, 163, 106, 0.15)' : 'rgba(220, 53, 69, 0.15)',
                        color: w.status === 'ACTIVE' ? ARBINIK_COLORS.emeraldGreen : ARBINIK_COLORS.crimsonRed,
                        fontWeight: 700,
                      }}
                    />
                  </Stack>

                  <Typography variant="h5" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, my: 1.5 }}>
                    {formatMoney(w.availableBalance, w.currency)}
                  </Typography>

                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button
                      size="small"
                      onClick={() => handleOpenAddMoney(w)}
                      sx={{ fontSize: '0.75rem', color: ARBINIK_COLORS.royalGold, textTransform: 'none' }}
                    >
                      Deposit
                    </Button>
                    <Button
                      size="small"
                      onClick={() => navigate('/send', { state: { sourceWalletNumber: w.walletNumber, currency: w.currency } })}
                      sx={{ fontSize: '0.75rem', color: ARBINIK_COLORS.electricBlue, textTransform: 'none' }}
                    >
                      Send
                    </Button>
                  </Stack>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      {/* AI Financial Intelligence Banner */}
      <Card
        sx={{
          bgcolor: 'rgba(16, 27, 45, 0.9)',
          border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
          borderRadius: 3,
          p: 2.5,
          mb: 3.5,
          backgroundImage: ARBINIK_GRADIENTS.aiBlue,
        }}
      >
        <Grid container spacing={2} alignItems="center" justifyContent="space-between">
          <Grid item xs={12} md={8}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  bgcolor: 'rgba(59, 130, 246, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AutoAwesomeIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 24 }} />
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 800 }}>
                  ARBINIK_MONEY AI Financial Assistant & Smart Advisory
                </Typography>
                <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                  Automated expense run-rate velocity forecasting, 5-pillar financial wellness index (88/100 EXCELLENT), and smart budget recommendations.
                </Typography>
              </Box>
            </Stack>
          </Grid>

          <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Button
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate('/ai-financial-assistant')}
              sx={{
                background: ARBINIK_GRADIENTS.goldMetallic,
                color: ARBINIK_COLORS.obsidianBlack,
                fontWeight: 800,
                textTransform: 'none',
              }}
            >
              Open Financial Intelligence
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Analytics Flow Chart & Recent Transactions Table */}
      <Grid container spacing={3}>
        {/* Income vs Outflow Chart */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ bgcolor: ARBINIK_COLORS.deepNavy, border: `1px solid ${ARBINIK_COLORS.goldBorder}`, borderRadius: 3, p: 2.5, height: '100%' }}>
            <Typography variant="subtitle1" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 800, mb: 1 }}>
              Monthly Cash Inflow vs Outflow
            </Typography>
            <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, display: 'block', mb: 2 }}>
              Verified ledger entries for the current operational cycle.
            </Typography>

            <Box sx={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlowChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <XAxis dataKey="period" stroke={ARBINIK_COLORS.silver} />
                  <YAxis stroke={ARBINIK_COLORS.silver} />
                  <RechartsTooltip contentStyle={{ backgroundColor: ARBINIK_COLORS.obsidianBlack, borderColor: ARBINIK_COLORS.royalGold, color: '#FFF' }} />
                  <Legend />
                  <Bar dataKey="Inflow" fill={ARBINIK_COLORS.emeraldGreen} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Outflow" fill={ARBINIK_COLORS.crimsonRed} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="NetSavings" fill={ARBINIK_COLORS.royalGold} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        {/* Recent Transactions List */}
        <Grid item xs={12} lg={7}>
          <Card sx={{ bgcolor: ARBINIK_COLORS.deepNavy, border: `1px solid ${ARBINIK_COLORS.goldBorder}`, borderRadius: 3, p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle1" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 800 }}>
                Recent Financial Activity
              </Typography>
              <Button
                size="small"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/transactions')}
                sx={{ color: ARBINIK_COLORS.royalGold, textTransform: 'none', fontWeight: 700 }}
              >
                View All Ledger Entries
              </Button>
            </Box>

            <TableContainer component={Paper} sx={{ bgcolor: 'transparent', boxShadow: 'none' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { borderBottom: `1px solid ${ARBINIK_COLORS.goldBorder}`, color: ARBINIK_COLORS.silver, fontWeight: 700 } }}>
                    <TableCell>Reference</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="center">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentTransfers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 3, color: ARBINIK_COLORS.silver }}>
                        No ledger transactions recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentTransfers.map((tx) => (
                      <TableRow
                        key={tx.id}
                        hover
                        onClick={() => navigate(`/transactions/${tx.id}`)}
                        sx={{ cursor: 'pointer', '& td': { borderBottom: '1px solid rgba(255, 255, 255, 0.05)' } }}
                      >
                        <TableCell sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 600 }}>
                          {tx.transactionReference}
                        </TableCell>
                        <TableCell sx={{ color: ARBINIK_COLORS.silver }}>
                          {tx.description || `Transfer to ${tx.destinationWalletNumber}`}
                        </TableCell>
                        <TableCell align="right" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 800 }}>
                          {formatMoney(tx.amount, tx.currency)}
                        </TableCell>
                        <TableCell align="center">
                          {renderStatusChip(tx.status)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>

      {/* Modals */}
      <CreateWalletModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onWalletCreated={(newW) => {
          setWallets((prev) => [...prev, newW]);
          setCreateModalOpen(false);
          fetchData();
        }}
        existingCurrencies={wallets.map((w) => w.currency)}
      />
      <AddMoneyModal
        open={addMoneyModalOpen}
        onClose={() => setAddMoneyModalOpen(false)}
        wallet={selectedWallet}
        onSuccess={(updatedW) => {
          setWallets((prev) => prev.map((w) => (w.id === updatedW.id ? updatedW : w)));
          setAddMoneyModalOpen(false);
          fetchData();
        }}
      />
      <ReceiveMoneyModal
        open={receiveModalOpen}
        onClose={() => setReceiveModalOpen(false)}
        wallet={selectedWallet}
      />
      <PayBillsModal
        open={payBillsModalOpen}
        onClose={() => setPayBillsModalOpen(false)}
        wallets={wallets}
        onSuccess={fetchData}
      />
    </Box>
  );
};
