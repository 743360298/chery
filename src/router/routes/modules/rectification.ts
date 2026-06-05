import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';

const rectification: AppRouteModule = {
  path: '/rectification',
  name: 'Rectification',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: '整改库',
  },
  children: [
    {
      path: 'defectLedger',
      name: 'DefectLedger',
      component: () => import('@/views/rectification/defectLedger/index.vue'),
      meta: {
        title: '缺陷台账',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'defectLedgerForm/:type/:id?',
      name: 'DefectLedgerForm',
      component: () => import('@/views/rectification/defectLedger/Form.vue'),
      meta: {
        title: '缺陷台账',
      },
    },
    {
      path: 'defectLedgerAddForm/:type/:id?',
      name: 'DefectLedgerAddForm',
      component: () => import('@/views/rectification/defectLedger/AddForm.vue'),
      meta: {
        title: '缺陷台账',
      },
    },
    {
      path: 'management',
      name: 'RectificationManagement',
      component: () => import('@/views/rectification/management/index.vue'),
      meta: {
        title: '整改管理列表',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'managementForm/:type/:id?',
      name: 'RectificationManagementForm',
      component: () => import('@/views/rectification/management/Form.vue'),
      meta: {
        title: '整改',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'managementForm/reviewRecord/:type/:id?',
      name: 'RectificationReviewRecord',
      component: () => import('@/views/rectification/management/ReviewRecord.vue'),
      meta: {
        title: '查看记录',
        icon: 'ion:document-text-outline',
      },
    },
  ],
};

export default rectification;
