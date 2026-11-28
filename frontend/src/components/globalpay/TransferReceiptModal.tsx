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
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import { GlobalTransferResponse } from '../../api/globalPayApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';

interface TransferReceiptModalProps {
  open: boolean;
  onClose: () => void;
  transfer: GlobalTransferResponse | null;
}

export const TransferReceiptModal: React.FC<TransferReceiptModalProps> = ({
  open,
  onClose,
  transfer,
}) => {
  const { showSuccess } = useNotification();
  const { formatDateTime, formatReceiptDateTime } = useTimezone();

  if (!transfer) return null;

  const handleCopyReceipt = () => {
    const text = `ARBINIK GLOBAL PAY OFFICIAL RECEIPT\n` +
      `Receipt No: ${transfer.receiptNumber}\n` +
      `Reference: ${transfer.transactionReference}\n` +
      `Date: ${formatReceiptDateTime(transfer.createdAt)}\n` +
      `Sender: ${transfer.senderName} (${transfer.sourceWalletNumber})\n` +
      `Sent Amount: ${formatMoney(transfer.sourceAmount, transfer.sourceWalletCurrency)}\n` +
      `Recipient: ${transfer.recipientName} (${transfer.destinationWalletNumber}, ${transfer.recipientCountry})\n` +
      `Received Amount: ${formatMoney(transfer.destinationAmount, transfer.destinationWalletCurrency)}\n` +
      `Exchange Rate: ${transfer.exchangeRate ? transfer.exchangeRate.toString() : '1:1'}\n` +
      `Status: ${transfer.status}\n` +
      `Journal: ${transfer.journalNumber}`;

    navigator.clipboard.writeText(text);
    showSuccess('Receipt details copied to clipboard');
  };

  const handlePrint = () => {
    window.print();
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
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1, borderBottom: '1px solid #263B55' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <VerifiedUserIcon sx={{ color: '#22C55E', fontSize: 24 }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', color: '#F8FAFC' }}>
              Official Transfer Receipt
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              ARBINIK Global Pay Universal Settlement
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: '#94A3B8', '&:hover': { color: '#F8FAFC' } }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 3 }}>
        {/* Status Badge & Receipt Number */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="caption" sx={{ color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              RECEIPT NUMBER
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, fontFamily: 'monospace', color: '#60A5FA' }}>
              {transfer.receiptNumber}
            </Typography>
          </Box>
          <Chip
            icon={<CheckCircleOutlineIcon sx={{ color: '#22C55E !important', fontSize: '16px !important' }} />}
            label="SETTLED & COMPLETED"
            sx={{
              bgcolor: 'rgba(34, 197, 94, 0.12)',
              color: '#22C55E',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              fontWeight: 700,
              fontSize: '0.75rem',
            }}
          />
        </Box>

        {/* Amount Transfer Summary Banner */}
        <Box
          sx={{
            p: 2.5,
            borderRadius: 2.5,
            bgcolor: '#080F1C',
            border: '1px solid #263B55',
            mb: 3,
            textAlign: 'center',
          }}
        >
          <Typography variant="caption" sx={{ color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            AMOUNT TRANSFERRED
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', my: 0.5, fontFamily: '"Outfit", sans-serif' }}>
            {formatMoney(transfer.sourceAmount, transfer.sourceWalletCurrency)}
          </Typography>
          {transfer.crossCurrency && (
            <Typography variant="body2" sx={{ color: '#10B981', fontWeight: 600 }}>
              Recipient Received: {formatMoney(transfer.destinationAmount, transfer.destinationWalletCurrency)}
            </Typography>
          )}
        </Box>

        {/* Details Grid */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.6 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Transaction Reference</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace', color: '#F8FAFC' }}>
              {transfer.transactionReference}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Timestamp</Typography>
            <Typography variant="body2" sx={{ fontWeight: 500, color: '#F8FAFC' }}>
              {formatDateTime(transfer.createdAt)}
            </Typography>
          </Box>

          <Divider sx={{ borderColor: '#1F344F' }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Sender Name</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#F8FAFC' }}>
              {transfer.senderName}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Source Wallet</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#60A5FA' }}>
              {transfer.sourceWalletNumber} ({transfer.sourceWalletCurrency})
            </Typography>
          </Box>

          <Divider sx={{ borderColor: '#1F344F' }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Recipient Name</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#F8FAFC' }}>
              {transfer.recipientName} ({transfer.recipientCountry})
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Destination Wallet</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#10B981' }}>
              {transfer.destinationWalletNumber} ({transfer.destinationWalletCurrency})
            </Typography>
          </Box>

          {transfer.crossCurrency && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Exchange Rate</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#F59E0B' }}>
                1 {transfer.sourceWalletCurrency} = {transfer.exchangeRate} {transfer.destinationWalletCurrency}
              </Typography>
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>Transfer Fee</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#22C55E' }}>
              ₹0.00 (Free Direct Settlement)
            </Typography>
          </Box>

          <Divider sx={{ borderColor: '#1F344F' }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <AccountBalanceIcon sx={{ fontSize: 16, color: '#94A3B8' }} />
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Authoritative Journal</Typography>
            </Box>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', color: '#94A3B8' }}>
              {transfer.journalNumber}
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #263B55', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Copy receipt text">
            <Button
              startIcon={<ContentCopyIcon />}
              onClick={handleCopyReceipt}
              variant="outlined"
              size="small"
              sx={{
                color: '#60A5FA',
                borderColor: '#263B55',
                '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.08)' },
              }}
            >
              Copy
            </Button>
          </Tooltip>
          <Tooltip title="Print official receipt">
            <Button
              startIcon={<PrintIcon />}
              onClick={handlePrint}
              variant="outlined"
              size="small"
              sx={{
                color: '#94A3B8',
                borderColor: '#263B55',
                '&:hover': { borderColor: '#F8FAFC', bgcolor: 'rgba(255, 255, 255, 0.04)' },
              }}
            >
              Print
            </Button>
          </Tooltip>
        </Box>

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
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
