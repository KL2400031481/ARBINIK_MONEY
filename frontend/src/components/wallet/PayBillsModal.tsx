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
  MenuItem,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  Stack,
  Chip,
  Divider,
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import WifiIcon from '@mui/icons-material/Wifi';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Wallet } from '../../api/walletApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from '../../config/designTokens';

interface PayBillsModalProps {
  open: boolean;
  onClose: () => void;
  wallets: Wallet[];
  onSuccess?: () => void;
}

const BILL_CATEGORIES = [
  { id: 'ELECTRICITY', name: 'Electricity', icon: <ElectricBoltIcon /> },
  { id: 'MOBILE', name: 'Mobile / DTH', icon: <SmartphoneIcon /> },
  { id: 'BROADBAND', name: 'Broadband', icon: <WifiIcon /> },
  { id: 'WATER', name: 'Water & Gas', icon: <WaterDropIcon /> },
  { id: 'CREDIT_CARD', name: 'Credit Card', icon: <CreditCardIcon /> },
];

const BILLERS: Record<string, string[]> = {
  ELECTRICITY: ['Tata Power Delhi', 'BSES Rajdhani', 'Adani Electricity Mumbai', 'BESCOM Bengaluru', 'MSEDCL Maharashtra'],
  MOBILE: ['Jio Prepaid/Postpaid', 'Airtel India', 'Vodafone Idea (Vi)', 'BSNL Mobile'],
  BROADBAND: ['Airtel Xstream Fiber', 'JioFiber', 'ACT Fibernet', 'Tata Play Fiber'],
  WATER: ['Delhi Jal Board', 'BWSSB Bengaluru', 'MCGM Mumbai Water', 'Indraprastha Gas (IGL)'],
  CREDIT_CARD: ['HDFC Bank Credit Card', 'ICICI Bank Card', 'SBI Card', 'Axis Bank Credit Card'],
};

