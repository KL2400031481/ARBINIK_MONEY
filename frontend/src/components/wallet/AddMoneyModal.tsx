import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  TextField,
  InputAdornment,
  Chip,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import PaymentIcon from '@mui/icons-material/Payment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Wallet, walletApi } from '../../api/walletApi';
import { formatMoney, parseMoneyToMinor } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';

interface AddMoneyModalProps {
  open: boolean;
  onClose: () => void;
  wallet: Wallet | null;
  onSuccess: (updatedWallet: Wallet) => void;
}

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'Unified Payments Interface (UPI)' },
  { id: 'INSTANT_BANK', label: 'Instant Bank Transfer (NEFT/RTGS/IMPS)' },
  { id: 'DEBIT_CARD', label: 'Debit / Credit Card' },
  { id: 'TREASURY_SETTLEMENT', label: 'Central Treasury Liquidity Pool' },
];

export const AddMoneyModal: React.FC<AddMoneyModalProps> = ({
  open,
  onClose,
  wallet,
  onSuccess,
}) => {
  const { showSuccess, showError } = useNotification();
  const [amountStr, setAmountStr] = useState('120000');
  const [paymentMethod, setPaymentMethod] = useState('INSTANT_BANK');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!wallet) return null;

  const quickPillAmounts = [1000, 5000, 25000, 120000];

  const handleDeposit = async () => {
    setErrorMsg(null);
    const parsed = parseFloat(amountStr);
    if (isNaN(parsed) || parsed <= 0) {
      setErrorMsg('Please enter a valid deposit amount greater than zero.');
      return;
    }

    const minor = parseMoneyToMinor(parsed);
    setSubmitting(true);
    try {
      const updated = await walletApi.depositFunds(
        wallet.id,
        minor,
        paymentMethod,
        `Direct Deposit: ${paymentMethod} to ${wallet.walletNumber}`
      );
      showSuccess(`Successfully funded ${formatMoney(minor, wallet.currency)} to wallet ${wallet.walletNumber}!`);
      onSuccess(updated);
      onClose();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Deposit failed to clear through treasury.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: '#142B49',
          border: '1px solid #263B55',
          boxShadow: '0 25px 60px rgba(4, 15, 28, 0.75)',
          borderRadius: 4,
          color: '#F8FAFC',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1, pt: 3, px: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              bgcolor: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              color: '#22C55E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AddCircleOutlineIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', lineHeight: 1.1 }}>
              Add Funds to {wallet.currency} Wallet
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              Authoritative Double-Entry Treasury Credit
            </Typography>
          </Box>
        </Box>
        <Chip
          label={wallet.currency}
          size="small"
          sx={{ bgcolor: '#080F1C', color: '#60A5FA', border: '1px solid #263B55', fontWeight: 800 }}
        />
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2.5, bgcolor: 'rgba(239, 68, 68, 0.15)', color: '#F87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            {errorMsg}
          </Alert>
        )}

        {/* Current Balance Box */}
        <Box
          sx={{
            bgcolor: '#080F1C',
            p: 2,
            borderRadius: 2.5,
            border: '1px solid #263B55',
            mb: 2.5,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600 }}>CURRENT AVAILABLE BALANCE</Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#22C55E', fontFamily: '"Outfit", sans-serif' }}>
              {formatMoney(wallet.availableBalance, wallet.currency)}
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#94A3B8' }}>
            {wallet.walletNumber}
          </Typography>
        </Box>

        {/* Amount Input */}
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block', mb: 0.8 }}>
            DEPOSIT AMOUNT ({wallet.currency})
          </Typography>
          <TextField
            fullWidth
            type="number"
            value={amountStr}
            onChange={(e) => {
              setErrorMsg(null);
              setAmountStr(e.target.value);
            }}
            placeholder="0.00"
            inputProps={{
              step: 'any',
              min: '1',
              style: {
                fontSize: '1.4rem',
                fontWeight: 800,
                fontFamily: '"Outfit", sans-serif',
                color: '#F8FAFC',
              },
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#080F1C',
                borderRadius: 2.5,
                '& fieldset': { borderColor: '#263B55' },
                '&:hover fieldset': { borderColor: '#22C55E' },
                '&.Mui-focused fieldset': { borderColor: '#22C55E' },
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ mr: 1.5 }}>
                  <Box
                    sx={{
                      bgcolor: 'rgba(34, 197, 94, 0.15)',
                      color: '#22C55E',
                      px: 1.5,
                      py: 0.6,
                      borderRadius: 1.8,
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      border: '1px solid rgba(34, 197, 94, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <AccountBalanceWalletIcon sx={{ fontSize: 16 }} />
                    {wallet.currency}
                  </Box>
                </InputAdornment>
              ),
            }}
          />

          {/* Preset Quick Amount Pills */}
          <Box sx={{ display: 'flex', gap: 1, mt: 1.2, flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600 }}>Quick:</Typography>
            {quickPillAmounts.map((amt) => (
              <Chip
                key={amt}
                label={`+${formatMoney(amt * 100, wallet.currency)}`}
                size="small"
                onClick={() => {
                  setErrorMsg(null);
                  setAmountStr(amt.toString());
                }}
                sx={{
                  bgcolor: amountStr === amt.toString() ? 'rgba(34, 197, 94, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                  color: amountStr === amt.toString() ? '#22C55E' : '#94A3B8',
                  border: `1px solid ${amountStr === amt.toString() ? '#22C55E' : '#263B55'}`,
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'rgba(34, 197, 94, 0.2)', color: '#22C55E', borderColor: '#22C55E' },
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Payment Method Selector */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block', mb: 0.8 }}>
            PAYMENT SETTLEMENT METHOD
          </Typography>
          <TextField
            select
            fullWidth
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#080F1C',
                borderRadius: 2.5,
                '& fieldset': { borderColor: '#263B55' },
                '&:hover fieldset': { borderColor: '#60A5FA' },
              },
            }}
          >
            {PAYMENT_METHODS.map((method) => (
              <MenuItem key={method.id} value={method.id} sx={{ color: '#F8FAFC' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                  <PaymentIcon sx={{ fontSize: 18, color: '#60A5FA' }} />
                  <Typography variant="body2">{method.label}</Typography>
                </Box>
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1.5 }}>
        <Button onClick={onClose} sx={{ color: '#94A3B8', fontWeight: 600 }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleDeposit}
          disabled={submitting || !amountStr || parseFloat(amountStr) <= 0}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <CheckCircleIcon />}
          sx={{
            bgcolor: '#22C55E',
            color: '#080F1C',
            fontWeight: 800,
            px: 3,
            py: 1.2,
            borderRadius: 2.5,
            boxShadow: '0 4px 16px rgba(34, 197, 94, 0.35)',
            '&:hover': {
              bgcolor: '#16A34A',
              boxShadow: '0 6px 22px rgba(34, 197, 94, 0.5)',
            },
          }}
        >
          {submitting ? 'Funding Wallet...' : `Confirm Deposit of ${wallet.currency} ${amountStr || '0'}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
