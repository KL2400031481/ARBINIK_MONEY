import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  Tooltip,
  Chip,
  TextField,
  InputAdornment,
} from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import CheckIcon from '@mui/icons-material/Check';
import ShareIcon from '@mui/icons-material/Share';
import { Wallet } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';

interface ReceiveMoneyModalProps {
  open: boolean;
  onClose: () => void;
  wallet: Wallet | null;
}

export const ReceiveMoneyModal: React.FC<ReceiveMoneyModalProps> = ({ open, onClose, wallet }) => {
  const { showSuccess } = useNotification();
  const [copied, setCopied] = useState(false);
  const [requestedAmount, setRequestedAmount] = useState('');

  if (!wallet) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(wallet.walletNumber);
    setCopied(true);
    showSuccess(`Wallet address ${wallet.walletNumber} copied to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `ARBINIK_MONEY ${wallet.currency} Wallet`,
        text: `Send ${wallet.currency} to my ARBINIK wallet: ${wallet.walletNumber}`,
      }).catch(() => {});
    } else {
      copyToClipboard();
    }
  };

  // Structured QR Payload containing wallet details and optional amount
  const qrPayload = JSON.stringify({
    platform: 'ARBINIK_MONEY',
    walletNumber: wallet.walletNumber,
    currency: wallet.currency,
    amount: requestedAmount ? parseFloat(requestedAmount) : undefined,
    timestamp: new Date().toISOString(),
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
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
              width: 42,
              height: 42,
              borderRadius: 2.5,
              bgcolor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <QrCode2Icon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', lineHeight: 1.1 }}>
              Receive {wallet.currency}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              Instant Settlement QR Scanner
            </Typography>
          </Box>
        </Box>

        <Chip
          label={wallet.currency}
          size="small"
          sx={{
            bgcolor: 'rgba(16, 185, 129, 0.12)',
            color: '#10B981',
            fontWeight: 800,
            border: '1px solid rgba(16, 185, 129, 0.3)',
          }}
        />
      </DialogTitle>

      <DialogContent sx={{ textAlign: 'center', py: 2, px: 3 }}>
        <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2.5, fontSize: '0.875rem' }}>
          Scan this QR code from any ARBINIK app or share your wallet address below:
        </Typography>

        {/* Upgraded High-Visibility QR Scanner Frame (240px) */}
        <Box
          sx={{
            display: 'inline-block',
            p: 2.5,
            bgcolor: '#FFFFFF',
            borderRadius: 4,
            border: '3px solid #10B981',
            boxShadow: '0 8px 32px rgba(4, 15, 28, 0.45), 0 0 20px rgba(16, 185, 129, 0.25)',
            mb: 2.5,
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 12px 36px rgba(16, 185, 129, 0.35)',
              transform: 'scale(1.02)',
            },
          }}
        >
          <QRCodeSVG
            value={qrPayload}
            size={240}
            level="H"
            includeMargin={false}
            fgColor="#080F1C"
            bgColor="#FFFFFF"
          />
        </Box>

        {/* Optional Amount Request Input */}
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Request Specific Amount (Optional)"
            type="number"
            value={requestedAmount}
            onChange={(e) => setRequestedAmount(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Typography sx={{ color: '#10B981', fontWeight: 700 }}>{wallet.currency}</Typography>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#080F1C',
                borderRadius: 2.5,
              },
            }}
          />
        </Box>

        {/* Wallet Address Bar with One-Click Copy */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: '#080F1C',
            p: 1.5,
            px: 2,
            borderRadius: 3,
            border: '1px solid #263B55',
            mb: 2,
          }}
        >
          <Box sx={{ textAlign: 'left', minWidth: 0 }}>
            <Typography variant="caption" sx={{ color: '#60A5FA', fontWeight: 700, letterSpacing: '0.06em', display: 'block' }}>
              WALLET NUMBER
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{
                fontFamily: 'monospace',
                fontWeight: 800,
                color: '#F8FAFC',
                letterSpacing: '0.05em',
                fontSize: '1rem',
              }}
            >
              {wallet.walletNumber}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Share Address">
              <IconButton
                size="small"
                onClick={handleShare}
                sx={{
                  color: '#FB7185',
                  bgcolor: 'rgba(251, 113, 133, 0.1)',
                  '&:hover': { bgcolor: 'rgba(251, 113, 133, 0.25)' },
                }}
              >
                <ShareIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title={copied ? 'Copied!' : 'Copy to Clipboard'}>
              <IconButton
                size="small"
                onClick={copyToClipboard}
                sx={{
                  color: copied ? '#00F298' : '#FB7185',
                  bgcolor: copied ? 'rgba(0, 242, 152, 0.15)' : 'rgba(251, 113, 133, 0.1)',
                  border: `1px solid ${copied ? '#00F298' : 'rgba(251, 113, 133, 0.3)'}`,
                  '&:hover': { bgcolor: 'rgba(251, 113, 133, 0.25)' },
                }}
              >
                {copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontSize: '0.75rem' }}>
          * Authoritative double-entry ledger settlement: incoming transfers automatically credit this wallet's sub-ledger liability pool.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 2.5, pt: 0, justifyContent: 'center' }}>
        <Button
          fullWidth
          variant="contained"
          onClick={onClose}
          sx={{
            py: 1.2,
            background: 'linear-gradient(135deg, #FB7185 0%, #F59E0B 100%)',
            color: '#080C14',
            fontWeight: 800,
            borderRadius: 3,
            '&:hover': {
              background: 'linear-gradient(135deg, #F43F5E 0%, #D97706 100%)',
              boxShadow: '0 0 20px rgba(251, 113, 133, 0.4)',
            },
          }}
        >
          Close Scanner
        </Button>
      </DialogActions>
    </Dialog>
  );
};
