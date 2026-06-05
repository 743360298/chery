import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { reactive } from 'vue';
import type { KcpFormData } from './type';
import { KcpStatus } from './enum';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';

const { t } = useI18n();

/**
 * 创建初始化的表单状态
 */
export function createFormState(): KcpFormData {
  return {
    id: 0,
    matrixId: '',
    matrixName: '',
    controlPointCode: '',
    controlPointName: '',
    isKeyControlPoint: 2, // 默认为否(2)
    testScenario: '',
    relatedSystem: '',
    responsibleDepartment: '',
    responsibleDepartmentId: '',
    responsibleDepartment_dictText: '',
    controlType: '',
    effectiveDate: '',
    createBy_dictText: '',
    sysOrgCode_dictText: '',
    status: KcpStatus.DRAFT,
    isImpactFinancialReport: '', // 默认为否(2)
    financialSubject: '',
    controlFrequency: '',
    internalTestProcedure: '',
    controlActivities: '',
    businessDomain: '',
    processNodeId: '',
    processName: '',
    processLevel: '',
    businessSuccessFactors: '',
    riskId: '',
    riskPointName: '',
    riskLevel: '',
    riskDescription: '',
    internalControlDocs: [], // 内控制度文件列表
    internalControlDocIds: [], // 内控制度文件ID列表（提交后端）
    controlDocs: [], // 控制文档列表
    controlDocIds: [], // 控制文档ID列表（提交后端）
    internalControlDesc: '', // 内控测试说明
    samplingId: '',
    samplingName: '',
    samplingType: '',

    riskList: [],
    riskIds: '',
  };
}

/**
 * 创建响应式表单状态
 */
export function useFormState() {
  return reactive<KcpFormData>(createFormState());
}

//列表数据
export const kcpColumns: BasicColumn[] = [
  {
    title: t('main.index.控制点名称'),
    align: 'center',
    dataIndex: 'controlPointName',
    ellipsis: true,
  },
  {
    title: t('main.index.控制点编号'),
    align: 'center',
    dataIndex: 'controlPointCode',
    ellipsis: true,
    width: 200,
    fixed: 'left',
  },
  {
    title: t('main.index.是否关键控制点'),
    align: 'center',
    dataIndex: 'isKeyControlPoint',
    ellipsis: true,
    width: 140,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('whether'));
    },
  },
  {
    title: t('main.index.流程名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 100,
  },
  {
    title: t('main.index.风险点数量'),
    align: 'center',
    dataIndex: 'riskQuantity',
    ellipsis: true,
    width: 100,
  },
  // {
  //   title: t('main.index.风险点名称'),
  //   align: 'center',
  //   dataIndex: 'riskPointName',
  //   ellipsis: true,
  // },
  // {
  //   title: t('main.index.风险层级'),
  //   align: 'center',
  //   dataIndex: 'riskLevel',
  //   ellipsis: true,
  //   width: 120,
  // },
  {
    title: t('main.index.责任部门'),
    align: 'center',
    dataIndex: 'responsibleDepartment_dictText',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.创建人部门'),
    align: 'center',
    dataIndex: 'sysOrgCode_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.index.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.index.状态'),
    align: 'center',
    dataIndex: 'status',
    ellipsis: true,
    width: 120,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('kcp_status'));
    },
  },
];

export const kcpSearchFormSchemas: FormSchema[] = [
  {
    field: 'controlPointName',
    label: t('main.index.控制点名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'responsibleDepartment',
    label: t('main.index.责任部门'),
    component: 'JSelectDept',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      multiple: true, // 支持多选
      rowKey: 'orgCode', // 指定返回 orgCode  默认显示的是orgName
      showButton: false,
      checkStrictly: true,
    },
  },
  {
    field: 'controlPointCode',
    label: t('main.index.控制点编号'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'isKeyControlPoint',
    label: t('main.index.是否关键控制点'),
    component: 'Select',
    labelWidth: '120px',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('whether'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'name',
    label: t('main.index.流程名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  // {
  //   field: 'riskPointName',
  //   label: t('main.index.风险点名称'),
  //   component: 'Input',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请输入'),
  //   },
  // },
  // {
  //   field: 'riskLevel',
  //   label: t('main.index.风险层级'),
  //   component: 'Input',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请输入'),
  //   },
  // },
  {
    field: 'createBy',
    label: t('main.index.创建人'),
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
  {
    field: 'sysOrgCode',
    label: t('main.index.创建人部门'),
    component: 'JSelectDept',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
      multiple: false, // 不支持多选（输入框）
      rowKey: 'orgCode', // 指定返回 orgCode  默认显示的是orgName
      showButton: false,
    },
  },
  {
    field: 'createTime',
    label: t('main.index.创建时间'),
    component: 'RangePicker',
    colProps: { span: 8 },
    labelWidth: '120px',
    componentProps: {
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
      style: { width: '100%' },
    },
  },
  {
    field: 'status',
    label: t('main.index.状态'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('kcp_status'),
      placeholder: t('main.index.请选择'),
    },
  },
];
