import request from '@/config/axios'

export type StockBackupStrategy = 'MERGE' | 'OVERWRITE'

export interface StockBackupImportRespVO {
  importedAt: string | null
  strategy: StockBackupStrategy
  totalImported: number
  skippedCount: number
  importedCounts: Record<string, number>
  errors: string[]
}

export interface StockBackupFilePayload {
  version?: string
  exportedAt?: string | null
  totalRecords?: number
  [key: string]: unknown
}

export const BackupStockApi = {
  exportData: () =>
    request.get<StockBackupFilePayload>({ url: '/finance/stock-backup/export' }),

  importData: (payload: StockBackupFilePayload, strategy: StockBackupStrategy) =>
    request.post<StockBackupImportRespVO>({
      url: '/finance/stock-backup/import',
      data: payload,
      params: { strategy }
    })
}
