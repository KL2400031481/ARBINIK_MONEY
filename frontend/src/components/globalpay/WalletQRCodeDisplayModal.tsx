import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  Chip,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { QRCodeSVG } from 'qrcode.react';
import { Wallet } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';

interface WalletQRCodeDisplayModalProps {
  open: boolean;
  onClose: () => void;
  wallet: Wallet | null;
}

export const WalletQRCodeDisplayModal: React.FC<WalletQRCodeDisplayModalProps> = ({
  open,
  onClose,
  wallet,
}) => {
  const { showSuccess } = useNotification();

  if (!wallet) return null;

  const qrPayload = JSON.stringify({
    type: 'ARBINIK_WALLET_PAY',
    version: '1.0',
    walletNumber: wallet.walletNumber,
    currency: wallet.currency,
  });

  const handleCopyWalletNumber = () => {
    navigator.clipboard.writeText(wallet.walletNumber);
    showSuccess(`Wallet ID ${wallet.walletNumber} copied`);
  };

  const handleCopyQRPayload = () => {
    navigator.clipboard.writeText(qrPayload);
    showSuccess('QR Payload copied to clipboard');
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: '#0E1D33',
          border: '1px solid #263B55',
          borderRadius: 3.5,
          color: '#F8FAFC',
          textAlign: 'center',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #263B55' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <QrCode2Icon sx={{ color: '#60A5FA' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#F8FAFC' }}>
            Receive Global Pay
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: '#94A3B8' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <Typography variant="caption" sx={{ color: '#94A3B8' }}>
          Share this QR code with any ARBINIK sender. Cross-currency transfers will convert automatically.
        </Typography>

        <Box
          sx={{
            p: 2.5,
            bgcolor: '#FFFFFF',
            borderRadius: 3,
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)',
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <QRCodeSVG value={qrPayload} size={200} level="H" includeMargin />
        </Box>

        <Box sx={{ width: '100%' }}>
          <Chip
            label={`${wallet.currency} WALLET`}
            size="small"
            sx={{
              bgcolor: 'rgba(96, 165, 250, 0.12)',
              color: '#60A5FA',
              fontWeight: 700,
              mb: 1,
            }}
          />
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              bgcolor: '#080F1C',
              p: 1.2,
              borderRadius: 2,
              border: '1px solid #263B55',
            }}
          >
            <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#F8FAFC' }}>
              {wallet.walletNumber}
            </Typography>
            <Tooltip title="Copy Wallet ID">
              <IconButton size="small" onClick={handleCopyWalletNumber} sx={{ color: '#60A5FA' }}>
                <ContentCopyIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #263B55', justifyContent: 'space-between' }}>
        <Button
          size="small"
          onClick={handleCopyQRPayload}
          sx={{ color: '#94A3B8', textTransform: 'none' }}
        >
          Copy Raw Payload
        </Button>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            bgcolor: '#60A5FA',
            color: '#080F1C',
            fontWeight: 700,
            '&:hover': { bgcolor: '#3B82F6' },
          }}
        >
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};
