import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  IconButton,
  Chip,
  CircularProgress,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import SendIcon from '@mui/icons-material/Send';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useNavigate } from 'react-router-dom';
import { globalPayApi, BeneficiaryDto } from '../../api/globalPayApi';
import { BeneficiaryModal } from '../../components/globalpay/BeneficiaryModal';
import { useNotification } from '../../context/NotificationContext';

export const BeneficiariesPage: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BeneficiaryDto | null>(null);
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');

  const fetchBeneficiaries = async () => {
    setLoading(true);
    try {
      const data = await globalPayApi.listBeneficiaries();
      setBeneficiaries(data);
    } catch {
      showError('Failed to fetch beneficiaries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBeneficiaries();
  }, []);

  const handleToggleFavorite = async (id: string) => {
    try {
      const updated = await globalPayApi.toggleFavoriteBeneficiary(id);
      setBeneficiaries((prev) =>
        prev.map((b) => (b.id === id ? updated : b))
      );
      showSuccess(updated.isFavorite ? 'Pinned as favorite' : 'Removed from favorites');
    } catch {
      showError('Failed to update favorite status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await globalPayApi.deleteBeneficiary(deleteTarget.id);
      setBeneficiaries((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      showSuccess(`Beneficiary "${deleteTarget.nickname}" removed successfully`);
      setDeleteTarget(null);
    } catch {
      showError('Failed to remove beneficiary');
    }
  };

  const handleSendToBeneficiary = (b: BeneficiaryDto) => {
    navigate('/global-pay/send', {
      state: { destWalletNumber: b.walletNumber },
    });
  };

  const filtered = beneficiaries.filter((b) => {
    if (currencyFilter === 'ALL') return true;
    return b.currency === currencyFilter;
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
            My Beneficiaries
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Manage saved international recipients across INR, USD, GBP, and EUR for instant one-click transfers.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Tooltip title="Refresh Beneficiaries">
            <IconButton
              onClick={fetchBeneficiaries}
              sx={{
                bgcolor: '#142B49',
                border: '1px solid #263B55',
                color: '#60A5FA',
                '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.12)' },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setAddModalOpen(true)}
            sx={{
              bgcolor: '#60A5FA',
              color: '#080F1C',
              fontWeight: 800,
              boxShadow: '0 4px 16px rgba(96, 165, 250, 0.35)',
              '&:hover': { bgcolor: '#3B82F6' },
            }}
          >
            Add Beneficiary
          </Button>
        </Box>
      </Box>

      {/* Currency Filter Chips */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3.5, flexWrap: 'wrap' }}>
        {['ALL', 'INR', 'USD', 'GBP', 'EUR'].map((c) => (
          <Chip
            key={c}
            label={c === 'ALL' ? 'All Currencies' : `${c} Wallets`}
            onClick={() => setCurrencyFilter(c)}
            sx={{
              bgcolor: currencyFilter === c ? '#60A5FA' : '#142B49',
              color: currencyFilter === c ? '#080F1C' : '#94A3B8',
              fontWeight: 700,
              border: '1px solid #263B55',
              cursor: 'pointer',
              '&:hover': { bgcolor: currencyFilter === c ? '#3B82F6' : 'rgba(96, 165, 250, 0.12)' },
            }}
          />
        ))}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#60A5FA' }} />
        </Box>
      ) : filtered.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center', bgcolor: '#142B49', border: '1px dashed #263B55', borderRadius: 4 }}>
          <PeopleAltIcon sx={{ fontSize: 48, color: '#64748B', mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', mb: 1 }}>
            No beneficiaries found
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
            Save your frequent global pay contacts for one-click cross-border transfers.
          </Typography>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setAddModalOpen(true)}
            sx={{ bgcolor: '#60A5FA', color: '#080F1C', fontWeight: 800 }}
          >
            Add First Beneficiary
          </Button>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filtered.map((b) => (
            <Grid item xs={12} sm={6} md={4} key={b.id}>
              <Card
                sx={{
                  bgcolor: '#142B49',
                  border: '1px solid #263B55',
                  borderRadius: 3.5,
                  p: 3,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)',
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-2px)', borderColor: '#60A5FA' },
                }}
              >
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#F8FAFC', lineHeight: 1.2 }}>
                        {b.nickname}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                        {b.recipientName} ({b.country})
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => handleToggleFavorite(b.id)}
                      sx={{ color: b.isFavorite ? '#F59E0B' : '#64748B' }}
                    >
                      {b.isFavorite ? <StarIcon /> : <StarBorderIcon />}
                    </IconButton>
                  </Box>

                  <Box sx={{ mb: 2.5 }}>
                    <Chip
                      label={`${b.currency} WALLET`}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(96, 165, 250, 0.12)',
                        color: '#60A5FA',
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        mb: 1,
                      }}
                    />
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#94A3B8', fontSize: '0.85rem' }}>
                      {b.walletNumber}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, borderTop: '1px solid #1F344F', pt: 2 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<SendIcon />}
                    onClick={() => handleSendToBeneficiary(b)}
                    sx={{
                      bgcolor: '#60A5FA',
                      color: '#080F1C',
                      fontWeight: 800,
                      textTransform: 'none',
                      borderRadius: 2,
                      '&:hover': { bgcolor: '#3B82F6' },
                    }}
                  >
                    Send Money
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => setDeleteTarget(b)}
                    sx={{
                      color: '#EF4444',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: 2,
                      '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)' },
                    }}
                  >
                    <DeleteOutlineIcon />
                  </IconButton>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <BeneficiaryModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSaved={() => fetchBeneficiaries()}
      />

      {/* Delete Confirmation Dialog (ISSUE 6) */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        PaperProps={{
          sx: {
            bgcolor: '#0E1D33',
            border: '1px solid #263B55',
            borderRadius: 3,
            color: '#F8FAFC',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#EF4444' }}>
          Confirm Beneficiary Removal
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: '#94A3B8' }}>
            Are you sure you want to remove <strong style={{ color: '#F8FAFC' }}>{deleteTarget?.nickname}</strong> ({deleteTarget?.walletNumber}) from your saved beneficiaries?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{ color: '#94A3B8', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            sx={{ fontWeight: 700, borderRadius: 2 }}
          >
            Confirm Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
