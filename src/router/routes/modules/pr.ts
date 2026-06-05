import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';

const pr: AppRouteModule = {
  path: '/pr',
  name: 'PR',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: 'PR管理',
  },
  children: [
    {
      path: 'checkLibrary',
      name: 'CheckLibrary',
      component: () => import('@/views/pr/checkLibrary/index.vue'),
      meta: {
        title: 'PR检查库',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'checkLibrary/detail/:type/:id?',
      name: 'CheckLibraryDetail',
      component: () => import('@/views/pr/checkLibrary/info.vue'),
      meta: {
        title: 'PR检查库信息',
        hideMenu: true,
        currentActiveMenu: '/pr/checkLibrary',
        parent: {
          path: '/pr/checkLibrary',
        },
      },
    },
    {
      path: 'plan',
      name: 'Plan',
      component: () => import('@/views/pr/plan/index.vue'),
      meta: {
        title: 'PR计划',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'task',
      name: 'Task',
      component: () => import('@/views/pr/task/index.vue'),
      meta: {
        title: 'PR任务',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'plan/info/:type/:id?',
      name: 'PlanInfo',
      component: () => import('@/views/pr/plan/info.vue'),
      meta: {
        title: 'PR计划信息',
        hideMenu: true,
        currentActiveMenu: '/pr/plan',
        parent: {
          path: '/pr/plan',
        },
      },
    },
    {
      path: 'task/executeTestsForm/:type/:prId/:checkSubId',
      name: 'PRExecuteTestsForm',
      component: () => import('@/views/pr/plan/ExecuteTests.vue'),
      meta: {
        title: '执行测试',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/pr/plan',
      },
    },
    {
      path: 'plan/reviewRecord/:id?',
      name: 'PRReviewRecord',
      component: () => import('@/views/pr/plan/ReviewRecord.vue'),
      meta: {
        title: 'PR复核记录',
        hideMenu: true,
        currentActiveMenu: '/pr/plan',
        parent: {
          path: '/pr/plan',
        },
      },
    },
    {
      path: 'report',
      name: 'Report',
      component: () => import('@/views/pr/report/index.vue'),
      meta: {
        title: 'PR报告',
        icon: 'ion:document-text-outline',
        parent: {
          path: '/pr/report',
        },
      },
    },
    {
      path: 'report/form/:type/:id?',
      name: 'PRReportForm',
      component: () => import('@/views/pr/report/Form.vue'),
      meta: {
        title: 'PR报告详情',
        hideMenu: true,
        currentActiveMenu: '/pr/report',
        parent: {
          path: '/pr/report',
        },
      },
    },
    {
      path: 'rectification',
      name: 'PRRectificationList',
      component: () => import('@/views/pr/rectification/index.vue'),
      meta: {
        title: 'PR整改台账',
        icon: 'ion:document-text-outline',
      },
    },
  ],
};

export default pr;
