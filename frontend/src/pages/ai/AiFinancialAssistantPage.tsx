import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  IconButton,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  Alert,
  useTheme,
  useMediaQuery,
  List,
  ListItem,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Switch,
  FormControlLabel,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PsychologyIcon from '@mui/icons-material/Psychology';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import SavingsIcon from '@mui/icons-material/Savings';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import RefreshIcon from '@mui/icons-material/Refresh';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SpeedIcon from '@mui/icons-material/Speed';
import AssessmentIcon from '@mui/icons-material/Assessment';
import DownloadIcon from '@mui/icons-material/Download';
import TuneIcon from '@mui/icons-material/Tune';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import PriceCheckIcon from '@mui/icons-material/PriceCheck';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import {
  aiAssistantApi,
  AiFinancialSummary,
  AiFinancialInsights,
  AiConversation,
  AiMessage,
  AiSmartRecommendation,
  AiPredictiveForecast,
  AiSmartBudgetAdvisor,
  CategoryBudgetAdvisory,
  AiFinancialWellness,
  AiPersonalization,
} from '../../api/aiAssistantApi';
import { useNotification } from '../../context/NotificationContext';

const PIE_COLORS = ['#38BDF8', '#818CF8', '#34D399', '#FBBF24', '#F87171', '#A78BFA', '#F472B6'];

// Bilingual dictionary
const I18N = {
  en: {
    pageTitle: 'ARBINIK AI Financial Intelligence',
    pageSubtitle: 'AI-Powered Conversational Assistant, Predictive Analytics & Autonomous Budget Advisory',
    tabOverview: 'AI Assistant & Overview',
    tabRecommendations: 'Smart Recommendations',
    tabPredictive: 'Predictive Analytics',
    tabBudgetAdvisor: 'Smart Budget Advisor',
    tabWellness: 'Financial Wellness',
    tabSettings: 'Reports & Preferences',
    totalIncome: 'Total Income',
    totalExpenses: 'Total Expenses',
    netSavings: 'Net Savings',
    budgetUtilization: 'Budget Utilization',
    askPlaceholder: 'Ask anything about your spending, budget, or transactions...',
    send: 'Send',
    starterHeading: 'Quick Intelligence Prompts',
    exportCsv: 'Export CSV Statement',
    downloading: 'Exporting...',
    applySuggestedLimit: 'Apply Suggested Limit',
    appliedBadge: 'Applied',
    confirmApplyTitle: 'Confirm Budget Limit Adjustment',
    confirmApplyText: 'Are you sure you want to update the monthly budget limit for',
    confirmButton: 'Confirm & Apply',
    cancelButton: 'Cancel',
    forecastVelocity: 'Daily Spending Velocity',
    forecastMonthly: 'Projected Monthly Expenses',
    forecastSavings: 'Projected Monthly Savings',
    confidenceBand: '90%–112% Confidence Range',
    wellnessScore: 'Wellness Score',
    methodologyNote: 'Methodology Disclaimer',
    personalizationHeading: 'AI Personalization & Localization',
    savePreferences: 'Save Preferences',
    languageLabel: 'Preferred Language',
    currencyLabel: 'Base Reporting Currency',
    timezoneLabel: 'Local Timezone',
  },
  hi: {
    pageTitle: 'आर्बिनिक एआई वित्तीय बुद्धिमत्ता',
    pageSubtitle: 'एआई-संचालित वित्तीय सहायक, पूर्वानुमान विश्लेषण और स्मार्ट बजट सलाहकार',
    tabOverview: 'एआई सहायक और अवलोकन',
    tabRecommendations: 'स्मार्ट वित्तीय सुझाव',
    tabPredictive: 'पूर्वानुमान विश्लेषण',
    tabBudgetAdvisor: 'स्मार्ट बजट सलाहकार',
    tabWellness: 'वित्तीय स्वास्थ्य स्कोर',
    tabSettings: 'रिपोर्ट और सेटिंग्स',
    totalIncome: 'कुल आय',
    totalExpenses: 'कुल व्यय',
    netSavings: 'शुद्ध बचत',
    budgetUtilization: 'बजट उपयोग',
    askPlaceholder: 'अपने खर्च, बजट या लेनदेन के बारे में कुछ भी पूछें...',
    send: 'भेजें',
    starterHeading: 'त्वरित वित्तीय प्रश्न',
    exportCsv: 'सीएसवी स्टेटमेंट डाउनलोड करें',
    downloading: 'डाउनलोड हो रहा है...',
    applySuggestedLimit: 'सुझाया गया बजट लागू करें',
    appliedBadge: 'लागू किया गया',
    confirmApplyTitle: 'बजट सीमा समायोजन की पुष्टि करें',
    confirmApplyText: 'क्या आप वाकई इस श्रेणी के लिए मासिक बजट सीमा बदलना चाहते हैं:',
    confirmButton: 'पुष्टि करें और लागू करें',
    cancelButton: 'रद्द करें',
    forecastVelocity: 'दैनिक खर्च गति (Velocity)',
    forecastMonthly: 'अनुमानित मासिक खर्च',
    forecastSavings: 'अनुमानित मासिक बचत',
    confidenceBand: '९०%–११२% विश्वास अंतराल',
    wellnessScore: 'स्वास्थ्य स्कोर',
    methodologyNote: 'पद्धति प्रकटीकरण (Methodology)',
    personalizationHeading: 'एआई वैयक्तिकरण और प्राथमिकताएं',
    savePreferences: 'प्राथमिकताएं सहेजें',
    languageLabel: 'पसंदीदा भाषा',
    currencyLabel: 'मूल रिपोर्टिंग मुद्रा',
    timezoneLabel: 'स्थानीय समय क्षेत्र',
  },
};

