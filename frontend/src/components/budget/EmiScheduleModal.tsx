import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  CircularProgress,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import PaymentIcon from '@mui/icons-material/Payment';
import { EmiAccount, EmiInstallment, budgetApi } from '../../api/budgetApi';
import { useNotification } from '../../context/NotificationContext';

interface EmiScheduleModalProps {
  open: boolean;
  onClose: () => void;
  emi: EmiAccount | null;
  onPaymentSuccess: () => void;
}

export const EmiScheduleModal: React.FC<EmiScheduleModalProps> = ({
  open,
  onClose,
  emi,
  onPaymentSuccess,
}) => {
  const { showSuccess, showError } = useNotification();
  const [payingId, setPayingId] = useState<string | null>(null);

  if (!emi) return null;

  const handlePay = async (installment: EmiInstallment) => {
    try {
      setPayingId(installment.id);
      await budgetApi.payEmiInstallment(emi.id, {
        installmentId: installment.id,
      });
      showSuccess(`Installment #${installment.installmentNumber} paid successfully!`);
      onPaymentSuccess();
      onClose();
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to pay installment');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {emi.name} — Installment Schedule
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Lender: {emi.lenderName} | Total: ₹{(emi.totalLoanAmount / 100).toLocaleString()} | Outstanding: ₹{(emi.outstandingPrincipal / 100).toLocaleString()}
          </Typography>
        </Box>
        <Chip
          label={emi.status}
          color={emi.status === 'COMPLETED' ? 'success' : 'primary'}
          size="small"
          sx={{ fontWeight: 600 }}
        />
      </DialogTitle>
      <DialogContent dividers sx={{ p: 0 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'rgba(255, 255, 255, 0.03)' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>#</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Due Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Paid Date</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {emi.installments && emi.installments.map((inst) => {
              const isPaid = inst.status === 'PAID';
              return (
                <TableRow key={inst.id} hover>
                  <TableCell>{inst.installmentNumber}</TableCell>
                  <TableCell>{inst.dueDate}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    ₹{(inst.amount / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      icon={isPaid ? <CheckCircleIcon fontSize="small" /> : <PendingActionsIcon fontSize="small" />}
                      label={inst.status}
                      color={isPaid ? 'success' : 'warning'}
                      variant={isPaid ? 'filled' : 'outlined'}
                    />
                  </TableCell>
                  <TableCell>{inst.paidDate || '—'}</TableCell>
                  <TableCell align="right">
                    {!isPaid && (
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={payingId === inst.id ? <CircularProgress size={14} /> : <PaymentIcon fontSize="small" />}
                        disabled={payingId !== null}
                        onClick={() => handlePay(inst)}
                        sx={{ textTransform: 'none', py: 0.5, px: 1.5, fontSize: '0.78rem' }}
                      >
                        {payingId === inst.id ? 'Processing...' : 'Pay from Wallet'}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
