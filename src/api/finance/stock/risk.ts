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

export const RiskStockApi = {
  getRiskOverview: () =>
    request.get<StockRiskOverviewVO>({ url: '/finance/stock-risk/overview' })
}
