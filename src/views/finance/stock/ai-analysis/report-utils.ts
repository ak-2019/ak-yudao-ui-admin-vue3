import type {
  ReportRunStatus,
  ReportStatusTagType,
  ReportStatusTone,
  StreamPurpose
} from './constants'

export const reportStatusToneOf = (status: ReportRunStatus): ReportStatusTone => {
  if (['preparing', 'connecting', 'waiting', 'generating'].includes(status)) return 'active'
  if (status === 'completed') return 'success'
  if (['stopped', 'interrupted'].includes(status)) return 'warning'
  if (status === 'failed') return 'danger'
  return 'neutral'
}

export const reportStatusTagTypeOf = (tone: ReportStatusTone): ReportStatusTagType => {
  if (tone === 'active') return 'primary'
  if (tone === 'success') return 'success'
  if (tone === 'warning') return 'warning'
  if (tone === 'danger') return 'danger'
  return 'info'
}

export const reportStatusIconOf = (status: ReportRunStatus) => {
  if (status === 'preparing') return 'ep:loading'
  if (status === 'connecting') return 'ep:connection'
  if (status === 'waiting') return 'ep:timer'
  if (status === 'generating') return 'ep:magic-stick'
  if (status === 'completed') return 'ep:circle-check-filled'
  if (status === 'stopped') return 'ep:video-pause'
  if (status === 'interrupted') return 'ep:warning-filled'
  if (status === 'failed') return 'ep:circle-close-filled'
  return 'ep:document-add'
}

export const reportStatusTitleOf = (status: ReportRunStatus, purpose: StreamPurpose) => {
  if (status === 'preparing') return '正在准备分析数据'
  if (status === 'connecting') return '正在连接 AI 模型'
  if (status === 'waiting') return '模型已连接，等待首段响应'
  if (status === 'generating') {
    return purpose === 'report' ? 'AI 报告正在生成' : 'AI 正在生成回答'
  }
  if (status === 'completed') {
    return purpose === 'report' ? 'AI 报告生成完成' : 'AI 回答生成完成'
  }
  if (status === 'stopped') return '生成已停止'
  if (status === 'interrupted') return '模型连接已中断'
  if (status === 'failed') return 'AI 生成失败'
  return 'AI 报告待生成'
}

export const reportStatusLabelOf = (status: ReportRunStatus) => {
  if (status === 'preparing') return '准备数据'
  if (status === 'connecting') return '连接中'
  if (status === 'waiting') return '等待响应'
  if (status === 'generating') return '生成中'
  if (status === 'completed') return '已完成'
  if (status === 'stopped') return '已停止'
  if (status === 'interrupted') return '已中断'
  if (status === 'failed') return '失败'
  return '未开始'
}

export const reportStatusDescriptionOf = (
  status: ReportRunStatus,
  detail: string,
  purpose: StreamPurpose,
  scopeLabel: string,
  periodLabel: string,
  configured: boolean
) => {
  if (detail) return detail
  if (status === 'preparing') return `正在汇总${scopeLabel}数据并创建独立分析会话`
  if (status === 'connecting') return '数据包已经准备完成，正在建立流式连接'
  if (status === 'waiting') return '连接保持正常，模型正在读取数据，首段内容返回后会自动显示'
  if (status === 'generating') {
    return purpose === 'report'
      ? '已收到模型响应，报告内容正在逐段写入下方工作区'
      : '已收到模型响应，追问答案正在逐段写入下方工作区'
  }
  if (status === 'completed') {
    return purpose === 'report'
      ? '报告已完整生成，可以复制、下载或继续追问'
      : '本次追问已经回答完成，可以继续提问'
  }
  if (status === 'stopped') return '已按你的操作停止，已经生成的内容会继续保留'
  if (status === 'interrupted') return '连接意外关闭，已经生成的内容会保留，可以重新生成'
  if (status === 'failed') return '请求未能完成，请检查模型配置或网络后重新生成'
  return configured
    ? `选择分析区间后生成 AI ${scopeLabel}${periodLabel}`
    : '完成 AI 密钥和模型配置后即可生成报告'
}

export const formatElapsed = (seconds: number) => {
  if (seconds < 60) return `${seconds} 秒`
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes} 分 ${remainingSeconds.toString().padStart(2, '0')} 秒`
}

export const periodLabelOf = (value: string) => {
  if (value === 'DAILY') return '日报'
  if (value === 'MONTHLY') return '月报'
  if (value === 'CUSTOM') return '自定义区间'
  return '周报'
}
