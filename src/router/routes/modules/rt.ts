import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';
import { useI18n } from '@/hooks/web/useI18n';
const { t } = useI18n();

const rt: AppRouteModule = {
  path: '/rt',
  name: 'RT',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: t('main.rt.RT管理'),
  },
  children: [
    {
      path: 'list',
      name: 'RTManagement',
      component: () => import('@/views/rt/management/index.vue'),
      meta: {
        title: t('main.rt.RT管理列表'),
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'list/form/:type/:id?',
      name: 'RTForm',
      component: () => import('@/views/rt/management/Form.vue'),
      meta: {
        title: 'RT表单',
        hideMenu: true,
        currentActiveMenu: '/rt/list',
        parent: {
          path: '/rt/list',
        },
      },
    },
    {
      path: 'list/executeTestsForm/:type/:kcpId/:id?',
      name: 'RTExecuteTestsForm',
      component: () => import('@/views/rt/management/ExecuteTests.vue'),
      meta: {
        title: '执行测试',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/rt/list',
        parent: {
          path: '/rt/list',
        },
      },
    },
    {
      path: 'list/postpone',
      name: 'Postpone',
      component: () => import('@/views/rt/management/components/Postpone.vue'),
      meta: {
        title: '延期处理',
        hideMenu: true,
      },
    },
    {
      path: 'list/reject',
      name: 'Reject',
      component: () => import('@/views/rt/management/components/Reject.vue'),
      meta: {
        title: '驳回记录',
        hideMenu: true,
      },
    },
    {
      path: 'list/special-close/:type/:id',
      name: 'SpecialClose',
      component: () => import('@/views/rt/management/SpecialClose.vue'),
      meta: {
        title: '特殊关闭',
        hideMenu: true,
      },
    },
    {
      path: 'list/review',
      name: 'RTReview',
      component: () => import('@/views/rt/management/ReviewRecords.vue'),
      meta: {
        title: '验收记录',
        hideMenu: true,
      },
    },
    {
      path: 'report',
      name: 'RTReportIndex',
      component: () => import('@/views/rt/report/index.vue'),
      meta: {
        title: 'RT报告查询',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'report/form/:type/:id?',
      name: 'ReportForm',
      component: () => import('@/views/rt/report/Form.vue'),
      meta: {
        title: 'RT报告表单',
        hideMenu: true,
        currentActiveMenu: '/rt/report',
        parent: {
          path: '/rt/report',
        },
      },
    },
  ],
};

export default rt;
