import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import { budgetApi } from '../../api/budgetApi';
import { Wallet } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';

interface AddInsuranceModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  wallets: Wallet[];
}

const POLICY_TYPES = [
  'Health insurance',
  'Life insurance',
  'Vehicle insurance',
  'Term insurance',
  'Travel insurance',
  'Personal accident insurance',
  'Other insurance policies',
];

const FREQUENCIES = [
  { value: 'ANNUAL', label: 'Annual (Once per year)' },
  { value: 'HALF_YEARLY', label: 'Half-Yearly (Every 6 months)' },
  { value: 'QUARTERLY', label: 'Quarterly (Every 3 months)' },
  { value: 'MONTHLY', label: 'Monthly (Every month)' },
];

export const AddInsuranceModal: React.FC<AddInsuranceModalProps> = ({
  open,
  onClose,
  onSuccess,
  wallets,
}) => {
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(false);

  const [walletId, setWalletId] = useState('');
  const [provider, setProvider] = useState('');
  const [policyName, setPolicyName] = useState('');
  const [policyNumber, setPolicyNumber] = useState('');
  const [policyType, setPolicyType] = useState(POLICY_TYPES[0]);
  const [premiumAmount, setPremiumAmount] = useState('');
  const [paymentFrequency, setPaymentFrequency] = useState('ANNUAL');
  const [coverageAmount, setCoverageAmount] = useState('');
  const [renewalDate, setRenewalDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  });
  const [expiryDate, setExpiryDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 10);
    return d.toISOString().split('T')[0];
  });

  useEffect(() => {
    if (wallets.length > 0 && !walletId) {
      setWalletId(wallets[0].id);
    }
  }, [wallets, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletId || !provider.trim() || !policyName.trim() || !policyNumber.trim() || !premiumAmount || !coverageAmount) {
      showError('Please fill in all mandatory fields');
      return;
    }

    const premium = parseFloat(premiumAmount);
    const coverage = parseFloat(coverageAmount);

    if (premium <= 0 || coverage <= 0) {
      showError('Please enter valid positive values for premium and coverage amount');
      return;
    }

    try {
      setLoading(true);
      const selectedWallet = wallets.find((w) => w.id === walletId);

      await budgetApi.createInsurancePolicy({
        walletId,
        provider: provider.trim(),
        policyName: policyName.trim(),
        policyNumber: policyNumber.trim(),
        policyType,
        premiumAmount: Math.round(premium * 100),
        currency: selectedWallet?.currency || 'INR',
        paymentFrequency,
        coverageAmount: Math.round(coverage * 100),
        renewalDate,
        expiryDate,
      });

      showSuccess('Insurance policy registered successfully');
      setProvider('');
      setPolicyName('');
      setPolicyNumber('');
      setPremiumAmount('');
      setCoverageAmount('');
      onSuccess();
      onClose();
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to register insurance policy');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>Add Insurance Policy</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {/* Wallet Selection */}
            <TextField
              select
              label="Primary Premium Debit Wallet *"
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              fullWidth
            >
              {wallets.map((w) => (
                <MenuItem key={w.id} value={w.id}>
                  {w.currency} Wallet ({w.walletNumber}) — Avail: {w.currency === 'INR' ? '₹' : '$'}
                  {(w.availableBalance / 100).toFixed(2)}
                </MenuItem>
              ))}
            </TextField>

            {/* Provider & Policy Name */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Insurance Provider *"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="e.g. Star Health / LIC / Geico"
                fullWidth
                required
              />
              <TextField
                label="Policy Name *"
                value={policyName}
                onChange={(e) => setPolicyName(e.target.value)}
                placeholder="e.g. Comprehensive Family Floater"
                fullWidth
                required
              />
            </Box>

            {/* Policy Type & Policy Number */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="Policy Type *"
                value={policyType}
                onChange={(e) => setPolicyType(e.target.value)}
                fullWidth
              >
                {POLICY_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Policy Number *"
                value={policyNumber}
                onChange={(e) => setPolicyNumber(e.target.value)}
                placeholder="e.g. POL-9923847"
                fullWidth
                required
              />
            </Box>

            {/* Premium Amount & Payment Frequency */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Premium Amount *"
                type="number"
                value={premiumAmount}
                onChange={(e) => setPremiumAmount(e.target.value)}
                placeholder="0.00"
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
                fullWidth
                required
              />

              <TextField
                select
                label="Payment Frequency *"
                value={paymentFrequency}
                onChange={(e) => setPaymentFrequency(e.target.value)}
                fullWidth
              >
                {FREQUENCIES.map((f) => (
                  <MenuItem key={f.value} value={f.value}>
                    {f.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            {/* Coverage Amount */}
            <TextField
              label="Total Coverage Sum Insured *"
              type="number"
              value={coverageAmount}
              onChange={(e) => setCoverageAmount(e.target.value)}
              placeholder="e.g. 1000000 (10 Lakhs)"
              InputProps={{
                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
              }}
              fullWidth
              required
            />

            {/* Renewal & Expiry Dates */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Upcoming Renewal Date *"
                type="date"
                value={renewalDate}
                onChange={(e) => setRenewalDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                required
              />

              <TextField
                label="Policy Expiry Date *"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                required
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={loading} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={16} />}
          >
            {loading ? 'Adding Policy...' : 'Save Insurance Policy'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
