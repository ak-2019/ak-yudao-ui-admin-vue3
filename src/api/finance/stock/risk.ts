import request from '@/config/axios'

export interface StockRiskPositionVO {
  code: string | null
  name: string | null
  holdingAmount: number | null
  ratio: number | null
  profitRate: number | null
}

export interface StockRiskIndustryVO {
  industry: string
  stockCount: number
  holdingAmount: number | null
  ratio: number | null
}

export interface StockRiskOverviewVO {
  generatedAt: string | null
  totalAsset: number | null
  availableAsset: number | null
  holdingAmount: number | null
  holdingProfitLoss: number | null
  positionRatio: number | null
  positionCount: number
  maxPositionRatio: number | null
  topPositionName: string | null
  topPositionRatio: number | null
  topThreeConcentration: number | null
  maxDrawdownRate: number | null
  unreadAlertCount: number
  planCount: number | null
  linkedPlanCount: number | null
  adherenceRate: number | null
  executionRate: number | null
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  riskTips: string[]
  positionRisks: StockRiskPositionVO[]
  industryRisks: StockRiskIndustryVO[]
}

export interface StockRiskCorrelationStockVO {
  stockId: number | null
  code: string | null
  name: string | null
  holdingAmount: number | null
}

export interface StockRiskMetricsVO {
  generatedAt: string | null
  benchmarkCode: string | null
  benchmarkName: string | null
  riskFreeRate: number | null
  sampleDays: number | null
  beginDate: string | null
  endDate: string | null
  annualizedReturn: number | null
  annualizedVolatility: number | null
  sharpeRatio: number | null
  maxDrawdownRate: number | null
  maxDrawdownPeakDate: string | null
  maxDrawdownTroughDate: string | null
  beta: number | null
  correlation: number | null
  message: string | null
  correlationMessage: string | null
  correlationStocks: StockRiskCorrelationStockVO[]
  correlationMatrix: Array<Array<number | null>>
}

export const RiskStockApi = {
  getRiskOverview: () =>
    request.get<StockRiskOverviewVO>({ url: '/finance/stock-risk/overview' }),

  getRiskMetrics: (benchmarkCode?: string) =>
    request.get<StockRiskMetricsVO>({
      url: '/finance/stock-risk/metrics',
      params: benchmarkCode ? { benchmarkCode } : undefined
    })
}
