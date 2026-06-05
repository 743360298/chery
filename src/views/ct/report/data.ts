import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { render } from '@/utils/common/renderUtils';

const { t } = useI18n();

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.ct.报告编码'),
    align: 'center',
    dataIndex: 'reportCode',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.报告名称'),
    align: 'center',
    dataIndex: 'reportName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.CT计划编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.CT计划名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  // {
  //   title: t('main.ct.大区/地区部'),
  //   align: 'center',
  //   dataIndex: 'region',
  //   ellipsis: true,
  //   width: 200,
  // },
  {
    title: t('main.ct.内控矩阵分类'),
    align: 'center',
    dataIndex: 'matrixCategoryName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.测试期间'),
    align: 'center',
    dataIndex: 'testPeriod',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.计划启动时间'),
    align: 'center',
    dataIndex: 'planStartTime',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.缺陷数量'),
    align: 'center',
    dataIndex: 'defectCount',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.审批状态'),
    align: 'center',
    dataIndex: 'releaseOaStatus',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('ct_approval_state'));
    },
  },
  {
    title: t('main.ct.发布状态'),
    align: 'center',
    dataIndex: 'releaseStatus',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('release_status'));
    },
  },
  {
    title: t('main.ct.发布人'),
    align: 'center',
    dataIndex: 'publisher_dictText',
    ellipsis: true,
    width: 200,
  },
];

export const searchFormSchemas: FormSchema[] = [
  {
    field: 'ctName',
    label: t('main.ct.CT计划名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'releaseStatus',
    label: t('main.ct.发布状态'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('release_status'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'reportCode',
    label: t('main.ct.报告编码'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'reportName',
    label: t('main.ct.报告名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  // {
  //   field: 'ctCoding',
  //   label: t('main.ct.CT计划编码'),
  //   component: 'Input',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请输入'),
  //   },
  // },
  // {
  //   field: 'regionCode',
  //   label: t('main.rt.大区/地区部'),
  //   component: 'Select',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     options: regionOptions,
  //     placeholder: t('main.index.请选择'),
  //   },
  // },
  // {
  //   field: 'matrixCategoryName',
  //   label: t('main.ct.内控矩阵分类'),
  //   component: 'Input',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请输入'),
  //   },
  // },
  // {
  //   field: 'testPeriod',
  //   label: t('main.ct.测试期间'),
  //   component: 'RangePicker',
  //   colProps: { span: 8 },
  //   labelWidth: '110px',
  //   componentProps: {
  //     placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
  //     style: { width: '100%' },
  //     valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
  //   },
  // },
  // {
  //   field: 'planStartTime',
  //   label: t('main.ct.计划启动时间'),
  //   component: 'RangePicker',
  //   colProps: { span: 8 },
  //   labelWidth: '110px',
  //   componentProps: {
  //     placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
  //     style: { width: '100%' },
  //     valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
  //   },
  // },
  // {
  //   field: 'defectCount',
  //   label: t('main.ct.缺陷数量'),
  //   component: 'Input',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请输入'),
  //   },
  // },
  {
    field: 'releaseOaStatus',
    label: t('main.ct.审批状态'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('ct_approval_state'),
      placeholder: t('main.index.请选择'),
    },
  },
  // {
  //   field: 'publisher',
  //   label: t('main.ct.发布人'),
  //   component: 'Input',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请输入'),
  //   },
  // },
];
