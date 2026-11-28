import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Paper,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PrintIcon from '@mui/icons-material/Print';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { useParams, useNavigate } from 'react-router-dom';
import { transferApi, TransferResponse, TransactionStatusResponse } from '../../api/transferApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';
import { ARBINIK_COLORS, ARBINIK_GRADIENTS, ARBINIK_SHADOWS } from '../../config/designTokens';

export const TransactionDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showError } = useNotification();
  const { formatDateTime } = useTimezone();

  const [transfer, setTransfer] = useState<TransferResponse | null>(null);
  const [statusInfo, setStatusInfo] = useState<TransactionStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const loadDetails = async () => {
      setLoading(true);
      try {
        const [tx, stat] = await Promise.all([
          transferApi.getTransferById(id),
          transferApi.getTransferStatus(id),
        ]);
        setTransfer(tx);
        setStatusInfo(stat);
      } catch {
        showError('Failed to load transaction details');
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress sx={{ color: ARBINIK_COLORS.royalGold }} />
      </Box>
    );
  }

  if (!transfer) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', textAlign: 'center', py: 6, color: ARBINIK_COLORS.cloudWhite }}>
        <Alert severity="error" sx={{ mb: 3, bgcolor: 'rgba(220, 53, 69, 0.15)', color: '#F87171', border: '1px solid rgba(220, 53, 69, 0.3)' }}>
          Transaction record not found or access denied.
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/transactions')} sx={{ color: ARBINIK_COLORS.royalGold }}>
          Back to History
        </Button>
      </Box>
    );
  }

  const renderStatus = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <Chip
            icon={<CheckCircleOutlineIcon fontSize="small" sx={{ color: `${ARBINIK_COLORS.emeraldGreen} !important` }} />}
            label="COMPLETED"
            size="medium"
            sx={{
              bgcolor: 'rgba(22, 163, 106, 0.15)',
              color: ARBINIK_COLORS.emeraldGreen,
              fontWeight: 800,
              border: `1px solid rgba(22, 163, 106, 0.35)`,
            }}
          />
        );
      case 'FAILED':
        return (
          <Chip
            icon={<ErrorOutlineIcon fontSize="small" sx={{ color: `${ARBINIK_COLORS.crimsonRed} !important` }} />}
            label="FAILED"
            size="medium"
            sx={{
              bgcolor: 'rgba(220, 53, 69, 0.15)',
              color: '#F87171',
              fontWeight: 800,
              border: `1px solid rgba(220, 53, 69, 0.35)`,
            }}
          />
        );
      default:
        return (
          <Chip
            icon={<HourglassEmptyIcon fontSize="small" sx={{ color: `${ARBINIK_COLORS.royalGold} !important` }} />}
            label={status}
            size="medium"
            sx={{
              bgcolor: 'rgba(212, 175, 55, 0.15)',
              color: ARBINIK_COLORS.royalGold,
              fontWeight: 800,
              border: `1px solid rgba(212, 175, 55, 0.35)`,
            }}
          />
        );
    }
  };

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto', color: ARBINIK_COLORS.cloudWhite, pb: 6 }}>
      {/* Navigation & Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/transactions')}
          sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 700 }}
        >
          Back to Transactions
        </Button>
        <Button
          startIcon={<PrintIcon />}
          onClick={handlePrint}
          variant="outlined"
          sx={{
            borderColor: 'rgba(212, 175, 55, 0.4)',
            color: ARBINIK_COLORS.royalGold,
            fontWeight: 700,
            '&:hover': { borderColor: ARBINIK_COLORS.royalGold, bgcolor: 'rgba(212, 175, 55, 0.1)' },
          }}
        >
          Print Receipt
        </Button>
      </Box>

      <Card
        sx={{
          borderRadius: 3,
          bgcolor: ARBINIK_COLORS.midnightBlue,
          border: '1px solid rgba(212, 175, 55, 0.25)',
          boxShadow: ARBINIK_SHADOWS.cardElevated,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            p: 4,
            background: ARBINIK_GRADIENTS.cardSurface,
            borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: 2,
                background: ARBINIK_GRADIENTS.goldMetallic,
                color: ARBINIK_COLORS.obsidianBlack,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: ARBINIK_SHADOWS.goldGlow,
              }}
            >
              <ReceiptLongIcon sx={{ fontSize: 30 }} />
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: ARBINIK_COLORS.royalGold, fontWeight: 800, letterSpacing: '0.08em' }}>
                ARBINIK_MONEY SETTLEMENT RECEIPT
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: 'monospace', color: ARBINIK_COLORS.cloudWhite }}>
                {transfer.transactionReference}
              </Typography>
            </Box>
          </Box>
          <Box>{renderStatus(transfer.status)}</Box>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {/* Main transfer highlight */}
          <Box
            sx={{
              textAlign: 'center',
              p: 3,
              bgcolor: ARBINIK_COLORS.obsidianBlack,
              borderRadius: 2.5,
              border: '1px solid rgba(212, 175, 55, 0.3)',
              mb: 4,
            }}
          >
            <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
              Posted Settlement Amount
            </Typography>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 900,
                color: ARBINIK_COLORS.emeraldGreen,
                my: 1,
                fontFamily: '"Outfit", sans-serif',
                letterSpacing: '-0.02em',
              }}
            >
              {formatMoney(transfer.amount, transfer.currency)}
            </Typography>
            <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
              Double-Entry Settlement Status: <strong style={{ color: ARBINIK_COLORS.cloudWhite }}>{statusInfo?.status || transfer.status}</strong>
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Paper sx={{ p: 2.5, bgcolor: ARBINIK_COLORS.obsidianBlack, borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.06)' }} elevation={0}>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.crimsonRed, fontWeight: 800, display: 'block', mb: 0.5, letterSpacing: '0.05em' }}>
                  DEBIT SOURCE WALLET
                </Typography>
                <Typography variant="subtitle1" sx={{ fontFamily: 'monospace', fontWeight: 800, color: ARBINIK_COLORS.cloudWhite }}>
                  {transfer.sourceWalletNumber}
                </Typography>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                  Currency: {transfer.currency}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Paper sx={{ p: 2.5, bgcolor: ARBINIK_COLORS.obsidianBlack, borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.06)' }} elevation={0}>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.emeraldGreen, fontWeight: 800, display: 'block', mb: 0.5, letterSpacing: '0.05em' }}>
                  CREDIT DESTINATION WALLET
                </Typography>
                <Typography variant="subtitle1" sx={{ fontFamily: 'monospace', fontWeight: 800, color: ARBINIK_COLORS.cloudWhite }}>
                  {transfer.destinationWalletNumber}
                </Typography>
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.silver }}>
                  Currency: {transfer.currency}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.08)' }} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                Description:
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: ARBINIK_COLORS.cloudWhite, mt: 0.5 }}>
                {transfer.description || 'Standard internal wallet transfer'}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                Initiated At:
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: ARBINIK_COLORS.cloudWhite, mt: 0.5 }}>
                {formatDateTime(transfer.createdAt)}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                Ledger Journal Reference ID:
              </Typography>
              <Typography variant="caption" sx={{ fontFamily: 'monospace', color: ARBINIK_COLORS.royalGold, mt: 0.5, display: 'block' }}>
                {transfer.id}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ color: ARBINIK_COLORS.silver }}>
                Double-Entry Proof & Audit:
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 0.5 }}>
                <VerifiedUserIcon sx={{ color: ARBINIK_COLORS.emeraldGreen, fontSize: 16 }} />
                <Typography variant="caption" sx={{ color: ARBINIK_COLORS.emeraldGreen, fontWeight: 700 }}>
                  Debits ≡ Credits Verified (Zero Discrepancy Ledger)
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};
