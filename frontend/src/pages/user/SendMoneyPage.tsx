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
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SecurityIcon from '@mui/icons-material/Security';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useLocation, useNavigate } from 'react-router-dom';
import { walletApi, Wallet } from '../../api/walletApi';
import { transferApi, TransferResponse } from '../../api/transferApi';
import { formatMoney, parseMoneyToMinor, generateIdempotencyKey } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { ConfirmTransferDialog } from '../../components/common/ConfirmTransferDialog';

export const SendMoneyPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();

  const state = location.state as { sourceWalletNumber?: string; currency?: string } | undefined;

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loadingWallets, setLoadingWallets] = useState(true);

  // Form states
  const [selectedWalletNumber, setSelectedWalletNumber] = useState(state?.sourceWalletNumber || '');
  const [destinationWalletNumber, setDestinationWalletNumber] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState('');

  // Dialog & Execution states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completedTx, setCompletedTx] = useState<TransferResponse | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWallets = async () => {
      try {
        const data = await walletApi.listWallets();
        const activeWallets = data.filter((w) => w.status === 'ACTIVE');
        setWallets(activeWallets);
        if (!selectedWalletNumber && activeWallets.length > 0) {
          setSelectedWalletNumber(activeWallets[0].walletNumber);
        }
      } catch {
        showError('Failed to load active funding wallets');
      } finally {
        setLoadingWallets(false);
      }
    };
    fetchWallets();
  }, []);

  const currentWallet = wallets.find((w) => w.walletNumber === selectedWalletNumber);
  const amountMinor = parseMoneyToMinor(amountStr);

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedWalletNumber) {
      setFormError('Please select a source wallet');
      return;
    }
    if (!destinationWalletNumber.trim()) {
      setFormError('Please enter a destination wallet number');
      return;
    }
    if (selectedWalletNumber === destinationWalletNumber.trim()) {
      setFormError('Source and destination wallets cannot be identical');
      return;
    }
    if (amountMinor <= 0) {
      setFormError('Transfer amount must be greater than zero');
      return;
    }
    if (currentWallet && amountMinor > currentWallet.availableBalance) {
      setFormError(
        `Insufficient funds. Available: ${formatMoney(
          currentWallet.availableBalance,
          currentWallet.currency
        )}`
      );
      return;
    }

    setConfirmOpen(true);
  };

  const handleExecuteTransfer = async () => {
    if (!currentWallet) return;
    setSubmitting(true);
    setFormError(null);

    const idempotencyKey = generateIdempotencyKey();

    try {
      const response = await transferApi.executeTransfer(
        {
          sourceWalletId: currentWallet.id,
          sourceWalletNumber: currentWallet.walletNumber,
          destinationWalletNumber: destinationWalletNumber.trim(),
          amount: amountMinor,
          currency: currentWallet.currency,
          description: description.trim() || undefined,
        },
        idempotencyKey
      );

      setConfirmOpen(false);
      setCompletedTx(response);
      showSuccess(`Transfer completed: Ref ${response.transactionReference}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const msg = axiosErr.response?.data?.message || 'Transfer failed to process';
      setFormError(msg);
      setConfirmOpen(false);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setCompletedTx(null);
    setDestinationWalletNumber('');
    setAmountStr('');
    setDescription('');
  };

  return (
    <Box sx={{ maxWidth: 740, mx: 'auto' }}>
      <Typography variant="h4" sx={{ fontWeight: 900, color: '#FB7185', fontFamily: '"Outfit", sans-serif', mb: 1, letterSpacing: '-0.02em' }}>
        Send Money
      </Typography>
      <Typography variant="body2" sx={{ color: '#94A3B8', mb: 4 }}>
        Direct wallet-to-wallet transfer cleared with instant ACID double-entry ledger posting.
      </Typography>

      {completedTx ? (
        <Card
          sx={{
            borderRadius: 4,
            p: 4.5,
            textAlign: 'center',
            bgcolor: '#0B0F19',
            border: '1px solid rgba(0, 242, 152, 0.4)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7), 0 0 30px rgba(0, 242, 152, 0.15)',
          }}
        >
          <Box
            sx={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              bgcolor: 'rgba(0, 242, 152, 0.15)',
              color: '#00F298',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2.5,
              border: '2px solid rgba(0, 242, 152, 0.4)',
              boxShadow: '0 0 20px rgba(0, 242, 152, 0.3)',
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 44 }} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 1, fontFamily: '"Outfit", sans-serif' }}>
            Transfer Completed Successfully!
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3.5 }}>
            Funds have been debited from your wallet and credited to the recipient with zero discrepancy.
          </Typography>

          <Box
            sx={{
              bgcolor: '#080C14',
              p: 3,
              borderRadius: 3,
              border: '1px solid rgba(255, 255, 255, 0.08)',
              mb: 4,
              textAlign: 'left',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="body2" color="#94A3B8">Transaction Reference:</Typography>
              <Typography variant="subtitle2" sx={{ fontFamily: 'monospace', fontWeight: 800, color: '#FB7185' }}>
                {completedTx.transactionReference}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="body2" color="#94A3B8">Amount Debited:</Typography>
              <Typography variant="h5" sx={{ fontWeight: 900, color: '#00F298', fontFamily: '"Outfit", sans-serif' }}>
                {formatMoney(completedTx.amount, completedTx.currency)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="body2" color="#94A3B8">Recipient Wallet:</Typography>
              <Typography variant="subtitle2" sx={{ fontFamily: 'monospace', color: '#FFFFFF', fontWeight: 700 }}>
                {completedTx.destinationWalletNumber}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="#94A3B8">Timestamp:</Typography>
              <Typography variant="body2" color="#CBD5E1">
                {new Date(completedTx.createdAt).toLocaleString()}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/wallets')}
              sx={{ borderColor: 'rgba(251, 113, 133, 0.4)', color: '#FB7185', px: 3 }}
            >
              Back to Wallets
            </Button>
            <Button
              variant="contained"
              onClick={handleReset}
              sx={{
                background: 'linear-gradient(135deg, #00F298 0%, #10B981 100%)',
                color: '#080C14',
                fontWeight: 800,
                px: 4,
              }}
            >
              Send Another Transfer
            </Button>
          </Box>
        </Card>
      ) : (
        <Card
          sx={{
            borderRadius: 4,
            p: 2,
            bgcolor: '#0B0F19',
            border: '1px solid rgba(251, 113, 133, 0.25)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            {formError && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5, bgcolor: 'rgba(244, 63, 94, 0.15)', color: '#FDA4AF' }}>
                {formError}
              </Alert>
            )}

            {loadingWallets ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress sx={{ color: '#FB7185' }} />
              </Box>
            ) : wallets.length === 0 ? (
              <Alert severity="warning" sx={{ bgcolor: 'rgba(245, 158, 11, 0.15)', color: '#FCD34D' }}>
                You do not have any active wallets. Please create a wallet first.
              </Alert>
            ) : (
              <form onSubmit={handlePreSubmit}>
                <Grid container spacing={3.5}>
                  {/* Source Wallet Selector */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      select
                      label="From Source Wallet"
                      value={selectedWalletNumber}
                      onChange={(e) => setSelectedWalletNumber(e.target.value)}
                      helperText={
                        currentWallet
                          ? `Available Balance: ${formatMoney(currentWallet.availableBalance, currentWallet.currency)}`
                          : ''
                      }
                      FormHelperTextProps={{ sx: { color: '#00F298', fontWeight: 700 } }}
                    >
                      {wallets.map((w) => (
                        <MenuItem key={w.id} value={w.walletNumber}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                            <Typography sx={{ fontWeight: 700, color: '#FFFFFF' }}>
                              {w.currency} Wallet — {w.walletNumber}
                            </Typography>
                            <Typography sx={{ color: '#00F298', fontWeight: 800, fontFamily: 'monospace' }}>
                              {formatMoney(w.availableBalance, w.currency)}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  {/* Recipient Wallet Address */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Recipient Wallet Address"
                      value={destinationWalletNumber}
                      onChange={(e) => setDestinationWalletNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. ARB-W-INR-620723 or ARB-W-USD-893931"
                      required
                      InputProps={{
                        sx: { fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.04em' },
                      }}
                      helperText="Enter the exact ARBINIK digital wallet number (case-insensitive)"
                      FormHelperTextProps={{ sx: { color: '#94A3B8' } }}
                    />
                  </Grid>

                  {/* Upgraded Large Prominent Amount Input */}
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Transfer Amount"
                      type="number"
                      inputProps={{ step: '0.01', min: '0.01', style: { fontSize: '1.4rem', fontWeight: 800, fontFamily: '"Outfit", sans-serif' } }}
                      value={amountStr}
                      onChange={(e) => setAmountStr(e.target.value)}
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Box
                              sx={{
                                bgcolor: 'rgba(251, 113, 133, 0.2)',
                                color: '#FB7185',
                                px: 1.2,
                                py: 0.4,
                                borderRadius: 1.5,
                                fontWeight: 800,
                                fontSize: '1rem',
                                border: '1px solid rgba(251, 113, 133, 0.4)',
                              }}
                            >
                              {currentWallet?.currency || 'USD'}
                            </Box>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  {/* Memo Description */}
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Memo / Description (Optional)"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Vendor invoice, split bill, etc."
                    />
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3.5, borderColor: 'rgba(255, 255, 255, 0.08)' }} />

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#00F298' }}>
                    <SecurityIcon fontSize="small" />
                    <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.05em' }}>
                      ACID ATOMIC LEDGER CLEARING • DETERMINISTIC ROW LOCKING
                    </Typography>
                  </Box>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<SendIcon />}
                    sx={{
                      background: 'linear-gradient(135deg, #FB7185 0%, #F59E0B 100%)',
                      color: '#080C14',
                      px: 4.5,
                      py: 1.4,
                      fontWeight: 800,
                      fontSize: '1rem',
                      boxShadow: '0 4px 20px rgba(251, 113, 133, 0.4)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #F43F5E 0%, #D97706 100%)',
                        boxShadow: '0 6px 26px rgba(251, 113, 133, 0.6)',
                      },
                    }}
                  >
                    Review & Send
                  </Button>
                </Box>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* Confirmation Modal */}
      <ConfirmTransferDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleExecuteTransfer}
        sourceWalletNumber={selectedWalletNumber}
        destinationWalletNumber={destinationWalletNumber}
        amountMinor={amountMinor}
        currency={currentWallet?.currency || 'USD'}
        description={description}
        loading={submitting}
      />
    </Box>
  );
};
