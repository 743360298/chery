import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';

const ct: AppRouteModule = {
  path: '/saca',
  name: 'Saca',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: 'SACA评估',
  },
  children: [
    {
      path: 'plan',
      name: 'SacaPlanList',
      component: () => import('@/views/saca/plan/index.vue'),
      meta: {
        title: 'SACA计划管理列表',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'plan/form/:type/:id?',
      name: 'SacaPlanForm',
      component: () => import('@/views/saca/plan/Form.vue'),
      meta: {
        title: 'SACA计划',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/saca/plan',
      },
    },
    {
      path: 'task/todo/:type/:id?',
      name: 'SacaTaskToDo',
      component: () => import('@/views/saca/task/ToDo.vue'),
      meta: {
        title: 'SACA计划待办',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/saca/plan',
      },
    },
    {
      path: 'task',
      name: 'SacaTaskList',
      component: () => import('@/views/saca/task/index.vue'),
      meta: {
        title: 'SACA任务管理列表',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'task/form/:type/:id?/:step?',
      name: 'SacaTaskForm',
      component: () => import('@/views/saca/task/Form.vue'),
      meta: {
        title: 'SACA任务',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/saca/task',
      },
    },
    {
      path: 'rectification',
      name: 'SacaRectificationList',
      component: () => import('@/views/saca/rectification/index.vue'),
      meta: {
        title: 'SACA整改台账',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'report',
      name: 'SacaReportList',
      component: () => import('@/views/saca/report/index.vue'),
      meta: {
        title: 'SACA报告',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'report/form/:type/:id',
      name: 'SacaReportForm',
      component: () => import('@/views/saca/report/Form.vue'),
      meta: {
        title: 'SACA报告查询详情',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/saca/list',
      },
    },
    {
      path: 'risk',
      name: 'SacaRiskList',
      component: () => import('@/views/saca/risk/index.vue'),
      meta: {
        title: 'TOP风险',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'evaluate',
      name: 'SacaEvaluateList',
      component: () => import('@/views/saca/evaluate/index.vue'),
      meta: {
        title: 'SACA评估配置项',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'evaluateForm/:type/:id?',
      name: 'SacaEvaluateForm',
      component: () => import('@/views/saca/evaluate/Form.vue'),
      meta: {
        title: 'SACA评估标准',
        icon: 'ion:document-text-outline',
      },
    },
  ],
};

export default ct;
