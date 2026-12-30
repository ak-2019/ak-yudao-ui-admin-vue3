<template>
  <div class="finance-stock-page sharing-page">
    <StockWorkspaceNav />
    <StockPageHeader
      title="共享与审计"
      eyebrow="SHARING & AUDIT"
      icon="ep:share"
      subtitle="通过只读链接分享持仓或复盘简报，向团队成员共享组合与规则，并追踪持仓、计划、规则等关键操作。"
    >
      <template #meta>
        <el-tag type="info" effect="plain">分享链接 {{ links.length }}</el-tag>
        <el-tag type="success" effect="plain">共享成员 {{ members.length }}</el-tag>
        <el-tag type="warning" effect="plain">共享给我 {{ sharedOwners.length }}</el-tag>
      </template>
      <template #actions>
        <el-button :loading="loading" @click="reloadAll">
          <Icon icon="ep:refresh" class="mr-5px" />刷新
        </el-button>
        <el-button v-hasPermi="['finance:stock-share:query']" @click="openBackup">
          <Icon icon="ep:folder-opened" class="mr-5px" />数据备份
        </el-button>
        <el-button
          v-if="activeTab === 'links'"
          v-hasPermi="['finance:stock-share:create']"
          type="primary"
          @click="openLinkCreate"
        >
          <Icon icon="ep:link" class="mr-5px" />新建分享链接
        </el-button>
        <el-button
          v-if="activeTab === 'members'"
          v-hasPermi="['finance:stock-share:create']"
          type="primary"
          @click="openMemberCreate"
        >
          <Icon icon="ep:plus" class="mr-5px" />添加共享成员
        </el-button>
      </template>
    </StockPageHeader>

    <el-tabs v-model="activeTab" class="sharing-tabs" @tab-change="handleTabChange">
      <el-tab-pane label="分享链接" name="links">
        <el-card shadow="never">
          <el-table v-loading="loading" :data="links" stripe empty-text="暂无分享链接">
            <el-table-column label="类型" width="110">
              <template #default="{ row }">
                <el-tag size="small" effect="plain">{{ shareTypeLabel(row.shareType) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="标题" min-width="180">
              <template #default="{ row }">
                <div class="link-title-line">
                  <strong>{{ row.title || defaultLinkTitle(row) }}</strong>
                  <el-tag v-if="row.passwordProtected" size="small" effect="plain">需密码</el-tag>
                </div>
                <span class="muted-text">{{ row.remark || '--' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag
                  size="small"
                  effect="plain"
                  :type="linkAvailable(row) ? 'success' : 'info'"
                >
                  {{ linkAvailable(row) ? '有效' : '已失效' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="访问" width="120" align="right">
              <template #default="{ row }">
                {{ row.viewCount ?? 0 }} 次
                <div class="muted-text">{{ formatTime(row.lastViewTime) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="过期时间" min-width="150">
              <template #default="{ row }">{{ row.expireTime ? formatTime(row.expireTime) : '长期有效' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="230" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" :disabled="!linkAvailable(row)" @click="copyLink(row)">
                  复制链接
                </el-button>
                <el-button link type="primary" @click="openAccessLog(row)">访问日志</el-button>
                <el-button
                  v-if="row.enabled"
                  v-hasPermi="['finance:stock-share:create']"
                  link
                  type="danger"
                  @click="handleRevoke(row)"
                >
                  撤销
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="共享成员" name="members">
        <el-card shadow="never">
          <el-table v-loading="loading" :data="members" stripe empty-text="还没有共享给其他成员">
            <el-table-column prop="memberUserId" label="成员用户编号" width="140" />
            <el-table-column label="共享范围" min-width="150">
              <template #default="{ row }">
                <el-tag size="small" effect="plain">{{ scopeLabel(row.scope) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="权限" width="100">
              <template #default="{ row }">{{ row.permission === 'READ_ONLY' ? '只读' : row.permission }}</template>
            </el-table-column>
            <el-table-column label="启用" width="90" align="center">
              <template #default="{ row }">
                <el-switch
                  :model-value="row.enabled"
                  :disabled="!canManage"
                  @change="(value) => handleToggleMember(row, Boolean(value))"
                />
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="160" show-overflow-tooltip />
            <el-table-column label="更新时间" min-width="150">
              <template #default="{ row }">{{ formatTime(row.updateTime) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-hasPermi="['finance:stock-share:create']"
                  link
                  type="primary"
                  @click="openMemberEdit(row)"
                >
                  编辑
                </el-button>
                <el-button
                  v-hasPermi="['finance:stock-share:create']"
                  link
                  type="danger"
                  @click="handleMemberDelete(row)"
                >
                  移除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="共享给我" name="shared">
        <el-card shadow="never">
          <el-table v-loading="loading" :data="sharedOwners" stripe empty-text="暂未收到其他成员的共享">
            <el-table-column prop="ownerUserId" label="分享人用户编号" width="150" />
            <el-table-column label="共享范围" min-width="150">
              <template #default="{ row }">
                <el-tag size="small" effect="plain">{{ scopeLabel(row.scope) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
            <el-table-column label="更新时间" min-width="150">
              <template #default="{ row }">{{ formatTime(row.updateTime) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.scope === 'PORTFOLIO' || row.scope === 'ALL'"
                  link
                  type="primary"
                  @click="openSharedPortfolio(row)"
                >
                  查看组合
                </el-button>
                <el-button
                  v-if="row.scope === 'RULES' || row.scope === 'ALL'"
                  link
                  type="primary"
                  @click="openSharedRules(row)"
                >
                  查看规则
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="审计日志" name="audit">
        <el-card shadow="never">
          <div class="finance-toolbar audit-toolbar">
            <el-select v-model="auditQuery.action" clearable placeholder="全部操作" class="audit-filter">
              <el-option
                v-for="item in auditActions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-select v-model="auditQuery.targetType" clearable placeholder="全部对象" class="audit-filter">
              <el-option
                v-for="item in auditTargets"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-date-picker
              v-model="auditRange"
              type="daterange"
              value-format="YYYY-MM-DD"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              class="audit-range"
            />
            <el-button @click="searchAudit">
              <Icon icon="ep:search" class="mr-5px" />查询
            </el-button>
            <span class="finance-toolbar__spacer"></span>
            <el-button :loading="auditExporting" @click="exportAuditLogs">
              <Icon icon="ep:download" class="mr-5px" />导出审计
            </el-button>
            <span class="muted-text">共 {{ auditTotal }} 条记录</span>
          </div>
          <el-table v-loading="auditLoading" :data="auditLogs" stripe empty-text="暂无审计记录">
            <el-table-column label="时间" width="170">
              <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="140">
              <template #default="{ row }">
                <el-tag size="small" effect="plain">{{ actionLabel(row.action) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="对象" width="120">
              <template #default="{ row }">{{ targetLabel(row.targetType) }}</template>
            </el-table-column>
            <el-table-column prop="targetId" label="对象编号" width="110" />
            <el-table-column prop="summary" label="摘要" min-width="220" show-overflow-tooltip />
            <el-table-column prop="detail" label="明细" min-width="220" show-overflow-tooltip />
          </el-table>
          <div class="pagination-wrap">
            <el-pagination
              v-model:current-page="auditQuery.pageNo"
              v-model:page-size="auditQuery.pageSize"
              :total="auditTotal"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next"
              @current-change="loadAuditLogs"
              @size-change="searchAudit"
            />
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="linkDialogVisible" title="新建只读分享链接" width="min(520px, calc(100vw - 24px))">
      <el-form :model="linkForm" label-position="top">
        <el-form-item label="分享内容" required>
          <el-radio-group v-model="linkForm.shareType" @change="handleShareTypeChange">
            <el-radio-button value="PORTFOLIO">持仓组合</el-radio-button>
            <el-radio-button value="BRIEFING">复盘简报</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="linkForm.shareType === 'BRIEFING'" label="选择复盘简报" required>
          <el-select v-model="linkForm.targetId" filterable placeholder="选择要分享的简报" class="!w-full">
            <el-option
              v-for="item in briefings"
              :key="item.id"
              :label="`${item.title}（${item.briefingDate}）`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标题">
          <el-input v-model="linkForm.title" maxlength="200" show-word-limit placeholder="默认使用分享类型名称" />
        </el-form-item>
        <el-form-item label="过期时间">
          <el-date-picker
            v-model="linkForm.expireTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="留空表示长期有效"
            class="!w-full"
          />
        </el-form-item>
        <el-form-item label="访问密码（可选）">
          <el-input
            v-model="linkForm.password"
            maxlength="32"
            show-password
            clearable
            placeholder="4-32 位字母或数字，留空表示无需密码"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="linkForm.remark" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="linkDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitLink">创建链接</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="memberDialogVisible"
      :title="memberForm.id ? '编辑共享成员' : '添加共享成员'"
      width="min(480px, calc(100vw - 24px))"
    >
      <el-form :model="memberForm" label-position="top">
        <el-form-item label="成员用户编号" required>
          <el-input-number
            v-model="memberForm.memberUserId"
            :disabled="Boolean(memberForm.id)"
            :min="1"
            :controls="false"
            placeholder="请输入用户编号"
            class="!w-full"
          />
        </el-form-item>
        <el-form-item label="共享范围" required>
          <el-select v-model="memberForm.scope" class="!w-full">
            <el-option label="仅持仓组合" value="PORTFOLIO" />
            <el-option label="仅复盘规则" value="RULES" />
            <el-option label="持仓组合 + 复盘规则" value="ALL" />
          </el-select>
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="memberForm.enabled" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="memberForm.remark" type="textarea" :rows="2" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="memberDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitMember">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="accessLogVisible"
      :title="`访问日志 · ${accessLogTitle}`"
      width="min(820px, calc(100vw - 24px))"
    >
      <el-table v-loading="accessLogLoading" :data="accessLogs" size="small" border empty-text="暂无访问记录">
        <el-table-column label="时间" width="150">
          <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="结果" width="90">
          <template #default="{ row }">
            <el-tag size="small" effect="plain" :type="row.success ? 'success' : 'danger'">
              {{ row.success ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="访问者" width="120">
          <template #default="{ row }">{{ row.visitorUserId ?? '匿名' }}</template>
        </el-table-column>
        <el-table-column prop="ip" label="IP" width="130" show-overflow-tooltip />
        <el-table-column prop="reason" label="说明" min-width="160" show-overflow-tooltip />
        <el-table-column prop="userAgent" label="User-Agent" min-width="180" show-overflow-tooltip />
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="accessLogQuery.pageNo"
          v-model:page-size="accessLogQuery.pageSize"
          :total="accessLogTotal"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="loadAccessLogs"
          @size-change="loadAccessLogs"
        />
      </div>
    </el-dialog>

    <el-drawer v-model="sharedDrawerVisible" :title="sharedDrawerTitle" size="min(760px, 100vw)">
      <template v-if="sharedPortfolio">
        <div class="shared-summary">
          <div><span>总资产</span><strong>{{ formatAmount(sharedPortfolio.totalAsset) }}</strong></div>
          <div><span>持仓市值</span><strong>{{ formatAmount(sharedPortfolio.holdingAmount) }}</strong></div>
          <div><span>持仓数量</span><strong>{{ sharedPortfolio.positions.length }}</strong></div>
          <div><span>清仓记录</span><strong>{{ sharedPortfolio.closedPositions.length }}</strong></div>
        </div>
        <h4 class="drawer-section-title">当前持仓</h4>
        <el-table :data="sharedPortfolio.positions" border empty-text="暂无持仓">
          <el-table-column label="股票" min-width="140">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数量" width="100" align="right">
            <template #default="{ row }">{{ formatQuantity(row.quantity) }}</template>
          </el-table-column>
          <el-table-column label="成本" width="100" align="right">
            <template #default="{ row }">{{ formatPrice(row.averageCostPrice) }}</template>
          </el-table-column>
          <el-table-column label="现价" width="100" align="right">
            <template #default="{ row }">{{ formatPrice(row.latestPrice) }}</template>
          </el-table-column>
          <el-table-column label="市值" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.holdingAmount) }}</template>
          </el-table-column>
          <el-table-column label="盈亏" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.holdingProfitLoss) }}</template>
          </el-table-column>
          <el-table-column label="盈亏比例" width="100" align="right">
            <template #default="{ row }">{{ formatPercent(row.holdingProfitRate) }}</template>
          </el-table-column>
        </el-table>
        <h4 class="drawer-section-title">已清仓记录</h4>
        <el-table :data="sharedPortfolio.closedPositions" border empty-text="暂无清仓记录">
          <el-table-column label="股票" min-width="140">
            <template #default="{ row }">
              <strong>{{ row.name || '--' }}</strong>
              <span class="muted-text">{{ row.code || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="closedDate" label="清仓日期" width="110" />
          <el-table-column label="持有天数" width="100" align="right">
            <template #default="{ row }">{{ row.holdingDays ?? '--' }}</template>
          </el-table-column>
          <el-table-column label="收益" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.totalProfitLoss) }}</template>
          </el-table-column>
          <el-table-column label="收益率" width="100" align="right">
            <template #default="{ row }">{{ formatPercent(row.profitRate) }}</template>
          </el-table-column>
        </el-table>
      </template>
      <template v-else-if="sharedRules">
        <el-table :data="sharedRules" border empty-text="暂无复盘规则">
          <el-table-column prop="name" label="规则" min-width="160" />
          <el-table-column prop="status" label="状态" width="100" />
          <el-table-column prop="scope" label="适用范围" min-width="120" />
          <el-table-column prop="triggerCondition" label="触发条件" min-width="220" show-overflow-tooltip />
          <el-table-column prop="expectedAction" label="预期动作" min-width="200" show-overflow-tooltip />
        </el-table>
      </template>
    </el-drawer>

    <el-dialog v-model="backupVisible" title="数据备份与恢复" width="min(680px, calc(100vw - 24px))" append-to-body>
      <div class="backup-section">
        <div class="backup-title">导出备份</div>
        <p class="backup-desc">
          导出当前账号的持仓、清仓、成交、交易计划、预警规则与触发记录、消息偏好、投资账户与目标配置、事件日历等数据为 JSON 文件。
        </p>
        <el-button type="primary" :loading="backupExporting" @click="exportBackup">
          <Icon icon="ep:download" class="mr-5px" />导出 JSON 备份
        </el-button>
      </div>
      <el-divider />
      <div class="backup-section">
        <div class="backup-title">从备份恢复</div>
        <p class="backup-desc">选择之前导出的 JSON 备份文件，确认内容后选择恢复策略导入。</p>
        <input
          ref="backupInputRef"
          type="file"
          accept=".json,application/json"
          class="backup-file-input"
          @change="handleBackupFileChange"
        />
        <el-button v-hasPermi="['finance:stock-share:create']" @click="backupInputRef?.click()">
          <Icon icon="ep:upload" class="mr-5px" />选择备份文件
        </el-button>
        <div v-if="backupFileInfo" class="backup-file-info">
          <div>文件：{{ backupFileInfo.fileName }}</div>
          <div>
            版本：{{ backupFileInfo.payload.version || '未知' }} · 导出时间：
            {{ formatTime(backupFileInfo.payload.exportedAt) || '--' }} · 记录数：{{
              backupFileInfo.payload.totalRecords ?? '--'
            }}
          </div>
        </div>
        <div v-if="backupFileInfo" class="backup-strategy">
          <el-radio-group v-model="backupStrategy" size="small">
            <el-radio-button value="MERGE">合并（跳过已存在记录）</el-radio-button>
            <el-radio-button value="OVERWRITE">覆盖（先清空当前数据）</el-radio-button>
          </el-radio-group>
          <el-alert
            v-if="backupStrategy === 'OVERWRITE'"
            type="warning"
            :closable="false"
            show-icon
            title="覆盖模式会先删除当前账号的持仓、成交、计划、预警、投资账户等数据，再导入备份内容，请确认已导出最新备份。"
            class="backup-alert"
          />
          <el-button v-hasPermi="['finance:stock-share:create']" type="primary" :loading="backupImporting" @click="importBackup">
            开始导入
          </el-button>
        </div>
        <div v-if="backupResult" class="backup-result">
          <el-alert
            type="success"
            :closable="false"
            show-icon
            :title="`导入完成：共 ${backupResult.totalImported} 条，跳过 ${backupResult.skippedCount} 条，异常 ${backupResult.errors.length} 条`"
          />
          <div class="backup-counts">
            <el-tag v-for="(count, key) in backupResult.importedCounts" :key="key" size="small" effect="plain">
              {{ backupEntityLabel(String(key)) }} {{ count }}
            </el-tag>
          </div>
          <ul v-if="backupResult.errors.length" class="backup-errors">
            <li v-for="(err, index) in backupResult.errors" :key="index">{{ err }}</li>
          </ul>
        </div>
      </div>
      <el-divider />
      <div class="backup-section">
        <div class="backup-title">历史备份（保留最近 5 份，每日自动备份一次）</div>
        <el-table v-loading="backupRecordsLoading" :data="backupRecords" size="small" border empty-text="暂无备份记录">
          <el-table-column label="时间" width="150">
            <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
          </el-table-column>
          <el-table-column label="方式" width="80">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="row.triggerType === 'AUTO' ? 'info' : 'primary'">
                {{ row.triggerType === 'AUTO' ? '自动' : '手动' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="recordCount" label="记录数" width="80" align="right" />
          <el-table-column label="操作" min-width="150">
            <template #default="{ row }">
              <el-button link type="primary" @click="downloadBackupRecord(row)">下载</el-button>
              <el-button
                v-hasPermi="['finance:stock-share:create']"
                link
                type="primary"
                @click="restoreBackupRecord(row)"
              >
                恢复
              </el-button>
              <el-button
                v-hasPermi="['finance:stock-share:create']"
                link
                type="danger"
                @click="deleteBackupRecord(row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { BackupStockApi, BriefingStockApi, SharingStockApi } from '@/api/finance/stock'
import type {
  StockBackupFilePayload,
  StockBackupImportRespVO,
  StockBackupRecordVO,
  StockBackupStrategy
} from '@/api/finance/stock'
import type { StockReviewRuleVO } from '@/api/finance/stock/review-rule'
import type {
  StockAuditLogPageParams,
  StockAuditLogVO,
  StockBriefingVO,
  StockShareAccessLogPageParams,
  StockShareAccessLogVO,
  StockShareLinkCreateVO,
  StockShareLinkVO,
  StockSharePortfolioVO,
  StockShareType,
  StockSharedOwnerVO,
  StockSharingMemberSaveVO,
  StockSharingMemberVO,
  StockSharingScope
} from '@/api/finance/stock'
import { checkPermi } from '@/utils/permission'
import dayjs from 'dayjs'
import download from '@/utils/download'
import StockPageHeader from '../components/StockPageHeader.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import {
  formatNumber,
  formatPercent as formatPercentText,
  formatPrice as formatPriceText,
  formatQuantity as formatQuantityText
} from '../utils/format'

defineOptions({ name: 'FinanceStockSharing' })

const router = useRouter()
const message = useMessage()

const activeTab = ref('links')
const loading = ref(false)
const submitting = ref(false)
const auditLoading = ref(false)

const links = ref<StockShareLinkVO[]>([])
const members = ref<StockSharingMemberVO[]>([])
const sharedOwners = ref<StockSharedOwnerVO[]>([])
const briefings = ref<StockBriefingVO[]>([])
const auditLogs = ref<StockAuditLogVO[]>([])
const auditTotal = ref(0)
const auditRange = ref<[string, string] | null>(null)
const auditQuery = reactive<StockAuditLogPageParams>({ pageNo: 1, pageSize: 20 })

const canManage = checkPermi(['finance:stock-share:create'])

const backupVisible = ref(false)
const backupExporting = ref(false)
const backupImporting = ref(false)
const backupInputRef = ref<HTMLInputElement>()
const backupFileInfo = ref<{ fileName: string; payload: StockBackupFilePayload } | null>(null)
const backupStrategy = ref<StockBackupStrategy>('MERGE')
const backupResult = ref<StockBackupImportRespVO>()
const backupRecords = ref<StockBackupRecordVO[]>([])
const backupRecordsLoading = ref(false)
const backupEntityLabels: Record<string, string> = {
  positions: '持仓',
  closedPositions: '清仓记录',
  tradeRecords: '成交记录',
  tradePlans: '交易计划',
  alertRules: '预警规则',
  alertEvents: '预警触发',
  messagePreferences: '通知偏好',
  investmentAccounts: '投资账户',
  investmentAccountValues: '账户资产记录',
  rebalanceTargets: '再平衡目标',
  rebalanceIndustries: '行业目标',
  events: '事件日历',
  tracks: '跟踪股票',
  groups: '股票分组',
  tags: '股票标签',
  trackGroups: '分组关联',
  trackTags: '标签关联',
  briefings: '复盘简报',
  assetSnapshots: '资产快照',
  investPlans: '定投计划'
}
const backupEntityLabel = (key: string) => backupEntityLabels[key] || key

const openBackup = () => {
  backupFileInfo.value = null
  backupResult.value = undefined
  backupStrategy.value = 'MERGE'
  backupVisible.value = true
  if (backupInputRef.value) backupInputRef.value.value = ''
  loadBackupRecords()
}

const loadBackupRecords = async () => {
  backupRecordsLoading.value = true
  try {
    backupRecords.value = await BackupStockApi.getRecordList()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    backupRecordsLoading.value = false
  }
}

const downloadBackupRecord = async (row: StockBackupRecordVO) => {
  try {
    const payload = await BackupStockApi.getRecordPayload(row.id)
    download.file(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      row.fileName || `stock-backup-${row.id}.json`,
      'application/json'
    )
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const restoreBackupRecord = async (row: StockBackupRecordVO) => {
  try {
    const payload = await BackupStockApi.getRecordPayload(row.id)
    backupFileInfo.value = { fileName: row.fileName, payload }
    backupResult.value = undefined
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const deleteBackupRecord = async (row: StockBackupRecordVO) => {
  try {
    await message.confirm(`确定删除备份「${row.fileName}」吗？`)
  } catch {
    return
  }
  try {
    await BackupStockApi.deleteRecord(row.id)
    message.success('备份记录已删除')
    await loadBackupRecords()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const exportBackup = async () => {
  if (backupExporting.value) return
  backupExporting.value = true
  try {
    const data = await BackupStockApi.exportData()
    download.file(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
      `stock-backup-${dayjs().format('YYYYMMDD-HHmm')}.json`,
      'application/json'
    )
    message.success('备份已导出')
    await loadBackupRecords()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    backupExporting.value = false
  }
}

const handleBackupFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const payload = JSON.parse(text) as StockBackupFilePayload
    if (!payload || typeof payload !== 'object' || !payload.version) {
      message.error('备份文件格式不正确，缺少版本号')
      return
    }
    backupFileInfo.value = { fileName: file.name, payload }
    backupResult.value = undefined
  } catch {
    message.error('无法解析备份文件，请确认是导出的 JSON 备份')
  } finally {
    input.value = ''
  }
}

const importBackup = async () => {
  if (!backupFileInfo.value || backupImporting.value) return
  if (backupStrategy.value === 'OVERWRITE') {
    try {
      await message.confirm('覆盖导入会先清空当前账号的持仓、成交、计划、预警、投资账户等数据，确定继续吗？')
    } catch {
      return
    }
  }
  backupImporting.value = true
  try {
    backupResult.value = await BackupStockApi.importData(
      backupFileInfo.value.payload,
      backupStrategy.value
    )
    message.success(`导入完成，共 ${backupResult.value.totalImported} 条`)
    await reloadAll()
    await loadBackupRecords()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    backupImporting.value = false
  }
}

const auditActions = [
  { label: '新增持仓', value: 'POSITION_CREATE' },
  { label: '更新持仓', value: 'POSITION_UPDATE' },
  { label: '删除持仓', value: 'POSITION_DELETE' },
  { label: '创建交易计划', value: 'TRADE_PLAN_CREATE' },
  { label: '更新交易计划', value: 'TRADE_PLAN_UPDATE' },
  { label: '删除交易计划', value: 'TRADE_PLAN_DELETE' },
  { label: '创建复盘规则', value: 'REVIEW_RULE_CREATE' },
  { label: '更新复盘规则', value: 'REVIEW_RULE_UPDATE' },
  { label: '规则状态变更', value: 'REVIEW_RULE_STATUS' },
  { label: '创建分享链接', value: 'SHARE_LINK_CREATE' },
  { label: '撤销分享链接', value: 'SHARE_LINK_REVOKE' },
  { label: '新增共享成员', value: 'SHARING_MEMBER_CREATE' },
  { label: '调整共享成员', value: 'SHARING_MEMBER_UPDATE' },
  { label: '移除共享成员', value: 'SHARING_MEMBER_DELETE' }
]

const auditTargets = [
  { label: '持仓', value: 'POSITION' },
  { label: '交易计划', value: 'TRADE_PLAN' },
  { label: '复盘规则', value: 'REVIEW_RULE' },
  { label: '分享链接', value: 'SHARE_LINK' },
  { label: '共享成员', value: 'SHARING_MEMBER' }
]

const actionLabelMap = Object.fromEntries(auditActions.map((item) => [item.value, item.label]))
const targetLabelMap = Object.fromEntries(auditTargets.map((item) => [item.value, item.label]))

const shareTypeLabel = (value: string) => (value === 'BRIEFING' ? '复盘简报' : '持仓组合')
const scopeLabel = (value: StockSharingScope) =>
  value === 'PORTFOLIO' ? '仅持仓组合' : value === 'RULES' ? '仅复盘规则' : '持仓组合 + 规则'
const actionLabel = (value: string) => actionLabelMap[value] || value
const targetLabel = (value: string) => targetLabelMap[value] || value

const parseTime = (value?: string | number | null) => {
  if (value === null || value === undefined || value === '') return null
  const date = typeof value === 'number' ? new Date(value) : new Date(String(value).replace(/-/g, '/'))
  return Number.isNaN(date.getTime()) ? null : date.getTime()
}

const formatTime = (value?: string | number | null) => {
  const timestamp = parseTime(value)
  if (timestamp === null) return value ? String(value) : '--'
  return new Date(timestamp).toLocaleString('zh-CN', { hour12: false })
}
const formatAmount = (value?: number | null) => formatNumber(value, { digits: 2, minDigits: 2 })
const formatPrice = (value?: number | null) => formatPriceText(value)
const formatQuantity = (value?: number | null) => formatQuantityText(value)
const formatPercent = (value?: number | null) => formatPercentText(value, { sign: true })

const linkAvailable = (row: StockShareLinkVO) => {
  if (!row.enabled) return false
  const expireAt = parseTime(row.expireTime)
  if (expireAt === null) return !row.expireTime
  return expireAt > Date.now()
}
const defaultLinkTitle = (row: StockShareLinkVO) =>
  row.shareType === 'BRIEFING' ? `复盘简报 #${row.targetId ?? ''}` : '持仓组合只读分享'

const linkDialogVisible = ref(false)
const linkForm = reactive<{
  shareType: StockShareType
  targetId?: number
  title: string
  expireTime: string
  password: string
  remark: string
}>({ shareType: 'PORTFOLIO', title: '', expireTime: '', password: '', remark: '' })

const memberDialogVisible = ref(false)
const memberForm = reactive<{
  id?: number
  memberUserId?: number
  scope: StockSharingScope
  enabled: boolean
  remark: string
}>({ scope: 'PORTFOLIO', enabled: true, remark: '' })

const auditExporting = ref(false)
const accessLogVisible = ref(false)
const accessLogLoading = ref(false)
const accessLogTitle = ref('')
const accessLogs = ref<StockShareAccessLogVO[]>([])
const accessLogTotal = ref(0)
const accessLogQuery = reactive<StockShareAccessLogPageParams>({ pageNo: 1, pageSize: 20 })

const sharedDrawerVisible = ref(false)
const sharedDrawerTitle = ref('共享内容')
const sharedPortfolio = ref<StockSharePortfolioVO>()
const sharedRules = ref<StockReviewRuleVO[]>()

const handleTabChange = (tab: string | number) => {
  if (tab === 'links') loadLinks()
  else if (tab === 'members') loadMembers()
  else if (tab === 'shared') loadSharedOwners()
  else if (tab === 'audit') loadAuditLogs()
}

const loadLinks = async () => {
  loading.value = true
  try {
    links.value = await SharingStockApi.getShareLinkList()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const loadMembers = async () => {
  loading.value = true
  try {
    members.value = await SharingStockApi.getMemberList()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const loadSharedOwners = async () => {
  loading.value = true
  try {
    sharedOwners.value = await SharingStockApi.getSharedWithMe()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    loading.value = false
  }
}

const loadAuditLogs = async () => {
  auditLoading.value = true
  try {
    auditQuery.beginTime = auditRange.value?.[0] ? `${auditRange.value[0]} 00:00:00` : undefined
    auditQuery.endTime = auditRange.value?.[1] ? `${auditRange.value[1]} 23:59:59` : undefined
    const page = await SharingStockApi.getAuditLogPage({ ...auditQuery })
    auditLogs.value = page.list
    auditTotal.value = page.total
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    auditLoading.value = false
  }
}

const searchAudit = () => {
  auditQuery.pageNo = 1
  loadAuditLogs()
}

const reloadAll = async () => {
  await Promise.all([loadLinks(), loadMembers(), loadSharedOwners()])
  if (activeTab.value === 'audit') await loadAuditLogs()
}

const openLinkCreate = async () => {
  linkForm.shareType = 'PORTFOLIO'
  linkForm.targetId = undefined
  linkForm.title = ''
  linkForm.expireTime = ''
  linkForm.password = ''
  linkForm.remark = ''
  linkDialogVisible.value = true
  if (!briefings.value.length) {
    try {
      briefings.value = await BriefingStockApi.getList({ limit: 30 })
    } catch {
      // 请求错误由 Axios 全局拦截器提示
    }
  }
}

const handleShareTypeChange = () => {
  if (linkForm.shareType === 'PORTFOLIO') linkForm.targetId = undefined
}

const submitLink = async () => {
  if (submitting.value) return
  if (linkForm.shareType === 'BRIEFING' && !linkForm.targetId) {
    message.warning('请选择要分享的复盘简报')
    return
  }
  const payload: StockShareLinkCreateVO = {
    shareType: linkForm.shareType,
    targetId: linkForm.shareType === 'BRIEFING' ? linkForm.targetId : null,
    title: linkForm.title.trim() || undefined,
    expireTime: linkForm.expireTime || null,
    password: linkForm.password.trim() || undefined,
    remark: linkForm.remark.trim() || undefined
  }
  submitting.value = true
  try {
    const created = await SharingStockApi.createShareLink(payload)
    linkDialogVisible.value = false
    message.success('分享链接已创建')
    await loadLinks()
    await copyToken(created.token)
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    submitting.value = false
  }
}

const linkUrl = (token: string) => {
  const { href } = router.resolve({ name: 'FinanceStockShare', params: { token } })
  return new URL(href, window.location.href).href
}

const copyToken = async (token: string) => {
  try {
    await navigator.clipboard.writeText(linkUrl(token))
    message.success('分享链接已复制')
  } catch {
    message.warning(`请手动复制链接：${linkUrl(token)}`)
  }
}

const copyLink = (row: StockShareLinkVO) => copyToken(row.token)

const handleRevoke = async (row: StockShareLinkVO) => {
  try {
    await message.confirm('撤销后该链接将立即失效，确定撤销吗？')
  } catch {
    return
  }
  try {
    await SharingStockApi.revokeShareLink(row.id)
    message.success('分享链接已撤销')
    await loadLinks()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const openMemberCreate = () => {
  memberForm.id = undefined
  memberForm.memberUserId = undefined
  memberForm.scope = 'PORTFOLIO'
  memberForm.enabled = true
  memberForm.remark = ''
  memberDialogVisible.value = true
}

const openMemberEdit = (row: StockSharingMemberVO) => {
  memberForm.id = row.id
  memberForm.memberUserId = row.memberUserId
  memberForm.scope = row.scope
  memberForm.enabled = row.enabled
  memberForm.remark = row.remark || ''
  memberDialogVisible.value = true
}

const submitMember = async () => {
  if (submitting.value) return
  if (!memberForm.id && !memberForm.memberUserId) {
    message.warning('请输入成员用户编号')
    return
  }
  submitting.value = true
  try {
    if (memberForm.id) {
      await SharingStockApi.updateMember({
        id: memberForm.id,
        scope: memberForm.scope,
        enabled: memberForm.enabled,
        remark: memberForm.remark.trim() || undefined
      })
      message.success('共享成员已更新')
    } else {
      const payload: StockSharingMemberSaveVO = {
        memberUserId: memberForm.memberUserId as number,
        scope: memberForm.scope,
        enabled: memberForm.enabled,
        remark: memberForm.remark.trim() || undefined
      }
      await SharingStockApi.createMember(payload)
      message.success('共享成员已添加')
    }
    memberDialogVisible.value = false
    await loadMembers()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    submitting.value = false
  }
}

const handleToggleMember = async (row: StockSharingMemberVO, enabled: boolean) => {
  try {
    await SharingStockApi.updateMember({ id: row.id, scope: row.scope, enabled })
    message.success(enabled ? '已启用共享' : '已停用共享')
    await loadMembers()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const handleMemberDelete = async (row: StockSharingMemberVO) => {
  try {
    await message.confirm(`确定移除用户 ${row.memberUserId} 的共享权限吗？`)
  } catch {
    return
  }
  try {
    await SharingStockApi.deleteMember(row.id)
    message.success('共享成员已移除')
    await loadMembers()
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  }
}

const openSharedPortfolio = async (row: StockSharedOwnerVO) => {
  sharedDrawerTitle.value = `共享持仓组合 · 用户 ${row.ownerUserId}`
  sharedRules.value = undefined
  sharedPortfolio.value = undefined
  sharedDrawerVisible.value = true
  try {
    sharedPortfolio.value = await SharingStockApi.getSharedPortfolio(row.ownerUserId)
  } catch {
    sharedDrawerVisible.value = false
  }
}

const openSharedRules = async (row: StockSharedOwnerVO) => {
  sharedDrawerTitle.value = `共享复盘规则 · 用户 ${row.ownerUserId}`
  sharedPortfolio.value = undefined
  sharedRules.value = undefined
  sharedDrawerVisible.value = true
  try {
    sharedRules.value = await SharingStockApi.getSharedRules(row.ownerUserId)
  } catch {
    sharedDrawerVisible.value = false
  }
}

const loadAccessLogs = async () => {
  accessLogLoading.value = true
  try {
    const page = await SharingStockApi.getAccessLogPage({ ...accessLogQuery })
    accessLogs.value = page.list
    accessLogTotal.value = page.total
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    accessLogLoading.value = false
  }
}

const openAccessLog = (row: StockShareLinkVO) => {
  accessLogTitle.value = row.title || defaultLinkTitle(row)
  accessLogQuery.pageNo = 1
  accessLogQuery.shareLinkId = row.id
  accessLogs.value = []
  accessLogTotal.value = 0
  accessLogVisible.value = true
  loadAccessLogs()
}

const exportAuditLogs = async () => {
  if (auditExporting.value) return
  auditExporting.value = true
  try {
    const rows = await SharingStockApi.exportAuditLogs({
      ...auditQuery,
      beginTime: auditRange.value?.[0] ? `${auditRange.value[0]} 00:00:00` : undefined,
      endTime: auditRange.value?.[1] ? `${auditRange.value[1]} 23:59:59` : undefined
    })
    const header = ['时间', '操作', '对象', '对象编号', '摘要', '明细']
    const lines = [header]
      .concat(
        rows.map((item) => [
          formatTime(item.createTime),
          actionLabel(item.action),
          targetLabel(item.targetType),
          item.targetId == null ? '' : String(item.targetId),
          item.summary,
          item.detail || ''
        ])
      )
      .map((cells) => cells.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const fileName = `股票审计日志-${dayjs().format('YYYYMMDD-HHmmss')}.csv`
    download.file(
      new Blob([`\ufeff${lines}`], { type: 'text/csv;charset=utf-8' }),
      fileName,
      'text/csv;charset=utf-8'
    )
  } catch {
    // 请求错误由 Axios 全局拦截器提示
  } finally {
    auditExporting.value = false
  }
}

onMounted(() => {
  loadLinks()
  loadMembers()
  loadSharedOwners()
})
</script>

<style scoped>
.backup-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.backup-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.backup-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: var(--el-text-color-secondary);
}

.backup-file-input {
  display: none;
}

.backup-file-info {
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-light);
  border-radius: 8px;
  word-break: break-all;
}

.backup-strategy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.backup-alert {
  width: 100%;
}

.backup-result {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

.backup-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.backup-errors {
  padding-left: 18px;
  margin: 0;
  font-size: 12px;
  line-height: 1.8;
  color: var(--el-color-danger);
}

.sharing-tabs :deep(.el-tabs__header) {
  margin-bottom: 12px;
}

.muted-text {
  display: block;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.link-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
}

.audit-toolbar {
  flex-wrap: wrap;
  gap: 8px;
}

.audit-filter {
  width: 150px;
}

.audit-range {
  width: 240px;
}

.pagination-wrap {
  display: flex;
  margin-top: 14px;
  justify-content: flex-end;
}

.shared-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.shared-summary > div {
  padding: 12px;
  background: var(--finance-surface-muted, var(--el-fill-color-light));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.shared-summary span {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.shared-summary strong {
  font-size: 17px;
  font-variant-numeric: tabular-nums;
}

.drawer-section-title {
  margin: 18px 0 8px;
  font-size: 14px;
}

@media (width <= 720px) {
  .shared-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .audit-filter,
  .audit-range {
    width: 100%;
  }
}
</style>
