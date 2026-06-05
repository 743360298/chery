import { BasicColumn, FormSchema } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';

// 国际化翻译方法
const { t } = useI18n();

//列表数据
export const sacaPlanColumns: BasicColumn[] = [
  {
    title: t('main.saca.SACA计划编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA名称'),
    align: 'center',
    dataIndex: 'name',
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
  {
    title: t('main.saca.计划启动时间'),
    align: 'center',
    dataIndex: 'planStartTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.任务数量'),
    align: 'center',
    dataIndex: 'taskCount',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.完成数量'),
    align: 'center',
    dataIndex: 'completedCount',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.计划状态'),
    align: 'center',
    dataIndex: 'state',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('saca_plan_state'));
    },
  },
  {
    title: t('main.saca.审批状态'),
    align: 'center',
    dataIndex: 'oaState',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('saca_plan_oa_state'));
    },
  },
  {
    title: t('main.saca.项目经理'),
    align: 'center',
    dataIndex: 'projectManagerName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.saca.部门主管'),
    align: 'center',
    dataIndex: 'departmentManagerName',
    ellipsis: true,
    width: 150,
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

export const sacaPlanSearchForm: FormSchema[] = [
  {
    field: 'name',
    label: t('main.saca.SACA名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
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
    field: 'coding',
    label: t('main.saca.SACA计划编码'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'state',
    label: t('main.saca.计划状态'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('saca_plan_state'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'planStartTime',
    label: t('main.saca.计划启动时间'),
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
    field: 'projectManager',
    label: t('main.saca.项目经理'),
    component: 'JSelectUser',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      rowKey: 'username', // 返回账号
      labelKey: 'realname', // 显示真实姓名
      multiple: false, // 不支持多选（输入框）
      isRadioSelection: true, // 单选（对话框）
      showButton: false,
    },
  },
];
