import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Button,
  Grid,
  Alert,
  CircularProgress,
  InputAdornment,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CloseIcon from '@mui/icons-material/Close';
import SecurityIcon from '@mui/icons-material/Security';
import { useNavigate, useLocation } from 'react-router-dom';
import { walletApi, Wallet } from '../../api/walletApi';
import { currencyApi, ConversionQuote, ConversionResponse } from '../../api/currencyApi';
import { formatMoney, generateIdempotencyKey } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from '../../config/designTokens';

const QUICK_AMOUNTS = [100, 500, 1000, 5000];

export const CurrencyConvertPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = location.state as { sourceWalletNumber?: string; currency?: string } | null;
  const { showSuccess, showError } = useNotification();

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loadingWallets, setLoadingWallets] = useState(true);

  const [sourceWalletId, setSourceWalletId] = useState('');
  const [targetWalletId, setTargetWalletId] = useState('');
  const [amountStr, setAmountStr] = useState('');

  const [quote, setQuote] = useState<ConversionQuote | null>(null);
  const [fetchingQuote, setFetchingQuote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [completedConversion, setCompletedConversion] = useState<ConversionResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchWallets = async () => {
      try {
        const data = await walletApi.listWallets();
        const active = data.filter((w) => w.status === 'ACTIVE');
        setWallets(active);

        if (active.length >= 2) {
          if (navState?.sourceWalletNumber || navState?.currency) {
            const matched = active.find(
              (w) => w.walletNumber === navState.sourceWalletNumber || w.currency === navState.currency
            );
            if (matched) {
              setSourceWalletId(matched.id);
              const other = active.find((w) => w.id !== matched.id);
              if (other) setTargetWalletId(other.id);
              return;
            }
          }
          setSourceWalletId(active[0].id);
          setTargetWalletId(active[1].id);
        } else if (active.length === 1) {
          setSourceWalletId(active[0].id);
        }
      } catch {
        showError('Failed to fetch user wallets');
      } finally {
        setLoadingWallets(false);
      }
    };
    fetchWallets();
  }, []);

  const sourceWallet = wallets.find((w) => w.id === sourceWalletId);
  const targetWallet = wallets.find((w) => w.id === targetWalletId);

  // Auto fetch quote when amount or wallets change
  useEffect(() => {
    setErrorMsg(null);
    const parsedVal = parseFloat(amountStr);

    if (
      !sourceWallet ||
      !targetWallet ||
      sourceWallet.currency === targetWallet.currency ||
      isNaN(parsedVal) ||
      parsedVal <= 0
    ) {
      setQuote(null);
      setFetchingQuote(false);
      return;
    }

    const minor = Math.round(parsedVal * 100);
    const timer = setTimeout(async () => {
      setFetchingQuote(true);
      try {
        const q = await currencyApi.getConversionQuote(
          sourceWallet.currency,
          targetWallet.currency,
          minor
        );
        setQuote(q);
        setErrorMsg(null);
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        setErrorMsg(axiosErr.response?.data?.message || 'Failed to calculate conversion quote');
        setQuote(null);
      } finally {
        setFetchingQuote(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [sourceWalletId, targetWalletId, amountStr]);

  const handleSourceWalletChange = (newSourceId: string) => {
    setSourceWalletId(newSourceId);
    setErrorMsg(null);
    if (newSourceId === targetWalletId) {
      const other = wallets.find((w) => w.id !== newSourceId);
      if (other) setTargetWalletId(other.id);
    }
  };

  const handleTargetWalletChange = (newTargetId: string) => {
    setTargetWalletId(newTargetId);
    setErrorMsg(null);
    if (newTargetId === sourceWalletId) {
      const other = wallets.find((w) => w.id !== newTargetId);
      if (other) setSourceWalletId(other.id);
    }
  };

  const handleSwap = () => {
    if (!sourceWalletId || !targetWalletId) return;
    const temp = sourceWalletId;
    setSourceWalletId(targetWalletId);
    setTargetWalletId(temp);
    setErrorMsg(null);
  };

  const handleSetQuickAmount = (val: number) => {
    setErrorMsg(null);
    setAmountStr(val.toString());
  };

  const handleSetMaxAmount = () => {
    if (!sourceWallet) return;
    setErrorMsg(null);
    const maxVal = (sourceWallet.availableBalance / 100).toFixed(2);
    setAmountStr(maxVal);
  };

  const handleOpenConfirmModal = () => {
    if (!sourceWallet || !targetWallet || !quote) return;
    const parsedVal = parseFloat(amountStr);
    const amountMinor = Math.round(parsedVal * 100);

    if (amountMinor > sourceWallet.availableBalance) {
      setErrorMsg(`Insufficient funds in source wallet. Available: ${formatMoney(sourceWallet.availableBalance, sourceWallet.currency)}`);
      return;
    }
    setConfirmModalOpen(true);
  };

  const handleExecute = async () => {
    if (!sourceWallet || !targetWallet || !quote) return;
    const parsedVal = parseFloat(amountStr);
    const amountMinor = Math.round(parsedVal * 100);

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const resp = await currencyApi.executeConversion(
        {
          sourceWalletId: sourceWallet.id,
          destinationWalletId: targetWallet.id,
          sourceAmount: amountMinor,
          description: `Currency conversion: ${sourceWallet.currency} to ${targetWallet.currency}`,
        },
        generateIdempotencyKey()
      );

      setCompletedConversion(resp);
      setConfirmModalOpen(false);
      showSuccess('Cross-currency transfer successfully cleared through treasury pool!');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Currency conversion failed to execute.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 780, mx: 'auto', px: { xs: 1, sm: 2 }, pb: 6 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <CurrencyExchangeIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 32 }} />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: ARBINIK_COLORS.cloudWhite,
              fontFamily: '"Outfit", sans-serif',
              letterSpacing: '-0.02em',
            }}
          >
            Currency Exchange & FX Treasury
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
          Real-time institutional foreign exchange with atomic dual-leg double-entry ledger settlement.
        </Typography>
      </Box>

      {completedConversion ? (
        /* SUCCESS CONFIRMATION CARD */
        <Card
          sx={{
            borderRadius: 3,
            p: { xs: 3, sm: 4.5 },
            textAlign: 'center',
            bgcolor: ARBINIK_COLORS.midnightBlue,
            border: `1px solid ${ARBINIK_COLORS.royalGold}`,
            boxShadow: ARBINIK_SHADOWS.goldGlow,
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              bgcolor: 'rgba(212, 175, 55, 0.15)',
              color: ARBINIK_COLORS.royalGold,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              border: `2px solid ${ARBINIK_COLORS.royalGold}`,
              boxShadow: '0 0 24px rgba(212, 175, 55, 0.3)',
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 44 }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, mb: 0.5, fontFamily: '"Outfit", sans-serif' }}>
            Exchange Completed Successfully!
          </Typography>
          <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mb: 3 }}>
            Authoritative double-entry journals posted and settled across ARBINIK_MONEY treasury clearing sub-ledgers.
          </Typography>

          <Box
            sx={{
              bgcolor: ARBINIK_COLORS.obsidianBlack,
              p: 3,
              borderRadius: 2.5,
              border: '1px solid rgba(212, 175, 55, 0.25)',
              mb: 3.5,
              textAlign: 'left',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>Reference:</Typography>
              <Typography variant="subtitle2" sx={{ fontFamily: 'monospace', fontWeight: 700, color: ARBINIK_COLORS.royalGold }}>
                {completedConversion.conversionReference || completedConversion.transactionReference}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>Sold (Debited):</Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: ARBINIK_COLORS.crimsonRed, fontFamily: 'monospace' }}>
                -{formatMoney(completedConversion.sourceAmount, completedConversion.sourceCurrency)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>Bought (Credited):</Typography>
              <Typography variant="h5" sx={{ fontWeight: 900, color: ARBINIK_COLORS.emeraldGreen, fontFamily: '"Outfit", sans-serif' }}>
                +{formatMoney(completedConversion.targetAmount, completedConversion.targetCurrency)}
              </Typography>
            </Box>
            <Divider sx={{ my: 1.5, borderColor: 'rgba(255, 255, 255, 0.08)' }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>Exchange Rate Applied:</Typography>
              <Typography variant="subtitle2" sx={{ fontFamily: 'monospace', fontWeight: 700, color: ARBINIK_COLORS.royalGold }}>
                1 {completedConversion.sourceCurrency} = {completedConversion.exchangeRate.toFixed(6)} {completedConversion.targetCurrency}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/wallets')}
              sx={{ borderColor: 'rgba(212, 175, 55, 0.4)', color: ARBINIK_COLORS.royalGold, px: 3 }}
            >
              Back to Wallets
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                setCompletedConversion(null);
                setAmountStr('');
                setQuote(null);
              }}
              sx={{
                background: ARBINIK_GRADIENTS.goldMetallic,
                color: ARBINIK_COLORS.obsidianBlack,
                fontWeight: 800,
                px: 3.5,
              }}
            >
              Exchange Another Currency
            </Button>
          </Box>
        </Card>
      ) : (
        /* CONVERSION FORM CARD */
        <Card
          sx={{
            borderRadius: 3,
            bgcolor: ARBINIK_COLORS.midnightBlue,
            border: '1px solid rgba(212, 175, 55, 0.2)',
            boxShadow: ARBINIK_SHADOWS.cardElevated,
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            {errorMsg && (
              <Alert
                severity="error"
                onClose={() => setErrorMsg(null)}
                sx={{
                  mb: 3,
                  borderRadius: 2,
                  bgcolor: 'rgba(220, 53, 69, 0.12)',
                  color: '#F87171',
                  border: '1px solid rgba(220, 53, 69, 0.3)',
                }}
              >
                {errorMsg}
              </Alert>
            )}

            {loadingWallets ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress sx={{ color: ARBINIK_COLORS.royalGold }} />
              </Box>
            ) : wallets.length < 2 ? (
              <Alert severity="warning" sx={{ bgcolor: 'rgba(212, 175, 55, 0.12)', color: ARBINIK_COLORS.royalGold, border: '1px solid rgba(212, 175, 55, 0.3)' }}>
                You need at least two active wallets with different currencies to execute cross-currency exchange.
              </Alert>
            ) : (
              <Box>
                {/* WALLET SELECTORS */}
                <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
                  <Grid item xs={12} sm={5}>
                    <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700, display: 'block', mb: 0.8, letterSpacing: '0.05em' }}>
                      FROM WALLET (SOURCE)
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={sourceWalletId}
                      onChange={(e) => handleSourceWalletChange(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          bgcolor: ARBINIK_COLORS.obsidianBlack,
                          borderRadius: 2,
                          '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                          '&:hover fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                          '&.Mui-focused fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                        },
                      }}
                    >
                      {wallets.map((w) => (
                        <MenuItem key={w.id} value={w.id}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                            <Typography sx={{ fontWeight: 700, color: ARBINIK_COLORS.cloudWhite }}>
                              {w.currency} ({w.walletNumber})
                            </Typography>
                            <Typography sx={{ color: ARBINIK_COLORS.emeraldGreen, fontWeight: 700, fontFamily: 'monospace', ml: 1 }}>
                              {formatMoney(w.availableBalance, w.currency)}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </TextField>
                    {sourceWallet && (
                      <Typography variant="caption" sx={{ color: ARBINIK_COLORS.emeraldGreen, fontWeight: 700, display: 'block', mt: 0.6 }}>
                        Available: {formatMoney(sourceWallet.availableBalance, sourceWallet.currency)}
                      </Typography>
                    )}
                  </Grid>

                  {/* SWAP BUTTON */}
                  <Grid item xs={12} sm={2} sx={{ textAlign: 'center', my: { xs: 1, sm: 0 } }}>
                    <Button
                      variant="outlined"
                      onClick={handleSwap}
                      sx={{
                        minWidth: 46,
                        width: 46,
                        height: 46,
                        borderRadius: '50%',
                        p: 0,
                        borderColor: 'rgba(212, 175, 55, 0.4)',
                        bgcolor: ARBINIK_COLORS.obsidianBlack,
                        color: ARBINIK_COLORS.royalGold,
                        '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.15)', borderColor: ARBINIK_COLORS.royalGold },
                      }}
                    >
                      <SwapHorizIcon />
                    </Button>
                  </Grid>

                  <Grid item xs={12} sm={5}>
                    <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700, display: 'block', mb: 0.8, letterSpacing: '0.05em' }}>
                      TO WALLET (TARGET)
                    </Typography>
                    <TextField
                      fullWidth
                      select
                      value={targetWalletId}
                      onChange={(e) => handleTargetWalletChange(e.target.value)}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          bgcolor: ARBINIK_COLORS.obsidianBlack,
                          borderRadius: 2,
                          '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                          '&:hover fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                          '&.Mui-focused fieldset': { borderColor: ARBINIK_COLORS.royalGold },
                        },
                      }}
                    >
                      {wallets
                        .filter((w) => w.id !== sourceWalletId)
                        .map((w) => (
                          <MenuItem key={w.id} value={w.id}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                              <Typography sx={{ fontWeight: 700, color: ARBINIK_COLORS.cloudWhite }}>
                                {w.currency} ({w.walletNumber})
                              </Typography>
                              <Typography sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 700, fontFamily: 'monospace', ml: 1 }}>
                                {formatMoney(w.availableBalance, w.currency)}
                              </Typography>
                            </Box>
                          </MenuItem>
                        ))}
                    </TextField>
                    {targetWallet && (
                      <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 600, display: 'block', mt: 0.6 }}>
                        Current Balance: {formatMoney(targetWallet.availableBalance, targetWallet.currency)}
                      </Typography>
                    )}
                  </Grid>
                </Grid>

                {/* AMOUNT INPUT BOX */}
                <Box sx={{ mb: 2.5 }}>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700, display: 'block', mb: 0.8, letterSpacing: '0.05em' }}>
                    YOU SEND AMOUNT
                  </Typography>
                  <TextField
                    fullWidth
                    type="number"
                    placeholder="0.00"
                    inputProps={{
                      step: 'any',
                      min: '0.01',
                      style: {
                        fontSize: '1.4rem',
                        fontWeight: 800,
                        fontFamily: '"Outfit", sans-serif',
                        color: ARBINIK_COLORS.cloudWhite,
                      },
                    }}
                    value={amountStr}
                    onChange={(e) => {
                      setErrorMsg(null);
                      setAmountStr(e.target.value);
                    }}
                    sx={{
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
                        <InputAdornment position="start" sx={{ mr: 1.5 }}>
                          <Box
                            sx={{
                              bgcolor: 'rgba(212, 175, 55, 0.12)',
                              color: ARBINIK_COLORS.royalGold,
                              px: 1.5,
                              py: 0.6,
                              borderRadius: 1.5,
                              fontWeight: 800,
                              fontSize: '0.95rem',
                              border: `1px solid rgba(212, 175, 55, 0.3)`,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            <AccountBalanceWalletIcon sx={{ fontSize: 16 }} />
                            {sourceWallet?.currency || 'INR'}
                          </Box>
                        </InputAdornment>
                      ),
                    }}
                  />

                  {/* QUICK PRESET AMOUNTS */}
                  <Box sx={{ display: 'flex', gap: 1, mt: 1.2, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 600 }}>Quick:</Typography>
                    {QUICK_AMOUNTS.map((val) => (
                      <Chip
                        key={val}
                        label={`+${val}`}
                        size="small"
                        onClick={() => handleSetQuickAmount(val)}
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.04)',
                          color: ARBINIK_COLORS.silver,
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'rgba(212, 175, 55, 0.15)', color: ARBINIK_COLORS.royalGold, borderColor: ARBINIK_COLORS.royalGold },
                        }}
                      />
                    ))}
                    {sourceWallet && sourceWallet.availableBalance > 0 && (
                      <Chip
                        label="Max Balance"
                        size="small"
                        onClick={handleSetMaxAmount}
                        sx={{
                          bgcolor: 'rgba(22, 163, 106, 0.12)',
                          color: ARBINIK_COLORS.emeraldGreen,
                          border: '1px solid rgba(22, 163, 106, 0.3)',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'rgba(22, 163, 106, 0.25)', borderColor: ARBINIK_COLORS.emeraldGreen },
                        }}
                      />
                    )}
                  </Box>
                </Box>

                {/* LIVE QUOTE BOX */}
                {fetchingQuote && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, my: 3, justifyContent: 'center' }}>
                    <CircularProgress size={20} sx={{ color: ARBINIK_COLORS.royalGold }} />
                    <Typography variant="body2" sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 600 }}>
                      Fetching real-time central bank exchange quote...
                    </Typography>
                  </Box>
                )}

                {quote && !fetchingQuote && (
                  <Box
                    sx={{
                      bgcolor: ARBINIK_COLORS.obsidianBlack,
                      p: 2.5,
                      borderRadius: 2.5,
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      my: 3,
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TrendingUpIcon sx={{ fontSize: 18, color: ARBINIK_COLORS.royalGold }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, letterSpacing: '0.04em' }}>
                          LIVE EXCHANGE ESTIMATE
                        </Typography>
                      </Box>
                      <Chip
                        icon={<VerifiedUserIcon sx={{ fontSize: '13px !important', color: ARBINIK_COLORS.emeraldGreen }} />}
                        label="Institutional Treasury Rate"
                        size="small"
                        sx={{
                          bgcolor: 'rgba(22, 163, 106, 0.12)',
                          color: ARBINIK_COLORS.emeraldGreen,
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          border: '1px solid rgba(22, 163, 106, 0.3)',
                        }}
                      />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>Guaranteed Exchange Rate:</Typography>
                      <Typography variant="subtitle2" sx={{ fontFamily: 'monospace', fontWeight: 800, color: ARBINIK_COLORS.royalGold }}>
                        1 {quote.sourceCurrency} = {quote.exchangeRate.toFixed(6)} {quote.targetCurrency}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>You Receive (Estimated):</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 900, color: ARBINIK_COLORS.emeraldGreen, fontFamily: '"Outfit", sans-serif' }}>
                        {formatMoney(quote.targetAmount, quote.targetCurrency)}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 1.2, borderColor: 'rgba(255, 255, 255, 0.08)' }} />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                      <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Settlement: Dual-Leg Treasury Clearing</Typography>
                      <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                        Valid until: {new Date(quote.expiresAt).toLocaleTimeString()}
                      </Typography>
                    </Box>
                  </Box>
                )}

                {/* SUBMIT BUTTON */}
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleOpenConfirmModal}
                  disabled={submitting || !quote || fetchingQuote || !amountStr || parseFloat(amountStr) <= 0}
                  startIcon={<CurrencyExchangeIcon />}
                  sx={{
                    py: 1.6,
                    background: ARBINIK_GRADIENTS.goldMetallic,
                    color: ARBINIK_COLORS.obsidianBlack,
                    fontWeight: 800,
                    fontSize: '1rem',
                    borderRadius: 2,
                    boxShadow: ARBINIK_SHADOWS.goldGlow,
                    '&:hover': {
                      background: ARBINIK_GRADIENTS.goldMetallic,
                      boxShadow: '0 6px 28px rgba(212, 175, 55, 0.45)',
                    },
                    '&:disabled': {
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                      color: 'rgba(161, 161, 170, 0.4)',
                    },
                  }}
                >
                  {quote
                    ? `Review & Convert ${amountStr} ${sourceWallet?.currency}`
                    : 'Review & Convert'}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* PRE-CONVERSION CONFIRMATION MODAL */}
      <Dialog
        open={confirmModalOpen}
        onClose={() => !submitting && setConfirmModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: ARBINIK_COLORS.midnightBlue,
            border: `1px solid ${ARBINIK_COLORS.royalGold}`,
            borderRadius: 3,
            boxShadow: ARBINIK_SHADOWS.goldGlow,
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SecurityIcon sx={{ color: ARBINIK_COLORS.royalGold, fontSize: 22 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, color: ARBINIK_COLORS.cloudWhite, fontFamily: '"Outfit", sans-serif' }}>
              Confirm Exchange
            </Typography>
          </Box>
          <IconButton onClick={() => setConfirmModalOpen(false)} disabled={submitting} sx={{ color: ARBINIK_COLORS.silver }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}>
          <Box sx={{ textAlign: 'center', py: 1 }}>
            <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mb: 2 }}>
              Please review the transaction details before confirming.
            </Typography>

            <Box sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack, p: 2, borderRadius: 2, mb: 2, border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>You Sell:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: ARBINIK_COLORS.crimsonRed, fontFamily: 'monospace' }}>
                  -{amountStr} {sourceWallet?.currency}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>You Receive:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: ARBINIK_COLORS.emeraldGreen, fontFamily: 'monospace' }}>
                  +{quote ? formatMoney(quote.targetAmount, quote.targetCurrency) : ''}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Exchange Rate:</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700, color: ARBINIK_COLORS.royalGold, fontFamily: 'monospace' }}>
                  1 {quote?.sourceCurrency} = {quote?.exchangeRate.toFixed(6)} {quote?.targetCurrency}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Treasury Clearing Fee:</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700, color: ARBINIK_COLORS.emeraldGreen }}>
                  ₹0.00 (Zero Fee Promotion)
                </Typography>
              </Box>
            </Box>

            <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
              Settlement executes in real-time with atomic rollback guarantees.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => setConfirmModalOpen(false)}
            disabled={submitting}
            sx={{ borderColor: 'rgba(255, 255, 255, 0.15)', color: ARBINIK_COLORS.silver }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleExecute}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <CurrencyExchangeIcon />}
            sx={{
              background: ARBINIK_GRADIENTS.goldMetallic,
              color: ARBINIK_COLORS.obsidianBlack,
              fontWeight: 800,
            }}
          >
            {submitting ? 'Converting...' : 'Confirm & Convert'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
