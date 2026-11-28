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
  FormControlLabel,
  Checkbox,
  CircularProgress,
  Alert,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { globalPayApi, BeneficiaryDto, RecipientLookupResponse } from '../../api/globalPayApi';
import { useNotification } from '../../context/NotificationContext';

interface BeneficiaryModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (beneficiary: BeneficiaryDto) => void;
}

export const BeneficiaryModal: React.FC<BeneficiaryModalProps> = ({
  open,
  onClose,
  onSaved,
}) => {
  const { showSuccess, showError } = useNotification();
  const [nickname, setNickname] = useState('');
  const [walletNumber, setWalletNumber] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [validating, setValidating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifiedRecipient, setVerifiedRecipient] = useState<RecipientLookupResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleValidateWallet = async () => {
    if (!walletNumber.trim()) return;
    setValidating(true);
    setErrorMsg(null);
    setVerifiedRecipient(null);
    try {
      const recipient = await globalPayApi.lookupRecipient(walletNumber.trim());
      setVerifiedRecipient(recipient);
      if (!nickname.trim()) {
        setNickname(recipient.recipientName);
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Wallet not found or invalid');
    } finally {
      setValidating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletNumber.trim() || !nickname.trim()) {
      setErrorMsg('Nickname and wallet number are required.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      const saved = await globalPayApi.addBeneficiary({
        nickname: nickname.trim(),
        walletNumber: walletNumber.trim(),
        isFavorite,
      });
      showSuccess(`Beneficiary "${saved.nickname}" added successfully!`);
      onSaved(saved);
      onClose();
      // Reset
      setNickname('');
      setWalletNumber('');
      setIsFavorite(false);
      setVerifiedRecipient(null);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(axiosErr.response?.data?.message || 'Failed to save beneficiary');
    } finally {
      setSaving(false);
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
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.2, borderBottom: '1px solid #263B55' }}>
          <PersonAddIcon sx={{ color: '#60A5FA' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#F8FAFC' }}>
            Add Global Beneficiary
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ py: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {errorMsg && (
            <Alert severity="error" sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#F87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
              {errorMsg}
            </Alert>
          )}

          <Box>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 0.8 }}>
              RECIPIENT WALLET NUMBER
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="e.g. ARB-W-USD-TEST001"
                value={walletNumber}
                onChange={(e) => {
                  setWalletNumber(e.target.value.toUpperCase());
                  setVerifiedRecipient(null);
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    fontFamily: 'monospace',
                    '& fieldset': { borderColor: '#263B55' },
                    '&:hover fieldset': { borderColor: '#60A5FA' },
                    '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                  },
                }}
              />
              <Button
                variant="outlined"
                onClick={handleValidateWallet}
                disabled={validating || !walletNumber.trim()}
                sx={{
                  whiteSpace: 'nowrap',
                  borderColor: '#263B55',
                  color: '#60A5FA',
                  '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.08)' },
                }}
              >
                {validating ? <CircularProgress size={20} sx={{ color: '#60A5FA' }} /> : 'Verify'}
              </Button>
            </Box>
          </Box>

          {verifiedRecipient && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: 'rgba(34, 197, 94, 0.08)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <CheckCircleIcon sx={{ color: '#22C55E' }} />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  {verifiedRecipient.recipientName}
                </Typography>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                  Currency: {verifiedRecipient.currency} • Country: {verifiedRecipient.country} • Status: {verifiedRecipient.status}
                </Typography>
              </Box>
            </Box>
          )}

          <Box>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 0.8 }}>
              BENEFICIARY NICKNAME
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. Jonathan NYC Client or Rajesh India Vendor"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#080F1C',
                  color: '#F8FAFC',
                  '& fieldset': { borderColor: '#263B55' },
                  '&:hover fieldset': { borderColor: '#60A5FA' },
                  '&.Mui-focused fieldset': { borderColor: '#60A5FA' },
                },
              }}
            />
          </Box>

          <FormControlLabel
            control={
              <Checkbox
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
                sx={{
                  color: '#263B55',
                  '&.Mui-checked': { color: '#F59E0B' },
                }}
              />
            }
            label={
              <Typography variant="body2" sx={{ color: '#F8FAFC' }}>
                Mark as Favorite (Pins to top for quick transfers)
              </Typography>
            }
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #263B55' }}>
          <Button onClick={onClose} sx={{ color: '#94A3B8' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving || !walletNumber.trim() || !nickname.trim()}
            sx={{
              bgcolor: '#60A5FA',
              color: '#080F1C',
              fontWeight: 700,
              '&:hover': { bgcolor: '#3B82F6' },
            }}
          >
            {saving ? <CircularProgress size={20} sx={{ color: '#080F1C' }} /> : 'Save Beneficiary'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
