import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';

const clue: AppRouteModule = {
  path: '/clue',
  name: 'Clue',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: '内部管理',
  },
  children: [
    {
      path: 'riskClues',
      name: 'RiskClues',
      component: () => import('@/views/clue/riskClues/index.vue'),
      meta: {
        title: '风险线索',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'riskClues/form/:type/:id?/:clueType?',
      name: 'RiskCluesForm',
      component: () => import('@/views/clue/riskClues/Form.vue'),
      meta: {
        title: '风险管理系统风险缺陷确认',
        icon: 'ion:document-text-outline',
        hideMenu: true,
      },
    },
  ],
};

export default clue;
