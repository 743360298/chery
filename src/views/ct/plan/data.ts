import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { h } from 'vue';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';

const { t } = useI18n();

/**
 * 设置boolean值回显
 * @param value
 * @param items
 */
export function setValue(value: any, items: any[]) {
  if (!items?.length) return '';
  if (!value) return '';
  const item = items.find((val) => val.value === value.toString());
  return item?.text ?? '';
}

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.ct.CT计划编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 150,
    // customRender: ({ text, record }) => {
    //   return h(
    //     'a',
    //     {
    //       style: { color: '#1890ff', cursor: 'pointer' },
    //       onClick: () => {
    //         // 使用 window 事件来触发路由跳转，因为这里没有直接的 router 实例
    //         const event = new CustomEvent('toDetail', { detail: record });
    //         window.dispatchEvent(event);
    //       },
    //     },
    //     text
    //   );
    // },
  },
  {
    title: t('main.ct.CT计划名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.任务数量'),
    align: 'center',
    dataIndex: 'taskCount',
    ellipsis: true,
    width: 110,
  },
  {
    title: t('main.ct.已完成数量'),
    align: 'center',
    dataIndex: 'completedCount',
    ellipsis: true,
    width: 110,
  },
  {
    title: t('main.ct.截止时间'),
    align: 'center',
    dataIndex: 'planEndTime',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.ct.内控矩阵分类'),
    align: 'center',
    dataIndex: 'matrixCategoryName',
    ellipsis: true,
    width: 200,
  },
  // {
  //   title: t('main.ct.抽样方式'),
  //   align: 'center',
  //   dataIndex: 'samplingType',
  //   ellipsis: true,
  //   width: 110,
  //   customRender: ({ text }) => {
  //     return render.renderSwitch(text, getDictItemsFromCache('sampling_method'));
  //   },
  // },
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
    width: 140,
  },
  {
    title: t('main.ct.计划状态'),
    align: 'center',
    dataIndex: 'state_dictText',
    ellipsis: true,
    width: 110,
  },
  {
    title: t('main.ct.审批状态'),
    align: 'center',
    dataIndex: 'oaState',
    ellipsis: true,
    width: 110,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('ct_approval_state'));
    },
  },
  {
    title: t('main.ct.是否生成报告'),
    align: 'center',
    dataIndex: 'reports',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return setValue(text, getDictItemsFromCache('has_report'));
    },
  },
  {
    title: t('main.ct.自动分配时间'),
    align: 'center',
    dataIndex: 'autoTime',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.ct.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    ellipsis: true,
    width: 140,
  },
  {
    title: t('main.ct.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 180,
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'state',
    label: t('main.ct.计划状态'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('ct_plan_state'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'name',
    label: t('main.ct.CT计划名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'coding',
    label: t('main.ct.CT计划编码'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'taskCount',
    label: t('main.ct.任务数量'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'completedCount',
    label: t('main.ct.已完成数量'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'planEndTime',
    label: t('main.index.截止时间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    labelWidth: '110px',
    componentProps: {
      placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
      style: { width: '100%' },
      valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
    },
  },
  {
    field: 'matrixCategoryName',
    label: t('main.ct.内控矩阵分类'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  // {
  //   field: 'samplingType',
  //   label: t('main.ct.抽样方式'),
  //   component: 'Select',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     options: getDictItemsFromCache('sampling_method'),
  //     placeholder: t('main.index.请选择'),
  //   },
  // },
  {
    field: 'testPeriod',
    label: t('main.ct.测试期间'),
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
    field: 'planStartTime',
    label: t('main.index.计划启动时间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    labelWidth: '110px',
    componentProps: {
      placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
      style: { width: '100%' },
      valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
    },
  },
  {
    field: 'oaState',
    label: t('main.ct.审批状态'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('ct_approval_state'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'reports',
    label: t('main.ct.是否生成报告'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('has_report'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'autoTime',
    label: t('main.ct.自动分配时间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    labelWidth: '110px',
    componentProps: {
      placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
      style: { width: '100%' },
      valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
    },
  },
  {
    field: 'createBy',
    label: t('main.index.创建人'),
    component: 'JSelectUser',
    colProps: { span: 8 },
    labelWidth: '110px',
    componentProps: {
      placeholder: t('main.index.请选择'),
      rowKey: 'username', // 返回账号
      labelKey: 'realname', // 显示真实姓名
      multiple: false, // 不支持多选（输入框）
      isRadioSelection: true, // 单选（对话框）
      showButton: false,
    },
  },
  {
    field: 'createTime',
    label: t('main.index.创建时间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    labelWidth: '110px',
    componentProps: {
      placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
      style: { width: '100%' },
      valueFormat: 'YYYY-MM-DD', // 格式化日期为 yyyy-mm-dd
    },
  },
];

// 测试人员信息
export const testerInfoColumns: BasicColumn[] = [
  {
    title: t('main.ct.大区地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.ct.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.ct.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.作战单元'),
    align: 'center',
    dataIndex: 'brandName',
    ellipsis: true,
    width: 200,
  },
  // {
  //   title: t('main.ct.品牌名称'),
  //   align: 'center',
  //   dataIndex: 'brandName',
  //   ellipsis: true,
  //   width: 200,
  // },
  {
    title: t('main.ct.PC控制人'),
    align: 'center',
    dataIndex: 'tester',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.ct.人员部门名称'),
    align: 'center',
    dataIndex: 'testerDep',
    ellipsis: true,
    width: 180,
  },
];

// 测试人员搜索条件
/**
 * 创建搜索表单配置
 * @param regionOptions 大区/地区部选项列表
 * @param countryOptions 国家选项列表
 * @param companyOptions 子公司选项列表
 * @param brandOptions 作战单元选项列表
 */
export function testerInfoSearchFormSchema(
  regionOptions: Array<{ label: string; value: string }> = [],
  countryOptions: Array<{ label: string; value: string }> = [],
  companyOptions: Array<{ label: string; value: string }> = [],
  brandOptions: Array<{ label: string; value: string }> = []
): FormSchema[] {
  return [
    {
      field: 'regionUnitCode',
      label: t('main.ct.大区地区部'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: regionOptions,
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'countryUnitCode',
      label: t('main.ct.国家'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: countryOptions,
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'cmpUnitCode',
      label: t('main.ct.子公司名称'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: companyOptions,
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'brandDicId',
      label: t('main.ct.作战单元'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: brandOptions,
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'coding',
      label: t('main.ct.PC控制人'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'coding',
      label: t('main.ct.人员部门名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
  ];
}
