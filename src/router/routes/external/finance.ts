const routes: AppRouteRecordRaw[] = [
  {
    path: '/finance/share/:token',
    component: () => import('@/views/finance/stock/share/index.vue'),
    name: 'FinanceStockShare',
    meta: {
      hidden: true,
      title: '投资记录只读分享',
      noTagsView: true
    }
  }
] // 财务股票只读分享页：不含布局、免登录访问

export default routes
