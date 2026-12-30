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

export interface StockBackupRecordVO {
  id: number
  triggerType: 'MANUAL' | 'AUTO'
  fileName: string
  recordCount: number | null
  createTime: string | null
}

export const BackupStockApi = {
  exportData: () =>
    request.get<StockBackupFilePayload>({ url: '/finance/stock-backup/export' }),

  importData: (payload: StockBackupFilePayload, strategy: StockBackupStrategy) =>
    request.post<StockBackupImportRespVO>({
      url: '/finance/stock-backup/import',
      data: payload,
      params: { strategy }
    }),

  getRecordList: () =>
    request.get<StockBackupRecordVO[]>({ url: '/finance/stock-backup/record/list' }),

  getRecordPayload: (id: number) =>
    request.get<StockBackupFilePayload>({
      url: '/finance/stock-backup/record/get',
      params: { id }
    }),

  deleteRecord: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-backup/record/delete', params: { id } })
}
