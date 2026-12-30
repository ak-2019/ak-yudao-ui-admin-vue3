import request from '@/config/axios'

export type StockEventType = 'EARNINGS' | 'DIVIDEND' | 'UNLOCK' | 'MEETING'

export interface StockEventVO {
  id: number
  stockId: number | null
  code: string | null
  name: string | null
  eventType: StockEventType
  eventTypeLabel: string | null
  title: string
  eventDate: string
  remindDays: number
  note: string | null
  reminded: boolean
  daysUntil: number | null
  createTime: string | null
}

export interface StockEventSaveVO {
  id?: number
  stockId?: number | null
  code?: string
  name?: string
  eventType: StockEventType
  title: string
  eventDate: string
  remindDays?: number
  note?: string
}

export interface StockEventListParams {
  beginDate?: string
  endDate?: string
  eventType?: StockEventType
  keyword?: string
}

export interface StockEventImportRespVO {
  total: number
  imported: number
  skipped: number
  errors: string[]
}

export const EventStockApi = {
  getEventList: (params?: StockEventListParams) =>
    request.get<StockEventVO[]>({ url: '/finance/stock-event/list', params }),

  createEvent: (data: StockEventSaveVO) =>
    request.post<number>({ url: '/finance/stock-event/create', data }),

  updateEvent: (data: StockEventSaveVO) =>
    request.put<boolean>({ url: '/finance/stock-event/update', data }),

  deleteEvent: (id: number) =>
    request.delete<boolean>({ url: '/finance/stock-event/delete', params: { id } }),

  batchImportEvents: (events: StockEventSaveVO[]) =>
    request.post<StockEventImportRespVO>({ url: '/finance/stock-event/batch-import', data: events })
}
