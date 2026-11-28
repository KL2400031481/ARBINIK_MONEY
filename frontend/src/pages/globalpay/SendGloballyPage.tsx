import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import TimerIcon from '@mui/icons-material/Timer';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { useLocation } from 'react-router-dom';
import { walletApi, Wallet } from '../../api/walletApi';
import {
  globalPayApi,
  GlobalQuoteResponse,
  GlobalTransferResponse,
  RecipientLookupResponse,
  BeneficiaryDto,
  QRResolveResponse,
} from '../../api/globalPayApi';
import { formatMoney, parseMoneyToMinor } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { QRCodeScannerModal } from '../../components/globalpay/QRCodeScannerModal';
import { TransferReceiptModal } from '../../components/globalpay/TransferReceiptModal';

export const SendGloballyPage: React.FC = () => {
  const location = useLocation();
  const { showSuccess, showError } = useNotification();

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [selectedWalletId, setSelectedWalletId] = useState<string>('');
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryDto[]>([]);

  // Recipient input & resolution
  const [destinationWalletNumber, setDestinationWalletNumber] = useState<string>('');
  const [verifiedRecipient, setVerifiedRecipient] = useState<RecipientLookupResponse | null>(null);
  const [validatingRecipient, setValidatingRecipient] = useState(false);

  // Amount & quote
  const [amountStr, setAmountStr] = useState<string>('500');
  const [description, setDescription] = useState<string>('');
  const [quote, setQuote] = useState<GlobalQuoteResponse | null>(null);
  const [fetchingQuote, setFetchingQuote] = useState(false);

  // Modals & submission
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completedTx, setCompletedTx] = useState<GlobalTransferResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    const init = async () => {
      try {
        const [wList, bList] = await Promise.all([
          walletApi.listWallets(),
          globalPayApi.listBeneficiaries(),
        ]);
        setWallets(wList);
        setBeneficiaries(bList);

        // Pre-select source wallet
        const stateWalletNum = (location.state as { sourceWalletNumber?: string })?.sourceWalletNumber;
        if (stateWalletNum) {
          const match = wList.find((w) => w.walletNumber === stateWalletNum);
          if (match) setSelectedWalletId(match.id);
        } else if (wList.length > 0) {
          const inr = wList.find((w) => w.currency === 'INR');
          setSelectedWalletId(inr ? inr.id : wList[0].id);
        }

        // Pre-fill destination wallet if routed from beneficiaries
        const stateDestWallet = (location.state as { destWalletNumber?: string })?.destWalletNumber;
        if (stateDestWallet) {
          setDestinationWalletNumber(stateDestWallet);
          validateRecipientWallet(stateDestWallet);
        }
      } catch {
        showError('Failed to load initial wallet data');
      }
    };
    init();
  }, []);

  const currentSourceWallet = wallets.find((w) => w.id === selectedWalletId);

  // Validate recipient wallet number
  const validateRecipientWallet = async (walletNum: string) => {
    const trimmed = walletNum.trim().toUpperCase();
    if (!trimmed) {
      setVerifiedRecipient(null);
      setQuote(null);
      return;
    }

    setValidatingRecipient(true);
    setErrorMsg(null);
    try {
      const recipient = await globalPayApi.lookupRecipient(trimmed);
      setVerifiedRecipient(recipient);
      // Automatically refresh quote if amount exists
      if (currentSourceWallet && amountStr) {
        fetchQuote(currentSourceWallet.currency, recipient.currency, amountStr);
      }
    } catch (err: unknown) {
      setVerifiedRecipient(null);
      setQuote(null);
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Recipient wallet not found');
    } finally {
      setValidatingRecipient(false);
    }
  };

  // Fetch FX quote
  const fetchQuote = async (srcCurrency: string, dstCurrency: string, amountText: string) => {
    const parsed = parseFloat(amountText);
    if (isNaN(parsed) || parsed <= 0) {
      setQuote(null);
      return;
    }
    const minorAmount = parseMoneyToMinor(amountText);
    if (minorAmount <= 0) return;

    setFetchingQuote(true);
    try {
      const quoteRes = await globalPayApi.getQuote({
        sourceCurrency: srcCurrency,
        destinationCurrency: dstCurrency,
        sourceAmount: minorAmount,
      });
      setQuote(quoteRes);
    } catch (err: unknown) {
      setQuote(null);
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Failed to calculate conversion quote');
    } finally {
      setFetchingQuote(false);
    }
  };

  // Handle amount change
  const handleAmountChange = (val: string) => {
    setAmountStr(val);
    if (currentSourceWallet && verifiedRecipient) {
      fetchQuote(currentSourceWallet.currency, verifiedRecipient.currency, val);
    }
  };

  // Handle source wallet change
  const handleSourceWalletChange = (walletId: string) => {
    setSelectedWalletId(walletId);
    const newWallet = wallets.find((w) => w.id === walletId);
    if (newWallet && verifiedRecipient && amountStr) {
      fetchQuote(newWallet.currency, verifiedRecipient.currency, amountStr);
    }
  };

  // Handle QR code resolution
  const handleQRResolved = (resolved: QRResolveResponse) => {
    if (resolved.walletNumber) {
      setDestinationWalletNumber(resolved.walletNumber);
      validateRecipientWallet(resolved.walletNumber);
    }
  };

  // Handle pre-submit validation
  const handleOpenConfirm = () => {
    setErrorMsg(null);
    if (!currentSourceWallet) {
      setErrorMsg('Please select a source wallet.');
      return;
    }
    if (!verifiedRecipient) {
      setErrorMsg('Please enter and verify a valid recipient wallet.');
      return;
    }
    if (currentSourceWallet.walletNumber === verifiedRecipient.walletNumber) {
      setErrorMsg('Source and destination wallets cannot be identical.');
      return;
    }
    const minorAmount = parseMoneyToMinor(amountStr);
    if (minorAmount <= 0) {
      setErrorMsg('Transfer amount must be greater than zero.');
      return;
    }
    if (minorAmount > currentSourceWallet.availableBalance) {
      setErrorMsg(`Insufficient balance. Available: ${formatMoney(currentSourceWallet.availableBalance, currentSourceWallet.currency)}`);
      return;
    }
    setConfirmOpen(true);
  };

  // Execute transfer
  const handleExecuteTransfer = async () => {
    if (!currentSourceWallet || !verifiedRecipient) return;

    setSubmitting(true);
    setErrorMsg(null);

    const minorAmount = parseMoneyToMinor(amountStr);

    try {
      const response = await globalPayApi.executeTransfer({
        sourceWalletId: currentSourceWallet.id,
        sourceWalletNumber: currentSourceWallet.walletNumber,
        destinationWalletNumber: verifiedRecipient.walletNumber,
        sourceAmount: minorAmount,
        sourceCurrency: currentSourceWallet.currency,
        destinationCurrency: verifiedRecipient.currency,
        description: description.trim() || undefined,
        quoteId: quote?.quoteId,
      });

      // Update local wallet balance
      setWallets((prev) =>
        prev.map((w) =>
          w.id === currentSourceWallet.id
            ? { ...w, availableBalance: w.availableBalance - minorAmount }
            : w
        )
      );

      setConfirmOpen(false);
      setCompletedTx(response);
      showSuccess(`Global transfer successful! Ref: ${response.transactionReference}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const msg = axiosErr.response?.data?.message || 'Transfer failed to process';
      setErrorMsg(msg);
      setConfirmOpen(false);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const quickPillAmounts = [100, 500, 1000, 5000, 25000];

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
          Send Money Globally
        </Typography>
        <Typography variant="body2" sx={{ color: '#94A3B8' }}>
          Direct wallet-to-wallet transfer across India (INR), USA (USD), UK (GBP), and Europe (EUR) with real-time automatic currency conversion.
        </Typography>
      </Box>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#F87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          {errorMsg}
        </Alert>
      )}

      <Grid container spacing={3.5}>
        {/* LEFT COLUMN: FORM */}
        <Grid item xs={12} md={7}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3.5, p: { xs: 2.5, sm: 3.5 } }}>
            {/* 1. SOURCE WALLET SELECTOR */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
                1. SELECT YOUR SOURCE WALLET
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={selectedWalletId}
                onChange={(e) => handleSourceWalletChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    '& fieldset': { borderColor: '#263B55' },
                    '&:hover fieldset': { borderColor: '#60A5FA' },
                    '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                  },
                }}
              >
                {wallets.map((w) => (
                  <MenuItem key={w.id} value={w.id}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                          {w.currency} Wallet ({w.walletNumber})
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                          Available: {formatMoney(w.availableBalance, w.currency)}
                        </Typography>
                      </Box>
                      <Chip
                        label={w.currency}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(96, 165, 250, 0.12)',
                          color: '#60A5FA',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                        }}
                      />
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            {/* 2. RECIPIENT IDENTIFICATION */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  2. RECIPIENT IDENTIFICATION
                </Typography>
                <Button
                  size="small"
                  startIcon={<QrCodeScannerIcon sx={{ fontSize: 16 }} />}
                  onClick={() => setQrScannerOpen(true)}
                  sx={{
                    color: '#10B981',
                    textTransform: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    bgcolor: 'rgba(16, 185, 129, 0.1)',
                    '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.2)' },
                  }}
                >
                  Scan QR Code
                </Button>
              </Box>

              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Enter recipient wallet ID (e.g. ARB-W-USD-TEST001)"
                  value={destinationWalletNumber}
                  onChange={(e) => {
                    const val = e.target.value.toUpperCase();
                    setDestinationWalletNumber(val);
                    if (val.length >= 12) validateRecipientWallet(val);
                  }}
                  onBlur={() => validateRecipientWallet(destinationWalletNumber)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#080F1C',
                      color: '#F8FAFC',
                      fontFamily: 'monospace',
                      '& fieldset': { borderColor: '#263B55' },
                      '&:hover fieldset': { borderColor: '#60A5FA' },
                      '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                    },
                  }}
                />
                <Button
                  variant="outlined"
                  onClick={() => validateRecipientWallet(destinationWalletNumber)}
                  disabled={validatingRecipient || !destinationWalletNumber.trim()}
                  sx={{
                    borderColor: '#263B55',
                    color: '#60A5FA',
                    '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.08)' },
                  }}
                >
                  {validatingRecipient ? <CircularProgress size={20} sx={{ color: '#60A5FA' }} /> : 'Verify'}
                </Button>
              </Box>

              {/* Beneficiary Quick Selector */}
              {beneficiaries.length > 0 && (
                <Box sx={{ mt: 1.5 }}>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 0.6 }}>
                    OR SELECT SAVED BENEFICIARY:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                    {beneficiaries.slice(0, 4).map((b) => (
                      <Chip
                        key={b.id}
                        label={`${b.nickname} (${b.currency})`}
                        size="small"
                        onClick={() => {
                          setDestinationWalletNumber(b.walletNumber);
                          validateRecipientWallet(b.walletNumber);
                        }}
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.05)',
                          color: '#F8FAFC',
                          border: '1px solid #263B55',
                          cursor: 'pointer',
                          '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.1)' },
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}

              {/* VERIFIED RECIPIENT CARD */}
              {verifiedRecipient && (
                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: 'rgba(34, 197, 94, 0.08)',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <CheckCircleOutlineIcon sx={{ color: '#22C55E', fontSize: 28 }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                      {verifiedRecipient.recipientName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontFamily: 'monospace' }}>
                      {verifiedRecipient.walletNumber} • {verifiedRecipient.country}
                    </Typography>
                  </Box>
                  <Chip
                    label={`${verifiedRecipient.currency} RECIPIENT`}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(34, 197, 94, 0.15)',
                      color: '#22C55E',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                    }}
                  />
                </Box>
              )}
            </Box>

            {/* 3. AMOUNT & PRESETS */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
                3. TRANSFER AMOUNT ({currentSourceWallet?.currency || 'INR'})
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                value={amountStr}
                onChange={(e) => handleAmountChange(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography sx={{ color: '#60A5FA', fontWeight: 800 }}>
                        {currentSourceWallet?.currency === 'USD' ? '$' : currentSourceWallet?.currency === 'GBP' ? '£' : currentSourceWallet?.currency === 'EUR' ? '€' : '₹'}
                      </Typography>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    '& fieldset': { borderColor: '#263B55' },
                    '&:hover fieldset': { borderColor: '#60A5FA' },
                    '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                  },
                }}
              />

              {/* Quick Preset Pills */}
              <Box sx={{ display: 'flex', gap: 1, mt: 1.2, flexWrap: 'wrap' }}>
                {quickPillAmounts.map((preset) => (
                  <Chip
                    key={preset}
                    label={`+${preset.toLocaleString()}`}
                    size="small"
                    onClick={() => handleAmountChange(preset.toString())}
                    sx={{
                      bgcolor: 'rgba(255, 255, 255, 0.05)',
                      color: '#94A3B8',
                      cursor: 'pointer',
                      border: '1px solid #263B55',
                      '&:hover': { color: '#F8FAFC', borderColor: '#60A5FA' },
                    }}
                  />
                ))}
              </Box>
            </Box>

            {/* 4. OPTIONAL DESCRIPTION */}
            <Box sx={{ mb: 3.5 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', mb: 1 }}>
                4. TRANSFER PURPOSE / NOTE (OPTIONAL)
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. Consulting invoice, Family support, Project milestone"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    '& fieldset': { borderColor: '#263B55' },
                    '&:hover fieldset': { borderColor: '#60A5FA' },
                    '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                  },
                }}
              />
            </Box>

            {/* REVIEW & SEND BUTTON */}
            <Button
              fullWidth
              size="large"
              variant="contained"
              startIcon={<SendIcon />}
              onClick={handleOpenConfirm}
              disabled={!currentSourceWallet || !verifiedRecipient || !amountStr}
              sx={{
                bgcolor: '#60A5FA',
                color: '#080F1C',
                fontWeight: 800,
                py: 1.5,
                fontSize: '1rem',
                boxShadow: '0 4px 18px rgba(96, 165, 250, 0.35)',
                '&:hover': { bgcolor: '#3B82F6' },
                '&:disabled': { bgcolor: 'rgba(255, 255, 255, 0.08)', color: '#64748B' },
              }}
            >
              Review & Send Globally
            </Button>
          </Card>
        </Grid>

        {/* RIGHT COLUMN: REAL-TIME CONVERSION PREVIEW */}
        <Grid item xs={12} md={5}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: 3.5,
              p: 3,
              position: 'sticky',
              top: 24,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <SwapHorizIcon sx={{ color: '#60A5FA' }} />
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
                Conversion & Settlement Preview
              </Typography>
            </Box>

            {fetchingQuote ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress sx={{ color: '#60A5FA' }} />
              </Box>
            ) : quote ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Converted Summary */}
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2.5,
                    bgcolor: '#080F1C',
                    border: '1px solid #263B55',
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    RECIPIENT WILL RECEIVE
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#10B981', fontFamily: '"Outfit", sans-serif', my: 0.5 }}>
                    {formatMoney(quote.destinationAmount, quote.destinationCurrency)}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                    Sent from your wallet: {formatMoney(quote.sourceAmount, quote.sourceCurrency)}
                  </Typography>
                </Box>

                {/* Rate Details */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#94A3B8' }}>Transfer Type</Typography>
                    <Chip
                      label={quote.isCrossCurrency ? 'AUTOMATIC CROSS-CURRENCY' : 'SAME-CURRENCY PARITY'}
                      size="small"
                      sx={{
                        bgcolor: quote.isCrossCurrency ? 'rgba(245, 158, 11, 0.12)' : 'rgba(96, 165, 250, 0.12)',
                        color: quote.isCrossCurrency ? '#F59E0B' : '#60A5FA',
                        fontWeight: 700,
                        fontSize: '0.68rem',
                      }}
                    />
                  </Box>

                  {quote.isCrossCurrency && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: '#94A3B8' }}>Guaranteed FX Rate</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#F59E0B' }}>
                        1 {quote.sourceCurrency} = {quote.exchangeRate} {quote.destinationCurrency}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#94A3B8' }}>Transfer Fee</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#22C55E' }}>
                      ₹0.00 (Zero Transfer Fee)
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                      <TimerIcon sx={{ fontSize: 16, color: '#94A3B8' }} />
                      <Typography variant="body2" sx={{ color: '#94A3B8' }}>Quote Expiry</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: '#F8FAFC', fontWeight: 600 }}>
                      15 Minutes Lock
                    </Typography>
                  </Box>

                  <Divider sx={{ borderColor: '#1F344F', my: 0.5 }} />

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <VerifiedUserIcon sx={{ color: '#22C55E', fontSize: 18 }} />
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                      Double-entry ACID ledger guarantee with Banker’s rounding precision.
                    </Typography>
                  </Box>
                </Box>
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                  Enter a verified recipient wallet and transfer amount to see real-time FX calculation and settlement preview.
                </Typography>
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>

      {/* CONFIRMATION MODAL */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#0E1D33',
            border: '1px solid #263B55',
            borderRadius: 3.5,
            color: '#F8FAFC',
          },
        }}
      >
        <DialogTitle sx={{ borderBottom: '1px solid #263B55', display: 'flex', alignItems: 'center', gap: 1 }}>
          <VerifiedUserIcon sx={{ color: '#60A5FA' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif' }}>
            Confirm International Transfer
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ py: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Please review the financial transfer details carefully. Funds will be debited and credited instantly.
          </Typography>

          <Box sx={{ p: 2, bgcolor: '#080F1C', borderRadius: 2.5, border: '1px solid #263B55', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Source Wallet</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace', color: '#60A5FA' }}>
                {currentSourceWallet?.walletNumber} ({currentSourceWallet?.currency})
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Recipient</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#F8FAFC' }}>
                {verifiedRecipient?.recipientName} ({verifiedRecipient?.country})
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Recipient Wallet</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace', color: '#10B981' }}>
                {verifiedRecipient?.walletNumber} ({verifiedRecipient?.currency})
              </Typography>
            </Box>

            <Divider sx={{ borderColor: '#1F344F' }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Debited Amount</Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                {currentSourceWallet && formatMoney(parseMoneyToMinor(amountStr), currentSourceWallet.currency)}
              </Typography>
            </Box>

            {quote?.isCrossCurrency && (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>Exchange Rate</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#F59E0B' }}>
                    1 {quote.sourceCurrency} = {quote.exchangeRate} {quote.destinationCurrency}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>Credited to Recipient</Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#10B981' }}>
                    {formatMoney(quote.destinationAmount, quote.destinationCurrency)}
                  </Typography>
                </Box>
              </>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Fee</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#22C55E' }}>
                ₹0.00 (Zero Fee)
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #263B55' }}>
          <Button onClick={() => setConfirmOpen(false)} sx={{ color: '#94A3B8' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={submitting}
            onClick={handleExecuteTransfer}
            sx={{
              bgcolor: '#60A5FA',
              color: '#080F1C',
              fontWeight: 800,
              px: 3,
              '&:hover': { bgcolor: '#3B82F6' },
            }}
          >
            {submitting ? <CircularProgress size={20} sx={{ color: '#080F1C' }} /> : 'Confirm & Send'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* QR SCANNER MODAL */}
      <QRCodeScannerModal
        open={qrScannerOpen}
        onClose={() => setQrScannerOpen(false)}
        onWalletResolved={handleQRResolved}
      />

      {/* RECEIPT MODAL */}
      <TransferReceiptModal
        open={Boolean(completedTx)}
        onClose={() => setCompletedTx(null)}
        transfer={completedTx}
      />
    </Box>
  );
};
