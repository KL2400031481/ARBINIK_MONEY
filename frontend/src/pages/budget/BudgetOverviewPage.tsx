import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  LinearProgress,
  IconButton,
  Chip,
  Alert,
  AlertTitle,
  MenuItem,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  Divider,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PieChartIcon from '@mui/icons-material/PieChart';
import ReceiptIcon from '@mui/icons-material/Receipt';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SecurityIcon from '@mui/icons-material/Security';
import SavingsIcon from '@mui/icons-material/Savings';
import CategoryIcon from '@mui/icons-material/Category';
import PaymentIcon from '@mui/icons-material/Payment';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import CloseIcon from '@mui/icons-material/Close';
import SchoolIcon from '@mui/icons-material/School';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import MedicationIcon from '@mui/icons-material/Medication';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

import {
  budgetApi,
  BudgetOverviewSummary,
  CategoryAnalytics,
  FinancialCategory,
  CategoryExpense,
  EmiAccount,
  InsurancePolicy,
  BudgetAlert,
  AllocationSummary,
} from '../../api/budgetApi';
import { walletApi, Wallet } from '../../api/walletApi';
import { useNotification } from '../../context/NotificationContext';
import { AddExpenseModal } from '../../components/budget/AddExpenseModal';
import { RegisterEmiModal } from '../../components/budget/RegisterEmiModal';
import { AddInsuranceModal } from '../../components/budget/AddInsuranceModal';
import { SetBudgetModal } from '../../components/budget/SetBudgetModal';
import { EmiScheduleModal } from '../../components/budget/EmiScheduleModal';
import { CreateCustomCategoryModal } from '../../components/budget/CreateCustomCategoryModal';

// Recharts components
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';

