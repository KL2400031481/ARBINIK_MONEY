import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Button,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
} from '@mui/material';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import RefreshIcon from '@mui/icons-material/Refresh';
import StorageIcon from '@mui/icons-material/Storage';
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import ShieldIcon from '@mui/icons-material/Shield';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import BoltIcon from '@mui/icons-material/Bolt';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { adminApi, ResilienceMetrics, SystemIncident } from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';

export const AdminSystemHealthPage: React.FC = () => {
  const [metrics, setMetrics] = useState<ResilienceMetrics | null>(null);
  const [incidents, setIncidents] = useState<SystemIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  // Resolve Incident Dialog
  const [selectedIncident, setSelectedIncident] = useState<SystemIncident | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');
  const [resolving, setResolving] = useState(false);

  const { showError, showSuccess } = useNotification();
  const { formatDateTime } = useTimezone();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resilienceData, incidentPage] = await Promise.all([
        adminApi.getResilienceMetrics(),
        adminApi.listIncidents(undefined, undefined, 0, 10),
      ]);
      setMetrics(resilienceData);
      setIncidents(incidentPage.content || []);
    } catch {
      showError('Failed to fetch real-time resilience telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // 10s auto-refresh
    return () => clearInterval(interval);
  }, []);

  const handleTriggerRecoveryScan = async () => {
    setScanning(true);
    try {
      await adminApi.triggerRecoveryScan();
      showSuccess('Transaction recovery supervisor scan executed successfully!');
      fetchData();
    } catch {
      showError('Failed to trigger transaction recovery scan');
    } finally {
      setScanning(false);
    }
  };

  const handleResolveIncident = async () => {
    if (!selectedIncident) return;
    setResolving(true);
    try {
      await adminApi.resolveIncident(selectedIncident.id, resolveNotes);
      showSuccess(`Incident ${selectedIncident.incidentReference} resolved`);
      setSelectedIncident(null);
      setResolveNotes('');
      fetchData();
    } catch {
      showError('Failed to resolve system incident');
    } finally {
      setResolving(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${d > 0 ? d + 'd ' : ''}${h}h ${m}m ${s}s`;
  };

  const isOperational = metrics?.overallSystemHealth === 'OPERATIONAL';

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
      {/* Top Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3.5, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}>
              Fault-Tolerance & Resilience Engine
            </Typography>
            <Chip
              icon={isOperational ? <CheckCircleIcon sx={{ fontSize: '15px !important' }} /> : <WarningAmberIcon sx={{ fontSize: '15px !important' }} />}
              label={metrics?.overallSystemHealth || 'OPERATIONAL'}
              size="small"
              sx={{
                bgcolor: isOperational ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 185, 66, 0.15)',
                color: isOperational ? '#22C55E' : '#F5B942',
                fontWeight: 800,
                border: `1px solid ${isOperational ? 'rgba(34, 197, 94, 0.4)' : 'rgba(245, 185, 66, 0.4)'}`,
              }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
            Real-time telemetry: ACID recovery, HikariCP pool, transactional outbox, and double-entry invariants.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={scanning ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
            onClick={handleTriggerRecoveryScan}
            disabled={scanning}
            sx={{
              borderColor: '#263B55',
              color: '#60A5FA',
              bgcolor: '#142B49',
              fontWeight: 700,
              '&:hover': { borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.12)' },
            }}
          >
            {scanning ? 'Scanning...' : 'Run Recovery Scan'}
          </Button>

          <Tooltip title="Refresh Telemetry">
            <IconButton
              onClick={fetchData}
              sx={{
                bgcolor: '#142B49',
                border: '1px solid #263B55',
                color: '#60A5FA',
                '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.12)', borderColor: '#60A5FA' },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* SECTION 1: 4 PRIMARY KPI CARDS */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {/* Card 1: Backend Uptime */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>BACKEND AVAILABILITY</Typography>
              <HealthAndSafetyIcon sx={{ color: '#22C55E', fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
              {metrics ? formatUptime(metrics.backendUptimeSeconds) : '...'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#22C55E', fontWeight: 600 }}>
              Database: {metrics?.databaseConnectivity || 'CONNECTED'}
            </Typography>
          </Card>
        </Grid>

        {/* Card 2: Transaction Totals */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>TRANSACTIONS POSTED</Typography>
              <ShieldIcon sx={{ color: '#60A5FA', fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
              {metrics ? metrics.transactions.completed : 0}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              <Typography variant="caption" sx={{ color: '#EF4444', fontWeight: 600 }}>Failed: {metrics?.transactions.failed || 0}</Typography>
              <Typography variant="caption" sx={{ color: '#F5B942', fontWeight: 600 }}>Stuck: {metrics?.transactions.processing || 0}</Typography>
            </Box>
          </Card>
        </Grid>

        {/* Card 3: Outbox & Dead Letters */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>OUTBOX BACKLOG</Typography>
              <CloudDoneIcon sx={{ color: '#F5B942', fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
              {metrics ? metrics.outboxPendingBacklog : 0}
            </Typography>
            <Typography variant="caption" sx={{ color: metrics?.unresolvedDeadLetters ? '#EF4444' : '#22C55E', fontWeight: 600 }}>
              Dead Letters: {metrics?.unresolvedDeadLetters || 0}
            </Typography>
          </Card>
        </Grid>

        {/* Card 4: Open Incidents */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>SYSTEM INCIDENTS</Typography>
              <ErrorOutlineIcon sx={{ color: metrics?.openIncidentsCount ? '#EF4444' : '#22C55E', fontSize: 20 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
              {metrics ? metrics.openIncidentsCount : 0}
            </Typography>
            <Typography variant="caption" sx={{ color: metrics?.unresolvedReconciliationMismatches ? '#EF4444' : '#22C55E', fontWeight: 600 }}>
              Reconciliation Mismatches: {metrics?.unresolvedReconciliationMismatches || 0}
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* SECTION 2: HIKARICP POOL & CIRCUIT BREAKERS */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {/* HikariCP Connection Pool */}
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <StorageIcon sx={{ color: '#60A5FA', fontSize: 20 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  HikariCP Database Connection Pool
                </Typography>
              </Box>
              <Chip label="PostgreSQL 16" size="small" sx={{ bgcolor: '#080F1C', color: '#60A5FA', border: '1px solid #263B55', fontWeight: 700 }} />
            </Box>

            {metrics?.hikariPool ? (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>Active Connections:</Typography>
                  <Typography variant="body2" sx={{ color: '#F8FAFC', fontWeight: 700 }}>
                    {metrics.hikariPool.active} / {metrics.hikariPool.max} Max
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(metrics.hikariPool.active / (metrics.hikariPool.max || 1)) * 100}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    bgcolor: '#080F1C',
                    '& .MuiLinearProgress-bar': { bgcolor: '#60A5FA' },
                    mb: 2.5,
                  }}
                />

                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <Box sx={{ bgcolor: '#080F1C', p: 1.5, borderRadius: 2, border: '1px solid #263B55', textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Idle</Typography>
                      <Typography variant="h6" sx={{ color: '#22C55E', fontWeight: 800 }}>{metrics.hikariPool.idle}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={4}>
                    <Box sx={{ bgcolor: '#080F1C', p: 1.5, borderRadius: 2, border: '1px solid #263B55', textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Total</Typography>
                      <Typography variant="h6" sx={{ color: '#F8FAFC', fontWeight: 800 }}>{metrics.hikariPool.total}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={4}>
                    <Box sx={{ bgcolor: '#080F1C', p: 1.5, borderRadius: 2, border: '1px solid #263B55', textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Awaiting</Typography>
                      <Typography variant="h6" sx={{ color: metrics.hikariPool.awaiting > 0 ? '#EF4444' : '#22C55E', fontWeight: 800 }}>
                        {metrics.hikariPool.awaiting}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            ) : (
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>Connecting to HikariCP pool...</Typography>
            )}
          </Card>
        </Grid>

        {/* Resilience4j Circuit Breakers */}
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BoltIcon sx={{ color: '#F5B942', fontSize: 20 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  Resilience4j Circuit Breakers
                </Typography>
              </Box>
              <Chip label="Fault-Tolerance" size="small" sx={{ bgcolor: '#080F1C', color: '#F5B942', border: '1px solid #263B55', fontWeight: 700 }} />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {metrics?.circuitBreakers && Object.entries(metrics.circuitBreakers).map(([name, data]) => (
                <Box
                  key={name}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    bgcolor: '#080F1C',
                    p: 1.8,
                    borderRadius: 2,
                    border: '1px solid #263B55',
                  }}
                >
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#F8FAFC' }}>{name}</Typography>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                      Failed Calls: {data.numberOfFailedCalls} | Failure Rate: {data.failureRate >= 0 ? `${data.failureRate.toFixed(1)}%` : '0%'}
                    </Typography>
                  </Box>
                  <Chip
                    label={data.state}
                    size="small"
                    sx={{
                      bgcolor: data.state === 'CLOSED' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                      color: data.state === 'CLOSED' ? '#22C55E' : '#EF4444',
                      fontWeight: 800,
                      border: `1px solid ${data.state === 'CLOSED' ? 'rgba(34, 197, 94, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* SECTION 3: RECENT SYSTEM INCIDENTS TABLE */}
      <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, mb: 4 }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif' }}>
              System Incidents & Resilience Audits
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              Automatic failure classification, interrupted transaction alerts, and double-entry discrepancies
            </Typography>
          </Box>
          <Chip label={`${incidents.length} Records`} size="small" sx={{ bgcolor: '#080F1C', color: '#94A3B8', border: '1px solid #263B55' }} />
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#080F1C' }}>
              <TableRow>
                <TableCell sx={{ color: '#94A3B8', fontWeight: 700 }}>REFERENCE</TableCell>
                <TableCell sx={{ color: '#94A3B8', fontWeight: 700 }}>CATEGORY</TableCell>
                <TableCell sx={{ color: '#94A3B8', fontWeight: 700 }}>SEVERITY</TableCell>
                <TableCell sx={{ color: '#94A3B8', fontWeight: 700 }}>TITLE & DESCRIPTION</TableCell>
                <TableCell sx={{ color: '#94A3B8', fontWeight: 700 }}>STATUS</TableCell>
                <TableCell sx={{ color: '#94A3B8', fontWeight: 700 }}>TIME</TableCell>
                <TableCell sx={{ color: '#94A3B8', fontWeight: 700, textAlign: 'right' }}>ACTION</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {incidents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4, color: '#94A3B8' }}>
                    No system incidents recorded. All financial ledger invariants and recovery supervisors operational.
                  </TableCell>
                </TableRow>
              ) : (
                incidents.map((inc) => (
                  <TableRow key={inc.id} sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.02)' } }}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#60A5FA' }}>
                      {inc.incidentReference}
                    </TableCell>
                    <TableCell sx={{ color: '#F8FAFC', fontSize: '0.85rem' }}>{inc.failureCategory}</TableCell>
                    <TableCell>
                      <Chip
                        label={inc.severity}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          bgcolor:
                            inc.severity === 'CRITICAL'
                              ? 'rgba(239, 68, 68, 0.15)'
                              : inc.severity === 'HIGH'
                              ? 'rgba(245, 185, 66, 0.15)'
                              : 'rgba(96, 165, 250, 0.15)',
                          color:
                            inc.severity === 'CRITICAL'
                              ? '#EF4444'
                              : inc.severity === 'HIGH'
                              ? '#F5B942'
                              : '#60A5FA',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 350 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#F8FAFC' }}>{inc.title}</Typography>
                      <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {inc.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={inc.status}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: inc.status === 'RESOLVED' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                          color: inc.status === 'RESOLVED' ? '#22C55E' : '#EF4444',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: '#94A3B8', fontSize: '0.8rem' }}>
                      {formatDateTime(inc.createdAt)}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      {inc.status === 'OPEN' ? (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setSelectedIncident(inc)}
                          sx={{ borderColor: '#263B55', color: '#60A5FA', fontSize: '0.75rem', '&:hover': { borderColor: '#60A5FA' } }}
                        >
                          Resolve
                        </Button>
                      ) : (
                        <Typography variant="caption" sx={{ color: '#22C55E', fontWeight: 600 }}>Resolved</Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* RESOLVE INCIDENT MODAL */}
      <Dialog
        open={Boolean(selectedIncident)}
        onClose={() => setSelectedIncident(null)}
        PaperProps={{ sx: { bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, maxWidth: 500, width: '100%' } }}
      >
        <DialogTitle sx={{ color: '#F8FAFC', fontWeight: 800 }}>
          Resolve Incident: {selectedIncident?.incidentReference}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2 }}>
            {selectedIncident?.title}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Resolution Audit Notes"
            placeholder="Document remediation steps or verification details..."
            value={resolveNotes}
            onChange={(e) => setResolveNotes(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#080F1C',
                color: '#F8FAFC',
                '& fieldset': { borderColor: '#263B55' },
                '&:hover fieldset': { borderColor: '#60A5FA' },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setSelectedIncident(null)} sx={{ color: '#94A3B8' }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleResolveIncident}
            disabled={resolving || !resolveNotes.trim()}
            sx={{ bgcolor: '#22C55E', color: '#080F1C', fontWeight: 800, '&:hover': { bgcolor: '#16A34A' } }}
          >
            {resolving ? 'Resolving...' : 'Confirm Resolution'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
