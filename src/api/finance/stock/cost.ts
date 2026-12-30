import request from '@/config/axios'

export interface StockCostSummaryVO {
  tradeCount: number
  closedCount: number
  buyAmount: number | null
  sellAmount: number | null
  totalFee: number | null
  realizedProfit: number | null
  netRealizedProfit: number | null
  feeRate: number | null
  feeToProfitRate: number | null
}

export interface StockCostPositionVO {
  stockId: number | null
  code: string | null
  name: string | null
  quantity: number | null
  avgCost: number | null
  costAmount: number | null
  latestPrice: number | null
  marketValue: number | null
  breakEvenPrice: number | null
  breakEvenChangeRate: number | null
  sellFeeEstimate: number | null
  netProfit: number | null
  netProfitRate: number | null
}

export interface StockCostOverviewVO {
  generatedAt: string | null
  year: number
  commissionRate: number
  minCommission: number
  stampDutyRate: number
  transferFeeRate: number
  summary: StockCostSummaryVO
  positions: StockCostPositionVO[]
}

export interface StockCostSimulateVO {
  addAmount: number | null
  addFee: number | null
  newQuantity: number | null
  newCostAmount: number | null
  newAvgCost: number | null
  avgCostChange: number | null
  oldBreakEvenPrice: number | null
  newBreakEvenPrice: number | null
  breakEvenChange: number | null
}

export const CostStockApi = {
  getOverview: (year?: number) =>
    request.get<StockCostOverviewVO>({
      url: '/finance/stock-cost/overview',
      params: year ? { year } : undefined
    }),

  simulate: (params: {
    quantity?: number
    avgCost?: number
    addQuantity: number
    addPrice: number
  }) => request.get<StockCostSimulateVO>({ url: '/finance/stock-cost/simulate', params })
}
