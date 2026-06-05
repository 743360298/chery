import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';
import { t } from '@/hooks/web/useI18n';

const dashboard: AppRouteModule = {
  path: '/about',
  name: 'about',
  component: LAYOUT,
  meta: {
    title: t('routes.basic.about'),
    hideBreadcrumb: true,
    hideMenu: true,
  },
};

export default dashboard;
