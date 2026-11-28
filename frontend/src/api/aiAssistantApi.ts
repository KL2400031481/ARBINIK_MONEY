import { apiClient } from './client';

export interface AiChatRequest {
  conversationId?: string;
  message: string;
  currency?: string;
  timeframe?: string;
}

export interface AiCategorySpending {
  categoryId: string | null;
  categoryName: string;
  categoryCode: string;
  amount: number;
  percentage: number;
  color: string;
  icon: string;
}

export interface AiCurrencySummary {
  currency: string;
  availableBalance: number;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
}

export interface CategoryMonthlyDelta {
  categoryName: string;
  currentMonthAmount: number;
  previousMonthAmount: number;
  deltaAmount: number;
  deltaPercentage: number;
}

export interface AiMonthlyComparison {
  currentMonth: string;
  previousMonth: string;
  currentMonthIncome: number;
  previousMonthIncome: number;
  incomeChangePercentage: number;
  currentMonthExpenses: number;
  previousMonthExpenses: number;
  expenseChangePercentage: number;
  currentMonthSavings: number;
  previousMonthSavings: number;
  savingsDifference: number;
  currentMonthTxCount: number;
  previousMonthTxCount: number;
  categoryDeltas: CategoryMonthlyDelta[];
}

export interface AiFinancialSummary {
  reportingPeriod: string;
  currency: string;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  budgetUtilization: number;
  totalTransactions: number;
  totalBudgetLimit: number;
  topExpenseCategories: AiCategorySpending[];
  currencyBreakdowns: AiCurrencySummary[];
  monthlyComparison: AiMonthlyComparison | null;
}

