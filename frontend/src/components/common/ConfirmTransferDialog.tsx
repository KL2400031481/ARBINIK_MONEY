import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Divider,
  CircularProgress,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SendIcon from '@mui/icons-material/Send';
import { formatMoney } from '../../api/client';

interface ConfirmTransferDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  sourceWalletNumber: string;
  destinationWalletNumber: string;
  amountMinor: number;
  currency: string;
  description?: string;
  loading: boolean;
}

export const ConfirmTransferDialog: React.FC<ConfirmTransferDialogProps> = ({
  open,
  onClose,
  onConfirm,
  sourceWalletNumber,
  destinationWalletNumber,
  amountMinor,
  currency,
  description,
  loading,
}) => {
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          bgcolor: '#142B49',
          border: '1px solid #263B55',
          p: 1,
          boxShadow: '0 25px 60px rgba(4, 15, 28, 0.75)',
          color: '#F8FAFC',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1, pt: 2, px: 2.5 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            bgcolor: 'rgba(96, 165, 250, 0.12)',
            border: '1px solid rgba(96, 165, 250, 0.3)',
            color: '#60A5FA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LockOutlinedIcon fontSize="small" />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
          Confirm Financial Transfer
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ px: 2.5, py: 1.5 }}>
        <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2 }}>
          You are authorizing an immutable double-entry ledger journal debit. Review the details below carefully:
        </Typography>

        <Box sx={{ bgcolor: '#080F1C', p: 2.5, borderRadius: 2.5, border: '1px solid #263B55', mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>
              Transfer Amount:
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#22C55E', fontFamily: '"Outfit", sans-serif' }}>
              {formatMoney(amountMinor, currency)}
            </Typography>
          </Box>

          <Divider sx={{ my: 1.5, borderColor: '#263B55' }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>
              From Wallet:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace', color: '#60A5FA' }}>
              {sourceWalletNumber}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>
              To Wallet:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'monospace', color: '#10B981' }}>
              {destinationWalletNumber}
            </Typography>
          </Box>

          {description && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                Note:
              </Typography>
              <Typography variant="body2" sx={{ color: '#F8FAFC' }}>
                {description}
              </Typography>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2.5, pt: 0 }}>
        <Button onClick={onClose} disabled={loading} sx={{ color: '#94A3B8' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
          sx={{
            bgcolor: '#60A5FA',
            color: '#080F1C',
            fontWeight: 700,
            '&:hover': {
              bgcolor: '#3B82F6',
            },
          }}
        >
          {loading ? 'Posting...' : 'Authorize Transfer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
