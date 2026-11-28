import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import PublicIcon from '@mui/icons-material/Public';
import SendIcon from '@mui/icons-material/Send';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import CalculateIcon from '@mui/icons-material/Calculate';
import HistoryIcon from '@mui/icons-material/History';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { useNavigate } from 'react-router-dom';
import { walletApi, Wallet } from '../../api/walletApi';
import { globalPayApi, GlobalTransferResponse, AllCurrencyRatesResponse } from '../../api/globalPayApi';
import { formatMoney } from '../../api/client';
import { TransferReceiptModal } from '../../components/globalpay/TransferReceiptModal';

export const GlobalPayDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [recentTransfers, setRecentTransfers] = useState<GlobalTransferResponse[]>([]);
  const [ratesMatrix, setRatesMatrix] = useState<AllCurrencyRatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<GlobalTransferResponse | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletData, transferData, ratesData] = await Promise.all([
        walletApi.listWallets(),
        globalPayApi.listTransfers({ size: 5 }),
        globalPayApi.getConverterMatrix(),
      ]);
      setWallets(walletData);
      setRecentTransfers(transferData.content || []);
      setRatesMatrix(ratesData);
    } catch {
      // Ignore initial errors gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const currenciesMeta = [
    { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳', color: '#60A5FA', bg: 'rgba(96, 165, 250, 0.1)' },
    { code: 'USD', name: 'US Dollar', flag: '🇺🇸', color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)' },
    { code: 'GBP', name: 'British Pound', flag: '🇬🇧', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)' },
    { code: 'EUR', name: 'Euro', flag: '🇪🇺', color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.1)' },
  ];

  return (
    <Box>
      {/* HEADER BANNER */}
      <Box
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 4,
          background: 'linear-gradient(135deg, #142B49 0%, #0F2038 50%, #0A1626 100%)',
          border: '1px solid #263B55',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 3,
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45)',
        }}
      >
        <Box sx={{ maxWidth: 650 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <PublicIcon sx={{ color: '#60A5FA', fontSize: 32 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
              ARBINIK Global Pay
            </Typography>
            <Chip
              label="4-CURRENCY DIRECT"
              size="small"
              sx={{
                bgcolor: 'rgba(96, 165, 250, 0.15)',
                color: '#60A5FA',
                fontWeight: 800,
                fontSize: '0.7rem',
                border: '1px solid rgba(96, 165, 250, 0.3)',
              }}
            />
          </Box>
          <Typography variant="body1" sx={{ color: '#94A3B8', lineHeight: 1.6 }}>
            Universal direct wallet-to-wallet transfer network with automated real-time foreign exchange across India, United States, United Kingdom, and Europe.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Tooltip title="Refresh Dashboard">
            <IconButton
              onClick={fetchData}
              sx={{
                bgcolor: '#080F1C',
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
              px: 3,
              boxShadow: '0 4px 16px rgba(96, 165, 250, 0.35)',
              '&:hover': { bgcolor: '#3B82F6' },
            }}
          >
            Send Globally
          </Button>
        </Box>
      </Box>

      {/* FOUR CURRENCIES WALLET SUMMARY */}
      <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 2, fontFamily: '"Outfit", sans-serif' }}>
        Four Supported Global Currencies
      </Typography>

      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {currenciesMeta.map((c) => {
          const userWallet = wallets.find((w) => w.currency === c.code);
          return (
            <Grid item xs={12} sm={6} md={3} key={c.code}>
              <Card
                sx={{
                  bgcolor: '#142B49',
                  border: '1px solid #263B55',
                  borderTop: `3px solid ${c.color}`,
                  borderRadius: 3,
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)',
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-2px)' },
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography sx={{ fontSize: '1.4rem' }}>{c.flag}</Typography>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#F8FAFC', lineHeight: 1.1 }}>
                          {c.code}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                          {c.name}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      label={userWallet ? 'ACTIVE' : 'NO WALLET'}
                      size="small"
                      sx={{
                        bgcolor: userWallet ? 'rgba(34, 197, 94, 0.12)' : 'rgba(148, 163, 184, 0.1)',
                        color: userWallet ? '#22C55E' : '#94A3B8',
                        fontWeight: 700,
                        fontSize: '0.68rem',
                      }}
                    />
                  </Box>

                  <Typography variant="caption" sx={{ color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    YOUR AVAILABLE BALANCE
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', my: 0.5 }}>
                    {userWallet ? formatMoney(userWallet.availableBalance, userWallet.currency) : `${c.code} 0.00`}
                  </Typography>

                  <Typography variant="caption" sx={{ fontFamily: 'monospace', color: c.color }}>
                    {userWallet ? userWallet.walletNumber : 'Open via Wallets page'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* QUICK WORKFLOW NAVIGATION */}
      <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 2, fontFamily: '"Outfit", sans-serif' }}>
        Global Pay Workflows
      </Typography>

      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {[
          {
            title: 'Send Globally',
            desc: 'Direct wallet transfer with automatic 16-pair FX conversion.',
            icon: <SendIcon sx={{ color: '#60A5FA', fontSize: 28 }} />,
            path: '/global-pay/send',
            actionText: 'Initiate Transfer',
            accent: '#60A5FA',
          },
          {
            title: 'Scan & Pay',
            desc: 'Scan recipient wallet QR code with automatic currency detection.',
            icon: <QrCodeScannerIcon sx={{ color: '#10B981', fontSize: 28 }} />,
            path: '/global-pay/scan',
            actionText: 'Open QR Scanner',
            accent: '#10B981',
          },
          {
            title: 'Saved Beneficiaries',
            desc: 'Manage frequent international recipients and one-click transfers.',
            icon: <PeopleAltIcon sx={{ color: '#F59E0B', fontSize: 28 }} />,
            path: '/global-pay/beneficiaries',
            actionText: 'View Beneficiaries',
            accent: '#F59E0B',
          },
          {
            title: 'All Currency Converter',
            desc: 'Instant real-time 4-currency interactive exchange calculator.',
            icon: <CalculateIcon sx={{ color: '#A78BFA', fontSize: 28 }} />,
            path: '/global-pay/converter',
            actionText: 'Open Converter',
            accent: '#A78BFA',
          },
        ].map((item) => (
          <Grid item xs={12} sm={6} md={3} key={item.title}>
            <Card
              sx={{
                bgcolor: '#142B49',
                border: '1px solid #263B55',
                borderRadius: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.25s',
                '&:hover': {
                  borderColor: item.accent,
                  boxShadow: `0 8px 24px rgba(0, 0, 0, 0.4)`,
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ mb: 2 }}>{item.icon}</Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 1, fontFamily: '"Outfit", sans-serif' }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2, minHeight: 40, lineHeight: 1.5 }}>
                  {item.desc}
                </Typography>
                <Button
                  fullWidth
                  variant="outlined"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate(item.path)}
                  sx={{
                    color: item.accent,
                    borderColor: 'rgba(255, 255, 255, 0.12)',
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 2,
                    '&:hover': {
                      borderColor: item.accent,
                      bgcolor: 'rgba(255, 255, 255, 0.04)',
                    },
                  }}
                >
                  {item.actionText}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* RECENT TRANSFERS SECTION */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
          Recent Global Transfers
        </Typography>
        <Button
          endIcon={<ArrowForwardIcon />}
          onClick={() => navigate('/global-pay/history')}
          sx={{ color: '#60A5FA', textTransform: 'none', fontWeight: 700 }}
        >
          View Full Transfer History
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress sx={{ color: '#60A5FA' }} />
        </Box>
      ) : recentTransfers.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', bgcolor: '#142B49', border: '1px dashed #263B55', borderRadius: 3 }}>
          <Typography variant="body1" sx={{ color: '#94A3B8', mb: 2 }}>
            No international transfers recorded yet.
          </Typography>
          <Button
            variant="contained"
            startIcon={<SendIcon />}
            onClick={() => navigate('/global-pay/send')}
            sx={{ bgcolor: '#60A5FA', color: '#080F1C', fontWeight: 700 }}
          >
            Send First Global Transfer
          </Button>
        </Card>
      ) : (
        <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, overflow: 'hidden' }}>
          {recentTransfers.map((tx, idx) => (
            <Box
              key={tx.transactionId}
              sx={{
                p: 2.5,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
                borderBottom: idx < recentTransfers.length - 1 ? '1px solid #1F344F' : 'none',
                '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2.5,
                    bgcolor: tx.crossCurrency ? 'rgba(245, 158, 11, 0.12)' : 'rgba(96, 165, 250, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: tx.crossCurrency ? '#F59E0B' : '#60A5FA',
                  }}
                >
                  <SendIcon sx={{ fontSize: 20 }} />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                    To: {tx.recipientName} ({tx.recipientCountry})
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94A3B8', fontFamily: 'monospace' }}>
                    {tx.sourceWalletNumber} → {tx.destinationWalletNumber}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                    {formatMoney(tx.sourceAmount, tx.sourceWalletCurrency)}
                  </Typography>
                  {tx.crossCurrency && (
                    <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 600 }}>
                      Recv: {formatMoney(tx.destinationAmount, tx.destinationWalletCurrency)}
                    </Typography>
                  )}
                </Box>

                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setSelectedReceipt(tx)}
                  sx={{
                    color: '#60A5FA',
                    borderColor: '#263B55',
                    borderRadius: 2,
                    textTransform: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.08)' },
                  }}
                >
                  Receipt
                </Button>
              </Box>
            </Box>
          ))}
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
