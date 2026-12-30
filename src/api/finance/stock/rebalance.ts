import request from '@/config/axios'

export interface StockRebalanceIndustryTargetVO {
  industry: string
  targetRatio: number
}

export interface StockRebalanceTargetVO {
  accountId: number
  targetPositionRatio: number
  maxPositionRatio: number
  maxIndustryRatio: number
  tolerancePercent: number
  minTradeAmount: number
  enabled: boolean
  remark: string | null
  updateTime: string | null
  industryTargets: StockRebalanceIndustryTargetVO[]
}

export interface StockRebalanceTargetSaveVO {
  accountId: number
  targetPositionRatio: number
  maxPositionRatio: number
  maxIndustryRatio: number
  tolerancePercent: number
  minTradeAmount: number
  enabled: boolean
  remark?: string
  industryTargets: StockRebalanceIndustryTargetVO[]
}

export interface StockRebalancePositionAdviceVO {
  stockId: number | null
  code: string | null
  name: string | null
  industry: string | null
  quantity: number | null
  price: number | null
  marketValue: number | null
  ratio: number | null
  maxRatio: number | null
  action: 'REDUCE' | 'HOLD'
  suggestedQuantity: number | null
  suggestedAmount: number | null
  reason: string | null
}

export interface StockRebalanceIndustryAdviceVO {
  industry: string
  stockCount: number
  holdingAmount: number | null
  ratio: number | null
  targetRatio: number | null
  maxRatio: number | null
  deviation: number | null
  action: 'REDUCE' | 'INCREASE' | 'HOLD'
  suggestedAmount: number | null
  reason: string | null
}

export interface StockRebalanceAdviceVO {
  generatedAt: string | null
  accountId: number | null
  accountName: string | null
  totalAsset: number | null
  holdingAmount: number | null
  availableCash: number | null
  positionRatio: number | null
  targetPositionRatio: number | null
  positionDeviation: number | null
  positionAction: 'REDUCE' | 'INCREASE' | 'HOLD'
  positionAdjustAmount: number | null
  singleStockCap: number | null
  maxIndustryRatio: number | null
  tolerancePercent: number | null
  hasAction: boolean
  riskTips: string[]
  items: StockRebalancePositionAdviceVO[]
  industryAdvices: StockRebalanceIndustryAdviceVO[]
}

export const RebalanceStockApi = {
  getTarget: (accountId: number) =>
    request.get<StockRebalanceTargetVO>({
      url: '/finance/stock-rebalance/target/get',
      params: { accountId }
    }),

  saveTarget: (data: StockRebalanceTargetSaveVO) =>
    request.post<boolean>({ url: '/finance/stock-rebalance/target/save', data }),

  getAdvice: (accountId: number) =>
    request.get<StockRebalanceAdviceVO>({
      url: '/finance/stock-rebalance/advice',
      params: { accountId }
    })
}
