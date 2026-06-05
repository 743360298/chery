import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { render } from '@/utils/common/renderUtils';
const { t } = useI18n();

const options = [
  { label: t('main.index.是'), value: 1 },
  { label: t('main.index.否'), value: 2 },
];

//列表数据
export const RuleColumns: BasicColumn[] = [
  {
    title: t('main.clue.线索编码'),
    align: 'center',
    dataIndex: 'innerCode',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.clue.风险事项名称'),
    align: 'center',
    dataIndex: 'riskName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.clue.来源类型'),
    align: 'center',
    dataIndex: 'type',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      const value = render.renderSwitch(text, getDictItemsFromCache('risk_clues_type'));
      return value ? value.split('-').slice(0, -1).join('-') : '';
    },
  },
  {
    title: t('main.clue.所属系统'),
    align: 'center',
    dataIndex: 'type',
    ellipsis: true,
    width: 110,
    customRender: ({ text }) => {
      return [1, 2, 3].includes(+text) ? t('main.clue.内控') : [4, 5, 6].includes(+text) ? t('main.clue.审计') : '';
    },
  },
  {
    title: t('main.clue.审计项目'),
    align: 'center',
    dataIndex: 'isAudit',
    ellipsis: true,
    width: 110,
    customRender: ({ text }) => {
      return +text === 1 ? t('main.index.是') : t('main.index.否');
    },
  },
  {
    title: t('main.clue.状态'),
    align: 'center',
    dataIndex: 'state',
    ellipsis: true,
    width: 110,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('risk_clues_state'));
    },
  },
  {
    title: t('main.clue.风险主体'),
    align: 'center',
    dataIndex: 'mainBodyText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.clue.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain_dictText',
    ellipsis: true,
    width: 110,
  },
  {
    title: t('main.clue.四级风险名称'),
    align: 'center',
    dataIndex: 'level4Name',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.clue.处置人'),
    align: 'center',
    dataIndex: 'handleBy',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.clue.处置日期'),
    align: 'center',
    dataIndex: 'handleDate',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.clue.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 150,
  },
];

export const RuleSearchFormSchemas: FormSchema[] = [
  {
    field: 'riskName',
    label: t('main.clue.风险事项名称'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
    labelWidth: 110,
  },
  {
    field: 'classifyType',
    label: t('main.clue.来源类型'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: getDictItemsFromCache('nk_risk_clues_type'),
      placeholder: t('main.index.请选择'),
    },
    labelWidth: 110,
  },
  {
    field: 'systemType',
    label: t('main.clue.所属系统'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: getDictItemsFromCache('nk_affiliated_system_type'),
      placeholder: t('main.index.请选择'),
    },
    labelWidth: 110,
  },
  {
    field: 'isAudit',
    label: t('main.clue.审计项目'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: options,
      placeholder: t('main.index.请选择'),
    },
    labelWidth: 110,
  },
  {
    field: 'businessDomain',
    label: t('main.clue.业务领域'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: getDictItemsFromCache('business_domain'),
      placeholder: t('main.index.请选择'),
    },
    labelWidth: 110,
  },
  {
    field: 'innerCode',
    label: t('main.clue.线索编码'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
    labelWidth: 110,
  },
  {
    field: 'state',
    label: t('main.clue.状态'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: getDictItemsFromCache('risk_clues_state'),
      placeholder: t('main.index.请选择'),
    },
    labelWidth: 110,
  },
  // {
  //   field: 'mainBodyText',
  //   label: t('main.clue.风险主体'),
  //   component: 'Input',
  //   colProps: { span: 6 },
  //   componentProps: {
  //     placeholder: t('main.index.请输入'),
  //   },
  //   labelWidth: 110,
  // },
  // {
  //   field: 'handleBy',
  //   label: t('main.clue.处置人'),
  //   component: 'JSelectUser',
  //   colProps: { span: 6 },
  //   componentProps: {
  //     placeholder: t('main.index.请选择'),
  //     rowKey: 'username', // 返回账号
  //     labelKey: 'realname', // 显示真实姓名
  //     showButton: false,
  //     isRadioSelection: true,
  //   },
  //   labelWidth: 110,
  // },
  {
    field: 'createTime',
    label: t('main.clue.创建时间'),
    component: 'RangePicker',
    colProps: { span: 6 },
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: [t('main.index.请选择开始时间'), t('main.index.请选择结束时间')],
    },
    labelWidth: 110,
  },
  {
    field: 'handleDate',
    label: t('main.clue.处置日期'),
    component: 'RangePicker',
    colProps: { span: 6 },
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: [t('main.index.请选择开始时间'), t('main.index.请选择结束时间')],
    },
    labelWidth: 110,
  },
];