export const BudgetOverviewPage: React.FC = () => {
  const { showSuccess, showError } = useNotification();

  // Active Month: Format YYYY-MM
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);

  // Data states
  const [summary, setSummary] = useState<BudgetOverviewSummary | null>(null);
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [expenses, setExpenses] = useState<CategoryExpense[]>([]);
  const [emis, setEmis] = useState<EmiAccount[]>([]);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [monthlyTrends, setMonthlyTrends] = useState<any[]>([]);

  // Allocation State
  const [selectedWalletId, setSelectedWalletId] = useState<string>('');
  const [allocationDraft, setAllocationDraft] = useState<Record<string, number>>({});
  const [savingAllocations, setSavingAllocations] = useState(false);

  // Modals state
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [emiModalOpen, setEmiModalOpen] = useState(false);
  const [insuranceModalOpen, setInsuranceModalOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [customCatModalOpen, setCustomCatModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedEmiForSchedule, setSelectedEmiForSchedule] = useState<EmiAccount | null>(null);

  // Filter state for expenses
  const [expenseCatFilter, setExpenseCatFilter] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [sumRes, catRes, walRes, expRes, emiRes, polRes, altRes, trendRes] = await Promise.all([
        budgetApi.getOverviewSummary(currentMonth),
        budgetApi.getCategories(),
        walletApi.listWallets(),
        budgetApi.getExpensesForMonth(currentMonth),
        budgetApi.getEmis(),
        budgetApi.getInsurancePolicies(),
        budgetApi.getAlerts(true),
        budgetApi.getMonthlyTrends(6),
      ]);

      setSummary(sumRes);
      setCategories(catRes);
      setWallets(walRes);
      setExpenses(expRes);
      setEmis(emiRes);
      setPolicies(polRes);
      setAlerts(altRes);
      setMonthlyTrends(trendRes);

      if (walRes.length > 0 && !selectedWalletId) {
        setSelectedWalletId(walRes[0].id);
      }
    } catch (err: any) {
      showError('Failed to load budget data: ' + (err.message || 'Error'));
    } finally {
      setLoading(false);
    }
  }, [currentMonth, showError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Load allocations when wallet changes
  useEffect(() => {
    if (!selectedWalletId) return;
    budgetApi.getAllocationSummary(selectedWalletId, currentMonth)
      .then((res: AllocationSummary) => {
        const draft: Record<string, number> = {};
        res.allocations.forEach((a) => {
          draft[a.categoryId] = a.allocatedAmount / 100;
        });
        setAllocationDraft(draft);
      })
      .catch((err) => console.error('Failed to load wallet allocations', err));
  }, [selectedWalletId, currentMonth]);

  // Handle month jump
  const handleMonthChange = (offset: number) => {
    const [y, m] = currentMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + offset, 1);
    setCurrentMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  // Handle allocation save
  const handleSaveAllocations = async () => {
    if (!selectedWalletId) return;
    try {
      setSavingAllocations(true);
      for (const [catId, amount] of Object.entries(allocationDraft)) {
        await budgetApi.allocateMoney({
          walletId: selectedWalletId,
          categoryId: catId,
          allocatedAmount: Math.round((amount || 0) * 100),
          periodMonth: currentMonth,
        });
      }
      showSuccess('Smart allocations saved successfully!');
      loadData();
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to save allocations');
    } finally {
      setSavingAllocations(false);
    }
  };

  // Quick Dismiss Alert
  const handleDismissAlert = async (id: string) => {
    try {
      await budgetApi.markAlertRead(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  // Render Category Icon
  const getCategoryIcon = (code: string) => {
    switch (code) {
      case 'EDUCATION': return <SchoolIcon />;
      case 'EMI': return <AccountBalanceIcon />;
      case 'GENERAL': return <ShoppingCartIcon />;
      case 'MEDICINE': return <MedicationIcon />;
      case 'HEALTHCARE': return <LocalHospitalIcon />;
      case 'INSURANCE': return <SecurityIcon />;
      case 'SAVINGS': return <SavingsIcon />;
      default: return <CategoryIcon />;
    }
  };

  const selectedWallet = wallets.find((w) => w.id === selectedWalletId);
  const totalDraftAllocated = Object.values(allocationDraft).reduce((sum, val) => sum + (val || 0), 0);
  const walletAvailable = selectedWallet ? selectedWallet.availableBalance / 100 : 0;
  const remainingDraftUnallocated = Math.max(0, walletAvailable - totalDraftAllocated);
  const isOverAllocated = totalDraftAllocated > walletAvailable;

  // Chart data formatting
  const pieData = (summary?.categories || [])
    .filter((c) => c.totalSpent > 0)
    .map((c) => ({
      name: c.categoryName,
      value: c.totalSpent / 100,
      color: c.categoryColor || '#60A5FA',
    }));

  const barTrendData = monthlyTrends.map((t) => ({
    month: t.month,
    Spent: t.totalSpent / 100,
    Budget: t.totalBudget / 100,
    Allocated: t.totalAllocated / 100,
  }));

  return (
    <Box sx={{ pb: 6 }}>
      {/* Header Bar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            Smart Money Allocation & Expense Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Earmark wallet balances, enforce category budgets, track loan EMIs and insurance policies.
          </Typography>
        </Box>

        {/* Month Selector & Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'background.paper', borderRadius: 2, p: 0.5, border: '1px solid rgba(255,255,255,0.08)' }}>
            <IconButton size="small" onClick={() => handleMonthChange(-1)}>
              <ArrowBackIosNewIcon fontSize="small" />
            </IconButton>
            <Typography variant="body2" sx={{ fontWeight: 700, px: 1.5, minWidth: 90, textAlign: 'center' }}>
              {currentMonth}
            </Typography>
            <IconButton size="small" onClick={() => handleMonthChange(1)}>
              <ArrowForwardIosIcon fontSize="small" />
            </IconButton>
          </Box>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setExpenseModalOpen(true)}
            sx={{ fontWeight: 600, textTransform: 'none', borderRadius: 2 }}
          >
            Record Expense
          </Button>

          <Button
            variant="outlined"
            startIcon={<CategoryIcon />}
            onClick={() => setCustomCatModalOpen(true)}
            sx={{ textTransform: 'none', borderRadius: 2 }}
          >
            Custom Category
          </Button>
        </Box>
      </Box>

      {/* Smart Alerts Banner */}
      {alerts.length > 0 && (
        <Box sx={{ mb: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {alerts.map((alt) => (
            <Alert
              key={alt.id}
              severity={alt.severity === 'CRITICAL' ? 'error' : alt.severity === 'WARNING' ? 'warning' : 'info'}
              action={
                <IconButton size="small" color="inherit" onClick={() => handleDismissAlert(alt.id)}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              }
              sx={{ borderRadius: 2, fontWeight: 500 }}
            >
              <AlertTitle sx={{ fontWeight: 700 }}>{alt.title}</AlertTitle>
              {alt.message}
            </Alert>
          ))}
        </Box>
      )}

      {/* Top 6 Financial Metric Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Wallet Balance
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', my: 0.5 }}>
                ₹{((summary?.totalWalletBalance || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </Typography>
              <Typography variant="caption" sx={{ color: '#22C55E' }}>
                Authoritative Ledger
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Allocated
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#60A5FA', my: 0.5 }}>
                ₹{((summary?.totalAllocatedMoney || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Earmarked Reserves
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase' }}>
                Unallocated Money
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#10B981', my: 0.5 }}>
                ₹{((summary?.totalUnallocatedMoney || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </Typography>
              <Typography variant="caption" sx={{ color: '#10B981' }}>
                Available to Allocate
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase' }}>
                Monthly Budget
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC', my: 0.5 }}>
                ₹{((summary?.totalMonthlyBudget || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Target Limit
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase' }}>
                Monthly Expenses
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#EF4444', my: 0.5 }}>
                ₹{((summary?.totalMonthlyExpenses || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </Typography>
              <Typography variant="caption" sx={{ color: '#EF4444' }}>
                Actual Posted
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase' }}>
                Remaining Budget
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#F5B942', my: 0.5 }}>
                ₹{((summary?.remainingBudget || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </Typography>
              <Typography variant="caption" sx={{ color: '#F5B942' }}>
                Under Spending Limit
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Navigation Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          textColor="primary"
          indicatorColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab icon={<CategoryIcon />} iconPosition="start" label="Categories & Budgets" sx={{ fontWeight: 600, textTransform: 'none' }} />
          <Tab icon={<SavingsIcon />} iconPosition="start" label="Money Allocation" sx={{ fontWeight: 600, textTransform: 'none' }} />
          <Tab icon={<ReceiptIcon />} iconPosition="start" label={`Expenses (${expenses.length})`} sx={{ fontWeight: 600, textTransform: 'none' }} />
          <Tab icon={<AccountBalanceIcon />} iconPosition="start" label={`EMI Management (${emis.length})`} sx={{ fontWeight: 600, textTransform: 'none' }} />
          <Tab icon={<SecurityIcon />} iconPosition="start" label={`Insurance Policies (${policies.length})`} sx={{ fontWeight: 600, textTransform: 'none' }} />
          <Tab icon={<PieChartIcon />} iconPosition="start" label="Financial Analytics" sx={{ fontWeight: 600, textTransform: 'none' }} />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* TAB 0: CATEGORIES & BUDGETS */}
          {activeTab === 0 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Financial Categories & Spending Progress
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setBudgetModalOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  Configure Category Budgets
                </Button>
              </Box>

              <Grid container spacing={2.5}>
                {(summary?.categories || []).map((cat) => {
                  const spent = cat.totalSpent / 100;
                  const allocated = cat.allocatedAmount / 100;
                  const limit = cat.budgetLimit / 100;
                  const utilization = cat.utilizationPercentage || 0;

                  // Progress bar color
                  const progressColor = utilization >= 90 ? '#EF4444' : utilization >= 70 ? '#F59E0B' : '#10B981';

                  return (
                    <Grid item xs={12} sm={6} md={4} key={cat.categoryId}>
                      <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box sx={{ bgcolor: `${cat.categoryColor || '#60A5FA'}22`, color: cat.categoryColor || '#60A5FA', p: 1, borderRadius: 2 }}>
                              {getCategoryIcon(cat.categoryCode)}
                            </Box>
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                                {cat.categoryName}
                              </Typography>
                              <Chip label={cat.categoryType} size="small" sx={{ fontSize: '0.65rem', height: 18 }} />
                            </Box>
                          </Box>
                          <Typography variant="caption" sx={{ color: progressColor, fontWeight: 700 }}>
                            {utilization.toFixed(1)}% Spent
                          </Typography>
                        </Box>

                        {/* Progress Bar */}
                        <Box sx={{ my: 1.5 }}>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(100, utilization)}
                            sx={{
                              height: 8,
                              borderRadius: 4,
                              bgcolor: 'rgba(255,255,255,0.06)',
                              '& .MuiLinearProgress-bar': { bgcolor: progressColor },
                            }}
                          />
                        </Box>

                        {/* Figures */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1, borderTop: '1px solid #263B55' }}>
                          <Box>
                            <Typography variant="caption" sx={{ color: '#94A3B8' }}>Allocated</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>₹{allocated.toLocaleString()}</Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: '#94A3B8' }}>Spent</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#EF4444' }}>₹{spent.toLocaleString()}</Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" sx={{ color: '#94A3B8' }}>Limit</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>₹{limit > 0 ? limit.toLocaleString() : '—'}</Typography>
                          </Box>
                        </Box>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}

          {/* TAB 1: MONEY ALLOCATION */}
          {activeTab === 1 && (
            <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Smart Wallet Balance Allocation (Internal Earmarking)
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Allocations earmark your available wallet money into budgetary buckets without debiting the wallet ledger.
                  </Typography>
                </Box>

                {/* Wallet Selector */}
                <TextField
                  select
                  size="small"
                  label="Select Source Wallet"
                  value={selectedWalletId}
                  onChange={(e) => setSelectedWalletId(e.target.value)}
                  sx={{ minWidth: 260 }}
                >
                  {wallets.map((w) => (
                    <MenuItem key={w.id} value={w.id}>
                      {w.currency} Wallet ({w.walletNumber}) — ₹{(w.availableBalance / 100).toLocaleString()}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              {/* Allocation Summary Bar */}
              <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid #263B55', borderRadius: 2, p: 2, mb: 3 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={3}>
                    <Typography variant="caption" color="text.secondary">Available Balance</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      ₹{walletAvailable.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Typography variant="caption" color="text.secondary">Draft Allocated</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#60A5FA' }}>
                      ₹{totalDraftAllocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Typography variant="caption" color="text.secondary">Remaining Unallocated</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: isOverAllocated ? '#EF4444' : '#10B981' }}>
                      ₹{remainingDraftUnallocated.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={3} sx={{ textAlign: 'right' }}>
                    <Button
                      variant="contained"
                      color="primary"
                      disabled={isOverAllocated || savingAllocations}
                      onClick={handleSaveAllocations}
                      startIcon={savingAllocations ? <CircularProgress size={16} /> : <CheckCircleIcon />}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      {savingAllocations ? 'Saving...' : 'Save Allocation Plan'}
                    </Button>
                  </Grid>
                </Grid>
                {isOverAllocated && (
                  <Alert severity="error" sx={{ mt: 2, py: 0.5 }}>
                    Total allocated money cannot exceed the available wallet balance! Please reduce your category allocations.
                  </Alert>
                )}
              </Card>

              {/* Sliders / Inputs per category */}
              <Grid container spacing={2.5}>
                {categories.map((cat) => {
                  const val = allocationDraft[cat.id] || 0;
                  return (
                    <Grid item xs={12} sm={6} md={4} key={cat.id}>
                      <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Box sx={{ color: cat.color || '#60A5FA' }}>{getCategoryIcon(cat.code)}</Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{cat.name}</Typography>
                        </Box>
                        <TextField
                          size="small"
                          type="number"
                          value={val === 0 ? '' : val}
                          onChange={(e) => {
                            const newAmt = parseFloat(e.target.value) || 0;
                            setAllocationDraft({ ...allocationDraft, [cat.id]: Math.max(0, newAmt) });
                          }}
                          placeholder="0.00"
                          InputProps={{
                            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                          }}
                          fullWidth
                        />
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </Card>
          )}

          {/* TAB 2: EXPENSE TRACKER */}
          {activeTab === 2 && (
            <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Financial Expenses ({currentMonth})
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Every posted expense debited from a wallet is reconciled with authoritative ledger journals.
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <TextField
                    select
                    size="small"
                    value={expenseCatFilter}
                    onChange={(e) => setExpenseCatFilter(e.target.value)}
                    sx={{ minWidth: 180 }}
                    label="Filter Category"
                  >
                    <MenuItem value="">All Categories</MenuItem>
                    {categories.map((c) => (
                      <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setExpenseModalOpen(true)}
                    sx={{ textTransform: 'none' }}
                  >
                    Record Expense
                  </Button>
                </Box>
              </Box>

              <Table size="small">
                <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.03)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Merchant / Payee</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Method</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Receipt / Ref</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {expenses
                    .filter((e) => !expenseCatFilter || e.categoryId === expenseCatFilter)
                    .map((exp) => (
                      <TableRow key={exp.id} hover>
                        <TableCell>{exp.expenseDate}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{exp.description}</TableCell>
                        <TableCell>
                          <Chip
                            label={exp.categoryName}
                            size="small"
                            sx={{ bgcolor: `${exp.categoryColor || '#60A5FA'}22`, color: exp.categoryColor || '#60A5FA', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>{exp.merchantName || '—'}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: '#EF4444' }}>
                          ₹{(exp.amount / 100).toFixed(2)}
                        </TableCell>
                        <TableCell>{exp.paymentMethod}</TableCell>
                        <TableCell>
                          <Chip label={exp.status} size="small" color={exp.status === 'POSTED' ? 'success' : 'default'} />
                        </TableCell>
                        <TableCell>{exp.receiptReference || '—'}</TableCell>
                      </TableRow>
                    ))}
                  {expenses.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                        No expenses recorded for {currentMonth}.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          )}

          {/* TAB 3: EMI & LOAN MANAGEMENT */}
          {activeTab === 3 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Active Loan EMIs</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Track loan principal amortization, confirmed payments, and upcoming due dates.
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setEmiModalOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  Register New EMI
                </Button>
              </Box>

              <Grid container spacing={2.5}>
                {emis.map((emi) => {
                  const paid = emi.paidInstallments;
                  const total = emi.totalInstallments;
                  const pct = total > 0 ? (paid * 100) / total : 0;

                  return (
                    <Grid item xs={12} sm={6} md={4} key={emi.id}>
                      <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 2.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                            {emi.name}
                          </Typography>
                          <Chip label={emi.status} size="small" color={emi.status === 'COMPLETED' ? 'success' : 'primary'} />
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {emi.loanType} • {emi.lenderName}
                        </Typography>

                        {/* Principal stats */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', my: 2, p: 1.5, bgcolor: 'rgba(255,255,255,0.02)', borderRadius: 2 }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">Outstanding</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 700, color: '#EF4444' }}>
                              ₹{(emi.outstandingPrincipal / 100).toLocaleString()}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">Monthly EMI</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 700 }}>
                              ₹{(emi.monthlyEmiAmount / 100).toLocaleString()}
                            </Typography>
                          </Box>
                        </Box>

                        {/* Progress */}
                        <Box sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="caption">Installments: {paid} / {total}</Typography>
                            <Typography variant="caption">{pct.toFixed(0)}%</Typography>
                          </Box>
                          <LinearProgress variant="determinate" value={pct} sx={{ height: 6, borderRadius: 3 }} />
                        </Box>

                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                          Next Due Date: <strong>{emi.nextDueDate}</strong>
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            variant="contained"
                            size="small"
                            fullWidth
                            startIcon={<PaymentIcon />}
                            onClick={() => {
                              setSelectedEmiForSchedule(emi);
                              setScheduleModalOpen(true);
                            }}
                            sx={{ textTransform: 'none' }}
                          >
                            Pay / View Schedule
                          </Button>
                        </Box>
                      </Card>
                    </Grid>
                  );
                })}
                {emis.length === 0 && (
                  <Grid item xs={12}>
                    <Card sx={{ p: 4, textAlign: 'center', bgcolor: '#142B49' }}>
                      <Typography color="text.secondary">No active EMI loans registered. Click "Register New EMI" to begin.</Typography>
                    </Card>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}

          {/* TAB 4: INSURANCE MANAGEMENT */}
          {activeTab === 4 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Insurance Policies</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Track coverage sums, premiums, and upcoming renewal deadlines.
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setInsuranceModalOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  Add Insurance Policy
                </Button>
              </Box>

              <Grid container spacing={2.5}>
                {policies.map((pol) => (
                  <Grid item xs={12} sm={6} md={4} key={pol.id}>
                    <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 2.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                          {pol.policyName}
                        </Typography>
                        <Chip label={pol.paymentStatus} size="small" color={pol.paymentStatus === 'ACTIVE' ? 'success' : 'warning'} />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {pol.provider} • Policy #{pol.policyNumber}
                      </Typography>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', my: 2, p: 1.5, bgcolor: 'rgba(255,255,255,0.02)', borderRadius: 2 }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">Sum Insured</Typography>
                          <Typography variant="body1" sx={{ fontWeight: 700, color: '#10B981' }}>
                            ₹{(pol.coverageAmount / 100).toLocaleString()}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">Premium ({pol.paymentFrequency})</Typography>
                          <Typography variant="body1" sx={{ fontWeight: 700 }}>
                            ₹{(pol.premiumAmount / 100).toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>

                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                        Renewal Date: <strong>{pol.renewalDate}</strong> (Expires: {pol.expiryDate})
                      </Typography>

                      <Button
                        variant="contained"
                        size="small"
                        fullWidth
                        startIcon={<PaymentIcon />}
                        onClick={async () => {
                          if (window.confirm(`Confirm renewal payment of ₹${(pol.premiumAmount / 100).toLocaleString()} for ${pol.policyName}?`)) {
                            try {
                              await budgetApi.payInsuranceRenewal(pol.id);
                              showSuccess('Insurance premium renewed successfully!');
                              loadData();
                            } catch (e: any) {
                              showError(e.response?.data?.message || 'Payment failed');
                            }
                          }
                        }}
                        sx={{ textTransform: 'none' }}
                      >
                        Pay Renewal Premium
                      </Button>
                    </Card>
                  </Grid>
                ))}
                {policies.length === 0 && (
                  <Grid item xs={12}>
                    <Card sx={{ p: 4, textAlign: 'center', bgcolor: '#142B49' }}>
                      <Typography color="text.secondary">No insurance policies registered. Click "Add Insurance Policy" to begin.</Typography>
                    </Card>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}

          {/* TAB 5: FINANCIAL ANALYTICS */}
          {activeTab === 5 && (
            <Grid container spacing={3}>
              {/* Category Spend Pie */}
              <Grid item xs={12} md={5}>
                <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 3, height: '100%' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                    Category Spending Breakdown
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                    Distribution of actual expenses across categories for {currentMonth}
                  </Typography>
                  {pieData.length > 0 ? (
                    <Box sx={{ width: '100%', height: 280 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={95}
                            paddingAngle={4}
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip formatter={(val: any) => `₹${Number(val).toLocaleString()}`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                  ) : (
                    <Box sx={{ py: 8, textAlign: 'center', color: 'text.secondary' }}>
                      No expenses posted in {currentMonth} to display in chart.
                    </Box>
                  )}
                </Card>
              </Grid>

              {/* Monthly Trends Bar Chart */}
              <Grid item xs={12} md={7}>
                <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: 3, p: 3, height: '100%' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                    Monthly Spending vs Budget Trends
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                    Historical 6-month budget limit vs actual posted spending
                  </Typography>
                  <Box sx={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer>
                      <BarChart data={barTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="month" stroke="#94A3B8" />
                        <YAxis stroke="#94A3B8" />
                        <RechartsTooltip formatter={(val: any) => `₹${Number(val).toLocaleString()}`} />
                        <Legend />
                        <Bar dataKey="Budget" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Spent" fill="#EF4444" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Allocated" fill="#10B981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </Card>
              </Grid>
            </Grid>
          )}
        </>
      )}

      {/* Modals */}
      <AddExpenseModal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onSuccess={loadData}
        categories={categories}
        wallets={wallets}
      />

      <RegisterEmiModal
        open={emiModalOpen}
        onClose={() => setEmiModalOpen(false)}
        onSuccess={loadData}
        wallets={wallets}
      />

      <AddInsuranceModal
        open={insuranceModalOpen}
        onClose={() => setInsuranceModalOpen(false)}
        onSuccess={loadData}
        wallets={wallets}
      />

      <SetBudgetModal
        open={budgetModalOpen}
        onClose={() => setBudgetModalOpen(false)}
        onSuccess={loadData}
        categories={categories}
        currentMonth={currentMonth}
      />

      <CreateCustomCategoryModal
        open={customCatModalOpen}
        onClose={() => setCustomCatModalOpen(false)}
        onSuccess={loadData}
      />

      <EmiScheduleModal
        open={scheduleModalOpen}
        onClose={() => {
          setScheduleModalOpen(false);
          setSelectedEmiForSchedule(null);
        }}
        emi={selectedEmiForSchedule}
        onPaymentSuccess={loadData}
      />
    </Box>
  );
};
