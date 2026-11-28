import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  Box,
  Typography,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import { budgetApi } from '../../api/budgetApi';
import { Wallet } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';

interface RegisterEmiModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  wallets: Wallet[];
}

const LOAN_TYPES = [
  'Education loan EMI',
  'Home loan EMI',
  'Personal loan EMI',
  'Vehicle loan EMI',
  'Medical loan EMI',
  'Credit card EMI',
  'Consumer durable EMI',
  'Business loan EMI',
  'Other EMI',
];

export const RegisterEmiModal: React.FC<RegisterEmiModalProps> = ({
  open,
  onClose,
  onSuccess,
  wallets,
}) => {
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(false);

  const [walletId, setWalletId] = useState('');
  const [name, setName] = useState('');
  const [loanType, setLoanType] = useState(LOAN_TYPES[0]);
  const [lenderName, setLenderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [totalLoanAmount, setTotalLoanAmount] = useState('');
  const [monthlyEmiAmount, setMonthlyEmiAmount] = useState('');
  const [interestRate, setInterestRate] = useState('8.50');
  const [totalInstallments, setTotalInstallments] = useState('12');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  });
  const [autoDebit, setAutoDebit] = useState(false);

  useEffect(() => {
    if (wallets.length > 0 && !walletId) {
      setWalletId(wallets[0].id);
    }
  }, [wallets, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletId || !name.trim() || !lenderName.trim() || !totalLoanAmount || !monthlyEmiAmount) {
      showError('Please fill in all mandatory fields');
      return;
    }

    const totalAmt = parseFloat(totalLoanAmount);
    const emiAmt = parseFloat(monthlyEmiAmount);
    const instCount = parseInt(totalInstallments, 10);
    const rate = parseFloat(interestRate);

    if (totalAmt <= 0 || emiAmt <= 0 || instCount <= 0) {
      showError('Please enter positive numerical values for loan, EMI and installments');
      return;
    }

    try {
      setLoading(true);
      const selectedWallet = wallets.find((w) => w.id === walletId);

      await budgetApi.createEmi({
        walletId,
        name: name.trim(),
        loanType,
        lenderName: lenderName.trim(),
        accountNumber: accountNumber.trim() || undefined,
        totalLoanAmount: Math.round(totalAmt * 100),
        monthlyEmiAmount: Math.round(emiAmt * 100),
        interestRate: isNaN(rate) ? 0 : rate,
        currency: selectedWallet?.currency || 'INR',
        startDate,
        endDate,
        totalInstallments: instCount,
        autoDebit,
      });

      showSuccess('Loan EMI account registered and schedule generated successfully');
      setName('');
      setLenderName('');
      setAccountNumber('');
      setTotalLoanAmount('');
      setMonthlyEmiAmount('');
      onSuccess();
      onClose();
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to register EMI account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>Register New Loan EMI Account</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {/* Wallet Selection */}
            <TextField
              select
              label="Primary Repayment Wallet *"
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

            {/* Loan Name & Lender */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Loan / EMI Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. University MS Loan"
                fullWidth
                required
              />
              <TextField
                label="Lender Bank / Institution *"
                value={lenderName}
                onChange={(e) => setLenderName(e.target.value)}
                placeholder="e.g. HDFC / SBI / Chase"
                fullWidth
                required
              />
            </Box>

            {/* Loan Type & Account Number */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                select
                label="Loan Type *"
                value={loanType}
                onChange={(e) => setLoanType(e.target.value)}
                fullWidth
              >
                {LOAN_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Loan Account Number"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="e.g. LN-8899234"
                fullWidth
              />
            </Box>

            {/* Total Loan Amount & Monthly EMI */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Total Loan Principal *"
                type="number"
                value={totalLoanAmount}
                onChange={(e) => setTotalLoanAmount(e.target.value)}
                placeholder="0.00"
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
                fullWidth
                required
              />

              <TextField
                label="Monthly EMI Amount *"
                type="number"
                value={monthlyEmiAmount}
                onChange={(e) => setMonthlyEmiAmount(e.target.value)}
                placeholder="0.00"
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
                fullWidth
                required
              />
            </Box>

            {/* Interest Rate & Total Installments */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Interest Rate (% p.a.)"
                type="number"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                inputProps={{ step: '0.1' }}
                fullWidth
              />

              <TextField
                label="Total Installments *"
                type="number"
                value={totalInstallments}
                onChange={(e) => setTotalInstallments(e.target.value)}
                inputProps={{ min: '1' }}
                fullWidth
                required
              />
            </Box>

            {/* Start & End Dates */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="First Due Date *"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                required
              />

              <TextField
                label="Maturity Date *"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                required
              />
            </Box>

            {/* Auto debit switch */}
            <FormControlLabel
              control={
                <Switch
                  checked={autoDebit}
                  onChange={(e) => setAutoDebit(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Enable Auto-Debit from Wallet on Due Date
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Installments will still require verification and will post to double-entry ledger.
                  </Typography>
                </Box>
              }
            />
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
            {loading ? 'Registering...' : 'Register Loan EMI'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
