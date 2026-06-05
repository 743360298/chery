import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getStateText } from '@/views/basic/samplingConfig/enum';
import { getDictItemsFromCache } from '@/utils/dict';
import { render } from '@/utils/common/renderUtils';
const { t } = useI18n();

//列表数据
export const SamplingColumns: BasicColumn[] = [
  {
    title: t('main.index.抽样方案编码'),
    align: 'center',
    dataIndex: 'schemeCode',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.抽样方案名称'),
    align: 'center',
    dataIndex: 'schemeName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.发生频率'),
    align: 'center',
    dataIndex: 'controlFrequency',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('sampling_control_frequency'));
    },
  },
  {
    title: t('main.index.假设样本数量'),
    align: 'center',
    dataIndex: 'assumedSampleCount',
    ellipsis: true,
    width: 120,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('assumed_sample_count'));
    },
  },
  {
    title: t('main.index.抽样样本数量'),
    align: 'center',
    dataIndex: 'sampleCount',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.状态'),
    align: 'center',
    dataIndex: 'status',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => getStateText(text),
  },
  {
    title: t('main.index.币种'),
    align: 'center',
    // dataIndex: 'currency',
    dataIndex: 'currency_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.最大金额'),
    align: 'center',
    dataIndex: 'maxAmount',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.最小金额'),
    align: 'center',
    dataIndex: 'minAmount',
    ellipsis: true,
    width: 150,
  },
];

export const SamplingSearchFormSchemas: FormSchema[] = [
  {
    field: 'schemeName',
    label: t('main.index.抽样方案名称'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'schemeCode',
    label: t('main.index.抽样方案编码'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      options: [],
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'controlFrequency',
    label: t('main.index.发生频率'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: getDictItemsFromCache('sampling_control_frequency'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'assumedSampleCount',
    label: t('main.index.假设样本数量'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      options: [],
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'sampleCount',
    label: t('main.index.抽样样本数量'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      options: [],
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'currency',
    label: t('main.index.币种'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: getDictItemsFromCache('currency'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'amountRange',
    label: t('main.index.金额区间'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'status',
    label: t('main.index.状态'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: [
        { label: '禁用', value: '2' },
        { label: '启用', value: '1' },
      ],
      placeholder: t('main.index.请选择'),
    },
  },
];
