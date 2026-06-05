import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';

const clue: AppRouteModule = {
  path: '/indicator',
  name: 'Indicator',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: '内部管理',
  },
  children: [
    {
      path: 'indicator-library',
      name: 'IndicatorLibrary',
      component: () => import('@/views/basic/indicatorLibrary/index.vue'),
      meta: {
        title: '指标库',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'indicator-library/form/:type/:id?',
      name: 'IndicatorLibraryForm',
      component: () => import('@/views/basic/indicatorLibrary/Form.vue'),
      meta: {
        title: '指标库表单',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/basic/indicator-library',
        parent: {
          path: '/basic/indicator-library',
        },
      },
    },
  ],
};

export default clue;