export const AiFinancialAssistantPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { showSuccess, showError, showInfo } = useNotification();

  // Navigation & Localization
  const [currentTab, setCurrentTab] = useState<number>(0);
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const t = I18N[lang];

  // Filters
  const [selectedCurrency, setSelectedCurrency] = useState<string>('INR');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  // Phase 1 Data
  const [summary, setSummary] = useState<AiFinancialSummary | null>(null);
  const [insights, setInsights] = useState<AiFinancialInsights | null>(null);
  const [loadingSummary, setLoadingSummary] = useState<boolean>(true);

  // Phase 2 Data
  const [smartRecs, setSmartRecs] = useState<AiSmartRecommendation[]>([]);
  const [forecast, setForecast] = useState<AiPredictiveForecast | null>(null);
  const [budgetAdvisor, setBudgetAdvisor] = useState<AiSmartBudgetAdvisor | null>(null);
  const [wellness, setWellness] = useState<AiFinancialWellness | null>(null);
  const [personalization, setPersonalization] = useState<AiPersonalization | null>(null);
  const [exportingCsv, setExportingCsv] = useState<boolean>(false);

  // Budget Application Modal
  const [confirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);
  const [selectedAdvisoryToApply, setSelectedAdvisoryToApply] = useState<CategoryBudgetAdvisory | null>(null);
  const [applyingBudget, setApplyingBudget] = useState<boolean>(false);

  // Chat & Conversations
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [sendingChat, setSendingChat] = useState<boolean>(false);
  const [suggestedFollowUps, setSuggestedFollowUps] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Starter prompts
  const starterQuestions = [
    'How much did I spend this month?',
    'Show my monthly financial summary.',
    'Which category has the highest spending?',
    'Compare this month with last month.',
    'How much money did I save?',
    'Am I within my budget limit?',
    'Give me suggestions to optimize expenses.',
  ];

  // Fetch all Phase 1 and Phase 2 data
  const fetchAllData = async () => {
    setLoadingSummary(true);
    try {
      const [sumData, insData, sRecs, fCast, bAdvisor, wScore, pData] = await Promise.all([
        aiAssistantApi.getSummary(selectedMonth, selectedCurrency),
        aiAssistantApi.getInsights(selectedMonth, selectedCurrency),
        aiAssistantApi.getSmartRecommendations(selectedMonth, selectedCurrency).catch(() => []),
        aiAssistantApi.getPredictiveForecast(selectedMonth, selectedCurrency).catch(() => null),
        aiAssistantApi.getBudgetAdvisor(selectedMonth, selectedCurrency).catch(() => null),
        aiAssistantApi.getFinancialWellness(selectedMonth, selectedCurrency).catch(() => null),
        aiAssistantApi.getPersonalization().catch(() => null),
      ]);

      setSummary(sumData);
      setInsights(insData);
      setSmartRecs(sRecs || []);
      setForecast(fCast);
      setBudgetAdvisor(bAdvisor);
      setWellness(wScore);
      if (pData) {
        setPersonalization(pData);
        if (pData.preferredLanguage === 'hi') setLang('hi');
      }
    } catch (err: any) {
      showError(err?.response?.data?.message || 'Failed to load financial intelligence');
    } finally {
      setLoadingSummary(false);
    }
  };

  // Load conversations
  const fetchConversations = async () => {
    try {
      const data = await aiAssistantApi.listConversations(0, 30);
      setConversations(data.content || []);
      if (!activeConversationId && data.content && data.content.length > 0) {
        loadConversation(data.content[0].id);
      }
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  };

  const loadConversation = async (convId: string) => {
    setActiveConversationId(convId);
    try {
      const msgs = await aiAssistantApi.getConversationMessages(convId);
      setMessages(msgs || []);
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [selectedCurrency, selectedMonth]);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sendingChat]);

  // Handle new conversation
  const handleNewConversation = async () => {
    try {
      const newConv = await aiAssistantApi.createConversation('New Financial Chat');
      setConversations([newConv, ...conversations]);
      setActiveConversationId(newConv.id);
      setMessages([]);
      setSuggestedFollowUps([]);
    } catch (err: any) {
      showError('Failed to create new conversation');
    }
  };

  // Handle delete conversation
  const handleDeleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await aiAssistantApi.deleteConversation(convId);
      const remaining = conversations.filter((c) => c.id !== convId);
      setConversations(remaining);
      if (activeConversationId === convId) {
        if (remaining.length > 0) {
          loadConversation(remaining[0].id);
        } else {
          setActiveConversationId(null);
          setMessages([]);
        }
      }
      showInfo('Conversation deleted');
    } catch (err: any) {
      showError('Failed to delete conversation');
    }
  };

  // Handle send message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || sendingChat) return;

    const userMsg: AiMessage = {
      id: 'temp-' + Date.now(),
      conversationId: activeConversationId || 'pending',
      role: 'USER',
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setSendingChat(true);

    try {
      const response = await aiAssistantApi.chat({
        conversationId: activeConversationId || undefined,
        message: text,
        currency: selectedCurrency,
      });

      if (!activeConversationId) {
        setActiveConversationId(response.conversationId);
        fetchConversations();
      }

      const assistantMsg: AiMessage = {
        id: response.messageId,
        conversationId: response.conversationId,
        role: 'ASSISTANT',
        content: response.response,
        createdAt: response.timestamp,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setSuggestedFollowUps(response.suggestedFollowUps || []);
      if (response.verifiedData) {
        setSummary(response.verifiedData);
      }
    } catch (err: any) {
      showError(err?.response?.data?.message || 'AI Assistant could not process your query.');
    } finally {
      setSendingChat(false);
    }
  };

  // Handle CSV Export
  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      const blob = await aiAssistantApi.exportFinancialReportCsv(selectedMonth, selectedCurrency);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `arbinik-financial-report-${selectedMonth}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showSuccess('Financial report CSV downloaded successfully.');
    } catch (err: any) {
      showError('Failed to generate CSV export');
    } finally {
      setExportingCsv(false);
    }
  };

  // Open apply budget modal
  const handleOpenApplyModal = (advisory: CategoryBudgetAdvisory) => {
    setSelectedAdvisoryToApply(advisory);
    setConfirmModalOpen(true);
  };

  // Confirm Apply suggested budget limit
  const handleConfirmApplyBudget = async () => {
    if (!selectedAdvisoryToApply) return;
    setApplyingBudget(true);
    try {
      await aiAssistantApi.applyBudgetRecommendation(selectedAdvisoryToApply.recommendationId);
      showSuccess(`Applied suggested limit of ${selectedCurrency} ${selectedAdvisoryToApply.suggestedLimit.toLocaleString()} for ${selectedAdvisoryToApply.categoryName}!`);
      setConfirmModalOpen(false);
      // Refresh advisor
      const updatedAdvisor = await aiAssistantApi.getBudgetAdvisor(selectedMonth, selectedCurrency);
      setBudgetAdvisor(updatedAdvisor);
    } catch (err: any) {
      showError(err?.response?.data?.message || 'Failed to apply budget limit');
    } finally {
      setApplyingBudget(false);
    }
  };

  // Save Personalization settings
  const handleSavePersonalization = async () => {
    if (!personalization) return;
    try {
      await aiAssistantApi.updatePersonalization({
        preferredCurrency: personalization.preferredCurrency,
        preferredLanguage: lang,
        preferredTimezone: personalization.preferredTimezone,
      });
      showSuccess('AI Personalization preferences updated successfully.');
    } catch (err: any) {
      showError('Failed to update personalization preferences.');
    }
  };

  // Charts data preparation
  const incomeVsExpenseData = [
    {
      name: summary?.reportingPeriod || selectedMonth,
      Income: summary?.totalIncome || 0,
      Expenses: summary?.totalExpenses || 0,
      Savings: summary?.netSavings || 0,
    },
  ];

  const categoryChartData = (summary?.topExpenseCategories || []).map((cat) => ({
    name: cat.categoryName,
    value: Number(cat.amount),
  }));

  const predictiveChartData = forecast
    ? [
        {
          name: 'Current Outflows',
          Actual: forecast.actualExpensesToDate,
          Forecasted: forecast.forecastedMonthlyExpenses,
          BudgetLimit: forecast.totalBudgetLimit,
        },
      ]
    : [];

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Top Header Bar */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center" justifyContent="space-between">
          <Grid item xs={12} md={7}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <PsychologyIcon sx={{ fontSize: 36, color: '#60A5FA' }} />
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                  {t.pageTitle}
                </Typography>
                <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                  {t.pageSubtitle}
                </Typography>
              </Box>
            </Stack>
          </Grid>

          {/* Controls: Month, Currency, Language, CSV Export */}
          <Grid item xs={12} md={5}>
            <Stack direction="row" spacing={1.5} justifyContent={{ xs: 'flex-start', md: 'flex-end' }} alignItems="center" flexWrap="wrap">
              {/* Language Toggle */}
              <Button
                variant={lang === 'hi' ? 'contained' : 'outlined'}
                size="small"
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '0.8rem',
                  borderColor: 'rgba(96, 165, 250, 0.4)',
                  bgcolor: lang === 'hi' ? '#2563EB' : 'transparent',
                }}
              >
                {lang === 'en' ? '🇮🇳 हिंदी' : '🇬🇧 English'}
              </Button>

              {/* Currency Selector */}
              <FormControl size="small" sx={{ minWidth: 95 }}>
                <Select
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                  sx={{
                    color: '#FFFFFF',
                    bgcolor: '#0B172B',
                    borderRadius: 2,
                    fontSize: '0.85rem',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(96, 165, 250, 0.3)' },
                  }}
                >
                  <MenuItem value="INR">₹ INR</MenuItem>
                  <MenuItem value="USD">$ USD</MenuItem>
                  <MenuItem value="GBP">£ GBP</MenuItem>
                  <MenuItem value="EUR">€ EUR</MenuItem>
                </Select>
              </FormControl>

              {/* Month Picker */}
              <TextField
                type="month"
                size="small"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                sx={{
                  bgcolor: '#0B172B',
                  borderRadius: 2,
                  width: 140,
                  '& input': { color: '#FFFFFF', fontSize: '0.85rem' },
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(96, 165, 250, 0.3)' },
                }}
              />

              {/* CSV Export */}
              <Tooltip title={t.exportCsv}>
                <span>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={exportingCsv ? <CircularProgress size={16} /> : <DownloadIcon />}
                    onClick={handleExportCsv}
                    disabled={exportingCsv}
                    sx={{
                      borderRadius: 2,
                      borderColor: 'rgba(56, 189, 248, 0.5)',
                      color: '#38BDF8',
                      textTransform: 'none',
                      fontSize: '0.8rem',
                    }}
                  >
                    CSV
                  </Button>
                </span>
              </Tooltip>

              {/* Refresh Button */}
              <IconButton
                size="small"
                onClick={fetchAllData}
                disabled={loadingSummary}
                sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.3)', color: '#60A5FA' }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* Tabs Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'rgba(96, 165, 250, 0.2)', mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={(_e, v) => setCurrentTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              color: '#94A3B8',
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.9rem',
              minHeight: 48,
              '&.Mui-selected': { color: '#60A5FA' },
            },
            '& .MuiTabs-indicator': { backgroundColor: '#60A5FA' },
          }}
        >
          <Tab icon={<AutoAwesomeIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={t.tabOverview} />
          <Tab icon={<LightbulbIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={t.tabRecommendations} />
          <Tab icon={<SpeedIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={t.tabPredictive} />
          <Tab icon={<PriceCheckIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={t.tabBudgetAdvisor} />
          <Tab icon={<HealthAndSafetyIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={t.tabWellness} />
          <Tab icon={<TuneIcon sx={{ fontSize: 18 }} />} iconPosition="start" label={t.tabSettings} />
        </Tabs>
      </Box>

      {/* TAB 0: OVERVIEW & CONVERSATIONAL ASSISTANT */}
      {currentTab === 0 && (
        <Box>
          {/* Top KPI Cards */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(52, 211, 153, 0.3)', borderRadius: 3 }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.totalIncome}
                    </Typography>
                    <TrendingUpIcon sx={{ color: '#34D399', fontSize: 20 }} />
                  </Stack>
                  <Typography variant="h5" sx={{ color: '#34D399', fontWeight: 800, mt: 0.5 }}>
                    {selectedCurrency} {summary?.totalIncome?.toLocaleString() || '0.00'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    Verified incoming ledger deposits
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(248, 113, 113, 0.3)', borderRadius: 3 }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.totalExpenses}
                    </Typography>
                    <TrendingDownIcon sx={{ color: '#F87171', fontSize: 20 }} />
                  </Stack>
                  <Typography variant="h5" sx={{ color: '#F87171', fontWeight: 800, mt: 0.5 }}>
                    {selectedCurrency} {summary?.totalExpenses?.toLocaleString() || '0.00'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    Posted category expenses & transfers
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.3)', borderRadius: 3 }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.netSavings}
                    </Typography>
                    <SavingsIcon sx={{ color: '#60A5FA', fontSize: 20 }} />
                  </Stack>
                  <Typography variant="h5" sx={{ color: '#60A5FA', fontWeight: 800, mt: 0.5 }}>
                    {selectedCurrency} {summary?.netSavings?.toLocaleString() || '0.00'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    Savings Rate: {summary?.savingsRate || 0}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(251, 191, 36, 0.3)', borderRadius: 3 }}>
                <CardContent sx={{ p: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.budgetUtilization}
                    </Typography>
                    <DonutLargeIcon sx={{ color: '#FBBF24', fontSize: 20 }} />
                  </Stack>
                  <Typography variant="h5" sx={{ color: '#FBBF24', fontWeight: 800, mt: 0.5 }}>
                    {summary?.budgetUtilization || 0}%
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    Limit: {selectedCurrency} {summary?.totalBudgetLimit?.toLocaleString() || '0.00'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Main Content: Left Chat Assistant + Right Charts */}
          <Grid container spacing={3}>
            {/* Left Column: Conversational Assistant */}
            <Grid item xs={12} lg={7}>
              <Card
                sx={{
                  bgcolor: '#0B172B',
                  border: '1px solid rgba(96, 165, 250, 0.25)',
                  borderRadius: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  height: 640,
                }}
              >
                {/* Chat Header */}
                <Box
                  sx={{
                    p: 2,
                    borderBottom: '1px solid rgba(96, 165, 250, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        bgcolor: 'rgba(96, 165, 250, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <SmartToyIcon sx={{ color: '#60A5FA', fontSize: 20 }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                        ARBINIK Financial Intelligence Assistant
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#34D399', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#34D399', display: 'inline-block' }} />
                        Grounded live in PostgreSQL financial ledger
                      </Typography>
                    </Box>
                  </Stack>

                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={handleNewConversation}
                    sx={{
                      color: '#60A5FA',
                      textTransform: 'none',
                      fontSize: '0.8rem',
                      borderColor: 'rgba(96, 165, 250, 0.3)',
                    }}
                    variant="outlined"
                  >
                    New Chat
                  </Button>
                </Box>

                {/* Message Log */}
                <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
                  {messages.length === 0 ? (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                      <AutoAwesomeIcon sx={{ fontSize: 48, color: '#38BDF8', mb: 1, opacity: 0.8 }} />
                      <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 0.5 }}>
                        How can I assist your finances today?
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#94A3B8', maxWidth: 450, mx: 'auto', mb: 3 }}>
                        Ask me about your monthly spending, compare historical performance, check budget limits, or explore savings opportunities.
                      </Typography>

                      <Box sx={{ maxWidth: 500, mx: 'auto' }}>
                        <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block', mb: 1 }}>
                          {t.starterHeading}
                        </Typography>
                        <Stack direction="row" flexWrap="wrap" gap={1} justifyContent="center">
                          {starterQuestions.map((q, idx) => (
                            <Chip
                              key={idx}
                              label={q}
                              onClick={() => handleSendMessage(q)}
                              sx={{
                                bgcolor: 'rgba(96, 165, 250, 0.08)',
                                color: '#93C5FD',
                                border: '1px solid rgba(96, 165, 250, 0.25)',
                                '&:hover': { bgcolor: 'rgba(96, 165, 250, 0.2)' },
                                fontSize: '0.78rem',
                              }}
                            />
                          ))}
                        </Stack>
                      </Box>
                    </Box>
                  ) : (
                    <Stack spacing={2}>
                      {messages.map((m) => {
                        const isUser = m.role === 'USER';
                        return (
                          <Box
                            key={m.id}
                            sx={{
                              display: 'flex',
                              justifyContent: isUser ? 'flex-end' : 'flex-start',
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="flex-start"
                              sx={{
                                maxWidth: '85%',
                                flexDirection: isUser ? 'row-reverse' : 'row',
                              }}
                            >
                              <Box
                                sx={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: '50%',
                                  bgcolor: isUser ? 'rgba(56, 189, 248, 0.2)' : 'rgba(96, 165, 250, 0.2)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  mt: 0.5,
                                }}
                              >
                                {isUser ? <PersonIcon sx={{ fontSize: 16, color: '#38BDF8' }} /> : <SmartToyIcon sx={{ fontSize: 16, color: '#60A5FA' }} />}
                              </Box>

                              <Paper
                                sx={{
                                  p: 2,
                                  borderRadius: 3,
                                  bgcolor: isUser ? '#1E293B' : '#080F1C',
                                  border: isUser ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(96, 165, 250, 0.25)',
                                  color: '#F8FAFC',
                                }}
                              >
                                <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                                  {m.content}
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 1, textAlign: isUser ? 'right' : 'left' }}>
                                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </Typography>
                              </Paper>
                            </Stack>
                          </Box>
                        );
                      })}

                      {sendingChat && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#60A5FA', p: 1 }}>
                          <CircularProgress size={16} color="inherit" />
                          <Typography variant="caption">Calculating verified financial intelligence from ledger...</Typography>
                        </Box>
                      )}
                      <div ref={messagesEndRef} />
                    </Stack>
                  )}
                </Box>

                {/* Suggested Follow-Ups */}
                {suggestedFollowUps.length > 0 && (
                  <Box sx={{ px: 2, py: 1, borderTop: '1px solid rgba(96, 165, 250, 0.1)' }}>
                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.5}>
                      {suggestedFollowUps.map((fu, idx) => (
                        <Chip
                          key={idx}
                          label={fu}
                          size="small"
                          onClick={() => handleSendMessage(fu)}
                          sx={{
                            bgcolor: 'rgba(56, 189, 248, 0.1)',
                            color: '#7DD3FC',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                            fontSize: '0.72rem',
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}

                {/* Input Bar */}
                <Box sx={{ p: 2, borderTop: '1px solid rgba(96, 165, 250, 0.2)' }}>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder={t.askPlaceholder}
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      sx={{
                        bgcolor: '#080F1C',
                        borderRadius: 2,
                        '& input': { color: '#FFFFFF', fontSize: '0.9rem' },
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(96, 165, 250, 0.3)' },
                      }}
                    />
                    <Button
                      variant="contained"
                      onClick={() => handleSendMessage()}
                      disabled={sendingChat || !inputMessage.trim()}
                      sx={{
                        bgcolor: '#2563EB',
                        '&:hover': { bgcolor: '#1D4ED8' },
                        borderRadius: 2,
                        minWidth: 48,
                        px: 2,
                      }}
                    >
                      <SendIcon fontSize="small" />
                    </Button>
                  </Stack>
                </Box>
              </Card>
            </Grid>

            {/* Right Column: Visual Charts & Analytics */}
            <Grid item xs={12} lg={5}>
              <Stack spacing={3}>
                {/* Income vs Expenses Chart */}
                <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.25)', borderRadius: 3 }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
                      Income vs Expenses & Savings Flow
                    </Typography>
                    <Box sx={{ height: 210, width: '100%' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={incomeVsExpenseData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <XAxis dataKey="name" stroke="#64748B" />
                          <YAxis stroke="#64748B" />
                          <RechartsTooltip contentStyle={{ backgroundColor: '#080F1C', borderColor: 'rgba(96, 165, 250, 0.3)', color: '#FFF' }} />
                          <Legend />
                          <Bar dataKey="Income" fill="#34D399" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Expenses" fill="#F87171" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Savings" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>

                {/* Category Donut Chart */}
                <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.25)', borderRadius: 3 }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
                      Category Spending Breakdown
                    </Typography>
                    {categoryChartData.length > 0 ? (
                      <Box sx={{ height: 210, width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={48} outerRadius={78} paddingAngle={4} dataKey="value">
                              {categoryChartData.map((_entry, index) => (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                            <RechartsTooltip contentStyle={{ backgroundColor: '#080F1C', borderColor: 'rgba(96, 165, 250, 0.3)', color: '#FFF' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </Box>
                    ) : (
                      <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography variant="body2" sx={{ color: '#64748B' }}>
                          No categorized expenses recorded for this period.
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* TAB 1: SMART RECOMMENDATIONS */}
      {currentTab === 1 && (
        <Box>
          <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
            {t.tabRecommendations}
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
            Explainable savings, cost-reduction, and optimization actions based on verified ledger history.
          </Typography>

          <Grid container spacing={3}>
            {smartRecs.map((rec) => (
              <Grid item xs={12} md={6} key={rec.id}>
                <Card
                  sx={{
                    bgcolor: '#0B172B',
                    border: '1px solid rgba(96, 165, 250, 0.25)',
                    borderRadius: 3,
                    p: 2.5,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                      <Typography variant="subtitle1" sx={{ color: '#60A5FA', fontWeight: 700 }}>
                        {rec.title}
                      </Typography>
                      <Chip
                        label={rec.priority}
                        size="small"
                        sx={{
                          bgcolor: rec.priority === 'HIGH' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(251, 191, 36, 0.2)',
                          color: rec.priority === 'HIGH' ? '#F87171' : '#FBBF24',
                          fontWeight: 700,
                        }}
                      />
                    </Stack>

                    {/* Observation */}
                    <Box sx={{ p: 1.5, bgcolor: '#080F1C', borderRadius: 2, mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block' }}>
                        OBSERVATION:
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#E2E8F0', mt: 0.5 }}>
                        {rec.observation}
                      </Typography>
                    </Box>

                    {/* Supporting Data */}
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 700, display: 'block' }}>
                        SUPPORTING LEDGER DATA:
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#38BDF8' }}>
                        {rec.supportingData}
                      </Typography>
                    </Box>

                    {/* Explanation */}
                    <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2, lineHeight: 1.6 }}>
                      {rec.explanation}
                    </Typography>
                  </Box>

                  {/* Suggested Action */}
                  <Alert severity="info" sx={{ bgcolor: 'rgba(37, 99, 235, 0.1)', color: '#93C5FD', borderColor: 'rgba(96, 165, 250, 0.3)' }}>
                    <strong>Action:</strong> {rec.suggestedAction}
                  </Alert>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* TAB 2: PREDICTIVE ANALYTICS */}
      {currentTab === 2 && (
        <Box>
          <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
            {t.tabPredictive}
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
            Run-rate velocity expense projections with statistical confidence bands and category forecasts.
          </Typography>

          {forecast && (
            <Stack spacing={3}>
              {/* Velocity & Projection KPI Cards */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: 3, p: 2 }}>
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.forecastVelocity}
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#38BDF8', fontWeight: 800, mt: 0.5 }}>
                      {forecast.currency} {forecast.dailySpendingVelocity?.toLocaleString()} / day
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Current daily average pace
                    </Typography>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(248, 113, 113, 0.3)', borderRadius: 3, p: 2 }}>
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.forecastMonthly}
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#F87171', fontWeight: 800, mt: 0.5 }}>
                      {forecast.currency} {forecast.forecastedMonthlyExpenses?.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Spent to date: {forecast.currency} {forecast.actualExpensesToDate?.toLocaleString()}
                    </Typography>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(52, 211, 153, 0.3)', borderRadius: 3, p: 2 }}>
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.forecastSavings}
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#34D399', fontWeight: 800, mt: 0.5 }}>
                      {forecast.currency} {forecast.forecastedMonthlySavings?.toLocaleString()}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Projected month-end reserve
                    </Typography>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(251, 191, 36, 0.3)', borderRadius: 3, p: 2 }}>
                    <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700 }}>
                      {t.confidenceBand}
                    </Typography>
                    <Typography variant="subtitle1" sx={{ color: '#FBBF24', fontWeight: 800, mt: 0.5 }}>
                      [{forecast.currency} {forecast.lowerConfidenceBound?.toLocaleString()} – {forecast.upperConfidenceBound?.toLocaleString()}]
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      90%–112% asymmetric volatility range
                    </Typography>
                  </Card>
                </Grid>
              </Grid>

              {/* Category Projections Table */}
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.25)', borderRadius: 3, p: 2.5 }}>
                <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 2 }}>
                  Category Run-Rate Projections
                </Typography>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ '& th': { color: '#94A3B8', borderBottom: '1px solid rgba(96, 165, 250, 0.2)', fontWeight: 700 } }}>
                      <TableCell>Category</TableCell>
                      <TableCell align="right">Current Spend ({forecast.currency})</TableCell>
                      <TableCell align="right">Projected Spend ({forecast.currency})</TableCell>
                      <TableCell align="right">Monthly Budget ({forecast.currency})</TableCell>
                      <TableCell align="center">Projected Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {forecast.categoryForecasts.map((cf, idx) => (
                      <TableRow key={idx} sx={{ '& td': { color: '#E2E8F0', borderBottom: '1px solid rgba(96, 165, 250, 0.1)' } }}>
                        <TableCell sx={{ fontWeight: 600 }}>{cf.categoryName}</TableCell>
                        <TableCell align="right">{cf.actualAmount?.toLocaleString()}</TableCell>
                        <TableCell align="right" sx={{ color: '#F87171', fontWeight: 700 }}>{cf.forecastedAmount?.toLocaleString()}</TableCell>
                        <TableCell align="right">{cf.monthlyBudgetLimit > 0 ? cf.monthlyBudgetLimit?.toLocaleString() : 'Unbudgeted'}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={cf.projectedStatus}
                            size="small"
                            sx={{
                              bgcolor:
                                cf.projectedStatus === 'BUDGET_EXCEEDED'
                                  ? 'rgba(239, 68, 68, 0.2)'
                                  : cf.projectedStatus === 'APPROACHING_LIMIT'
                                  ? 'rgba(251, 191, 36, 0.2)'
                                  : 'rgba(52, 211, 153, 0.2)',
                              color:
                                cf.projectedStatus === 'BUDGET_EXCEEDED'
                                  ? '#F87171'
                                  : cf.projectedStatus === 'APPROACHING_LIMIT'
                                  ? '#FBBF24'
                                  : '#34D399',
                              fontWeight: 700,
                              fontSize: '0.7rem',
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>

              {/* Methodology & Uncertainty Note */}
              <Alert severity="info" sx={{ bgcolor: '#080F1C', color: '#94A3B8', borderColor: 'rgba(96, 165, 250, 0.3)' }}>
                <strong>Methodology:</strong> {forecast.methodology}. {forecast.uncertaintyExplanation}
              </Alert>
            </Stack>
          )}
        </Box>
      )}

      {/* TAB 3: SMART BUDGET ADVISOR */}
      {currentTab === 3 && (
        <Box>
          <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
            {t.tabBudgetAdvisor}
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
            Continuous adherence evaluation with suggested realistic limits. Explicit user approval is strictly required to apply limit changes.
          </Typography>

          {budgetAdvisor && (
            <Stack spacing={3}>
              {/* Advisor Overall Advice Alert */}
              <Alert
                severity={budgetAdvisor.categoriesOverBudgetCount > 0 ? 'error' : budgetAdvisor.categoriesApproachingLimitCount > 0 ? 'warning' : 'success'}
                sx={{ bgcolor: '#080F1C', color: '#FFFFFF', borderColor: 'rgba(96, 165, 250, 0.3)' }}
              >
                {budgetAdvisor.overallAdvice}
              </Alert>

              {/* Category Advisory Cards */}
              <Grid container spacing={2.5}>
                {budgetAdvisor.categories.map((c) => (
                  <Grid item xs={12} md={6} key={c.recommendationId || c.categoryId}>
                    <Card
                      sx={{
                        bgcolor: '#0B172B',
                        border: '1px solid rgba(96, 165, 250, 0.25)',
                        borderRadius: 3,
                        p: 2.5,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                          <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                            {c.categoryName}
                          </Typography>
                          <Chip
                            label={c.status}
                            size="small"
                            sx={{
                              bgcolor:
                                c.status === 'BUDGET_EXCEEDED'
                                  ? 'rgba(239, 68, 68, 0.2)'
                                  : c.status === 'APPROACHING_LIMIT'
                                  ? 'rgba(251, 191, 36, 0.2)'
                                  : 'rgba(52, 211, 153, 0.2)',
                              color:
                                c.status === 'BUDGET_EXCEEDED'
                                  ? '#F87171'
                                  : c.status === 'APPROACHING_LIMIT'
                                  ? '#FBBF24'
                                  : '#34D399',
                              fontWeight: 700,
                            }}
                          />
                        </Stack>

                        {/* Spend vs Limit */}
                        <Typography variant="body2" sx={{ color: '#94A3B8', mb: 0.5 }}>
                          Current Spend: <strong>{budgetAdvisor.currency} {c.actualSpend?.toLocaleString()}</strong> of {budgetAdvisor.currency} {c.currentLimit?.toLocaleString()} limit ({c.utilizationPercentage}%)
                        </Typography>

                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, Number(c.utilizationPercentage) || 0)}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: 'rgba(255, 255, 255, 0.1)',
                            mb: 2,
                            '& .MuiLinearProgress-bar': {
                              bgcolor:
                                c.status === 'BUDGET_EXCEEDED'
                                  ? '#F87171'
                                  : c.status === 'APPROACHING_LIMIT'
                                  ? '#FBBF24'
                                  : '#34D399',
                            },
                          }}
                        />

                        {/* Rationale */}
                        <Typography variant="caption" sx={{ color: '#CBD5E1', display: 'block', mb: 2, lineHeight: 1.5 }}>
                          {c.reason}
                        </Typography>
                      </Box>

                      {/* Action Button: Apply Suggested Limit */}
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1, borderTop: '1px solid rgba(96, 165, 250, 0.15)' }}>
                        <Box>
                          <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                            SUGGESTED LIMIT:
                          </Typography>
                          <Typography variant="subtitle1" sx={{ color: '#38BDF8', fontWeight: 800 }}>
                            {budgetAdvisor.currency} {c.suggestedLimit?.toLocaleString()}
                          </Typography>
                        </Box>

                        {c.isUserApplied ? (
                          <Chip label={t.appliedBadge} color="success" size="small" icon={<CheckCircleIcon />} />
                        ) : (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleOpenApplyModal(c)}
                            sx={{
                              bgcolor: '#2563EB',
                              '&:hover': { bgcolor: '#1D4ED8' },
                              textTransform: 'none',
                              borderRadius: 2,
                              fontSize: '0.8rem',
                            }}
                          >
                            {t.applySuggestedLimit}
                          </Button>
                        )}
                      </Stack>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          )}

          {/* Explicit Confirmation Modal */}
          <Dialog
            open={confirmModalOpen}
            onClose={() => setConfirmModalOpen(false)}
            PaperProps={{ sx: { bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.3)', borderRadius: 3, color: '#FFF' } }}
          >
            <DialogTitle sx={{ fontWeight: 700, color: '#60A5FA' }}>
              {t.confirmApplyTitle}
            </DialogTitle>
            <DialogContent>
              <Typography variant="body2" sx={{ color: '#CBD5E1', mb: 2 }}>
                {t.confirmApplyText} <strong>{selectedAdvisoryToApply?.categoryName}</strong>?
              </Typography>
              <Paper sx={{ p: 2, bgcolor: '#080F1C', borderRadius: 2 }}>
                <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                  Current Limit: <strong>{budgetAdvisor?.currency} {selectedAdvisoryToApply?.currentLimit?.toLocaleString()}</strong>
                </Typography>
                <Typography variant="body1" sx={{ color: '#38BDF8', fontWeight: 700, mt: 0.5 }}>
                  New Suggested Limit: <strong>{budgetAdvisor?.currency} {selectedAdvisoryToApply?.suggestedLimit?.toLocaleString()}</strong>
                </Typography>
              </Paper>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setConfirmModalOpen(false)} sx={{ color: '#94A3B8', textTransform: 'none' }}>
                {t.cancelButton}
              </Button>
              <Button
                variant="contained"
                onClick={handleConfirmApplyBudget}
                disabled={applyingBudget}
                sx={{ bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' }, textTransform: 'none' }}
              >
                {applyingBudget ? <CircularProgress size={18} /> : t.confirmButton}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}

      {/* TAB 4: FINANCIAL WELLNESS */}
      {currentTab === 4 && (
        <Box>
          <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
            {t.tabWellness}
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
            Explainable composite 0–100 wellness index derived from 5 fundamental pillars of personal financial resilience.
          </Typography>

          {wellness && (
            <Stack spacing={3}>
              {/* Overall Score Header Card */}
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.3)', borderRadius: 3, p: 3 }}>
                <Grid container spacing={3} alignItems="center">
                  <Grid item xs={12} sm={4} sx={{ textAlign: 'center' }}>
                    <Box
                      sx={{
                        width: 130,
                        height: 130,
                        borderRadius: '50%',
                        border: '6px solid',
                        borderColor: wellness.overallScore >= 85 ? '#34D399' : wellness.overallScore >= 70 ? '#60A5FA' : '#FBBF24',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                      }}
                    >
                      <Typography variant="h3" sx={{ fontWeight: 900, color: '#FFFFFF' }}>
                        {wellness.overallScore}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                        / 100
                      </Typography>
                    </Box>
                    <Chip
                      label={wellness.rating}
                      sx={{
                        mt: 1.5,
                        fontWeight: 800,
                        bgcolor: wellness.overallScore >= 85 ? 'rgba(52, 211, 153, 0.2)' : 'rgba(96, 165, 250, 0.2)',
                        color: wellness.overallScore >= 85 ? '#34D399' : '#60A5FA',
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={8}>
                    <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
                      Executive Wellness Diagnosis
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#CBD5E1', lineHeight: 1.6, mb: 2 }}>
                      {wellness.summary}
                    </Typography>

                    {/* Top Strengths */}
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" sx={{ color: '#34D399', fontWeight: 700, display: 'block' }}>
                        DEMONSTRATED STRENGTHS:
                      </Typography>
                      {wellness.topStrengths.map((str, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 0.3 }}>
                          • {str}
                        </Typography>
                      ))}
                    </Box>

                    {/* Priority Actions */}
                    <Box>
                      <Typography variant="caption" sx={{ color: '#FBBF24', fontWeight: 700, display: 'block' }}>
                        PRIORITY IMPROVEMENTS:
                      </Typography>
                      {wellness.priorityActions.map((act, idx) => (
                        <Typography key={idx} variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 0.3 }}>
                          • {act}
                        </Typography>
                      ))}
                    </Box>
                  </Grid>
                </Grid>
              </Card>

              {/* 5-Pillar Score Cards */}
              <Grid container spacing={2}>
                {wellness.pillars.map((p, idx) => (
                  <Grid item xs={12} sm={6} md={2.4} key={idx}>
                    <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.2)', borderRadius: 3, p: 2 }}>
                      <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 700, display: 'block' }}>
                        {p.name}
                      </Typography>
                      <Typography variant="h5" sx={{ color: '#60A5FA', fontWeight: 800, my: 0.5 }}>
                        {p.score} <span style={{ fontSize: '0.75rem', color: '#64748B' }}>({p.weightPercentage}% wt)</span>
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={p.score}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          bgcolor: 'rgba(255, 255, 255, 0.1)',
                          mb: 1,
                          '& .MuiLinearProgress-bar': { bgcolor: p.score >= 80 ? '#34D399' : p.score >= 60 ? '#60A5FA' : '#FBBF24' },
                        }}
                      />
                      <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontSize: '0.7rem' }}>
                        {p.detail}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Methodology Disclaimer */}
              <Alert severity="info" sx={{ bgcolor: '#080F1C', color: '#94A3B8', borderColor: 'rgba(96, 165, 250, 0.3)' }}>
                <strong>{t.methodologyNote}:</strong> {wellness.methodologyDisclaimer}
              </Alert>
            </Stack>
          )}
        </Box>
      )}

      {/* TAB 5: REPORTS & PERSONALIZATION */}
      {currentTab === 5 && (
        <Box>
          <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
            {t.tabSettings}
          </Typography>
          <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3 }}>
            Customize your base reporting currency, language localization, and generate itemized CSV financial statements.
          </Typography>

          <Grid container spacing={3}>
            {/* Personalization Settings Form */}
            <Grid item xs={12} md={7}>
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(96, 165, 250, 0.25)', borderRadius: 3, p: 3 }}>
                <Typography variant="subtitle1" sx={{ color: '#60A5FA', fontWeight: 700, mb: 2 }}>
                  {t.personalizationHeading}
                </Typography>

                <Stack spacing={2.5}>
                  {/* Currency */}
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94A3B8' }}>{t.currencyLabel}</InputLabel>
                    <Select
                      value={personalization?.preferredCurrency || selectedCurrency}
                      label={t.currencyLabel}
                      onChange={(e) => setPersonalization((prev) => prev ? { ...prev, preferredCurrency: e.target.value } : null)}
                      sx={{ color: '#FFF', bgcolor: '#080F1C', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(96, 165, 250, 0.3)' } }}
                    >
                      <MenuItem value="INR">INR (₹) — Indian Rupee</MenuItem>
                      <MenuItem value="USD">USD ($) — United States Dollar</MenuItem>
                      <MenuItem value="GBP">GBP (£) — British Pound</MenuItem>
                      <MenuItem value="EUR">EUR (€) — Euro</MenuItem>
                    </Select>
                  </FormControl>

                  {/* Language */}
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94A3B8' }}>{t.languageLabel}</InputLabel>
                    <Select
                      value={lang}
                      label={t.languageLabel}
                      onChange={(e) => setLang(e.target.value as 'en' | 'hi')}
                      sx={{ color: '#FFF', bgcolor: '#080F1C', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(96, 165, 250, 0.3)' } }}
                    >
                      <MenuItem value="en">English (Global FinTech)</MenuItem>
                      <MenuItem value="hi">हिंदी (Hindi Localization)</MenuItem>
                    </Select>
                  </FormControl>

                  {/* Timezone */}
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94A3B8' }}>{t.timezoneLabel}</InputLabel>
                    <Select
                      value={personalization?.preferredTimezone || 'Asia/Kolkata'}
                      label={t.timezoneLabel}
                      onChange={(e) => setPersonalization((prev) => prev ? { ...prev, preferredTimezone: e.target.value } : null)}
                      sx={{ color: '#FFF', bgcolor: '#080F1C', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(96, 165, 250, 0.3)' } }}
                    >
                      <MenuItem value="Asia/Kolkata">Asia/Kolkata (IST +05:30)</MenuItem>
                      <MenuItem value="Europe/London">Europe/London (GMT/BST +00:00)</MenuItem>
                      <MenuItem value="Europe/Berlin">Europe/Berlin (CET +01:00)</MenuItem>
                      <MenuItem value="Europe/Paris">Europe/Paris (CET +01:00)</MenuItem>
                      <MenuItem value="America/New_York">America/New_York (EST -05:00)</MenuItem>
                    </Select>
                  </FormControl>

                  <Button
                    variant="contained"
                    onClick={handleSavePersonalization}
                    sx={{
                      bgcolor: '#2563EB',
                      '&:hover': { bgcolor: '#1D4ED8' },
                      textTransform: 'none',
                      borderRadius: 2,
                      fontWeight: 700,
                      alignSelf: 'flex-start',
                    }}
                  >
                    {t.savePreferences}
                  </Button>
                </Stack>
              </Card>
            </Grid>

            {/* Statement Export Card */}
            <Grid item xs={12} md={5}>
              <Card sx={{ bgcolor: '#0B172B', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: 3, p: 3 }}>
                <Typography variant="subtitle1" sx={{ color: '#38BDF8', fontWeight: 700, mb: 1 }}>
                  Official Ledger Statement Export
                </Typography>
                <Typography variant="body2" sx={{ color: '#94A3B8', mb: 3, lineHeight: 1.6 }}>
                  Generate an RFC-4180 compliant CSV statement containing your executive summary, category allocations, and itemized ledger postings for <strong>{selectedMonth}</strong>.
                </Typography>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={exportingCsv ? <CircularProgress size={18} /> : <DownloadIcon />}
                  onClick={handleExportCsv}
                  disabled={exportingCsv}
                  sx={{
                    borderColor: 'rgba(56, 189, 248, 0.5)',
                    color: '#38BDF8',
                    textTransform: 'none',
                    py: 1.2,
                    borderRadius: 2,
                    fontWeight: 700,
                  }}
                >
                  {exportingCsv ? t.downloading : t.exportCsv}
                </Button>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}
    </Container>
  );
};
