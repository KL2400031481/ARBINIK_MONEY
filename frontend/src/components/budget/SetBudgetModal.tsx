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
  Typography,
  CircularProgress,
  InputAdornment,
  Slider,
} from '@mui/material';
import { budgetApi, FinancialCategory, CategoryBudget } from '../../api/budgetApi';
import { useNotification } from '../../context/NotificationContext';

interface SetBudgetModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categories: FinancialCategory[];
  currentMonth: string;
  initialBudget?: CategoryBudget | null;
}

export const SetBudgetModal: React.FC<SetBudgetModalProps> = ({
  open,
  onClose,
  onSuccess,
  categories,
  currentMonth,
  initialBudget,
}) => {
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(false);

  const [categoryId, setCategoryId] = useState('');
  const [monthlyLimit, setMonthlyLimit] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(80);

  useEffect(() => {
    if (initialBudget) {
      setCategoryId(initialBudget.categoryId);
      setMonthlyLimit((initialBudget.monthlyLimit / 100).toString());
      setAlertThreshold(initialBudget.alertThresholdPercentage || 80);
    } else if (categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
      setMonthlyLimit('');
      setAlertThreshold(80);
    }
  }, [initialBudget, categories, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || !monthlyLimit) {
      showError('Please specify the monthly budget limit');
      return;
    }

    const limit = parseFloat(monthlyLimit);
    if (isNaN(limit) || limit < 0) {
      showError('Please enter a valid non-negative limit');
      return;
    }

    try {
      setLoading(true);
      await budgetApi.setBudget({
        categoryId,
        currency: 'INR',
        budgetMonth: currentMonth,
        monthlyLimit: Math.round(limit * 100),
        alertThresholdPercentage: alertThreshold,
      });

      showSuccess('Category monthly budget updated successfully');
      onSuccess();
      onClose();
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to set category budget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {initialBudget ? `Edit Budget: ${initialBudget.categoryName}` : 'Set Category Monthly Budget'}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {!initialBudget && (
              <TextField
                select
                label="Financial Category *"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                fullWidth
              >
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              label="Monthly Spending Limit (INR) *"
              type="number"
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(e.target.value)}
              placeholder="0.00"
              InputProps={{
                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
              }}
              fullWidth
              required
            />

            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Alert Threshold: {alertThreshold}% of Budget
              </Typography>
              <Slider
                value={alertThreshold}
                onChange={(_, val) => setAlertThreshold(val as number)}
                min={50}
                max={100}
                step={5}
                marks={[
                  { value: 50, label: '50%' },
                  { value: 80, label: '80%' },
                  { value: 100, label: '100%' },
                ]}
                valueLabelDisplay="auto"
              />
              <Typography variant="caption" color="text.secondary">
                You will receive a smart notification when spending reaches this threshold.
              </Typography>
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
            {loading ? 'Saving...' : 'Save Budget'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
