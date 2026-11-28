import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { walletApi, Wallet } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';

interface CreateWalletModalProps {
  open: boolean;
  onClose: () => void;
  onWalletCreated: (wallet: Wallet) => void;
  existingCurrencies: string[];
}

const SUPPORTED_CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
];

export const CreateWalletModal: React.FC<CreateWalletModalProps> = ({
  open,
  onClose,
  onWalletCreated,
  existingCurrencies,
}) => {
  const [selectedCurrency, setSelectedCurrency] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess } = useNotification();

  const availableCurrencies = SUPPORTED_CURRENCIES.filter(
    (c) => !existingCurrencies.includes(c.code)
  );

  const handleCreate = async () => {
    if (!selectedCurrency) {
      setError('Please select a currency');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const newWallet = await walletApi.createWallet({ currency: selectedCurrency });
      showSuccess(`Successfully opened new ${selectedCurrency} digital wallet`);
      onWalletCreated(newWallet);
      setSelectedCurrency('');
      onClose();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || 'Failed to create digital wallet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: '#142B49',
          border: '1px solid #263B55',
          borderRadius: 3.5,
          color: '#F8FAFC',
          boxShadow: '0 25px 60px rgba(4, 15, 28, 0.75)',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1, pt: 3, px: 3 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2.5,
            bgcolor: 'rgba(96, 165, 250, 0.12)',
            border: '1px solid rgba(96, 165, 250, 0.3)',
            color: '#60A5FA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AccountBalanceWalletIcon sx={{ fontSize: 24 }} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
          Open Digital Wallet
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2 }}>
        <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2.5 }}>
          Create a segregated multi-currency wallet backed by double-entry ledger liability sub-ledgers.
        </Typography>

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2,
              borderRadius: 2,
              bgcolor: 'rgba(244, 63, 94, 0.15)',
              color: '#FB7185',
              border: '1px solid rgba(244, 63, 94, 0.3)',
            }}
          >
            {error}
          </Alert>
        )}

        {availableCurrencies.length === 0 ? (
          <Alert
            severity="info"
            sx={{
              borderRadius: 2,
              bgcolor: 'rgba(0, 242, 152, 0.12)',
              color: '#00F298',
              border: '1px solid rgba(0, 242, 152, 0.3)',
            }}
          >
            You already hold wallets for all supported currencies (USD, INR, EUR, GBP).
          </Alert>
        ) : (
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel id="currency-select-label" sx={{ color: '#94A3B8' }}>Select Currency</InputLabel>
            <Select
              labelId="currency-select-label"
              value={selectedCurrency}
              label="Select Currency"
              onChange={(e) => setSelectedCurrency(e.target.value)}
              sx={{ bgcolor: '#080F1C', borderRadius: 2.5 }}
            >
              {availableCurrencies.map((curr) => (
                <MenuItem key={curr.code} value={curr.code}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
                    <Typography sx={{ fontWeight: 800, color: '#60A5FA', minWidth: 24 }}>{curr.symbol}</Typography>
                    <Typography sx={{ fontWeight: 600 }}>{curr.code}</Typography>
                    <Typography variant="body2" sx={{ color: '#94A3B8', ml: 'auto' }}>
                      {curr.name}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={onClose} disabled={loading} sx={{ color: '#94A3B8' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleCreate}
          disabled={loading || availableCurrencies.length === 0 || !selectedCurrency}
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          sx={{
            bgcolor: '#60A5FA',
            color: '#080F1C',
            fontWeight: 700,
            '&:hover': {
              bgcolor: '#3B82F6',
            },
          }}
        >
          {loading ? 'Creating Wallet...' : 'Confirm & Open'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
