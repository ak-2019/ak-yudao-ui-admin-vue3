import { WorkspaceStockApi } from './workspace-api'
import { StatisticsStockApi } from './statistics-api'
import { MarketStockApi } from './market-api'
import { InformationStockApi } from './information-api'
import { AlertStockApi } from './alert'
import { BriefingStockApi } from './briefing'
import { DimensionStockApi } from './dimension'
import { NaturalQueryStockApi } from './natural-query'
import { SharingStockApi } from './sharing'
import { MessageStockApi } from './message'
import { RiskStockApi } from './risk'
import { DataQualityStockApi } from './data-quality'
import { InvestmentAccountStockApi } from './investment-account'
import { RebalanceStockApi } from './rebalance'
import { EventStockApi } from './events'
import { BehaviorStockApi } from './behavior'
import { BackupStockApi } from './backup'
import { CostStockApi } from './cost'
import { ValuationStockApi } from './valuation'
import { InvestPlanStockApi } from './invest-plan'

export * from './types'
export * from './alert'
export * from './briefing'
export * from './dimension'
export * from './natural-query'
export * from './sharing'
export * from './message'
export * from './risk'
export * from './data-quality'
export * from './investment-account'
export * from './rebalance'
export * from './events'
export * from './behavior'
export * from './backup'
export * from './cost'
export * from './valuation'
export * from './invest-plan'
export { WorkspaceStockApi, StatisticsStockApi, MarketStockApi, InformationStockApi, AlertStockApi, BriefingStockApi, DimensionStockApi, NaturalQueryStockApi, SharingStockApi, MessageStockApi, RiskStockApi, DataQualityStockApi, InvestmentAccountStockApi, RebalanceStockApi, EventStockApi, BehaviorStockApi, BackupStockApi, CostStockApi, ValuationStockApi, InvestPlanStockApi }

/** 股票模块 API 聚合出口，保持原有按领域调用方式不变 */
export const StockApi = {
  ...WorkspaceStockApi,
  ...StatisticsStockApi,
  ...MarketStockApi,
  ...InformationStockApi,
  ...AlertStockApi,
  ...BriefingStockApi,
  ...DimensionStockApi,
  ...NaturalQueryStockApi,
  ...SharingStockApi,
  ...MessageStockApi,
  ...RiskStockApi,
  ...DataQualityStockApi,
  ...InvestmentAccountStockApi,
  ...RebalanceStockApi,
  ...EventStockApi,
  ...BehaviorStockApi,
  ...BackupStockApi,
  ...CostStockApi,
  ...ValuationStockApi,
  ...InvestPlanStockApi
}
