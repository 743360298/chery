import { BasicColumn, FormSchema } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';

// 国际化翻译方法
const { t } = useI18n();

//列表数据
export const sacaManagementColumns: BasicColumn[] = [
  {
    title: t('main.saca.SACA任务编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA名称'),
    align: 'center',
    dataIndex: 'masterName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.评估期间'),
    align: 'center',
    dataIndex: 'assessPeriod',
    ellipsis: true,
    width: 200,
  },
  // {
  //   title: t('main.saca.风险点编号'),
  //   align: 'center',
  //   dataIndex: 'flawLevel',
  //   ellipsis: true,
  //   width: 150,
  //   customRender: ({ text }) => {
  //     return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
  //   },
  // },
  {
    title: t('main.saca.一级风险名称'),
    align: 'center',
    dataIndex: 'level1Code_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.二级风险名称'),
    align: 'center',
    dataIndex: 'level2Code_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.三级风险名称'),
    align: 'center',
    dataIndex: 'level3Code_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.四级风险名称'),
    align: 'center',
    dataIndex: 'level4Name',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.风险主体'),
    align: 'center',
    dataIndex: 'mainBodyText',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
    },
  },
  {
    title: t('main.saca.风险点等级'),
    align: 'center',
    dataIndex: 'riskWarningLevel_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.TOP关注'),
    align: 'center',
    dataIndex: 'topAttentType_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.高层关注'),
    align: 'center',
    dataIndex: 'isExecutiveAttent',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('whether'));
    },
  },
  {
    title: t('main.saca.风险描述'),
    align: 'center',
    dataIndex: 'description',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 200,
  },
];

export const specialCloseSearchFormSchemas: FormSchema[] = [
  {
    field: 'level4Name',
    label: t('main.saca.四级风险名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'masterName',
    label: t('main.saca.SACA名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'businessDomain',
    label: t('main.saca.业务领域'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('business_domain'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'assessPeriod',
    label: t('main.saca.评估期间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
      style: { width: '100%' },
    },
  },
  {
    field: 'riskWarningLevel',
    label: t('main.saca.风险点等级'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('risk_warning_level'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'topAttentType',
    label: t('main.saca.TOP关注'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('top_attent_type'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'isExecutiveAttent',
    label: t('main.saca.高层关注'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('whether'),
      placeholder: t('main.index.请选择'),
    },
  },
];
