import type { AppRouteModule } from '@/router/types';

import { LAYOUT } from '@/router/constant';

const basic: AppRouteModule = {
  path: '/basic',
  name: 'Basic',
  component: LAYOUT,
  meta: {
    orderNo: 10,
    icon: 'ion:business-outline',
    title: '内部管理',
  },
  children: [
    {
      path: 'kcp',
      name: 'KCP',
      component: () => import('@/views/basic/kcp/index.vue'),
      meta: {
        title: 'KCP管理',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'kcp/form/:type/:id?',
      name: 'KCPForm',
      component: () => import('@/views/basic/kcp/Form.vue'),
      meta: {
        title: 'KCP表单',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: 'internal-ctl/basic/kcp',
        parent: {
          path: 'internal-ctl/basic/kcp',
        },
      },
    },
    {
      path: 'sod',
      name: 'SOD',
      component: () => import('@/views/basic/sod/index.vue'),
      meta: {
        title: 'SOD管理',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'sod/form/:type/:id?',
      name: 'SODForm',
      component: () => import('@/views/basic/sod/Form.vue'),
      meta: {
        title: 'SOD表单',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/basic/sod',
        parent: {
          path: '/basic/sod',
        },
      },
    },
    {
      path: 'business-process',
      name: 'BusinessProcess',
      component: () => import('@/views/basic/businessProcess/index.vue'),
      meta: {
        title: '业务流程管理',
        icon: 'ion:document-text-outline',
        hideMenu: true,
      },
    },
    {
      path: 'document-repository',
      name: 'DocumentRepository',
      component: () => import('@/views/basic/documentRepository/index.vue'),
      meta: {
        title: '内控文档库',
        icon: 'ion:document-text-outline',
        hideMenu: true,
      },
    },
    {
      path: 'responsibility-system',
      name: 'ResponsibilitySystem',
      component: () => import('@/views/basic/responsibilitySystem/index.vue'),
      meta: {
        title: '责任体系管理',
        icon: 'ion:document-text-outline',
        hideMenu: true,
      },
    },
    {
      path: 'responsibility-system/form/:type/:id?',
      name: 'ResponsibilitySystemForm',
      component: () => import('@/views/basic/responsibilitySystem/Form.vue'),
      meta: {
        title: '责任体系管理',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/basic/responsibility-system',
        parent: {
          path: '/app/internal-ctl/basic/responsibility-system',
        },
      },
    },

    //抽样方案配置
    {
      path: 'sampling',
      name: 'Sampling',
      component: () => import('@/views/basic/samplingConfig/index.vue'),
      meta: {
        title: '抽样方案配置',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'sampling/form/:type/:id?',
      name: 'SamplingForm',
      component: () => import('@/views/basic/samplingConfig/Form.vue'),
      meta: {
        title: '抽样方案',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/basic/sampling',
        parent: {
          path: '/basic/sampling',
        },
      },
    },

    //规则管理
    {
      path: 'rule',
      name: 'Rule',
      component: () => import('@/views/basic/rule/index.vue'),
      meta: {
        title: '规则管理',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'rule/form/:type/:id?',
      name: 'RuleForm',
      component: () => import('@/views/basic/rule/Form.vue'),
      meta: {
        title: '规则表单',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/basic/rule',
        parent: {
          path: '/basic/rule',
        },
      },
    },

    //矩阵分类管理
    {
      path: 'matrix-category',
      name: 'MatrixCategory',
      component: () => import('@/views/basic/matrixCategory/index.vue'),
      meta: {
        title: '矩阵分类管理',
        icon: 'ion:document-text-outline',
      },
    },
    {
      path: 'matrix-category/form/:type/:id?',
      name: 'MatrixCategoryForm',
      component: () => import('@/views/basic/matrixCategory/Form.vue'),
      meta: {
        title: '矩阵分类表单',
        icon: 'ion:document-text-outline',
        hideMenu: true,
        currentActiveMenu: '/basic/matrix-category',
        parent: {
          path: '/basic/matrix-category',
        },
      },
    },
  ],
};

export default basic;
