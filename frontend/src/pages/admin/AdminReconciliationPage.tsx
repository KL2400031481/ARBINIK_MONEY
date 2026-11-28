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
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { reconciliationApi, ReconciliationReport } from '../../api/reconciliationApi';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';

export const AdminReconciliationPage: React.FC = () => {
  const [reports, setReports] = useState<ReconciliationReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  // Details dialog
  const [selectedReport, setSelectedReport] = useState<ReconciliationReport | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { showSuccess, showError } = useNotification();
  const { formatDateTime } = useTimezone();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await reconciliationApi.listReports();
      setReports(data || []);
    } catch {
      showError('Failed to fetch reconciliation reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleRunReconciliation = async () => {
    setRunning(true);
    try {
      const report = await reconciliationApi.triggerRun();
      showSuccess(`Reconciliation completed. ${report.discrepanciesCount} discrepancies detected.`);
      fetchReports();
    } catch {
      showError('Failed to execute reconciliation process');
    } finally {
      setRunning(false);
    }
  };

  const handleViewDetails = async (id: string) => {
    try {
      const report = await reconciliationApi.getReportById(id);
      setSelectedReport(report);
      setDetailsOpen(true);
    } catch {
      showError('Failed to load report details');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#0A2540', fontFamily: '"Outfit", sans-serif' }}>
              Ledger Reconciliation Engine
            </Typography>
            <Chip icon={<FactCheckIcon />} label="INTEGRITY ENGINE" size="small" color="primary" sx={{ fontWeight: 700 }} />
          </Box>
          <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
            Automated comparison of cached wallet balances against authoritative double-entry ledger accounts.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Tooltip title="Refresh">
            <IconButton onClick={fetchReports} sx={{ bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            color="warning"
            disabled={running}
            startIcon={running ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
            onClick={handleRunReconciliation}
            sx={{ fontWeight: 700 }}
          >
            {running ? 'Reconciling Ledger...' : 'Run Reconciliation Now'}
          </Button>
        </Box>
      </Box>

      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Reconciliation Reference</TableCell>
                  <TableCell align="center">Wallets Scanned</TableCell>
                  <TableCell align="center">Journals Validated</TableCell>
                  <TableCell align="center">Discrepancies</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="right">Executed At</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      Loading reconciliation history...
                    </TableCell>
                  </TableRow>
                ) : reports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      No reconciliation runs recorded yet. Click 'Run Reconciliation Now' above.
                    </TableCell>
                  </TableRow>
                ) : (
                  reports.map((r) => (
                    <TableRow key={r.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#0066FF' }}>
                        {r.reconciliationReference}
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        {r.totalWalletsScanned}
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        {r.totalJournalsValidated}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={r.discrepanciesCount}
                          size="small"
                          color={r.discrepanciesCount === 0 ? 'success' : 'error'}
                          sx={{ fontWeight: 800 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={r.status}
                          size="small"
                          color={r.status === 'COMPLETED' ? 'success' : 'error'}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.8125rem', color: '#64748B' }}>
                        {formatDateTime(r.createdAt)}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton size="small" color="primary" onClick={() => handleViewDetails(r.id)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#0A2540' }}>
          Reconciliation Report — {selectedReport?.reconciliationReference}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0', mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Wallets Audited:</Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{selectedReport?.totalWalletsScanned}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Double-Entry Journals Validated:</Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{selectedReport?.totalJournalsValidated}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Discrepancies Flagged:</Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: selectedReport?.discrepanciesCount === 0 ? '#10B981' : '#DC2626' }}>
                {selectedReport?.discrepanciesCount}
              </Typography>
            </Box>
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
            Audit Findings
          </Typography>

          {selectedReport?.discrepancies && selectedReport.discrepancies.length > 0 ? (
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedReport.discrepancies.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{d.type}</TableCell>
                      <TableCell>
                        <Chip label={d.severity} size="small" color={d.severity === 'CRITICAL' ? 'error' : 'warning'} />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8125rem' }}>{d.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography variant="body2" color="text.secondary">
              All wallet balance projections are 100% synchronized with posted double-entry ledger accounts.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button variant="contained" onClick={() => setDetailsOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