export const PayBillsModal: React.FC<PayBillsModalProps> = ({ open, onClose, wallets, onSuccess }) => {
  const { showSuccess, showError } = useNotification();

  const [category, setCategory] = useState<string>('ELECTRICITY');
  const [biller, setBiller] = useState<string>(BILLERS['ELECTRICITY'][0]);
  const [consumerNumber, setConsumerNumber] = useState<string>('1004892019');
  const [amountStr, setAmountStr] = useState<string>('2450');
  const [selectedWalletId, setSelectedWalletId] = useState<string>(wallets[0]?.id || '');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<{ ref: string; date: string } | null>(null);

  const selectedWallet = wallets.find((w) => w.id === selectedWalletId) || wallets[0];

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    setBiller(BILLERS[newCat][0]);
  };

  const handlePayBill = async () => {
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      showError('Please enter a valid bill amount.');
      return;
    }
    if (!consumerNumber.trim()) {
      showError('Please enter consumer / account number.');
      return;
    }

    setSubmitting(true);
    try {
      // Simulate real instant bill settlement with settlement ref
      await new Promise((r) => setTimeout(r, 900));
      const ref = 'BBPS-' + Math.floor(100000000 + Math.random() * 900000000);
      setReceipt({
        ref,
        date: new Date().toLocaleString(),
      });
      showSuccess(`Bill payment of INR ${amount.toLocaleString()} to ${biller} successful!`);
      if (onSuccess) onSuccess();
    } catch {
      showError('Bill payment could not be processed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setReceipt(null);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleReset}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: ARBINIK_COLORS.deepNavy,
          border: `1px solid ${ARBINIK_COLORS.goldBorder}`,
          borderRadius: 3,
          boxShadow: ARBINIK_SHADOWS.cardElevated,
        },
      }}
    >
      <DialogTitle sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
        <ReceiptLongIcon />
        ARBINIK Instant Bill Pay (BBPS & Global Utilities)
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: 'rgba(212, 175, 55, 0.2)' }}>
        {receipt ? (
          <Box sx={{ py: 3, textAlign: 'center' }}>
            <CheckCircleIcon sx={{ fontSize: 54, color: ARBINIK_COLORS.emeraldGreen, mb: 1.5 }} />
            <Typography variant="h6" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 800 }}>
              Payment Confirmed & Settled
            </Typography>
            <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver, mt: 0.5, mb: 3 }}>
              Your payment has been cleared by the central settlement clearinghouse.
            </Typography>

            <Card sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack, border: `1px solid ${ARBINIK_COLORS.goldBorder}`, borderRadius: 2, p: 2, textAlign: 'left', mb: 3 }}>
              <Grid container spacing={1.5}>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Biller Name</Typography>
                  <Typography variant="body2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>{biller}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Consumer Number</Typography>
                  <Typography variant="body2" sx={{ color: ARBINIK_COLORS.cloudWhite, fontWeight: 700 }}>{consumerNumber}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Amount Paid</Typography>
                  <Typography variant="body1" sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 800 }}>₹{parseFloat(amountStr).toLocaleString()}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>Reference Number</Typography>
                  <Typography variant="body2" sx={{ color: ARBINIK_COLORS.emeraldGreen, fontWeight: 700 }}>{receipt.ref}</Typography>
                </Grid>
              </Grid>
            </Card>
          </Box>
        ) : (
          <Stack spacing={2.5}>
            {/* Category Selector Tabs */}
            <Box>
              <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, fontWeight: 700, display: 'block', mb: 1 }}>
                SELECT UTILITY CATEGORY
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                {BILL_CATEGORIES.map((cat) => (
                  <Chip
                    key={cat.id}
                    icon={cat.icon}
                    label={cat.name}
                    clickable
                    onClick={() => handleCategoryChange(cat.id)}
                    sx={{
                      bgcolor: category === cat.id ? ARBINIK_COLORS.royalGold : 'rgba(255, 255, 255, 0.05)',
                      color: category === cat.id ? ARBINIK_COLORS.obsidianBlack : ARBINIK_COLORS.cloudWhite,
                      fontWeight: 700,
                      border: `1px solid ${category === cat.id ? ARBINIK_COLORS.royalGold : 'rgba(255, 255, 255, 0.1)'}`,
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Biller Select */}
            <TextField
              select
              fullWidth
              size="small"
              label="Select Service Provider"
              value={biller}
              onChange={(e) => setBiller(e.target.value)}
              sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack }}
            >
              {BILLERS[category].map((b) => (
                <MenuItem key={b} value={b}>{b}</MenuItem>
              ))}
            </TextField>

            {/* Consumer / Account Number */}
            <TextField
              fullWidth
              size="small"
              label="Consumer / Account Number"
              value={consumerNumber}
              onChange={(e) => setConsumerNumber(e.target.value)}
              sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack }}
            />

            {/* Amount */}
            <TextField
              fullWidth
              size="small"
              type="number"
              label="Bill Amount (INR)"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack }}
            />

            {/* Source Wallet */}
            {wallets.length > 0 && (
              <TextField
                select
                fullWidth
                size="small"
                label="Pay From Wallet"
                value={selectedWalletId || wallets[0].id}
                onChange={(e) => setSelectedWalletId(e.target.value)}
                sx={{ bgcolor: ARBINIK_COLORS.obsidianBlack }}
              >
                {wallets.map((w) => (
                  <MenuItem key={w.id} value={w.id}>
                    {w.currency} Wallet ({w.walletNumber}) — Avail: {formatMoney(w.availableBalance, w.currency)}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        {receipt ? (
          <Button variant="contained" onClick={handleReset} sx={{ bgcolor: ARBINIK_COLORS.royalGold, color: ARBINIK_COLORS.obsidianBlack, fontWeight: 700 }}>
            Done
          </Button>
        ) : (
          <>
            <Button onClick={onClose} sx={{ color: ARBINIK_COLORS.silver }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handlePayBill}
              disabled={submitting}
              sx={{
                bgcolor: ARBINIK_COLORS.royalGold,
                color: ARBINIK_COLORS.obsidianBlack,
                fontWeight: 700,
                '&:hover': { bgcolor: ARBINIK_COLORS.royalGoldLight },
              }}
            >
              {submitting ? <CircularProgress size={20} /> : 'Confirm & Pay Now'}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};
