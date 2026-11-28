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
  CircularProgress,
  Alert,
  IconButton,
  Chip,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { globalPayApi, QRResolveResponse } from '../../api/globalPayApi';

interface QRCodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  onWalletResolved: (resolved: QRResolveResponse) => void;
}

export const QRCodeScannerModal: React.FC<QRCodeScannerModalProps> = ({
  open,
  onClose,
  onWalletResolved,
}) => {
  const [payloadInput, setPayloadInput] = useState('');
  const [resolving, setResolving] = useState(false);
  const [resolvedResult, setResolvedResult] = useState<QRResolveResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleResolve = async (payloadToTest?: string) => {
    const raw = (payloadToTest || payloadInput).trim();
    if (!raw) {
      setErrorMsg('Please enter or paste a QR code string or wallet ID.');
      return;
    }

    setResolving(true);
    setErrorMsg(null);
    setResolvedResult(null);

    try {
      const result = await globalPayApi.resolveQR(raw);
      if (result.valid) {
        setResolvedResult(result);
      } else {
        setErrorMsg(result.errorMessage || 'Invalid or unrecognized QR code');
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Failed to resolve QR payload');
    } finally {
      setResolving(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setPayloadInput(text);
      handleResolve(text);
    } catch {
      setErrorMsg('Clipboard access not granted or empty.');
    }
  };

  const handleConfirm = () => {
    if (resolvedResult) {
      onWalletResolved(resolvedResult);
      onClose();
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
          bgcolor: '#0E1D33',
          border: '1px solid #263B55',
          borderRadius: 3.5,
          color: '#F8FAFC',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #263B55' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <QrCodeScannerIcon sx={{ color: '#10B981', fontSize: 24 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#F8FAFC' }}>
            Scan & Resolve Payment QR
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: '#94A3B8' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Typography variant="body2" sx={{ color: '#94A3B8' }}>
          Paste or enter an ARBINIK wallet payment QR code string, JSON token, or wallet identifier to automatically resolve verified recipient details.
        </Typography>

        {errorMsg && (
          <Alert severity="error" sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#F87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            {errorMsg}
          </Alert>
        )}

        <Box sx={{ position: 'relative' }}>
          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder='Paste QR string, e.g.: {"type":"ARBINIK_WALLET_PAY","walletNumber":"ARB-W-USD-TEST001"} or ARB-W-USD-TEST001'
            value={payloadInput}
            onChange={(e) => {
              setPayloadInput(e.target.value);
              setResolvedResult(null);
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#080F1C',
                color: '#F8FAFC',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                '& fieldset': { borderColor: '#263B55' },
                '&:hover fieldset': { borderColor: '#10B981' },
                '&.Mui-focused fieldset': { borderColor: '#10B981' },
              },
            }}
          />
          <Button
            size="small"
            startIcon={<ContentPasteIcon sx={{ fontSize: 14 }} />}
            onClick={handlePaste}
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              bgcolor: 'rgba(16, 185, 129, 0.12)',
              color: '#10B981',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              textTransform: 'none',
              fontSize: '0.72rem',
              fontWeight: 600,
              '&:hover': { bgcolor: 'rgba(16, 185, 129, 0.22)' },
            }}
          >
            Paste Clipboard
          </Button>
        </Box>

        {/* Quick test buttons for easy dev testing */}
        <Box>
          <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 1 }}>
            QUICK DEV TEST RECIPIENTS:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Chip
              label="🇺🇸 USD Test 1 (Miller)"
              size="small"
              onClick={() => {
                setPayloadInput('ARB-W-USD-TEST001');
                handleResolve('ARB-W-USD-TEST001');
              }}
              sx={{ bgcolor: 'rgba(16, 185, 129, 0.1)', color: '#10B981', cursor: 'pointer', border: '1px solid rgba(16, 185, 129, 0.3)' }}
            />
            <Chip
              label="🇬🇧 GBP Test 1 (Smith)"
              size="small"
              onClick={() => {
                setPayloadInput('ARB-W-GBP-TEST001');
                handleResolve('ARB-W-GBP-TEST001');
              }}
              sx={{ bgcolor: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', cursor: 'pointer', border: '1px solid rgba(245, 158, 11, 0.3)' }}
            />
            <Chip
              label="🇪🇺 EUR Test 1 (Dubois)"
              size="small"
              onClick={() => {
                setPayloadInput('ARB-W-EUR-TEST001');
                handleResolve('ARB-W-EUR-TEST001');
              }}
              sx={{ bgcolor: 'rgba(167, 139, 250, 0.1)', color: '#A78BFA', cursor: 'pointer', border: '1px solid rgba(167, 139, 250, 0.3)' }}
            />
            <Chip
              label="🇮🇳 INR Test 1 (Sharma)"
              size="small"
              onClick={() => {
                setPayloadInput('ARB-W-INR-TEST001');
                handleResolve('ARB-W-INR-TEST001');
              }}
              sx={{ bgcolor: 'rgba(96, 165, 250, 0.1)', color: '#60A5FA', cursor: 'pointer', border: '1px solid rgba(96, 165, 250, 0.3)' }}
            />
          </Box>
        </Box>

        {resolvedResult && (
          <Box
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              bgcolor: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <CheckCircleIcon sx={{ color: '#10B981', fontSize: 32 }} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                {resolvedResult.recipientName}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#60A5FA' }}>
                {resolvedResult.walletNumber}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block' }}>
                Currency: {resolvedResult.currency} • Country: {resolvedResult.country} • Status: {resolvedResult.status}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #263B55', justifyContent: 'space-between' }}>
        <Button onClick={onClose} sx={{ color: '#94A3B8' }}>
          Cancel
        </Button>

        {resolvedResult ? (
          <Button
            variant="contained"
            onClick={handleConfirm}
            sx={{
              bgcolor: '#10B981',
              color: '#080F1C',
              fontWeight: 700,
              '&:hover': { bgcolor: '#059669' },
            }}
          >
            Use This Recipient
          </Button>
        ) : (
          <Button
            variant="contained"
            disabled={resolving || !payloadInput.trim()}
            onClick={() => handleResolve()}
            sx={{
              bgcolor: '#60A5FA',
              color: '#080F1C',
              fontWeight: 700,
              '&:hover': { bgcolor: '#3B82F6' },
            }}
          >
            {resolving ? <CircularProgress size={20} sx={{ color: '#080F1C' }} /> : 'Resolve QR'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
