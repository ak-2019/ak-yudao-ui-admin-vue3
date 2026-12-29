<template>
  <div class="finance-stock-page">
    <StockWorkspaceNav />
  <ContentWrap>
    <StockPageHeader
      eyebrow="投资分析使用指南"
      title="股票分析功能介绍"
      subtitle="集中说明股票跟踪、价格维护、详情分析、每日成功率、持仓和成交记录的操作入口与数据口径。"
      icon="ep:reading"
    >
      <template #actions>
        <div class="guide-actions">
          <el-button type="primary" @click="goTo('/finance/stock-analysis')">
            <Icon icon="ep:data-analysis" class="mr-5px" />
            前往股票分析
          </el-button>
          <el-button @click="goTo('/finance/stock-statistics')">
            <Icon icon="ep:data-line" class="mr-5px" />
            前往每日综合统计
          </el-button>
          <el-button @click="goTo('/finance/stock-position')">
            <Icon icon="ep:wallet-filled" class="mr-5px" />
            前往我的持仓
          </el-button>
          <el-button @click="goTo('/finance/stock-trade-record')">
            <Icon icon="ep:list" class="mr-5px" />
            前往成交记录
          </el-button>
          <el-button @click="goTo('/finance/stock-ai-analysis')">
            <Icon icon="ep:cpu" class="mr-5px" />
            前往 AI 决策复盘
          </el-button>
        </div>
      </template>
    </StockPageHeader>
    <el-alert
      type="info"
      :closable="false"
      show-icon
      title="建议先维护跟踪股票与本地价格，再重建每日统计；行情、资讯、研报和基本面属于辅助数据，不影响手工记录。"
    />
  </ContentWrap>

  <ContentWrap>
    <el-tabs v-model="activeTab" class="guide-tabs">
      <el-tab-pane label="股票分析" name="stock">
        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">推荐操作流程</h2>
              <p class="section-heading__description">
                从建立跟踪池开始，完成价格数据维护后再查看详情和统计结果。
              </p>
            </div>
          </div>
          <div class="workflow-grid">
            <div v-for="(step, index) in stockWorkflow" :key="step.title" class="workflow-step">
              <span class="workflow-step__index">{{ index + 1 }}</span>
              <div>
                <div class="workflow-step__title">{{ step.title }}</div>
                <div class="workflow-step__description">{{ step.description }}</div>
              </div>
            </div>
          </div>
        </section>

        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">工具栏与按钮</h2>
              <p class="section-heading__description">
                批量命令依赖表格勾选；受权限控制的按钮只对具备相应权限的用户显示。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="stockOperations" border stripe table-layout="fixed">
              <el-table-column label="区域" width="118">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.area }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="功能 / 按钮" width="170" />
              <el-table-column prop="prerequisite" label="使用前提" min-width="210" />
              <el-table-column prop="operation" label="操作方式" min-width="310" />
              <el-table-column prop="effect" label="结果" min-width="280" />
            </el-table>
          </div>
        </section>

        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">跟踪列表字段</h2>
              <p class="section-heading__description">
                除选择框和操作列外，列表字段均可排序；拖动表头左侧图标可调整数据列顺序。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="stockFields" border stripe table-layout="fixed">
              <el-table-column prop="location" label="所在区域" width="150" />
              <el-table-column prop="field" label="字段" width="180" />
              <el-table-column prop="meaning" label="含义" min-width="380" />
              <el-table-column prop="interaction" label="交互 / 注意事项" min-width="320" />
            </el-table>
          </div>
        </section>

        <section class="guide-section guide-section--last">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">股票详情</h2>
              <p class="section-heading__description">
                点击任一股票的“详情”后，在同一抽屉中切换不同数据视图。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="stockDetailCapabilities" border stripe table-layout="fixed">
              <el-table-column label="详情标签" width="150">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.area }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="content" label="展示内容" min-width="350" />
              <el-table-column prop="actions" label="可执行操作" min-width="350" />
              <el-table-column prop="note" label="数据说明" min-width="300" />
            </el-table>
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane label="每日综合统计" name="statistics">
        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">统计口径</h2>
              <p class="section-heading__description">
                每日与累计是两套独立指标，样本均按股票数计算，但采用的涨跌幅不同。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="statisticsDefinitions" border stripe table-layout="fixed">
              <el-table-column label="统计类型" width="150">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.name }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="sample" label="有效样本" min-width="310" />
              <el-table-column prop="calculation" label="涨跌判断" min-width="400" />
              <el-table-column prop="detail" label="节点明细" min-width="270" />
            </el-table>
          </div>
        </section>

        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">页面按钮与图表</h2>
              <p class="section-heading__description">
                日期范围同时作用于趋势图和每日明细；重建用于价格或跟踪日期调整后修复快照。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="statisticsOperations" border stripe table-layout="fixed">
              <el-table-column label="区域" width="118">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.area }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="功能 / 按钮" width="180" />
              <el-table-column prop="prerequisite" label="使用前提" min-width="220" />
              <el-table-column prop="operation" label="操作方式" min-width="310" />
              <el-table-column prop="effect" label="结果" min-width="300" />
            </el-table>
          </div>
        </section>

        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">每日明细字段</h2>
              <p class="section-heading__description">
                所有非操作字段均支持升序和降序排列，空值无论排序方向都排在有效值之后。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="statisticsFields" border stripe table-layout="fixed">
              <el-table-column prop="field" label="字段" width="180" />
              <el-table-column prop="meaning" label="含义" min-width="420" />
              <el-table-column prop="interaction" label="交互 / 注意事项" min-width="340" />
            </el-table>
          </div>
        </section>

        <section class="guide-section guide-section--last">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">逐股明细弹窗</h2>
              <p class="section-heading__description">
                趋势节点以及每日明细行内的日历、趋势图标都会打开对应日期和口径的逐股明细。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="snapshotDetailFields" border stripe table-layout="fixed">
              <el-table-column prop="field" label="字段 / 区域" width="190" />
              <el-table-column prop="meaning" label="含义" min-width="430" />
              <el-table-column prop="interaction" label="核对方式" min-width="340" />
            </el-table>
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane label="我的持仓" name="position">
        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">持仓维护流程</h2>
              <p class="section-heading__description">
                当前持仓、已清仓和交易流水集中展示，支持三 Sheet Excel 一次导入。
              </p>
            </div>
          </div>
          <div class="workflow-grid">
            <div v-for="(step, index) in positionWorkflow" :key="step.title" class="workflow-step">
              <span class="workflow-step__index">{{ index + 1 }}</span>
              <div>
                <div class="workflow-step__title">{{ step.title }}</div>
                <div class="workflow-step__description">{{ step.description }}</div>
              </div>
            </div>
          </div>
        </section>

        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">页面操作</h2>
              <p class="section-heading__description">
                手工录入维护核心持仓，Excel 导入补充完整收益快照、清仓绩效和成交数据。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="positionOperations" border stripe table-layout="fixed">
              <el-table-column label="区域" width="118">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.area }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="功能 / 按钮" width="170" />
              <el-table-column prop="prerequisite" label="使用前提" min-width="220" />
              <el-table-column prop="operation" label="操作方式" min-width="310" />
              <el-table-column prop="effect" label="结果" min-width="300" />
            </el-table>
          </div>
        </section>

        <section class="guide-section guide-section--last">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">持仓字段与计算</h2>
              <p class="section-heading__description">
                使用列预设切换持仓概览、收益周期和全部字段；Excel 快照刷新后仍可直接恢复。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="positionFields" border stripe table-layout="fixed">
              <el-table-column prop="field" label="字段" width="180" />
              <el-table-column prop="meaning" label="含义" min-width="430" />
              <el-table-column prop="interaction" label="交互 / 注意事项" min-width="350" />
            </el-table>
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane label="股票成交记录" name="trade-record">
        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">成交记录维护流程</h2>
              <p class="section-heading__description">
                成交记录是独立资金流水，不会自动修改我的持仓、分组、跟踪日期或成功率。
              </p>
            </div>
          </div>
          <div class="workflow-grid">
            <div v-for="(step, index) in tradeWorkflow" :key="step.title" class="workflow-step">
              <span class="workflow-step__index">{{ index + 1 }}</span>
              <div>
                <div class="workflow-step__title">{{ step.title }}</div>
                <div class="workflow-step__description">{{ step.description }}</div>
              </div>
            </div>
          </div>
        </section>

        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">页面操作</h2>
              <p class="section-heading__description">
                查询条件同时作用于分页列表和顶部汇总，新增、编辑或删除后会一起刷新。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="tradeOperations" border stripe table-layout="fixed">
              <el-table-column label="区域" width="118">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.area }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="功能 / 按钮" width="170" />
              <el-table-column prop="prerequisite" label="使用前提" min-width="220" />
              <el-table-column prop="operation" label="操作方式" min-width="320" />
              <el-table-column prop="effect" label="结果" min-width="300" />
            </el-table>
          </div>
        </section>

        <section class="guide-section guide-section--last">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">字段与结算公式</h2>
              <p class="section-heading__description">
                派生金额由后端使用十进制定点数重算，客户端预览只用于提交前核对。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="tradeFields" border stripe table-layout="fixed">
              <el-table-column prop="field" label="字段" width="180" />
              <el-table-column prop="meaning" label="含义" min-width="430" />
              <el-table-column prop="interaction" label="交互 / 注意事项" min-width="350" />
            </el-table>
          </div>
        </section>
      </el-tab-pane>

      <el-tab-pane label="AI 决策复盘" name="ai-review">
        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">三阶段复盘路径</h2>
              <p class="section-heading__description">
                先使用现有成交完成确定性复盘，再逐步补充事前计划和个人规则；缺少后续阶段数据不会阻塞前一阶段。
              </p>
            </div>
          </div>
          <div class="workflow-grid">
            <div v-for="(step, index) in aiReviewWorkflow" :key="step.title" class="workflow-step">
              <span class="workflow-step__index">{{ index + 1 }}</span>
              <div>
                <div class="workflow-step__title">{{ step.title }}</div>
                <div class="workflow-step__description">{{ step.description }}</div>
              </div>
            </div>
          </div>
        </section>

        <section class="guide-section">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">工作区与操作</h2>
              <p class="section-heading__description">
                系统分析、AI 完整报告和输入证据彼此独立；系统分析不依赖大模型生成结果。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="aiReviewOperations" border stripe table-layout="fixed">
              <el-table-column label="工作区" width="150">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.area }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="功能 / 按钮" width="190" />
              <el-table-column prop="prerequisite" label="使用前提" min-width="220" />
              <el-table-column prop="operation" label="操作方式" min-width="330" />
              <el-table-column prop="effect" label="结果与口径" min-width="340" />
            </el-table>
          </div>
        </section>

        <section class="guide-section guide-section--last">
          <div class="section-heading">
            <div>
              <h2 class="section-heading__title">结果分层与验收口径</h2>
              <p class="section-heading__description">
                页面通过稳定标识区分可复算事实、模型解释和用户确认，所有结论都应能回到证据或数据缺口。
              </p>
            </div>
          </div>
          <div class="guide-table-wrap">
            <el-table :data="aiReviewResultLayers" border stripe table-layout="fixed">
              <el-table-column label="结果层级" width="170">
                <template #default="{ row }">
                  <el-tag :type="row.type" effect="plain">{{ row.area }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="content" label="包含内容" min-width="390" />
              <el-table-column prop="actions" label="核对方式" min-width="350" />
              <el-table-column prop="note" label="注意事项" min-width="320" />
            </el-table>
          </div>
        </section>
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
  </div>
</template>

<script setup lang="ts">
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import StockPageHeader from '../components/StockPageHeader.vue'
import { useStoredState } from '../utils/storage'

defineOptions({ name: 'FinanceStockGuide' })
import {
  aiReviewWorkflow,
  aiReviewOperations,
  aiReviewResultLayers,
  stockWorkflow,
  positionWorkflow,
  tradeWorkflow,
  tradeOperations,
  tradeFields,
  positionOperations,
  positionFields,
  stockOperations,
  stockFields,
  stockDetailCapabilities,
  statisticsDefinitions,
  statisticsOperations,
  statisticsFields,
  snapshotDetailFields
} from './content'
const router = useRouter()
type GuideTab = 'stock' | 'statistics' | 'position' | 'trade-record' | 'ai-review'
const guideTabValidator = (value: unknown): value is GuideTab =>
  value === 'stock' ||
  value === 'statistics' ||
  value === 'position' ||
  value === 'trade-record' ||
  value === 'ai-review'
const activeTab = useStoredState<GuideTab>('guide:active-tab', 'stock', guideTabValidator)

const goTo = (path: string) => router.push(path)

</script>

<style scoped lang="scss">
.guide-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 18px;
}

