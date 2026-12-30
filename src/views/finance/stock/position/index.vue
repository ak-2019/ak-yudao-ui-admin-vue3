<template>
  <div class="finance-stock-page">
    <StockWorkspaceNav />
  <ContentWrap>
    <StockPortfolioOverview
      :summary="summary"
      :loading="loading"
      :quote-loading="quoteLoading"
      :snapshot-saving="assetSnapshotSaving"
      :snapshot-loading="assetSnapshotLoading"
      @create="openCreate"
      @import="importDialogRef?.open()"
      @refresh-quotes="refreshQuotes"
      @save-snapshot="saveCurrentAssetSnapshot"
      @open-history="openAssetSnapshotHistory"
      @open-cost="costDrawerRef?.open()"
      @refresh="refreshAll"
      @edit-asset="openAssetForm"
    />
  </ContentWrap>

  <el-alert
    v-if="offlineSnapshotAt"
    type="warning"
    :closable="false"
    show-icon
    :title="`当前展示离线快照（保存于 ${dayjs(offlineSnapshotAt).format('YYYY-MM-DD HH:mm')}），联网后可刷新最新持仓`"
  />

  <ContentWrap>
    <el-tabs v-model="activeTab" class="portfolio-tabs">
      <el-tab-pane label="当前持仓" name="positions">
        <div class="view-toolbar">
          <el-input
            v-model="positionKeyword"
            class="keyword-input"
            clearable
            placeholder="股票代码、名称或板块"
            :prefix-icon="Search"
          />
          <el-segmented v-model="positionView" :options="positionViewOptions" />
          <div class="toolbar-spacer"></div>
          <span class="result-context"
            >显示 {{ displayPositionRows.length }} / {{ rows.length }} 只</span
          >
        </div>

        <div class="position-desktop-table">
        <el-table
          v-loading="loading"
          :data="displayPositionRows"
          row-key="id"
          stripe
          show-summary
          :summary-method="getPositionSummaries"
          table-layout="fixed"
          empty-text="暂无持仓，可手工录入或导入 Excel"
          @sort-change="handlePositionSort"
        >
          <el-table-column prop="name" label="股票" min-width="150" fixed="left" sortable="custom">
            <template #default="{ row }">
              <button class="stock-link" :disabled="!row.track" @click="openDetail(row)">
                <span>{{ row.name }}</span>
                <small>{{ row.symbol }}</small>
              </button>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('holdingAmount')"
            prop="holdingAmount"
            label="持有金额"
            width="132"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatAmount(row.valuationAmount) }}</template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('dailyProfitLoss')"
            prop="dailyProfitLoss"
            label="当日盈亏"
            width="126"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.dailyProfitLoss)">
                {{ formatSignedAmount(row.dailyProfitLoss) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('dailyProfitRate')"
            prop="dailyProfitRate"
            label="当日盈亏率"
            width="120"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.dailyProfitRate)">{{
                formatPercent(row.dailyProfitRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('portfolioProfitLoss')"
            prop="portfolioProfitLoss"
            label="组合盈亏"
            width="126"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.portfolioProfitLoss)">
                {{ formatSignedAmount(row.portfolioProfitLoss) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('portfolioChangeRate')"
            prop="portfolioChangeRate"
            label="组合涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.portfolioChangeRate)">
                {{ formatPercent(row.portfolioChangeRate) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('holdingProfitLoss')"
            prop="holdingProfitLoss"
            label="持有盈亏"
            width="126"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.effectiveHoldingProfitLoss)">
                {{ formatSignedAmount(row.effectiveHoldingProfitLoss) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('holdingProfitRate')"
            prop="holdingProfitRate"
            label="持有盈亏率"
            width="120"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.effectiveHoldingProfitRate)">
                {{ formatPercent(row.effectiveHoldingProfitRate) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('cumulativeProfitLoss')"
            prop="cumulativeProfitLoss"
            label="累计盈亏"
            width="126"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.cumulativeProfitLoss)">
                {{ formatSignedAmount(row.cumulativeProfitLoss) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('cumulativeProfitRate')"
            prop="cumulativeProfitRate"
            label="累计盈亏率"
            width="120"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.cumulativeProfitRate)">
                {{ formatPercent(row.cumulativeProfitRate) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('weeklyProfitLoss')"
            prop="weeklyProfitLoss"
            label="本周盈亏"
            width="120"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.weeklyProfitLoss)">{{
                formatSignedAmount(row.weeklyProfitLoss)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('monthlyProfitLoss')"
            prop="monthlyProfitLoss"
            label="本月盈亏"
            width="120"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.monthlyProfitLoss)">{{
                formatSignedAmount(row.monthlyProfitLoss)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('yearlyProfitLoss')"
            prop="yearlyProfitLoss"
            label="今年盈亏"
            width="120"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.yearlyProfitLoss)">{{
                formatSignedAmount(row.yearlyProfitLoss)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('positionRatio')"
            prop="positionRatio"
            label="仓位占比"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPercent(row.effectivePositionRatio) }}</template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('quantity')"
            prop="quantity"
            label="持有数量"
            width="116"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatQuantity(row.quantity) }}</template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('holdingDays')"
            prop="holdingDays"
            label="持仓天数"
            width="104"
            align="right"
            sortable="custom"
          />
          <el-table-column
            v-if="showPositionColumn('latestChangeRate')"
            prop="latestChangeRate"
            label="最新涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.latestChangeRate)">{{
                formatPercent(row.latestChangeRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('latestPrice')"
            prop="latestPrice"
            label="最新价"
            width="104"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPrice(row.latestPrice) }}</template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('averageCostPrice')"
            prop="averageCostPrice"
            label="单位成本"
            width="108"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPrice(row.averageCostPrice) }}</template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('breakEvenChangeRate')"
            prop="breakEvenChangeRate"
            label="回本涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.breakEvenChangeRate)">{{
                formatPercent(row.breakEvenChangeRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('oneMonthChangeRate')"
            prop="oneMonthChangeRate"
            label="近1月涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.oneMonthChangeRate)">{{
                formatPercent(row.oneMonthChangeRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('threeMonthChangeRate')"
            prop="threeMonthChangeRate"
            label="近3月涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.threeMonthChangeRate)">{{
                formatPercent(row.threeMonthChangeRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('sixMonthChangeRate')"
            prop="sixMonthChangeRate"
            label="近6月涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.sixMonthChangeRate)">{{
                formatPercent(row.sixMonthChangeRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('oneYearChangeRate')"
            prop="oneYearChangeRate"
            label="近1年涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.oneYearChangeRate)">{{
                formatPercent(row.oneYearChangeRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('relatedSector')"
            prop="relatedSector"
            label="关联板块"
            min-width="132"
            sortable="custom"
            show-overflow-tooltip
          >
            <template #default="{ row }">{{ row.relatedSector || '--' }}</template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('sectorChangeRate')"
            prop="sectorChangeRate"
            label="板块涨幅"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.sectorChangeRate)">{{
                formatPercent(row.sectorChangeRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="showPositionColumn('openedDate')"
            prop="openedDate"
            label="建仓日期"
            width="118"
            sortable="custom"
          />
          <el-table-column
            v-if="showPositionColumn('importTime')"
            prop="importTime"
            label="数据来源"
            width="154"
            sortable="custom"
          >
            <template #default="{ row }">
              <div class="source-state">
                <el-tag :type="quoteStatusTypes[row.quoteStatus]" size="small" effect="plain">
                  {{ quoteStatusLabels[row.quoteStatus] }}
                </el-tag>
                <small>{{
                  row.importTime ? formatShortDateTime(row.importTime) : '手工维护'
                }}</small>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140" fixed="right" align="center">
            <template #default="{ row }">
              <div class="row-actions">
                <el-tooltip content="交易计划" placement="top">
                  <el-button
                    link
                    type="success"
                    aria-label="查看或建立交易计划"
                    v-hasPermi="['finance:stock-trade-plan:query']"
                    @click="openTradePlan(row)"
                  >
                    <Icon icon="ep:memo" />
                  </el-button>
                </el-tooltip>
                <el-tooltip content="编辑持仓" placement="top">
                  <el-button
                    link
                    type="primary"
                    aria-label="编辑持仓"
                    v-hasPermi="['finance:stock-position:update']"
                    @click="openEdit(row)"
                  >
                    <Icon icon="ep:edit" />
                  </el-button>
                </el-tooltip>
                <el-tooltip content="删除持仓" placement="top">
                  <el-button
                    link
                    type="danger"
                    aria-label="删除持仓"
                    v-hasPermi="['finance:stock-position:delete']"
                    @click="handleDelete(row)"
                  >
                    <Icon icon="ep:delete" />
                  </el-button>
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
        </div>
        <div v-loading="loading" class="mobile-position-list">
          <article v-for="row in displayPositionRows" :key="row.id" class="mobile-position-card">
            <div class="mobile-position-head">
              <div>
                <strong>{{ row.name }}</strong>
                <span class="muted-text">{{ row.symbol }} · {{ row.relatedSector || '未分类' }}</span>
              </div>
              <div class="mobile-position-value">
                <strong>{{ formatAmount(row.valuationAmount) }}</strong>
                <span :class="changeClass(row.effectiveHoldingProfitLoss)">
                  {{ formatSignedAmount(row.effectiveHoldingProfitLoss) }}
                  ({{ formatPercent(row.effectiveHoldingProfitRate) }})
                </span>
              </div>
            </div>
            <div class="mobile-position-meta">
              <span>现价 {{ formatPrice(row.latestPrice) }}</span>
              <span>成本 {{ formatPrice(row.averageCostPrice) }}</span>
              <span>数量 {{ formatQuantity(row.quantity) }}</span>
              <span>仓位 {{ formatPercent(row.effectivePositionRatio) }}</span>
            </div>
            <div class="mobile-position-actions">
              <el-button size="small" v-hasPermi="['finance:stock-trade-plan:query']" @click="openTradePlan(row)">交易计划</el-button>
              <el-button size="small" v-hasPermi="['finance:stock-position:update']" @click="openEdit(row)">编辑</el-button>
              <el-button size="small" type="danger" plain v-hasPermi="['finance:stock-position:delete']" @click="handleDelete(row)">删除</el-button>
            </div>
          </article>
          <div v-if="!displayPositionRows.length && !loading" class="mobile-empty">暂无持仓，可手工录入或导入 Excel</div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="已清仓" name="closed">
        <div class="view-toolbar">
          <el-input
            v-model="closedKeyword"
            class="keyword-input"
            clearable
            placeholder="股票代码或名称"
            :prefix-icon="Search"
          />
          <el-date-picker
            v-model="closedDateRange"
            class="filter-date-range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="清仓开始日期"
            end-placeholder="清仓结束日期"
            range-separator="至"
            unlink-panels
            :shortcuts="financeDateRangeShortcuts"
          />
          <div class="toolbar-spacer"></div>
          <span class="result-context">共 {{ filteredClosedRows.length }} 条清仓记录</span>
        </div>

        <div class="compact-summary">
          <section
            ><span>清仓记录</span><strong>{{ closedSummary.count }}</strong></section
          >
          <section
            ><span>盈利胜率</span
            ><strong>{{ formatPercent(closedSummary.winRate) }}</strong></section
          >
          <section :class="changeClass(closedSummary.totalProfitLoss)">
            <span>累计已实现盈亏</span
            ><strong>{{ formatSignedAmount(closedSummary.totalProfitLoss) }}</strong>
          </section>
          <section :class="changeClass(closedSummary.averageExcessReturn)">
            <span>平均跑赢大盘</span
            ><strong>{{ formatPercent(closedSummary.averageExcessReturn) }}</strong>
          </section>
          <section
            ><span>平均持仓天数</span
            ><strong>{{ formatDays(closedSummary.averageHoldingDays) }}</strong></section
          >
        </div>

        <el-table
          :data="displayClosedRows"
          row-key="id"
          stripe
          table-layout="fixed"
          empty-text="暂无已清仓数据，可通过 Excel 导入"
          @sort-change="handleClosedSort"
        >
          <el-table-column prop="name" label="股票" min-width="148" fixed="left" sortable="custom">
            <template #default="{ row }">
              <div class="stock-name">{{ row.name || '--' }}</div>
              <div class="stock-code">{{ stockSymbol(row.market, row.code) }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="closedDate" label="清仓日期" width="116" sortable="custom" />
          <el-table-column
            prop="totalProfitLoss"
            label="总盈亏"
            width="126"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.totalProfitLoss)">{{
                formatSignedAmount(row.totalProfitLoss)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="profitRate"
            label="盈亏比"
            width="104"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.profitRate)">{{ formatPercent(row.profitRate) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="benchmarkChangeRate"
            label="同期大盘"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPercent(row.benchmarkChangeRate) }}</template>
          </el-table-column>
          <el-table-column
            prop="excessReturnRate"
            label="跑赢大盘"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(row.excessReturnRate)">{{
                formatPercent(row.excessReturnRate)
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="buyAveragePrice"
            label="买入均价"
            width="108"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPrice(row.buyAveragePrice) }}</template>
          </el-table-column>
          <el-table-column
            prop="sellAveragePrice"
            label="卖出均价"
            width="108"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatPrice(row.sellAveragePrice) }}</template>
          </el-table-column>
          <el-table-column
            prop="holdingDays"
            label="持仓天数"
            width="104"
            align="right"
            sortable="custom"
          />
          <el-table-column
            prop="daysSinceClosed"
            label="清仓距今"
            width="104"
            align="right"
            sortable="custom"
          />
          <el-table-column
            prop="tradingFee"
            label="交易费用"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatAmount(row.tradingFee) }}</template>
          </el-table-column>
          <el-table-column prop="openedDate" label="建仓日期" width="116" sortable="custom" />
          <el-table-column prop="updateTime" label="更新时间" width="164" sortable="custom">
            <template #default="{ row }">{{ formatDateTime(row.updateTime) }}</template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="交易流水" name="trades">
        <div class="view-toolbar">
          <el-input
            v-model="tradeQuery.keyword"
            class="keyword-input"
            clearable
            placeholder="股票代码或名称"
            :prefix-icon="Search"
            @keyup.enter="handleTradeQuery"
          />
          <el-select
            v-model="tradeQuery.tradeType"
            class="trade-type"
            clearable
            placeholder="全部方向"
          >
            <el-option label="买入" value="BUY" />
            <el-option label="卖出" value="SELL" />
            <el-option label="银行转存" value="BANK_DEPOSIT" />
            <el-option label="银行转取" value="BANK_WITHDRAWAL" />
            <el-option label="除权除息" value="EX_DIVIDEND" />
            <el-option label="股息个税" value="DIVIDEND_TAX" />
            <el-option label="证券转入" value="SECURITY_TRANSFER_IN" />
            <el-option label="证券转出" value="SECURITY_TRANSFER_OUT" />
            <el-option label="新股到账" value="NEW_SHARE_CREDIT" />
          </el-select>
          <el-date-picker
            v-model="tradeDateRange"
            class="filter-date-range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="成交开始日期"
            end-placeholder="成交结束日期"
            range-separator="至"
            unlink-panels
            :shortcuts="financeDateRangeShortcuts"
            @change="handleTradeQuery"
          />
          <el-button type="primary" @click="handleTradeQuery">
            <Icon icon="ep:search" class="mr-5px" />
            查询
          </el-button>
          <div class="toolbar-spacer"></div>
          <span class="result-context">共 {{ tradeTotal }} 条成交</span>
        </div>

        <div class="compact-summary compact-summary--trade">
          <section
            ><span>成交记录</span><strong>{{ tradeSummary.recordCount }}</strong></section
          >
          <section class="profit-down"
            ><span>买入成交额</span
            ><strong>{{ formatMoneyText(tradeSummary.buyTradeAmount) }}</strong></section
          >
          <section class="profit-up"
            ><span>卖出成交额</span
            ><strong>{{ formatMoneyText(tradeSummary.sellTradeAmount) }}</strong></section
          >
          <section
            ><span>总费用</span
            ><strong>{{ formatMoneyText(tradeSummary.totalFee) }}</strong></section
          >
          <section :class="changeClass(toNumber(tradeSummary.netCashFlow))">
            <span>净资金流</span
            ><strong>{{ formatSignedMoneyText(tradeSummary.netCashFlow) }}</strong>
          </section>
        </div>

        <el-table
          v-loading="tradeLoading"
          :data="tradeRecords"
          row-key="id"
          stripe
          table-layout="fixed"
          empty-text="暂无交易记录"
          @sort-change="handleTradeSort"
        >
          <el-table-column
            prop="stockId"
            label="股票"
            min-width="148"
            fixed="left"
            sortable="custom"
          >
            <template #default="{ row }">
              <div class="stock-name">{{ row.stockId ? row.stockName || '--' : '资金流水' }}</div>
              <div class="stock-code">
                {{ row.stockId ? stockSymbol(row.market, row.code) : '银行资金' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="tradeDate" label="成交日期" width="116" sortable="custom" />
          <el-table-column prop="tradeTime" label="时间" width="92" sortable="custom">
            <template #default="{ row }">{{ formatTradeTime(row.tradeTime) }}</template>
          </el-table-column>
          <el-table-column
            prop="tradeType"
            label="类别"
            width="82"
            align="center"
            sortable="custom"
          >
            <template #default="{ row }">
              <el-tag :type="tradeTypeTagTypes[row.tradeType]" effect="plain" size="small">
                {{ tradeTypeLabels[row.tradeType] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            prop="quantity"
            label="成交数量"
            width="112"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatQuantity(toNumber(row.quantity)) }}</template>
          </el-table-column>
          <el-table-column
            prop="price"
            label="成交价格"
            width="108"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatMoneyText(row.price) }}</template>
          </el-table-column>
          <el-table-column
            prop="occurredAmount"
            label="发生金额"
            width="126"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">
              <span :class="changeClass(toNumber(row.occurredAmount ?? row.netCashFlow))">
                {{ formatSignedMoneyText(row.occurredAmount ?? row.netCashFlow) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            prop="tradeAmount"
            label="成交金额"
            width="126"
            align="right"
            sortable="custom"
          >
            <template #default="{ row }">{{ formatMoneyText(row.tradeAmount) }}</template>
          </el-table-column>
          <el-table-column prop="totalFee" label="费用" width="104" align="right" sortable="custom">
            <template #default="{ row }">{{ formatMoneyText(row.totalFee) }}</template>
          </el-table-column>
          <el-table-column
            prop="remark"
            label="备注"
            min-width="180"
            sortable="custom"
            show-overflow-tooltip
          >
            <template #default="{ row }">{{ row.remark || '--' }}</template>
          </el-table-column>
          <el-table-column prop="updateTime" label="更新时间" width="164" sortable="custom">
            <template #default="{ row }">{{ formatDateTime(row.updateTime) }}</template>
          </el-table-column>
        </el-table>

        <Pagination
          v-show="tradeTotal > 0"
          v-model:page="tradeQuery.pageNo"
          v-model:limit="tradeQuery.pageSize"
          :total="tradeTotal"
          @pagination="loadTrades"
        />
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>

  <el-dialog
    v-model="formVisible"
    :title="formMode === 'create' ? '录入持仓' : '编辑持仓'"
    width="min(560px, calc(100vw - 24px))"
    destroy-on-close
  >
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="96px">
      <el-form-item label="持仓股票" prop="stockId">
        <el-select
          v-model="formData.stockId"
          class="w-100%"
          filterable
          :disabled="formMode === 'edit'"
          placeholder="选择当前个股池中的股票"
        >
          <el-option
            v-for="track in availableTracks"
            :key="track.stockId"
            :label="`${track.name}（${track.symbol}）`"
            :value="track.stockId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="持仓数量" prop="quantity">
        <el-input-number
          v-model="formData.quantity"
          class="w-100%"
          :min="0"
          :step="100"
          :precision="4"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="平均成本" prop="averageCostPrice">
        <el-input-number
          v-model="formData.averageCostPrice"
          class="w-100%"
          :min="0.001"
          :step="0.001"
          :precision="MONEY_PRECISION"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="建仓日期" prop="openedDate">
        <el-date-picker
          v-model="formData.openedDate"
          class="w-100%"
          type="date"
          value-format="YYYY-MM-DD"
          :clearable="false"
          :disabled-date="disableFutureDate"
          :shortcuts="financeDateShortcuts"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          placeholder="记录持仓计划或数据来源"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="formVisible = false">取消</el-button>
      <el-button type="primary" :loading="submitLoading" @click="submitPosition">保存</el-button>
    </template>
  </el-dialog>

  <el-dialog
    v-model="assetFormVisible"
    title="总资产设置"
    width="min(480px, calc(100vw - 24px))"
    destroy-on-close
  >
    <el-form ref="assetFormRef" :model="assetFormData" :rules="assetFormRules" label-width="88px">
      <el-form-item label="总资产" prop="totalAsset">
        <el-input
          v-model="assetFormData.totalAsset"
          inputmode="decimal"
          maxlength="21"
          placeholder="请输入总资产"
        >
          <template #append>元</template>
        </el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="assetFormVisible = false">取消</el-button>
      <el-button type="primary" :loading="assetSubmitLoading" @click="submitAssetAccount"
        >保存</el-button
      >
    </template>
  </el-dialog>

  <StockAssetSnapshotDialog
    v-model="assetSnapshotVisible"
    :snapshots="assetSnapshots"
    :loading="assetSnapshotLoading"
    :stock-options="tracks"
    @updated="handleAssetSnapshotsUpdated"
  />

  <StockPortfolioImportDialog ref="importDialogRef" @success="handleImportSuccess" />
  <StockDetailDrawer ref="detailRef" @changed="refreshAll" />
  <StockCostDrawer ref="costDrawerRef" />
  <StockTradePlanDialog ref="tradePlanDialogRef" />
  </div>
</template>

<script setup lang="ts">
import Decimal from 'decimal.js'
import dayjs from 'dayjs'
import { useStoredState } from '../utils/storage'
import { Search } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { StockApi, StockTrackVO } from '@/api/finance/stock'
import {
  financeDateRangeShortcuts,
  financeDateShortcuts
} from '@/views/finance/utils/dateShortcuts'
import {
  StockClosedPositionVO,
  StockPositionAssetSnapshotVO,
  StockPositionAccountVO,
  StockPositionVO,
  StockPositionApi,
  StockPositionCreateVO,
  StockPositionUpdateVO,
} from '@/api/finance/stock/position'
import {
  StockTradeRecordApi,
  StockTradeRecordPageParams,
  StockTradeRecordSummaryVO,
  StockTradeRecordVO,
} from '@/api/finance/stock/trade-record'
import StockDetailDrawer from '../components/StockDetailDrawer.vue'
import StockTradePlanDialog from '../components/StockTradePlanDialog.vue'
import StockWorkspaceNav from '../components/StockWorkspaceNav.vue'
import { readOfflineSnapshot, saveOfflineSnapshot } from '../composables/useOfflineSnapshot'
import StockAssetSnapshotDialog from './components/StockAssetSnapshotDialog.vue'
import StockPortfolioImportDialog from './components/StockPortfolioImportDialog.vue'
import StockPortfolioOverview from './components/StockPortfolioOverview.vue'
import StockCostDrawer from './components/StockCostDrawer.vue'
import { useStockWorkspaceCache } from '../composables/useStockWorkspaceCache'
import {
  buildClosedSummary,
  buildPositionRow,
  buildPositionSummary,
  changeClass,
  closedSortGetters,
  disableFutureDate,
  formatAmount,
  formatDateTime,
  formatDays,
  formatMoneyText,
  formatPercent,
  formatPrice,
  formatQuantity,
  formatShortDateTime,
  formatSignedAmount,
  formatSignedMoneyText,
  formatTradeTime,
  getPositionSummaries,
  MONEY_PRECISION,
  overviewColumns,
  performanceColumns,
  positionSortGetters,
  positionViewOptions,
  quoteStatusLabels,
  quoteStatusTypes,
  sortRows,
  stockSymbol,
  toNumber,
  tradeTypeLabels,
  tradeTypeTagTypes
} from './position-utils'
import type {
  ActiveTab,
  AssetFormData,
  PositionFormData,
  PositionRow,
  PositionView,
  SortChange,
  SortOrder
} from './position-utils'

defineOptions({ name: 'FinanceStockPosition' })

const message = useMessage()
const route = useRoute()
const router = useRouter()
const loading = ref(false)
const workspaceCache = useStockWorkspaceCache()
const quoteLoading = ref(false)
const tradeLoading = ref(false)
const submitLoading = ref(false)
const assetSubmitLoading = ref(false)
const assetSnapshotSaving = ref(false)
const assetSnapshotLoading = ref(false)
const activeTab = useStoredState<ActiveTab>(
  'position:active-tab',
  'positions',
  (value): value is ActiveTab =>
    value === 'positions' || value === 'closed' || value === 'trades'
)
const positionView = useStoredState<PositionView>(
  'position:view',
  'overview',
  (value): value is PositionView =>
    value === 'overview' || value === 'performance' || value === 'all'
)
const positionKeyword = ref('')
const closedKeyword = ref('')
const closedDateRange = ref<[string, string] | null>(null)
const rows = ref<PositionRow[]>([])
const closedRows = ref<StockClosedPositionVO[]>([])
const offlineSnapshotAt = ref<number | null>(null)
const POSITION_OFFLINE_KEY = 'position'
const tracks = ref<StockTrackVO[]>([])
const assetAccount = ref<StockPositionAccountVO | null>(null)
const assetSnapshots = ref<StockPositionAssetSnapshotVO[]>([])
const assetSnapshotVisible = ref(false)
const formVisible = ref(false)
const assetFormVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const formRef = ref<FormInstance>()
const assetFormRef = ref<FormInstance>()
const detailRef = ref<InstanceType<typeof StockDetailDrawer>>()
const costDrawerRef = ref<InstanceType<typeof StockCostDrawer>>()
const tradePlanDialogRef = ref<InstanceType<typeof StockTradePlanDialog>>()
const importDialogRef = ref<InstanceType<typeof StockPortfolioImportDialog>>()
const positionSort = reactive<{ prop: string; order: SortOrder }>({ prop: '', order: null })
const closedSort = reactive<{ prop: string; order: SortOrder }>({ prop: '', order: null })
const tradesLoaded = ref(false)
const tradeRecords = ref<StockTradeRecordVO[]>([])
const tradeTotal = ref(0)
const tradeSummary = ref<StockTradeRecordSummaryVO>({
  recordCount: 0,
  buyTradeAmount: '0',
  sellTradeAmount: '0',
  totalFee: '0',
  netCashFlow: '0'
})
const tradeQuery = reactive<StockTradeRecordPageParams>({ pageNo: 1, pageSize: 20 })
const tradeDateRange = ref<[string, string] | null>(null)

const formData = reactive<PositionFormData>({
  id: 0,
  stockId: undefined,
  quantity: undefined,
  averageCostPrice: undefined,
  openedDate: dayjs().format('YYYY-MM-DD'),
  remark: ''
})
const assetFormData = reactive<AssetFormData>({ totalAsset: '' })

const formRules: FormRules<PositionFormData> = {
  stockId: [{ required: true, message: '请选择持仓股票', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入持仓数量', trigger: 'blur' }],
  averageCostPrice: [{ required: true, message: '请输入平均成本价', trigger: 'blur' }],
  openedDate: [{ required: true, message: '请选择建仓日期', trigger: 'change' }]
}
const assetPattern = /^(?:0|[1-9]\d{0,16})(?:\.\d{1,3})?$/
const assetFormRules: FormRules<AssetFormData> = {
  totalAsset: [
    { required: true, message: '请输入总资产', trigger: 'blur' },
    { pattern: assetPattern, message: '请输入非负金额，最多 17 位整数和 3 位小数', trigger: 'blur' }
  ]
}

const availableTracks = computed(() => {
  const occupiedStockIds = new Set(rows.value.map((row) => row.stockId))
  return tracks.value.filter(
    (track) => !occupiedStockIds.has(track.stockId) || track.stockId === formData.stockId
  )
})

const filteredPositionRows = computed(() => {
  const keyword = positionKeyword.value.trim().toLocaleLowerCase()
  if (!keyword) return rows.value
  return rows.value.filter((row) =>
    `${row.name} ${row.symbol} ${row.relatedSector ?? ''}`.toLocaleLowerCase().includes(keyword)
  )
})
const displayPositionRows = computed(() =>
  sortRows(filteredPositionRows.value, positionSort, positionSortGetters)
)

const filteredClosedRows = computed(() => {
  const keyword = closedKeyword.value.trim().toLocaleLowerCase()
  const [beginDate, endDate] = closedDateRange.value ?? []
  return closedRows.value.filter((row) => {
    const matchesKeyword =
      !keyword || `${row.name ?? ''} ${row.code ?? ''}`.toLocaleLowerCase().includes(keyword)
    const matchesBeginDate = !beginDate || row.closedDate >= beginDate
    const matchesEndDate = !endDate || row.closedDate <= endDate
    return matchesKeyword && matchesBeginDate && matchesEndDate
  })
})
const displayClosedRows = computed(() =>
  sortRows(filteredClosedRows.value, closedSort, closedSortGetters)
)

const summary = computed(() =>
  buildPositionSummary(rows.value, assetAccount.value?.totalAsset ?? null)
)

const closedSummary = computed(() => buildClosedSummary(filteredClosedRows.value))

const showPositionColumn = (key: string) => {
  if (positionView.value === 'all') return true
  return (positionView.value === 'overview' ? overviewColumns : performanceColumns).has(key)
}

const applyPositionData = (
  positionList: StockPositionVO[],
  closedList: StockClosedPositionVO[],
  trackList: StockTrackVO[],
  account: StockPositionAccountVO | null
) => {
  tracks.value = trackList
  closedRows.value = closedList
  assetAccount.value = account
  const trackMap = new Map(trackList.map((track) => [track.stockId, track]))
  rows.value = positionList.map((position) =>
    buildPositionRow(position, trackMap, account?.totalAsset ?? null)
  )
}

const loadData = async () => {
  loading.value = true
  try {
    const [positionList, closedList, workspaceData, account] = await Promise.all([
      StockPositionApi.getList(),
      StockPositionApi.getClosedList(),
      workspaceCache.load(),
      StockPositionApi.getAccount()
    ])
    applyPositionData(positionList, closedList, workspaceData.tracks, account)
    offlineSnapshotAt.value = null
    saveOfflineSnapshot(POSITION_OFFLINE_KEY, {
      positionList,
      closedList,
      trackList: workspaceData.tracks,
      account
    })
  } catch (error) {
    const snapshot = readOfflineSnapshot<{
      positionList: StockPositionVO[]
      closedList: StockClosedPositionVO[]
      trackList: StockTrackVO[]
      account: StockPositionAccountVO | null
    }>(POSITION_OFFLINE_KEY)
    if (snapshot) {
      applyPositionData(
        snapshot.data.positionList || [],
        snapshot.data.closedList || [],
        snapshot.data.trackList || [],
        snapshot.data.account ?? null
      )
      offlineSnapshotAt.value = snapshot.savedAt
    } else {
      throw error
    }
  } finally {
    loading.value = false
  }
}

const loadTrades = async () => {
  tradeLoading.value = true
  try {
    const [beginDate, endDate] = tradeDateRange.value ?? []
    const params: StockTradeRecordPageParams = {
      ...tradeQuery,
      beginDate,
      endDate
    }
    const [page, totals] = await Promise.all([
      StockTradeRecordApi.getPage(params),
      StockTradeRecordApi.getSummary(params)
    ])
    tradeRecords.value = page.list
    tradeTotal.value = page.total
    tradeSummary.value = totals
    tradesLoaded.value = true
  } finally {
    tradeLoading.value = false
  }
}

const refreshAll = async () => {
  await loadData()
  if (tradesLoaded.value) await loadTrades()
}

const refreshQuotes = async () => {
  const refreshableRows = rows.value.filter((row) => row.track)
  if (!refreshableRows.length) {
    message.warning('当前持仓没有可刷新的个股池股票')
    return
  }
  quoteLoading.value = true
  let successCount = 0
  try {
    const totalAsset = assetAccount.value?.totalAsset ?? null
    rows.value = await Promise.all(
      rows.value.map(async (row) => {
        if (!row.track) return row
        try {
          const quote = await StockApi.getQuote(row.track.id)
          if (!quote.data) return { ...row, quoteStatus: quote.status }
          successCount++
          const valuationAmount = new Decimal(row.quantity)
            .times(quote.data.latestPrice)
            .toDecimalPlaces(MONEY_PRECISION)
          const holdingProfitLoss = valuationAmount
            .minus(row.costAmount)
            .toDecimalPlaces(MONEY_PRECISION)
          const holdingProfitRate = new Decimal(row.costAmount).isZero()
            ? null
            : holdingProfitLoss.dividedBy(row.costAmount).times(100).toDecimalPlaces(2).toNumber()
          const positionRatio =
            totalAsset === null || new Decimal(totalAsset).isZero()
              ? null
              : valuationAmount.dividedBy(totalAsset).times(100).toDecimalPlaces(2).toNumber()
          return {
            ...row,
            latestPrice: quote.data.latestPrice,
            latestChangeRate: quote.data.changePercent,
            dailyProfitLoss: new Decimal(quote.data.changeAmount)
              .times(row.quantity)
              .toDecimalPlaces(MONEY_PRECISION)
              .toNumber(),
            dailyProfitRate: quote.data.changePercent,
            valuationAmount: valuationAmount.toNumber(),
            effectiveHoldingProfitLoss: holdingProfitLoss.toNumber(),
            effectiveHoldingProfitRate: holdingProfitRate,
            effectivePositionRatio: positionRatio,
            quoteStatus: quote.status
          }
        } catch {
          return { ...row, quoteStatus: 'UNAVAILABLE' as const }
        }
      })
    )
    message.success(`已刷新 ${successCount} / ${refreshableRows.length} 只股票行情`)
  } finally {
    quoteLoading.value = false
  }
}

const resetForm = () => {
  formData.id = 0
  formData.stockId = undefined
  formData.quantity = undefined
  formData.averageCostPrice = undefined
  formData.openedDate = dayjs().format('YYYY-MM-DD')
  formData.remark = ''
  formRef.value?.clearValidate()
}
const openCreate = () => {
  resetForm()
  formMode.value = 'create'
  formVisible.value = true
}
const openEdit = (row: PositionRow) => {
  formMode.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    stockId: row.stockId,
    quantity: row.quantity,
    averageCostPrice: row.averageCostPrice,
    openedDate: row.openedDate,
    remark: row.remark ?? ''
  })
  formVisible.value = true
}

const openAssetForm = async () => {
  assetFormData.totalAsset =
    assetAccount.value === null
      ? ''
      : new Decimal(assetAccount.value.totalAsset).toFixed(MONEY_PRECISION)
  assetFormVisible.value = true
  await nextTick()
  assetFormRef.value?.clearValidate()
}

const submitAssetAccount = async () => {
  if (!(await assetFormRef.value?.validate().catch(() => false))) return
  assetSubmitLoading.value = true
  try {
    await StockPositionApi.saveAccount({
      totalAsset: new Decimal(assetFormData.totalAsset).toFixed(MONEY_PRECISION)
    })
    assetFormVisible.value = false
    message.success('总资产已保存')
    await loadData()
  } finally {
    assetSubmitLoading.value = false
  }
}

const saveCurrentAssetSnapshot = async () => {
  assetSnapshotSaving.value = true
  try {
    const snapshot = await StockPositionApi.saveCurrentAssetSnapshot()
    const existingIndex = assetSnapshots.value.findIndex(
      (item) => item.snapshotDate === snapshot.snapshotDate
    )
    if (existingIndex >= 0) assetSnapshots.value.splice(existingIndex, 1, snapshot)
    else assetSnapshots.value.push(snapshot)
    assetSnapshots.value.sort((left, right) => left.snapshotDate.localeCompare(right.snapshotDate))
    message.success(`已保存 ${snapshot.snapshotDate} 账户资产快照`)
  } finally {
    assetSnapshotSaving.value = false
  }
}

const openAssetSnapshotHistory = async () => {
  assetSnapshotVisible.value = true
  assetSnapshotLoading.value = true
  try {
    assetSnapshots.value = await StockPositionApi.getAssetSnapshotTrend()
  } finally {
    assetSnapshotLoading.value = false
  }
}

const handleAssetSnapshotsUpdated = (snapshots: StockPositionAssetSnapshotVO[]) => {
  assetSnapshots.value = snapshots
}

const submitPosition = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (
    !valid ||
    formData.stockId === undefined ||
    formData.quantity === undefined ||
    formData.averageCostPrice === undefined
  )
    return
  submitLoading.value = true
  try {
    const payload: StockPositionCreateVO = {
      stockId: formData.stockId,
      quantity: formData.quantity,
      averageCostPrice: formData.averageCostPrice,
      openedDate: formData.openedDate,
      remark: formData.remark.trim() || undefined
    }
    if (formMode.value === 'create') {
      await StockPositionApi.create(payload)
      message.success('持仓已录入')
    } else {
      await StockPositionApi.update({ ...payload, id: formData.id } as StockPositionUpdateVO)
      message.success('持仓已更新')
    }
    formVisible.value = false
    workspaceCache.invalidate()
    await loadData()
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = async (row: PositionRow) => {
  await message.delConfirm(`确定删除“${row.name}（${row.symbol}）”的持仓记录吗？`)
  await StockPositionApi.delete(row.id)
  workspaceCache.invalidate()
  message.success('持仓已删除')
  await loadData()
}

const handleImportSuccess = async () => {
  tradesLoaded.value = false
  workspaceCache.invalidate()
  await loadData()
  if (activeTab.value === 'trades') await loadTrades()
}
const openDetail = (row: PositionRow) => {
  if (row.track) detailRef.value?.open(row.track)
}

const openTradePlan = (row: PositionRow) => {
  tradePlanDialogRef.value?.open({
    trackId: row.trackId ?? undefined,
    stockId: row.stockId,
    market: row.market,
    code: row.code,
    name: row.name
  })
}
const handlePositionSort = ({ prop, order }: SortChange) =>
  Object.assign(positionSort, { prop: prop ?? '', order })
const handleClosedSort = ({ prop, order }: SortChange) =>
  Object.assign(closedSort, { prop: prop ?? '', order })
const handleTradeSort = ({ prop, order }: SortChange) => {
  tradeQuery.sortField = order && prop ? prop : undefined
  tradeQuery.sortOrder = order ?? undefined
  tradeQuery.pageNo = 1
  loadTrades()
}
const handleTradeQuery = () => {
  tradeQuery.pageNo = 1
  loadTrades()
}

watch(activeTab, (tab) => {
  if (tab === 'trades' && !tradesLoaded.value) loadTrades()
})

// 从风险看板等页面携带 ?code= 跳转时，自动过滤并打开对应持仓的个股详情
const applyRouteFocus = async () => {
  const code = typeof route.query.code === 'string' ? route.query.code.trim() : ''
  if (!code) return
  positionKeyword.value = code
  await nextTick()
  const target = rows.value.find((row) => row.code === code || row.symbol === code)
  if (target?.track) {
    detailRef.value?.open(target.track)
  } else if (!target) {
    message.info(`未找到代码为 ${code} 的持仓`)
  }
  const { code: _code, ...restQuery } = route.query
  router.replace({ path: route.path, query: restQuery })
}

onMounted(async () => {
  await loadData()
  await applyRouteFocus()
})
</script>

<style scoped>
.view-toolbar,
.row-actions,
.source-state {
  display: flex;
  align-items: center;
}

.portfolio-tabs :deep(.el-tabs__header) {
  margin-bottom: 14px;
}

.view-toolbar {
  min-height: 36px;
  margin-bottom: 14px;
  flex-wrap: wrap;
  gap: 10px;
}

.keyword-input {
  width: 280px;
  max-width: 100%;
}

.trade-type {
  width: 120px;
}

.filter-date-range {
  width: 260px;
  max-width: 100%;
}

.toolbar-spacer {
  flex: 1;
}

.result-context {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.stock-link {
  display: block;
  max-width: 100%;
  padding: 0;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.stock-link:disabled {
  cursor: default;
}

.stock-link span,
.stock-name {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.stock-link small,
.stock-code {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  font-variant-numeric: tabular-nums;
}

.stock-link:not(:disabled):hover span {
  color: var(--el-color-primary);
}

.row-actions {
  justify-content: center;
  gap: 8px;
}

.row-actions .el-button {
  width: 28px;
  height: 28px;
  padding: 0;
  margin-left: 0;
}

.source-state {
  align-items: flex-start;
  flex-direction: column;
  gap: 3px;
}

.source-state small {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.compact-summary {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  margin-bottom: 14px;
  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
}

.compact-summary section {
  min-width: 0;
  padding: 10px 14px;
  border-left: 1px solid var(--el-border-color-lighter);
}

.compact-summary section:first-child {
  border-left: 0;
}

.compact-summary span,
.compact-summary strong {
  display: block;
}

.compact-summary span {
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.compact-summary strong {
  overflow: hidden;
  font-size: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.profit-up {
  font-weight: 600;
  color: var(--finance-up);
  font-variant-numeric: tabular-nums;
}

.profit-down {
  font-weight: 600;
  color: var(--finance-down);
  font-variant-numeric: tabular-nums;
}

.profit-flat {
  color: var(--el-text-color-regular);
  font-variant-numeric: tabular-nums;
}

@media (width <= 900px) {
  .compact-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .compact-summary section:nth-child(n) {
    border-top: 1px solid var(--el-border-color-lighter);
    border-left: 1px solid var(--el-border-color-lighter);
  }

  .compact-summary section:nth-child(-n + 2) {
    border-top: 0;
  }

  .compact-summary section:nth-child(2n + 1) {
    border-left: 0;
  }
}

@media (width <= 720px) {
  .view-toolbar {
    align-items: stretch;
  }

  .keyword-input {
    width: 100%;
  }

  .view-toolbar :deep(.el-segmented) {
    width: 100%;
  }

  .trade-type {
    width: calc(50% - 5px);
  }

  .filter-date-range {
    width: 100%;
  }

  .compact-summary {
    grid-template-columns: 1fr;
  }

  .compact-summary section:nth-child(n) {
    border-top: 1px solid var(--el-border-color-lighter);
    border-left: 0;
  }

  .compact-summary section:first-child {
    border-top: 0;
  }
}

.mobile-position-list {
  display: none;
}

.mobile-position-card {
  padding: 12px;
  margin-bottom: 10px;
  background: var(--finance-surface, var(--el-bg-color));
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
}

.mobile-position-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.mobile-position-head strong {
  display: block;
  font-size: 14px;
}

.mobile-position-value {
  text-align: right;
}

.mobile-position-value strong {
  font-size: 16px;
  font-variant-numeric: tabular-nums;
}

.mobile-position-value span {
  font-size: 12px;
}

.mobile-position-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 10px;
  gap: 4px 10px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.mobile-position-actions {
  display: flex;
  margin-top: 10px;
  justify-content: flex-end;
  gap: 6px;
}

.mobile-empty {
  padding: 24px 0;
  font-size: 13px;
  color: var(--el-text-color-placeholder);
  text-align: center;
}

@media (max-width: 720px) {
  .position-desktop-table {
    display: none;
  }

  .mobile-position-list {
    display: block;
  }
}
</style>
