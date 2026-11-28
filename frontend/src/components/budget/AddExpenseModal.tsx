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
  Checkbox,
  Box,
  Typography,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import { budgetApi, FinancialCategory, FinancialSubcategory } from '../../api/budgetApi';
import { Wallet, walletApi } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';

interface AddExpenseModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categories: FinancialCategory[];
  wallets: Wallet[];
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  open,
  onClose,
  onSuccess,
  categories,
  wallets,
}) => {
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(false);

  const [walletId, setWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [deductFromWallet, setDeductFromWallet] = useState(true);
  const [receiptReference, setReceiptReference] = useState('');

  useEffect(() => {
    if (wallets.length > 0 && !walletId) {
      setWalletId(wallets[0].id);
    }
    if (categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
    }
  }, [wallets, categories, open]);

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const subcategories: FinancialSubcategory[] = selectedCategory?.subcategories || [];

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCategoryId(e.target.value);
    setSubcategoryId('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletId || !categoryId || !amount || !description.trim()) {
      showError('Please fill in all required fields');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      showError('Please enter a valid positive amount');
      return;
    }

    try {
      setLoading(true);
      const minorAmount = Math.round(numAmount * 100);
      const selectedWallet = wallets.find((w) => w.id === walletId);

      await budgetApi.createExpense({
        walletId,
        categoryId,
        subcategoryId: subcategoryId || undefined,
        amount: minorAmount,
        currency: selectedWallet?.currency || 'INR',
        expenseDate,
        description: description.trim(),
        merchantName: merchantName.trim() || undefined,
        deductFromWallet,
        receiptReference: receiptReference.trim() || undefined,
      });

      showSuccess('Expense recorded successfully');
      setAmount('');
      setDescription('');
      setMerchantName('');
      setReceiptReference('');
      onSuccess();
      onClose();
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to record expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Record New Financial Expense
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {/* Wallet Selector */}
            <TextField
              select
              label="Source Wallet *"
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

            {/* Category Selector */}
            <TextField
              select
              label="Financial Category *"
              value={categoryId}
              onChange={handleCategoryChange}
              fullWidth
            >
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name} ({c.type})
                </MenuItem>
              ))}
            </TextField>

            {/* Subcategory Selector */}
            {subcategories.length > 0 && (
              <TextField
                select
                label="Subcategory (Optional)"
                value={subcategoryId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                fullWidth
              >
                <MenuItem value="">-- None / General --</MenuItem>
                {subcategories.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {/* Amount & Date */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Amount *"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                inputProps={{ step: '0.01', min: '0' }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      {wallets.find((w) => w.id === walletId)?.currency === 'USD' ? '$' : '₹'}
                    </InputAdornment>
                  ),
                }}
                fullWidth
                required
              />

              <TextField
                label="Expense Date *"
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                required
              />
            </Box>

            {/* Description */}
            <TextField
              label="Description *"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Tuition fee semester 1 / Grocery shopping"
              fullWidth
              required
            />

            {/* Merchant / Payee & Receipt */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Merchant / Payee Name"
                value={merchantName}
                onChange={(e) => setMerchantName(e.target.value)}
                placeholder="e.g. Stanford / Apollo / Amazon"
                fullWidth
              />

              <TextField
                label="Receipt / Bill No."
                value={receiptReference}
                onChange={(e) => setReceiptReference(e.target.value)}
                placeholder="e.g. INV-98745"
                fullWidth
              />
            </Box>

            {/* Deduct from wallet checkbox */}
            <FormControlLabel
              control={
                <Checkbox
                  checked={deductFromWallet}
                  onChange={(e) => setDeductFromWallet(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Debit source wallet and post to authoritative double-entry ledger
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Uncheck only if this is an external payment record without wallet debit.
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
            {loading ? 'Recording...' : 'Record Expense'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