.guide-header__content {
  min-width: 0;
}

.guide-header__eyebrow {
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-color-primary);
}

.guide-header__title {
  margin: 0;
  font-size: 24px;
  line-height: 1.35;
  color: var(--el-text-color-primary);
}

.guide-header__description {
  max-width: 760px;
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--el-text-color-secondary);
}

.guide-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.guide-table-wrap {
  overflow-x: auto;
}

.guide-tabs :deep(.el-tabs__header) {
  margin-bottom: 22px;
}

.guide-section {
  padding: 0 0 28px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.guide-section--last {
  padding-bottom: 0;
  margin-bottom: 0;
  border-bottom: 0;
}

.section-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.section-heading__title {
  margin: 0;
  font-size: 18px;
  line-height: 1.4;
  color: var(--el-text-color-primary);
}

.section-heading__description {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

.workflow-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  border-top: 1px solid var(--el-border-color-lighter);
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.workflow-step {
  display: flex;
  gap: 12px;
  min-width: 0;
  padding: 18px 16px;
  border-right: 1px solid var(--el-border-color-lighter);
}

.workflow-step:last-child {
  border-right: 0;
}

.workflow-step__index {
  display: inline-flex;
  width: 28px;
  height: 28px;
  font-size: 13px;
  font-weight: 700;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-5);
  border-radius: 50%;
  flex: 0 0 28px;
  align-items: center;
  justify-content: center;
}

.workflow-step__title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--el-text-color-primary);
}

.workflow-step__description {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

.guide-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.guide-table-wrap :deep(.el-table) {
  min-width: 920px;
}

.guide-table-wrap :deep(.el-table__cell) {
  vertical-align: top;
}

.guide-table-wrap :deep(.cell) {
  line-height: 1.6;
  overflow-wrap: anywhere;
  white-space: normal;
}

@media (width <= 1100px) {
  .workflow-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .workflow-step:nth-child(2n) {
    border-right: 0;
  }

  .workflow-step:last-child {
    border-top: 1px solid var(--el-border-color-lighter);
  }
}

@media (width <= 720px) {
  .guide-header {
    flex-direction: column;
  }

  .guide-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .guide-actions :deep(.el-button) {
    margin-left: 0;
  }

  .workflow-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .workflow-step,
  .workflow-step:nth-child(2n),
  .workflow-step:last-child {
    border-top: 0;
    border-right: 0;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .workflow-step:last-child {
    border-bottom: 0;
  }

  .guide-header__title {
    font-size: 21px;
  }
}
</style>
