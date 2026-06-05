import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { getStateText } from '@/views/basic/samplingConfig/enum';
import { render } from '@/utils/common/renderUtils';
const { t } = useI18n();

//列表数据
export const RuleColumns: BasicColumn[] = [
  {
    title: t('main.index.规则编号'),
    align: 'center',
    dataIndex: 'ruleCode',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.规则名称'),
    align: 'center',
    dataIndex: 'ruleName',
    ellipsis: true,
    width: 200,
  },
  // {
  //   title: t('main.index.抽样方式'),
  //   align: 'center',
  //   dataIndex: 'samplingMethod',
  //   ellipsis: true,
  //   width: 200,
  //   customRender: ({ text }) => {
  //     return render.renderSwitch(text, getDictItemsFromCache('sampling_method'));
  //   },
  // },
  {
    title: t('main.index.状态'),
    align: 'center',
    dataIndex: 'status',
    ellipsis: true,
    width: 120,
    customRender: ({ text }) => getStateText(text),
  },
  {
    title: t('main.index.自动分配频率'),
    align: 'center',
    dataIndex: 'autoAssignFrequency',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('auto_assign_frequency'));
    },
  },
  {
    title: t('main.index.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 150,
  },
];

export const RuleSearchFormSchemas: FormSchema[] = [
  {
    field: 'ruleName',
    label: t('main.index.规则名称'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
    labelWidth: 80,
  },
  {
    field: 'autoAssignFrequency',
    label: t('main.index.自动分配频率'),
    component: 'Select',
    colProps: { span: 6 },
    componentProps: {
      options: getDictItemsFromCache('auto_assign_frequency'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'ruleCode',
    label: t('main.index.规则编号'),
    component: 'Input',
    colProps: { span: 6 },
    componentProps: {
      options: [],
      placeholder: t('main.index.请输入'),
    },
  },
  // {
  //   field: 'samplingMethod',
  //   label: t('main.index.抽样方式'),
  //   component: 'Select',
  //   colProps: { span: 6 },
  //   componentProps: {
  //     options: getDictItemsFromCache('sampling_method'),
  //     placeholder: t('main.index.请选择'),
  //   },
  // },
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
    labelWidth: 80,
  },
  {
    field: 'createBy',
    label: t('main.index.创建人'),
    component: 'JSelectUser',
    colProps: { span: 6 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      rowKey: 'username', // 返回账号
      labelKey: 'realname', // 显示真实姓名
      showButton: false,
      isRadioSelection: true,
    },
    labelWidth: 80,
  },
  {
    field: 'createTime',
    label: t('main.index.创建时间'),
    component: 'RangePicker',
    colProps: { span: 6 },
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: [t('main.index.请选择开始时间'), t('main.index.请选择结束时间')],
    },
    labelWidth: 120,
  },
];
