import { WorkspaceStockApi } from './workspace-api'
import { StatisticsStockApi } from './statistics-api'
import { MarketStockApi } from './market-api'
import { InformationStockApi } from './information-api'

export * from './types'
export { WorkspaceStockApi, StatisticsStockApi, MarketStockApi, InformationStockApi }

/** 股票模块 API 聚合出口，保持原有按领域调用方式不变 */
export const StockApi = {
  ...WorkspaceStockApi,
  ...StatisticsStockApi,
  ...MarketStockApi,
  ...InformationStockApi
}
