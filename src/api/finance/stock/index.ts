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

export * from './types'
export * from './alert'
export * from './briefing'
export * from './dimension'
export * from './natural-query'
export * from './sharing'
export * from './message'
export { WorkspaceStockApi, StatisticsStockApi, MarketStockApi, InformationStockApi, AlertStockApi, BriefingStockApi, DimensionStockApi, NaturalQueryStockApi, SharingStockApi, MessageStockApi }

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
  ...MessageStockApi
}
