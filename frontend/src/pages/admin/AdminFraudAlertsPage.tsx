import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import RefreshIcon from '@mui/icons-material/Refresh';
import GavelIcon from '@mui/icons-material/Gavel';
import { fraudApi, FraudAlert } from '../../api/fraudApi';
import { useNotification } from '../../context/NotificationContext';

export const AdminFraudAlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  // Resolve dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [resolutionStatus, setResolutionStatus] = useState<'DISMISSED' | 'CONFIRMED_FRAUD'>('DISMISSED');
  const [reviewNotes, setReviewNotes] = useState('');
  const [resolving, setResolving] = useState(false);

  const { showSuccess, showError } = useNotification();

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const data = await fraudApi.listAlerts(page, rowsPerPage);
      setAlerts(data.content || []);
      setTotalElements(data.totalElements || 0);
    } catch {
      showError('Failed to fetch fraud alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [page, rowsPerPage]);

  const handleOpenResolve = (alert: FraudAlert) => {
    setSelectedAlert(alert);
    setResolutionStatus('DISMISSED');
    setReviewNotes('');
    setDialogOpen(true);
  };

  const handleConfirmResolve = async () => {
    if (!selectedAlert) return;
    setResolving(true);
    try {
      const updated = await fraudApi.resolveAlert(selectedAlert.id, {
        status: resolutionStatus,
        reviewNotes: reviewNotes.trim() || 'Investigation resolved by compliance officer.',
      });
      setAlerts((prev) => prev.map((a) => (a.id === selectedAlert.id ? updated : a)));
      showSuccess(`Fraud alert ${selectedAlert.id.slice(0, 8)} resolved to ${resolutionStatus}`);
      setDialogOpen(false);
    } catch {
      showError('Failed to resolve fraud alert');
    } finally {
      setResolving(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'CRITICAL':
      case 'HIGH':
        return 'error';
      case 'MEDIUM':
        return 'warning';
      default:
        return 'info';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#0A2540', fontFamily: '"Outfit", sans-serif' }}>
              Fraud Alerts & Risk Quarantine
            </Typography>
            <Chip icon={<WarningAmberIcon />} label="SECURITY AUDIT" size="small" color="warning" sx={{ fontWeight: 700 }} />
          </Box>
          <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
            Suspicious transaction quarantine and compliance officer resolution workflow.
          </Typography>
        </Box>
        <Tooltip title="Refresh Alerts">
          <IconButton onClick={fetchAlerts} sx={{ bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Risk Rule</TableCell>
                  <TableCell>Transaction Ref</TableCell>
                  <TableCell align="center">Severity</TableCell>
                  <TableCell align="center">Score</TableCell>
                  <TableCell>Quarantine Reason</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      Loading risk quarantine queue...
                    </TableCell>
                  </TableRow>
                ) : alerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      Zero suspicious alerts detected in quarantine.
                    </TableCell>
                  </TableRow>
                ) : (
                  alerts.map((alert) => (
                    <TableRow key={alert.id} hover>
                      <TableCell sx={{ fontWeight: 700, color: '#0A2540' }}>
                        {alert.ruleTriggered}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#0066FF' }}>
                        {alert.transactionReference || alert.transactionId?.slice(0, 8)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={alert.riskLevel}
                          size="small"
                          color={getRiskColor(alert.riskLevel)}
                          sx={{ fontWeight: 800 }}
                        />
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        {alert.riskScore}/100
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8125rem', color: '#475569', maxWidth: 260 }}>
                        {alert.reason}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={alert.status}
                          size="small"
                          color={alert.status === 'PENDING_REVIEW' ? 'warning' : alert.status === 'CONFIRMED_FRAUD' ? 'error' : 'default'}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        {alert.status === 'PENDING_REVIEW' ? (
                          <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            startIcon={<GavelIcon />}
                            onClick={() => handleOpenResolve(alert)}
                            sx={{ fontWeight: 700 }}
                          >
                            Resolve
                          </Button>
                        ) : (
                          <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                            Resolved
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            onPageChange={(_e, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </CardContent>
      </Card>

      {/* Resolution Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#0A2540' }}>
          Resolve Suspicious Transaction Alert
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#64748B', mb: 3 }}>
            Review findings and assign an immutable compliance status for alert{' '}
            <strong style={{ fontFamily: 'monospace' }}>{selectedAlert?.id}</strong>.
          </Typography>

          <TextField
            fullWidth
            select
            label="Resolution Outcome"
            value={resolutionStatus}
            onChange={(e) => setResolutionStatus(e.target.value as 'DISMISSED' | 'CONFIRMED_FRAUD')}
            sx={{ mb: 3 }}
          >
            <MenuItem value="DISMISSED">DISMISSED — Legitimate activity / False alarm</MenuItem>
            <MenuItem value="CONFIRMED_FRAUD">CONFIRMED_FRAUD — Malicious activity confirmed</MenuItem>
          </TextField>

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Compliance & Review Notes"
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            placeholder="Explain investigation basis (e.g., user verified via KYC, out-of-band contact confirmed, etc.)"
            required
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={resolving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color={resolutionStatus === 'CONFIRMED_FRAUD' ? 'error' : 'primary'}
            onClick={handleConfirmResolve}
            disabled={resolving}
          >
            {resolving ? 'Submitting...' : 'Commit Resolution'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
