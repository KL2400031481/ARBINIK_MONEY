import React, { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Tooltip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  TextField,
  Button,
  Chip,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import PaymentIcon from '@mui/icons-material/Payment';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import SecurityIcon from '@mui/icons-material/Security';
import SavingsIcon from '@mui/icons-material/Savings';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PieChartOutlineIcon from '@mui/icons-material/PieChartOutline';
import BarChartIcon from '@mui/icons-material/BarChart';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import TableChartIcon from '@mui/icons-material/TableChart';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import {
  analyticsApi,
  FinancialAnalyticsOverview,
  CategorySpendAnalytics,
  MonthlySpendTrend,
  DailySpend,
  BudgetComparison,
  EmiAnalyticsResponse,
  HealthcareAnalytics,
  InsuranceAnalytics,
  SavingsGrowthResponse,
} from '../../api/analyticsApi';
import { budgetApi, FinancialCategory } from '../../api/budgetApi';
import { walletApi, Wallet } from '../../api/walletApi';
import { formatMoney } from '../../api/client';
import { useNotification } from '../../context/NotificationContext';

// Color Palette
const COLORS = [
  '#60A5FA', // Blue (INR)
  '#10B981', // Emerald (USD)
  '#F5B942', // Amber (EUR)
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#14B8A6', // Teal
  '#6366F1', // Indigo
  '#EF4444', // Red
];

type PresetDateFilter =
  | 'TODAY'
  | 'LAST_7_DAYS'
  | 'LAST_30_DAYS'
  | 'THIS_MONTH'
  | 'LAST_MONTH'
  | 'LAST_3_MONTHS'
  | 'LAST_6_MONTHS'
  | 'THIS_YEAR'
  | 'CUSTOM';

export const AnalyticsPage: React.FC = () => {
  const { showError } = useNotification();

  // Filter States
  const [datePreset, setDatePreset] = useState<PresetDateFilter>('THIS_MONTH');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [selectedCurrency, setSelectedCurrency] = useState<string>('INR');
  const [selectedWalletId, setSelectedWalletId] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('POSTED');

  // Metadata Lists
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);

  // Telemetry Data States
  const [loading, setLoading] = useState<boolean>(true);
  const [overview, setOverview] = useState<FinancialAnalyticsOverview | null>(null);
  const [categoriesData, setCategoriesData] = useState<CategorySpendAnalytics[]>([]);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlySpendTrend[]>([]);
  const [dailySpend, setDailySpend] = useState<DailySpend[]>([]);
  const [budgetComparison, setBudgetComparison] = useState<BudgetComparison[]>([]);
  const [emiAnalytics, setEmiAnalytics] = useState<EmiAnalyticsResponse | null>(null);
  const [healthcare, setHealthcare] = useState<HealthcareAnalytics | null>(null);
  const [insurance, setInsurance] = useState<InsuranceAnalytics | null>(null);
  const [savingsGrowth, setSavingsGrowth] = useState<SavingsGrowthResponse | null>(null);

  // Helper: compute dates from presets
  const calculatePresetDates = (preset: PresetDateFilter): { start: string; end: string } => {
    const now = new Date();
    const end = now.toISOString().split('T')[0];

    switch (preset) {
      case 'TODAY':
        return { start: end, end };
      case 'LAST_7_DAYS': {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return { start: d.toISOString().split('T')[0], end };
      }
      case 'LAST_30_DAYS': {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        return { start: d.toISOString().split('T')[0], end };
      }
      case 'THIS_MONTH': {
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
        return { start: `${y}-${m}-01`, end: `${y}-${m}-${String(lastDay).padStart(2, '0')}` };
      }
      case 'LAST_MONTH': {
        const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const y = prevMonthDate.getFullYear();
        const m = String(prevMonthDate.getMonth() + 1).padStart(2, '0');
        const lastDay = new Date(y, prevMonthDate.getMonth() + 1, 0).getDate();
        return { start: `${y}-${m}-01`, end: `${y}-${m}-${String(lastDay).padStart(2, '0')}` };
      }
      case 'LAST_3_MONTHS': {
        const d = new Date();
        d.setMonth(d.getMonth() - 3);
        return { start: d.toISOString().split('T')[0], end };
      }
      case 'LAST_6_MONTHS': {
        const d = new Date();
        d.setMonth(d.getMonth() - 6);
        return { start: d.toISOString().split('T')[0], end };
      }
      case 'THIS_YEAR': {
        const y = now.getFullYear();
        return { start: `${y}-01-01`, end: `${y}-12-31` };
      }
      case 'CUSTOM':
      default:
        return { start: startDate, end: endDate };
    }
  };

  // Synchronize preset changes to date fields
  const handlePresetChange = (preset: PresetDateFilter) => {
    setDatePreset(preset);
    if (preset !== 'CUSTOM') {
      const dates = calculatePresetDates(preset);
      setStartDate(dates.start);
      setEndDate(dates.end);
    }
  };

  // Initial load of categories and wallets
  useEffect(() => {
    const initMetadata = async () => {
      try {
        const [cats, wals] = await Promise.all([budgetApi.getCategories(), walletApi.listWallets()]);
        setCategories(cats);
        setWallets(wals);
      } catch (err) {
        console.error('Failed to load filter metadata:', err);
      }
    };
    initMetadata();
    const initialDates = calculatePresetDates('THIS_MONTH');
    setStartDate(initialDates.start);
    setEndDate(initialDates.end);
  }, []);

  // Fetch telemetry whenever filters change
  const fetchAllAnalytics = async () => {
    setLoading(true);
    try {
      const queryParams = {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        currency: selectedCurrency,
        walletId: selectedWalletId || undefined,
        categoryId: selectedCategoryId || undefined,
        status: selectedStatus || undefined,
      };

      const [
        overviewRes,
        catsRes,
        monthlyRes,
        dailyRes,
        budgetRes,
        emiRes,
        healthRes,
        insRes,
        savingsRes,
      ] = await Promise.all([
        analyticsApi.getFinancialOverview(queryParams),
        analyticsApi.getCategorySpend(queryParams),
        analyticsApi.getMonthlyTrends(6, selectedCurrency),
        analyticsApi.getDailyTrends(queryParams),
        analyticsApi.getBudgetComparison(undefined, selectedCurrency),
        analyticsApi.getEmiAnalytics(selectedCurrency),
        analyticsApi.getHealthcareAnalytics(queryParams),
        analyticsApi.getInsuranceAnalytics(selectedCurrency),
        analyticsApi.getSavingsAnalytics(12, selectedCurrency),
      ]);

      setOverview(overviewRes);
      setCategoriesData(catsRes);
      setMonthlyTrends(monthlyRes);
      setDailySpend(dailyRes);
      setBudgetComparison(budgetRes);
      setEmiAnalytics(emiRes);
      setHealthcare(healthRes);
      setInsurance(insRes);
      setSavingsGrowth(savingsRes);
    } catch {
      showError('Failed to fetch financial analytics metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (startDate && endDate) {
      fetchAllAnalytics();
    }
  }, [startDate, endDate, selectedCurrency, selectedWalletId, selectedCategoryId, selectedStatus]);

  // Chart data formatters
  const expensePieData = useMemo(() => {
    return categoriesData.map((c) => ({
      name: c.categoryName,
      value: c.totalAmount / 100,
      percentage: c.percentage,
      color: c.color || '#60A5FA',
    }));
  }, [categoriesData]);

  const categoryBarData = useMemo(() => {
    return categoriesData.map((c) => ({
      name: c.categoryName,
      amount: c.totalAmount / 100,
      count: c.transactionCount,
      color: c.color || '#60A5FA',
    }));
  }, [categoriesData]);

  const monthlyMultiLineData = useMemo(() => {
    return monthlyTrends.map((m) => ({
      month: m.month,
      expenses: m.totalSpent / 100,
      budget: m.totalBudget / 100,
      savings: m.totalSavings / 100,
    }));
  }, [monthlyTrends]);

  const budgetActualBarData = useMemo(() => {
    return budgetComparison.map((b) => ({
      name: b.categoryName,
      budget: b.budgetLimit / 100,
      actual: b.actualSpent / 100,
      diff: b.difference / 100,
      utilization: b.utilizationPercentage,
    }));
  }, [budgetComparison]);

  const emiHistoryData = useMemo(() => {
    if (!emiAnalytics?.paymentHistory) return [];
    return emiAnalytics.paymentHistory.map((item, idx) => ({
      name: `${item.accountName} #${item.installmentNumber}`,
      date: item.paymentDate,
      amount: item.amount / 100,
      status: item.status,
      index: idx + 1,
    }));
  }, [emiAnalytics]);

  const healthcareBarData = useMemo(() => {
    if (!healthcare) return [];
    const direct = [
      { name: 'Medicines & Pharmacy', amount: healthcare.medicineTotal / 100, type: 'Medicine' },
      { name: 'Hospitals & Procedures', amount: healthcare.hospitalTotal / 100, type: 'Hospital' },
    ];
    const subList = healthcare.subcategories.map((sub) => ({
      name: sub.subcategoryName,
      amount: sub.amount / 100,
      type: sub.parentCategoryCode,
    }));
    return subList.length > 0 ? subList : direct;
  }, [healthcare]);

  const dailyTrackingData = useMemo(() => {
    return dailySpend.map((d) => ({
      date: d.date.substring(5), // MM-DD
      amount: d.amount / 100,
      transactions: d.transactionCount,
    }));
  }, [dailySpend]);

  const savingsLineData = useMemo(() => {
    if (!savingsGrowth?.monthlyGrowth) return [];
    return savingsGrowth.monthlyGrowth.map((s) => ({
      month: s.month,
      allocated: s.allocatedAmount / 100,
      cumulative: s.cumulativeSavings / 100,
    }));
  }, [savingsGrowth]);

  const stackedMonthlyData = useMemo(() => {
    const allCategories = new Set<string>();
    monthlyTrends.forEach((m) => {
      Object.keys(m.categoryBreakdown || {}).forEach((k) => allCategories.add(k));
    });

    const catArray = Array.from(allCategories);
    const data = monthlyTrends.map((m) => {
      const obj: Record<string, any> = { month: m.month };
      catArray.forEach((c) => {
        obj[c] = (m.categoryBreakdown?.[c] || 0) / 100;
      });
      return obj;
    });

    return { data, categories: catArray };
  }, [monthlyTrends]);

  const insuranceBarData = useMemo(() => {
    if (!insurance?.policies) return [];
    return insurance.policies.map((p) => ({
      name: p.policyName,
      provider: p.provider,
      premium: p.premiumAmount / 100,
      coverage: p.coverageAmount / 100,
      frequency: p.paymentFrequency,
    }));
  }, [insurance]);

  // Custom Dark Tooltip for Recharts
  const CustomChartTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            bgcolor: '#0B132B',
            border: '1px solid #263B55',
            borderRadius: 2,
            p: 1.5,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
          }}
        >
          {label && (
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, mb: 0.5, display: 'block' }}>
              {label}
            </Typography>
          )}
          {payload.map((entry: any, index: number) => (
            <Typography
              key={`tooltip-${index}`}
              variant="body2"
              sx={{ color: entry.color || '#F8FAFC', fontWeight: 600, display: 'flex', gap: 1, alignItems: 'center' }}
            >
              <span>{entry.name}:</span>
              <span>{formatMoney(Math.round(entry.value * 100), selectedCurrency)}</span>
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  return (
    <Box sx={{ color: '#F8FAFC', pb: 6 }}>
      {/* ---------------------------------------------------- */}
      {/* HEADER BAR                                           */}
      {/* ---------------------------------------------------- */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, color: '#F8FAFC', fontFamily: '"Outfit", sans-serif', letterSpacing: '-0.02em' }}
          >
            Financial Analytics & Expense Intelligence
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>
            Interactive expense distribution, multi-currency conversion, budget variance, and savings growth.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Chip
            icon={<FilterAltIcon sx={{ color: '#60A5FA !important', fontSize: '16px !important' }} />}
            label={`Base: ${selectedCurrency}`}
            sx={{ bgcolor: '#142B49', color: '#60A5FA', border: '1px solid #263B55', fontWeight: 700 }}
          />
          <Tooltip title="Refresh All Telemetry">
            <IconButton
              onClick={fetchAllAnalytics}
              sx={{
                bgcolor: '#142B49',
                border: '1px solid #263B55',
                color: '#94A3B8',
                '&:hover': { color: '#60A5FA', borderColor: '#60A5FA', bgcolor: 'rgba(96, 165, 250, 0.08)' },
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* ---------------------------------------------------- */}
      {/* SECTION 1: INTERACTIVE FILTER TOOLBAR                */}
      {/* ---------------------------------------------------- */}
      <Card
        sx={{
          bgcolor: '#142B49',
          border: '1px solid #263B55',
          borderRadius: '16px',
          mb: 4,
          boxShadow: '0 8px 24px rgba(4, 15, 28, 0.4)',
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          {/* Preset Buttons */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mb: 2.5 }}>
            <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, mr: 1, textTransform: 'uppercase' }}>
              Time Window:
            </Typography>
            {[
              { id: 'TODAY', label: 'Today' },
              { id: 'LAST_7_DAYS', label: 'Last 7 Days' },
              { id: 'LAST_30_DAYS', label: 'Last 30 Days' },
              { id: 'THIS_MONTH', label: 'This Month' },
              { id: 'LAST_MONTH', label: 'Last Month' },
              { id: 'LAST_3_MONTHS', label: 'Last 3 Months' },
              { id: 'LAST_6_MONTHS', label: 'Last 6 Months' },
              { id: 'THIS_YEAR', label: 'This Year' },
              { id: 'CUSTOM', label: 'Custom Range' },
            ].map((p) => {
              const active = datePreset === p.id;
              return (
                <Button
                  key={p.id}
                  size="small"
                  variant={active ? 'contained' : 'outlined'}
                  onClick={() => handlePresetChange(p.id as PresetDateFilter)}
                  sx={{
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: active ? 700 : 500,
                    fontSize: '0.8rem',
                    bgcolor: active ? '#60A5FA' : 'transparent',
                    color: active ? '#080F1C' : '#94A3B8',
                    borderColor: active ? '#60A5FA' : '#263B55',
                    '&:hover': {
                      bgcolor: active ? '#3B82F6' : 'rgba(96, 165, 250, 0.08)',
                      borderColor: '#60A5FA',
                      color: active ? '#080F1C' : '#F8FAFC',
                    },
                  }}
                >
                  {p.label}
                </Button>
              );
            })}
          </Box>

          {/* Facet Selectors Row */}
          <Grid container spacing={2} alignItems="center">
            {datePreset === 'CUSTOM' && (
              <>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Start Date"
                    type="date"
                    size="small"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    InputLabelProps={{ shrink: true, sx: { color: '#94A3B8' } }}
                    sx={{
                      bgcolor: '#080F1C',
                      borderRadius: '8px',
                      '& .MuiOutlinedInput-root': { color: '#F8FAFC', '& fieldset': { borderColor: '#263B55' } },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="End Date"
                    type="date"
                    size="small"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    InputLabelProps={{ shrink: true, sx: { color: '#94A3B8' } }}
                    sx={{
                      bgcolor: '#080F1C',
                      borderRadius: '8px',
                      '& .MuiOutlinedInput-root': { color: '#F8FAFC', '& fieldset': { borderColor: '#263B55' } },
                    }}
                  />
                </Grid>
              </>
            )}

            {/* Currency Selector */}
            <Grid item xs={6} sm={4} md={datePreset === 'CUSTOM' ? 2 : 3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#94A3B8' }}>Base Currency</InputLabel>
                <Select
                  value={selectedCurrency}
                  label="Base Currency"
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                  sx={{
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    borderRadius: '8px',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#263B55' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#60A5FA' },
                  }}
                >
                  <MenuItem value="INR">INR (₹) - Indian Rupee</MenuItem>
                  <MenuItem value="USD">USD ($) - US Dollar</MenuItem>
                  <MenuItem value="EUR">EUR (€) - Euro</MenuItem>
                  <MenuItem value="GBP">GBP (£) - British Pound</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Category Filter */}
            <Grid item xs={6} sm={4} md={datePreset === 'CUSTOM' ? 2 : 3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#94A3B8' }}>Expense Category</InputLabel>
                <Select
                  value={selectedCategoryId}
                  label="Expense Category"
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  sx={{
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    borderRadius: '8px',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#263B55' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#60A5FA' },
                  }}
                >
                  <MenuItem value="">All Categories</MenuItem>
                  {categories.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Wallet Filter */}
            <Grid item xs={6} sm={4} md={datePreset === 'CUSTOM' ? 2 : 3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#94A3B8' }}>Wallet Account</InputLabel>
                <Select
                  value={selectedWalletId}
                  label="Wallet Account"
                  onChange={(e) => setSelectedWalletId(e.target.value)}
                  sx={{
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    borderRadius: '8px',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#263B55' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#60A5FA' },
                  }}
                >
                  <MenuItem value="">All Wallets</MenuItem>
                  {wallets.map((w) => (
                    <MenuItem key={w.id} value={w.id}>
                      {w.currency} - {w.walletNumber}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Transaction Status Filter */}
            <Grid item xs={6} sm={4} md={datePreset === 'CUSTOM' ? 2 : 3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ color: '#94A3B8' }}>Posting Status</InputLabel>
                <Select
                  value={selectedStatus}
                  label="Posting Status"
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  sx={{
                    bgcolor: '#080F1C',
                    color: '#F8FAFC',
                    borderRadius: '8px',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#263B55' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#60A5FA' },
                  }}
                >
                  <MenuItem value="POSTED">Confirmed Posted Only</MenuItem>
                  <MenuItem value="ALL">All Entries (Include Drafts)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ---------------------------------------------------- */}
      {/* SECTION 2: 8 DASHBOARD KPI CARDS                     */}
      {/* ---------------------------------------------------- */}
      <Typography
        variant="subtitle1"
        sx={{
          fontWeight: 700,
          color: '#94A3B8',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          mb: 2,
        }}
      >
        Executive Financial Telemetry ({selectedCurrency})
      </Typography>

      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {/* KPI 1: Total Expenses */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #EF4444',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Total Expenses
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(239, 68, 68, 0.12)', color: '#EF4444' }}>
                <PaymentIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.totalExpenses ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              {overview?.expenseCount ?? 0} confirmed posted items
            </Typography>
          </Card>
        </Grid>

        {/* KPI 2: Monthly Expenses */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #F97316',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Monthly Expenses
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(249, 115, 22, 0.12)', color: '#F97316' }}>
                <CalendarMonthIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.monthlyExpenses ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              Current billing cycle outflow
            </Typography>
          </Card>
        </Grid>

        {/* KPI 3: Total Allocated Budget */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #60A5FA',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Total Allocated Budget
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(96, 165, 250, 0.12)', color: '#60A5FA' }}>
                <AssignmentIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.totalAllocatedBudget ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              Internal wallet earmarks
            </Typography>
          </Card>
        </Grid>

        {/* KPI 4: Remaining Budget */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #10B981',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Remaining Budget
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(16, 185, 129, 0.12)', color: '#10B981' }}>
                <AccountBalanceWalletIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.remainingBudget ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              Surplus unspent allowance
            </Typography>
          </Card>
        </Grid>

        {/* KPI 5: Total EMI Payments */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #8B5CF6',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Total EMI Payments
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(139, 92, 246, 0.12)', color: '#8B5CF6' }}>
                <PaymentIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.totalEmiPayments ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              {emiAnalytics?.paidInstallmentsCount ?? 0} installments paid
            </Typography>
          </Card>
        </Grid>

        {/* KPI 6: Healthcare Spending */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #EC4899',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Healthcare Spending
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(236, 72, 153, 0.12)', color: '#EC4899' }}>
                <LocalHospitalIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.healthcareSpending ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              Medicine & Hospital care
            </Typography>
          </Card>
        </Grid>

        {/* KPI 7: Insurance Premiums */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #06B6D4',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Insurance Premiums
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(6, 182, 212, 0.12)', color: '#06B6D4' }}>
                <SecurityIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.insurancePremiums ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              {insurance?.activePoliciesCount ?? 0} active policies protected
            </Typography>
          </Card>
        </Grid>

        {/* KPI 8: Total Savings */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              bgcolor: '#142B49',
              border: '1px solid #263B55',
              borderRadius: '16px',
              borderTop: '3px solid #22C55E',
              p: 2,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                Total Savings
              </Typography>
              <Box sx={{ p: 0.8, borderRadius: '8px', bgcolor: 'rgba(34, 197, 94, 0.12)', color: '#22C55E' }}>
                <SavingsIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
              {formatMoney(overview?.totalSavings ?? 0, selectedCurrency)}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.5, display: 'block' }}>
              Isolated from expense totals
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Loading Overlay */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress sx={{ color: '#60A5FA' }} />
          <Typography variant="body2" sx={{ ml: 2, color: '#94A3B8', fontWeight: 600 }}>
            Reconciling multi-currency ledger telemetry...
          </Typography>
        </Box>
      )}

      {/* ---------------------------------------------------- */}
      {/* SECTION 3: 10 REQUIRED INTERACTIVE CHARTS            */}
      {/* ---------------------------------------------------- */}
      <Grid container spacing={3}>
        {/* CHART 1: Expense Distribution — Pie Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <PieChartOutlineIcon sx={{ color: '#60A5FA' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  1. Expense Distribution
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Relative breakdown by confirmed expense category (excluding savings allocations).
              </Typography>

              {expensePieData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>No expense transactions in this window.</Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expensePieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                      >
                        {expensePieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Legend formatter={(val) => <span style={{ color: '#F8FAFC', fontSize: '12px' }}>{val}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 2: Category Comparison — Bar Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <BarChartIcon sx={{ color: '#10B981' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  2. Category Spending Comparison
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Aggregated expenditure ranking per category in {selectedCurrency}.
              </Typography>

              {categoryBarData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>No recorded categories found.</Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryBarData} margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                      <XAxis dataKey="name" stroke="#94A3B8" angle={-20} textAnchor="end" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Bar dataKey="amount" name="Total Spent" radius={[6, 6, 0, 0]}>
                        {categoryBarData.map((entry, index) => (
                          <Cell key={`bar-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 3: Monthly Spending — Multi-Series Line Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <ShowChartIcon sx={{ color: '#F5B942' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  3. Monthly Spending vs Budget & Savings
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                6-Month historical multi-series trend of actual expense vs budget limits.
              </Typography>

              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyMultiLineData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                    <XAxis dataKey="month" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <RechartsTooltip content={<CustomChartTooltip />} />
                    <Legend formatter={(val) => <span style={{ color: '#F8FAFC', fontSize: '12px' }}>{val}</span>} />
                    <Line type="monotone" dataKey="expenses" name="Actual Spent" stroke="#EF4444" strokeWidth={3} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="budget" name="Budget Limit" stroke="#60A5FA" strokeWidth={2} strokeDasharray="5 5" />
                    <Line type="monotone" dataKey="savings" name="Earmarked Savings" stroke="#22C55E" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 4: Budget Versus Actual — Grouped Bar Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <TableChartIcon sx={{ color: '#60A5FA' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  4. Budget Versus Actual Variance
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Side-by-side comparison of planned category budget vs actual posted spend.
              </Typography>

              {budgetActualBarData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>No active category budgets found.</Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={budgetActualBarData} margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                      <XAxis dataKey="name" stroke="#94A3B8" angle={-20} textAnchor="end" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Legend formatter={(val) => <span style={{ color: '#F8FAFC', fontSize: '12px' }}>{val}</span>} />
                      <Bar dataKey="budget" name="Budget Limit" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="actual" name="Actual Spent" fill="#EF4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 5: EMI Payment History — Line Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <PaymentIcon sx={{ color: '#8B5CF6' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  5. EMI Payment History & Trajectory
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Paid installments timeline and loan principal amortization schedule.
              </Typography>

              {emiHistoryData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>
                  No paid EMI installments on record yet.
                </Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={emiHistoryData} margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                      <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Line type="stepAfter" dataKey="amount" name="EMI Paid Outflow" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 5, fill: '#8B5CF6' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 6: Healthcare Breakdown — Bar Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <LocalHospitalIcon sx={{ color: '#EC4899' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  6. Healthcare Spending Breakdown
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Detailed medical expenditures: Pharmacy, Consultations, Diagnostics, and Hospitalization.
              </Typography>

              {healthcareBarData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>
                  No healthcare or medical expenses in this timeframe.
                </Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={healthcareBarData} margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                      <XAxis dataKey="name" stroke="#94A3B8" angle={-15} textAnchor="end" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Bar dataKey="amount" name="Medical Outflow" fill="#EC4899" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 7: Daily Expense Tracking — Line Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <ShowChartIcon sx={{ color: '#06B6D4' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  7. Daily Expense Velocity
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Time-series daily spending trajectory across the selected window.
              </Typography>

              {dailyTrackingData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>No daily expenses to display.</Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyTrackingData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                      <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Line type="monotone" dataKey="amount" name="Daily Spend" stroke="#06B6D4" strokeWidth={2.5} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 8: Savings Growth — Line / Area Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <SavingsIcon sx={{ color: '#22C55E' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  8. Cumulative Savings Growth
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Accumulated savings reserves isolated strictly from expense ledgers.
              </Typography>

              {savingsLineData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>No savings allocations recorded.</Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={savingsLineData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                      <defs>
                        <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22C55E" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                      <XAxis dataKey="month" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="cumulative"
                        name="Cumulative Savings"
                        stroke="#22C55E"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#savingsGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 9: Monthly Category Comparison — Stacked Bar Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <BarChartIcon sx={{ color: '#F97316' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  9. Monthly Category Composition (Stacked)
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Multi-category contribution breakdown across historical monthly periods.
              </Typography>

              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stackedMonthlyData.data} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                    <XAxis dataKey="month" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <RechartsTooltip content={<CustomChartTooltip />} />
                    <Legend formatter={(val) => <span style={{ color: '#F8FAFC', fontSize: '11px' }}>{val}</span>} />
                    {stackedMonthlyData.categories.map((catName, idx) => (
                      <Bar
                        key={catName}
                        dataKey={catName}
                        stackId="a"
                        fill={COLORS[idx % COLORS.length]}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* CHART 10: Insurance Premium Analysis — Bar Chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ bgcolor: '#142B49', border: '1px solid #263B55', borderRadius: '16px', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <SecurityIcon sx={{ color: '#60A5FA' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#F8FAFC' }}>
                  10. Insurance Policy Coverage vs Premium
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#94A3B8', mb: 3, display: 'block' }}>
                Policy protection coverage sum alongside regular premium obligations.
              </Typography>

              {insuranceBarData.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, color: '#94A3B8' }}>
                  No active insurance policies registered.
                </Box>
              ) : (
                <Box sx={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={insuranceBarData} margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                      <XAxis dataKey="name" stroke="#94A3B8" angle={-15} textAnchor="end" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                      <RechartsTooltip content={<CustomChartTooltip />} />
                      <Legend formatter={(val) => <span style={{ color: '#F8FAFC', fontSize: '12px' }}>{val}</span>} />
                      <Bar dataKey="coverage" name="Coverage Sum" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="premium" name="Premium Installment" fill="#F5B942" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