export interface AiRecommendation {
  id: string;
  title: string;
  category: string;
  description: string;
  potentialMonthlySavings: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface AiFinancialInsights {
  headline: string;
  status: 'EXCELLENT' | 'HEALTHY' | 'CAUTION' | 'OVER_BUDGET';
  keyObservations: string[];
  anomalyAlerts: string[];
  recommendations: AiRecommendation[];
}

export interface AiMessage {
  id: string;
  conversationId: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM';
  content: string;
  metadata?: string;
  createdAt: string;
}

export interface AiConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export interface AiChatResponse {
  conversationId: string;
  messageId: string;
  response: string;
  intent: string;
  verifiedData: AiFinancialSummary;
  suggestedFollowUps: string[];
  timestamp: string;
}

// -----------------------------------------------------------------
// PHASE 2: ADVANCED FINANCIAL INTELLIGENCE INTERFACES
// -----------------------------------------------------------------

export interface AiSmartRecommendation {
  id: string;
  title: string;
  observation: string;
  supportingData: string;
  explanation: string;
  suggestedAction: string;
  reportingPeriod: string;
  currency: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  potentialMonthlySavings: number;
  category: string;
}

export interface CategoryForecastItem {
  categoryName: string;
  categoryCode: string;
  actualAmount: number;
  forecastedAmount: number;
  monthlyBudgetLimit: number;
  projectedStatus: 'WITHIN_BUDGET' | 'APPROACHING_LIMIT' | 'BUDGET_EXCEEDED' | 'UNTRACKED';
}

export interface AiPredictiveForecast {
  forecastPeriod: string;
  currency: string;
  actualExpensesToDate: number;
  forecastedMonthlyExpenses: number;
  lowerConfidenceBound: number;
  upperConfidenceBound: number;
  forecastedMonthlySavings: number;
  dailySpendingVelocity: number;
  totalBudgetLimit: number;
  projectedBudgetOverrun: number;
  historicalPeriodUsed: string;
  methodology: string;
  hasSufficientHistory: boolean;
  uncertaintyExplanation: string;
  categoryForecasts: CategoryForecastItem[];
}

export interface CategoryBudgetAdvisory {
  recommendationId: string;
  categoryId: string;
  categoryName: string;
  categoryCode: string;
  color: string;
  icon: string;
  currentLimit: number;
  actualSpend: number;
  remainingAmount: number;
  utilizationPercentage: number;
  status: 'WITHIN_BUDGET' | 'APPROACHING_LIMIT' | 'BUDGET_EXCEEDED' | 'INSUFFICIENT_DATA';
  suggestedLimit: number;
  reason: string;
  isUserApplied: boolean;
}

export interface AiSmartBudgetAdvisor {
  budgetMonth: string;
  currency: string;
  totalBudgetLimit: number;
  totalActualSpend: number;
  totalRemaining: number;
  overallUtilizationPercentage: number;
  categoriesOverBudgetCount: number;
  categoriesApproachingLimitCount: number;
  overallAdvice: string;
  categories: CategoryBudgetAdvisory[];
}

export interface WellnessPillarScore {
  name: string;
  score: number;
  weightPercentage: number;
  status: 'STRONG' | 'ADEQUATE' | 'CONCERNING';
  detail: string;
}

export interface AiFinancialWellness {
  overallScore: number;
  rating: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_ATTENTION';
  summary: string;
  currency: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  netSavings: number;
  savingsRatePercentage: number;
  expenseToIncomeRatio: number;
  pillars: WellnessPillarScore[];
  topStrengths: string[];
  priorityActions: string[];
  methodologyDisclaimer: string;
}

export interface AiPersonalization {
  preferredCurrency: string;
  preferredLanguage: string;
  preferredTimezone: string;
  aiAdvisoryActive: boolean;
  riskAppetite: string;
}

export const aiAssistantApi = {
  // Send chat prompt to AI Financial Assistant
  chat: async (request: AiChatRequest): Promise<AiChatResponse> => {
    const res = await apiClient.post<{ data: AiChatResponse }>('/ai/financial-assistant/chat', request);
    return res.data.data;
  },

  // List user conversations
  listConversations: async (page: number = 0, size: number = 20): Promise<{ content: AiConversation[]; totalElements: number }> => {
    const res = await apiClient.get<{ data: { content: AiConversation[]; totalElements: number } }>('/ai/financial-assistant/conversations', {
      params: { page, size },
    });
    return res.data.data;
  },

  // Create new conversation
  createConversation: async (title?: string): Promise<AiConversation> => {
    const res = await apiClient.post<{ data: AiConversation }>('/ai/financial-assistant/conversations', null, {
      params: { title },
    });
    return res.data.data;
  },

  // Get messages for a conversation
  getConversationMessages: async (id: string): Promise<AiMessage[]> => {
    const res = await apiClient.get<{ data: AiMessage[] }>(`/ai/financial-assistant/conversations/${id}/messages`);
    return res.data.data;
  },

  // Delete conversation
  deleteConversation: async (id: string): Promise<void> => {
    await apiClient.delete(`/ai/financial-assistant/conversations/${id}`);
  },

  // Get Monthly Summary
  getSummary: async (month?: string, currency: string = 'INR'): Promise<AiFinancialSummary> => {
    const res = await apiClient.get<{ data: AiFinancialSummary }>('/ai/financial-assistant/summary', {
      params: { month, currency },
    });
    return res.data.data;
  },

  // Get Financial Health Insights
  getInsights: async (month?: string, currency: string = 'INR'): Promise<AiFinancialInsights> => {
    const res = await apiClient.get<{ data: AiFinancialInsights }>('/ai/financial-assistant/insights', {
      params: { month, currency },
    });
    return res.data.data;
  },

  // Get Standard Recommendations
  getRecommendations: async (month?: string, currency: string = 'INR'): Promise<AiRecommendation[]> => {
    const res = await apiClient.get<{ data: AiRecommendation[] }>('/ai/financial-assistant/recommendations', {
      params: { month, currency },
    });
    return res.data.data;
  },

  // PHASE 2: Get Smart Explainable Recommendations
  getSmartRecommendations: async (month?: string, currency: string = 'INR'): Promise<AiSmartRecommendation[]> => {
    const res = await apiClient.get<{ data: AiSmartRecommendation[] }>('/ai/financial-assistant/recommendations/smart', {
      params: { month, currency },
    });
    return res.data.data;
  },

  // PHASE 2: Get Predictive Expense Forecast
  getPredictiveForecast: async (month?: string, currency: string = 'INR'): Promise<AiPredictiveForecast> => {
    const res = await apiClient.get<{ data: AiPredictiveForecast }>('/ai/financial-assistant/predictive/forecast', {
      params: { month, currency },
    });
    return res.data.data;
  },

  // PHASE 2: Get AI Smart Budget Advisor
  getBudgetAdvisor: async (month?: string, currency: string = 'INR'): Promise<AiSmartBudgetAdvisor> => {
    const res = await apiClient.get<{ data: AiSmartBudgetAdvisor }>('/ai/financial-assistant/budget-advisor', {
      params: { month, currency },
    });
    return res.data.data;
  },

  // PHASE 2: Apply Suggested Budget Limit
  applyBudgetRecommendation: async (recommendationId: string): Promise<CategoryBudgetAdvisory> => {
    const res = await apiClient.post<{ data: CategoryBudgetAdvisory }>('/ai/financial-assistant/budget-advisor/apply', {
      recommendationId,
    });
    return res.data.data;
  },

  // PHASE 2: Get Financial Wellness 0-100 Score
  getFinancialWellness: async (month?: string, currency: string = 'INR'): Promise<AiFinancialWellness> => {
    const res = await apiClient.get<{ data: AiFinancialWellness }>('/ai/financial-assistant/wellness', {
      params: { month, currency },
    });
    return res.data.data;
  },

  // PHASE 2: Export Financial Report CSV
  exportFinancialReportCsv: async (month?: string, currency: string = 'INR'): Promise<Blob> => {
    const res = await apiClient.get('/ai/financial-assistant/reports/export/csv', {
      params: { month, currency },
      responseType: 'blob',
    });
    return res.data;
  },

  // PHASE 2: Personalization Settings
  getPersonalization: async (): Promise<AiPersonalization> => {
    const res = await apiClient.get<{ data: AiPersonalization }>('/ai/financial-assistant/personalization');
    return res.data.data;
  },

  updatePersonalization: async (data: Partial<AiPersonalization>): Promise<AiPersonalization> => {
    const res = await apiClient.put<{ data: AiPersonalization }>('/ai/financial-assistant/personalization', data);
    return res.data.data;
  },
};
