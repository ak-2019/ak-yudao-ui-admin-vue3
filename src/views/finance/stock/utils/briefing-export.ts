import download from '@/utils/download'

export interface BriefingExportMetric {
  label: string
  value: string
}

export interface BriefingExportData {
  title: string
  typeLabel: string
  rangeText: string
  calculationVersion?: string | null
  generatedAtText?: string
  metrics: BriefingExportMetric[]
  summaryText: string
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const buildMetaLine = (data: BriefingExportData) => {
  const parts = [data.typeLabel, data.rangeText]
  if (data.calculationVersion) parts.push(`口径 ${data.calculationVersion}`)
  if (data.generatedAtText) parts.push(`生成于 ${data.generatedAtText}`)
  return parts.join(' · ')
}

/** 导出简报为 PNG 图片（纯 Canvas 绘制，无需额外依赖） */
export const exportBriefingImage = (data: BriefingExportData) => {
  const width = 1000
  const padding = 48
  const contentWidth = width - padding * 2
  const scale = 2
  const titleFont = 'bold 30px "Microsoft YaHei", "PingFang SC", sans-serif'
  const metaFont = '14px "Microsoft YaHei", "PingFang SC", sans-serif'
  const metricLabelFont = '13px "Microsoft YaHei", "PingFang SC", sans-serif'
  const metricValueFont = 'bold 18px "Microsoft YaHei", "PingFang SC", sans-serif'
  const bodyFont = '15px "Microsoft YaHei", "PingFang SC", sans-serif'
  const lineHeight = 28

  const measureCanvas = document.createElement('canvas')
  const measureCtx = measureCanvas.getContext('2d')
  if (!measureCtx) return false

  const wrapText = (text: string, font: string, maxWidth: number): string[] => {
    measureCtx.font = font
    const lines: string[] = []
    const paragraphs = text.split(/\r?\n/)
    paragraphs.forEach((paragraph) => {
      if (!paragraph) {
        lines.push('')
        return
      }
      let current = ''
      for (const char of Array.from(paragraph)) {
        const next = current + char
        if (measureCtx.measureText(next).width > maxWidth && current) {
          lines.push(current)
          current = char
        } else {
          current = next
        }
      }
      if (current) lines.push(current)
    })
    return lines
  }

  const titleLines = wrapText(data.title || '复盘简报', titleFont, contentWidth)
  const metaLine = buildMetaLine(data)
  const metaLines = wrapText(metaLine, metaFont, contentWidth)
  const bodyLines = wrapText(data.summaryText || '', bodyFont, contentWidth)
  const metricColumns = 3
  const metricGap = 12
  const metricWidth = (contentWidth - metricGap * (metricColumns - 1)) / metricColumns
  const metricHeight = 64
  const metricRows = Math.ceil(data.metrics.length / metricColumns)

  const headerHeight = padding + titleLines.length * 40 + metaLines.length * 22 + 20
  const metricsHeight = metricRows > 0 ? metricRows * (metricHeight + metricGap) + 12 : 0
  const bodyHeight = bodyLines.length * lineHeight
  const footerHeight = 46
  const height = headerHeight + metricsHeight + bodyHeight + footerHeight + padding

  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return false
  ctx.scale(scale, scale)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  let cursorY = padding
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#111827'
  ctx.font = titleFont
  titleLines.forEach((line) => {
    ctx.fillText(line, padding, cursorY)
    cursorY += 40
  })
  ctx.fillStyle = '#6b7280'
  ctx.font = metaFont
  metaLines.forEach((line) => {
    ctx.fillText(line, padding, cursorY)
    cursorY += 22
  })
  cursorY += 20

  data.metrics.forEach((metric, index) => {
    const column = index % metricColumns
    const row = Math.floor(index / metricColumns)
    const x = padding + column * (metricWidth + metricGap)
    const y = cursorY + row * (metricHeight + metricGap)
    ctx.fillStyle = '#f3f4f6'
    ctx.fillRect(x, y, metricWidth, metricHeight)
    ctx.fillStyle = '#6b7280'
    ctx.font = metricLabelFont
    ctx.fillText(metric.label, x + 12, y + 12)
    ctx.fillStyle = '#111827'
    ctx.font = metricValueFont
    ctx.fillText(metric.value, x + 12, y + 32)
  })
  if (metricRows > 0) cursorY += metricsHeight

  ctx.fillStyle = '#1f2937'
  ctx.font = bodyFont
  bodyLines.forEach((line) => {
    if (line) ctx.fillText(line, padding, cursorY)
    cursorY += lineHeight
  })

  ctx.fillStyle = '#9ca3af'
  ctx.font = '12px "Microsoft YaHei", "PingFang SC", sans-serif'
  ctx.fillText('数据仅供参考，不构成投资建议', padding, height - padding - 12)

  const fileName = `复盘简报-${data.rangeText.replace(/\s+/g, '')}.png`
  canvas.toBlob((blob) => {
    if (blob) {
      download.file(blob, fileName, 'image/png')
    }
  }, 'image/png')
  return true
}

/** 打开打印视图，可选择“另存为 PDF”导出简报 */
export const printBriefingPdf = (data: BriefingExportData) => {
  const win = window.open('', '_blank', 'width=900,height=1000')
  if (!win) return false
  const metricsHtml = data.metrics.length
    ? `<div class="metrics">${data.metrics
        .map(
          (metric) =>
            `<div class="metric"><span>${escapeHtml(metric.label)}</span><strong>${escapeHtml(metric.value)}</strong></div>`
        )
        .join('')}</div>`
    : ''
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(data.title || '复盘简报')}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px 40px; font-family: "Microsoft YaHei", "PingFang SC", sans-serif; color: #1f2937; }
  h1 { margin: 0 0 10px; font-size: 24px; }
  .meta { margin-bottom: 18px; font-size: 12px; color: #6b7280; }
  .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
  .metric { padding: 8px 10px; background: #f3f4f6; border-radius: 6px; }
  .metric span { display: block; font-size: 11px; color: #6b7280; }
  .metric strong { font-size: 14px; }
  pre { margin: 0; padding: 14px; font-family: inherit; font-size: 13px; line-height: 1.8; white-space: pre-wrap; background: #f9fafb; border-radius: 8px; }
  .footer { margin-top: 16px; font-size: 11px; color: #9ca3af; }
  @media print { body { padding: 0; } .metrics { grid-template-columns: repeat(3, 1fr); } }
</style>
</head>
<body>
  <h1>${escapeHtml(data.title || '复盘简报')}</h1>
  <div class="meta">${escapeHtml(buildMetaLine(data))}</div>
  ${metricsHtml}
  <pre>${escapeHtml(data.summaryText || '')}</pre>
  <div class="footer">数据仅供参考，不构成投资建议</div>
</body>
</html>`
  win.document.open()
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => {
    try {
      win.print()
    } catch {
      // 用户可能已关闭打印窗口
    }
  }, 300)
  return true
}
