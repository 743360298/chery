import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';

const ct: AppRouteModule = {
  path: '/ct',
  name: 'CT',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: 'CT遵从性测试',
  },
  children: [
    {
      path: 'plan',
      name: 'CTPlanList',
      component: () => import('@/views/ct/plan/index.vue'),
      meta: {
        title: 'CT计划管理列表',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'plan/form/:type/:id?',
      name: 'CTPlanForm',
      component: () => import('@/views/ct/plan/PlanForm.vue'),
      meta: {
        title: 'CT计划管理',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/ct/list',
      },
    },
    {
      path: 'task',
      name: 'CTTaskList',
      component: () => import('@/views/ct/task/index.vue'),
      meta: {
        title: 'CT任务管理列表',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'task/form/:type/:id?',
      name: 'CTTaskForm',
      component: () => import('@/views/ct/plan/Form.vue'),
      meta: {
        title: 'CT计划管理',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/ct/list',
      },
    },
    {
      path: 'task/executeTestsForm/:type/:kcpId/:id?',
      name: 'CTExecuteTestsForm',
      component: () => import('@/views/ct/plan/ExecuteTests.vue'),
      meta: {
        title: '执行测试',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/ct/list',
      },
    },
    {
      path: 'task/reviewRecord/:id?',
      name: 'ReviewRecord',
      component: () => import('@/views/ct/plan/ReviewRecord.vue'),
      meta: {
        title: 'CT复核记录',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/ct/list',
      },
    },
    {
      path: 'rectification',
      name: 'CTRectificationList',
      component: () => import('@/views/ct/rectification/index.vue'),
      meta: {
        title: 'CT整改台账',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'report',
      name: 'CTReportList',
      component: () => import('@/views/ct/report/index.vue'),
      meta: {
        title: 'CT报告',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'report/form/:type/:id?',
      name: 'CTReportForm',
      component: () => import('@/views/ct/report/Form.vue'),
      meta: {
        title: 'CT报告查询详情',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/ct/list',
      },
    },
  ],
};

export default ct;
