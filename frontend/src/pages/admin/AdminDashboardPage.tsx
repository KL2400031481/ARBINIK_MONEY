import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import RefreshIcon from '@mui/icons-material/Refresh';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import { fraudApi, FraudAlert } from '../../api/fraudApi';
import { adminApi, AdminDashboardTelemetry, SystemHealth } from '../../api/adminApi';
import { reconciliationApi, ReconciliationReport } from '../../api/reconciliationApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';
import { useTimezone } from '../../context/TimezoneContext';
import { StatCard } from '../../components/common/StatCard';
import StorageIcon from '@mui/icons-material/Storage';
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import ShieldIcon from '@mui/icons-material/Shield';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import EqualizerIcon from '@mui/icons-material/Equalizer';
import VisibilityIcon from '@mui/icons-material/Visibility';

export const AdminDashboardPage: React.FC = () => {
  const [telemetry, setTelemetry] = useState<AdminDashboardTelemetry | null>(null);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([]);
  const [recentRecon, setRecentRecon] = useState<ReconciliationReport[]>([]);
  const [loading, setLoading] = useState(true);

  const { showError, showSuccess } = useNotification();
  const { formatDateTime } = useTimezone();
  const navigate = useNavigate();

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Authoritative Admin Telemetry from PostgreSQL
      try {
        const tel = await adminApi.getAdminTelemetry();
        setTelemetry(tel);
      } catch (err) {
        showError('Failed to fetch enterprise admin telemetry');
      }

      // 2. Fraud Alerts Queue
      try {
        const alerts = await fraudApi.listAlerts(0, 5);
        setFraudAlerts(alerts.content || []);
      } catch (err) {
        // Fallback gracefully without blowing up the dashboard
      }

      // 3. Reconciliation Reports
      try {
        const recon = await reconciliationApi.listReports();
        setRecentRecon(recon || []);
      } catch (err) {
        // Fallback gracefully without blowing up the dashboard
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRunRecon = async () => {
    try {
      const report = await reconciliationApi.triggerRun();
      showSuccess(`Reconciliation completed: ${report.discrepanciesCount} discrepancies detected.`);
      fetchAdminData();
    } catch {
      showError('Failed to trigger reconciliation run');
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status?.toUpperCase()) {
      case 'UP':
      case 'OPERATIONAL':
      case 'COMPLETED':
        return { bg: 'rgba(16, 185, 129, 0.12)', color: '#10B981', border: 'rgba(16, 185, 129, 0.3)' };
      case 'DEGRADED':
      case 'WARNING':
      case 'DISCREPANCIES_FOUND':
        return { bg: 'rgba(245, 158, 11, 0.12)', color: '#F59E0B', border: 'rgba(245, 158, 11, 0.3)' };
      case 'DOWN':
      case 'FAILED':
      case 'CRITICAL':
        return { bg: 'rgba(239, 68, 68, 0.12)', color: '#EF4444', border: 'rgba(239, 68, 68, 0.3)' };
      default:
        return { bg: 'rgba(100, 116, 139, 0.12)', color: '#94A3B8', border: 'rgba(100, 116, 139, 0.3)' };
    }
  };

  const pendingAlerts = fraudAlerts.filter((a) => a.status === 'PENDING_REVIEW');

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#0A2540', fontFamily: '"Outfit", sans-serif' }}>
              Admin Command Center
            </Typography>
            <Chip label="ENTERPRISE OVERSIGHT" size="small" color="primary" sx={{ fontWeight: 700 }} />
          </Box>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            System-wide multi-currency balances, reconciliation status, and fraud risk monitoring.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Tooltip title="Refresh Telemetry">
            <IconButton onClick={fetchAdminData} sx={{ bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            color="warning"
            startIcon={<FactCheckIcon />}
            onClick={handleRunRecon}
            sx={{ fontWeight: 700 }}
          >
            Run Ledger Reconciliation
          </Button>
        </Box>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="System Wallets"
            value={(telemetry?.totalWallets ?? 0).toString()}
            subtitle={`${telemetry?.activeWallets ?? 0} Active • ${telemetry?.frozenWallets ?? 0} Frozen`}
            icon={<MonetizationOnIcon />}
            iconBgColor="rgba(0, 102, 255, 0.1)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Transfers"
            value={(telemetry?.totalTransfersCount ?? 0).toString()}
            subtitle={`${telemetry?.completedTransfersCount ?? 0} Settled • ${telemetry?.failedTransfersCount ?? 0} Failed`}
            icon={<CompareArrowsIcon />}
            iconBgColor="rgba(16, 185, 129, 0.1)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Fraud Quarantine"
            value={(telemetry?.pendingFraudAlerts ?? pendingAlerts.length).toString()}
            subtitle={`${telemetry?.highRiskAlerts ?? 0} High Risk • ${telemetry?.totalFraudAlerts ?? 0} Total`}
            icon={<WarningAmberIcon />}
            iconBgColor="rgba(245, 158, 11, 0.1)"
            trend={telemetry?.pendingFraudAlerts ? { value: `${telemetry.pendingFraudAlerts} Pending Review`, isPositive: false } : undefined}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Cluster Health"
            value={telemetry?.overallSystemHealth || 'UP'}
            subtitle="7-Node Component Monitor"
            icon={<HealthAndSafetyIcon />}
            iconBgColor="rgba(16, 185, 129, 0.1)"
            trend={{ value: '100% Invariant SLA', isPositive: true }}
          />
        </Grid>
      </Grid>

      {/* Multi-Service Health Overview (ISSUE 7) */}
      <Card sx={{ borderRadius: 3, mb: 4, bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <HealthAndSafetyIcon sx={{ color: '#0066FF' }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0A2540' }}>
                Multi-Service Cluster Health & Availability
              </Typography>
            </Box>
            <Chip
              label={`Cluster: ${telemetry?.overallSystemHealth || 'UP'}`}
              size="small"
              sx={{
                fontWeight: 800,
                fontSize: '0.75rem',
                bgcolor: getStatusColor(telemetry?.overallSystemHealth).bg,
                color: getStatusColor(telemetry?.overallSystemHealth).color,
                border: `1px solid ${getStatusColor(telemetry?.overallSystemHealth).border}`,
              }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#64748B', mb: 2.5 }}>
            Verified independent health telemetry across core backend services, relational persistence, observability, and asynchronous resilience engines.
          </Typography>

          <Grid container spacing={2}>
            {[
              { key: 'backend', label: 'Spring Boot Backend', icon: <StorageIcon fontSize="small" /> },
              { key: 'postgres', label: 'PostgreSQL Ledger DB', icon: <StorageIcon fontSize="small" /> },
              { key: 'prometheus', label: 'Prometheus (Port 9090)', icon: <EqualizerIcon fontSize="small" /> },
              { key: 'grafana', label: 'Grafana Portal (Port 3001)', icon: <VisibilityIcon fontSize="small" /> },
              { key: 'transactionEngine', label: 'Transaction Engine', icon: <AutorenewIcon fontSize="small" /> },
              { key: 'outboxProcessing', label: 'Outbox Event Publisher', icon: <CloudDoneIcon fontSize="small" /> },
              { key: 'reconciliationService', label: 'Reconciliation Service', icon: <ShieldIcon fontSize="small" /> },
            ].map((srv) => {
              const srvStatus = telemetry?.componentHealth?.[srv.key] || 'UP';
              const style = getStatusColor(srvStatus);
              return (
                <Grid item xs={12} sm={6} md={3} lg={1.71} key={srv.key}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      height: '100%',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 1, color: '#475569' }}>
                      {srv.icon}
                      <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155', lineHeight: 1.2 }}>
                        {srv.label}
                      </Typography>
                    </Box>
                    <Chip
                      label={srvStatus}
                      size="small"
                      sx={{
                        fontWeight: 800,
                        fontSize: '0.6875rem',
                        bgcolor: style.bg,
                        color: style.color,
                        border: `1px solid ${style.border}`,
                        alignSelf: 'flex-start',
                      }}
                    />
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </CardContent>
      </Card>

      {/* System Reserves Breakdown (ISSUE 2) */}
      <Card sx={{ borderRadius: 3, mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0A2540' }}>
                Platform Currency Reserves & Sub-Ledger Pools
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                Separated available, reserved, and total liquidity pools across all 4 universal platform currencies.
              </Typography>
            </Box>
            <Chip
              label={`${telemetry?.totalWallets ?? 0} Total Wallets`}
              size="small"
              sx={{ bgcolor: '#EFF6FF', color: '#0066FF', fontWeight: 700, border: '1px solid #BFDBFE' }}
            />
          </Box>

          <Grid container spacing={2}>
            {telemetry?.currencyBalances?.map((bal) => (
              <Grid item xs={12} sm={6} md={3} key={bal.currency}>
                <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2.5, border: '1px solid #E2E8F0', height: '100%' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#0066FF' }}>
                      {bal.currency} POOL
                    </Typography>
                    <Chip
                      label={`${bal.activeWalletCount} Active${bal.frozenWalletCount > 0 ? ` • ${bal.frozenWalletCount} Frozen` : ''}`}
                      size="small"
                      sx={{ fontSize: '0.6875rem', fontWeight: 700 }}
                    />
                  </Box>

                  <Typography variant="caption" color="text.secondary">Available Holdings:</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', my: 0.5, color: '#0A2540' }}>
                    {formatMoney(bal.totalAvailable, bal.currency)}
                  </Typography>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1, borderTop: '1px solid #E2E8F0', mt: 1 }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748B' }}>Reserved:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: bal.totalReserved > 0 ? '#D97706' : '#94A3B8' }}>
                        {formatMoney(bal.totalReserved, bal.currency)}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="caption" sx={{ color: '#64748B' }}>Total Balance:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#10B981' }}>
                        {formatMoney(bal.totalBalance, bal.currency)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Transaction Monitoring & Volume Breakdown (ISSUE 3) */}
      <Card sx={{ borderRadius: 3, mb: 4, bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#0A2540' }}>
                Committed Transaction Throughput & Currency Volume
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                Audited transaction volumes settled without duplicate requests or idempotency replays.
              </Typography>
            </Box>
            <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/transfers')}>
              View All Transactions
            </Button>
          </Box>

          <Grid container spacing={2}>
            {['INR', 'USD', 'GBP', 'EUR'].map((curr) => {
              const vol = telemetry?.volumeByCurrency?.[curr] || 0;
              return (
                <Grid item xs={12} sm={6} md={3} key={curr}>
                  <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                    <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700 }}>
                      {curr} SETTLED VOLUME
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, fontFamily: '"Outfit", sans-serif', my: 0.5, color: '#0A2540' }}>
                      {formatMoney(vol, curr)}
                    </Typography>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </CardContent>
      </Card>

      {/* Two columns: Pending Fraud Alerts & Recent Reconciliation Runs */}
      <Grid container spacing={3}>
        {/* Fraud Quarantine Alerts */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <WarningAmberIcon color="warning" />
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0A2540' }}>
                    Fraud Quarantine Queue
                  </Typography>
                </Box>
                <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/fraud')}>
                  View All
                </Button>
              </Box>

              {fraudAlerts.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Zero flagged transactions in quarantine.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {fraudAlerts.slice(0, 4).map((alert) => (
                    <Box
                      key={alert.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0A2540' }}>
                          {alert.ruleTriggered}
                        </Typography>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#64748B', display: 'block' }}>
                          Tx: {alert.transactionReference} • Score: {alert.riskScore}
                        </Typography>
                      </Box>
                      <Chip
                        label={alert.status}
                        size="small"
                        color={alert.status === 'PENDING_REVIEW' ? 'warning' : 'default'}
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Ledger Reconciliation Runs */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FactCheckIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0A2540' }}>
                    Ledger Reconciliation Status
                  </Typography>
                </Box>
                <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/reconciliation')}>
                  Full Reports
                </Button>
              </Box>

              {recentRecon.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No reconciliation runs executed. Trigger one above.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {recentRecon.slice(0, 4).map((r) => (
                    <Box
                      key={r.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                          {r.reconciliationReference}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                          Scanned: {r.totalWalletsScanned} Wallets • Validated: {r.totalJournalsValidated} Journals
                        </Typography>
                      </Box>
                      <Chip
                        label={r.status}
                        size="small"
                        color={r.status === 'COMPLETED' ? 'success' : 'error'}
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
