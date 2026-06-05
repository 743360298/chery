import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { h, nextTick, reactive, ref } from 'vue';
import type { RTFormData } from './type';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';

const { t } = useI18n();

export interface Option {
  text: string;
  value: string | number;
  children?: Option[];
}
export interface RegOrgNode extends Option {
  key: string;
  title: string;
  code: string;
  unitCode: string;
  depth: number;
  parentId?: string | null;
  type: number;
  leaf: boolean;
  children?: RegOrgNode[];
}

/**
 * 创建初始化的表单状态
 */
export function createFormState(): RTFormData {
  return {
    /** 主键ID */
    id: '',
    /** 步骤数据 */
    steps: {
      initiate: {},
      assign: {},
      analysis: {},
      measure: {},
      execution: {},
      acceptance: {},
      closure: {},
    },
    processNodeId: '',
    state: '',
    affectFinancialReport: '',
    flawDescribe: '',
    coding: '',
    name: '',
    flawType: '',
    flawLevel: '',
    flawSource: '',
    regionName: '',
    countryName: '',
    companyName: '',
    unitName: '',
    businessDomain: '',
    processName: '',
    followUp: '',
    followUpDept: '',
    stage: '',
    expectCloseTime: '',
    promiseCloseTime: '',
    reCheckStage: '',
    oaState: '',
    createBy: '',
    createTime: '',
    sysOrgCode_dictText: '',
  };
}

/**
 * 创建响应式表单状态
 */
export function RTFormState() {
  return reactive<RTFormData>(createFormState());
}

//列表数据
export const rtManagementColumns: BasicColumn[] = [
  {
    title: t('main.rt.缺陷编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.rt.缺陷名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.rt.缺陷类型'),
    align: 'center',
    dataIndex: 'flawType',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
    },
  },
  {
    title: t('main.rt.缺陷等级'),
    align: 'center',
    dataIndex: 'flawLevel',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
    },
  },
  {
    title: t('main.rt.缺陷来源'),
    align: 'center',
    dataIndex: 'flawSource',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('defect_source'));
    },
  },
  {
    title: t('main.rt.大区/地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.作战单元'),
    align: 'center',
    dataIndex: 'unitName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
    },
  },
  {
    title: t('main.rt.流程名称'),
    align: 'center',
    dataIndex: 'processName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.跟进人'),
    align: 'center',
    dataIndex: 'followUpName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.跟进人部门'),
    align: 'center',
    dataIndex: 'followUpDepartment',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.整改阶段'),
    align: 'center',
    dataIndex: 'stage',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_stage'));
    },
  },
  {
    title: t('main.rt.期望关闭日期'),
    align: 'center',
    dataIndex: 'expectCloseTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.实际关闭日期'),
    align: 'center',
    dataIndex: 'promiseCloseTime',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.验收状态'),
    align: 'center',
    dataIndex: 'reCheckStage',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_recheck_status'));
    },
  },
  {
    title: t('main.rt.整改状态'),
    align: 'center',
    dataIndex: 'state',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_rectify_state'));
    },
  },
  {
    title: t('main.rt.审批状态'),
    align: 'center',
    dataIndex: 'oaState',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_oa_state'));
    },
  },
  {
    title: t('main.rt.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.rt.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 200,
    sorter: true,
  },
  {
    title: t('main.rt.更新时间'),
    align: 'center',
    dataIndex: 'updateTime',
    ellipsis: true,
    width: 200,
    sorter: true,
  },
  {
    title: t('main.rt.是否生成报告'),
    align: 'center',
    dataIndex: 'reports',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return text === 1 ? t('main.rt.已生成') : t('main.rt.未生成');
    },
  },
];

/**
 * 创建搜索表单配置
 */
export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    {
      field: 'name',
      label: t('main.rt.缺陷名称'),
      component: 'Input',
      colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
      componentProps: {
        placeholder: t('main.rt.请输入'),
      },
    },
    {
      field: 'coding',
      label: t('main.rt.缺陷编码'),
      component: 'Input',
      colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
      componentProps: {
        placeholder: t('main.rt.请输入'),
      },
    },
    {
      field: 'flawLevel',
      label: t('main.rt.缺陷等级'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('defect_level'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'flawSource',
      label: t('main.rt.缺陷来源'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('defect_source'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'stage',
      label: t('main.rt.整改阶段'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('rt_stage'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'state',
      label: t('main.rt.整改状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('rt_rectify_state'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'mainBody',
      label: t('main.ct.主体'),
      component: 'Select',
      colProps: { span: 8 },
      render({ model, field }) {
        return h(CascaderMainBody, {
          byUser: true,
          allowClear: false,
          modelValue: model[field],
          'onUpdate:modelValue': (val: string) => {
            model[field] = val;
            delete model['riskCode'];
            nextTick(() => {
              apiSelectRef.value?.fetch();
            });
          },
          'onOptions:load': async (options: RegOrgNode[]) => {
            if (hasInitMainBody) {
              return;
            }

            // const recurseFirst = (arr: RegOrgNode[]) => {
            //   if (arr?.[0]?.children?.length) {
            //     return recurseFirst(arr[0].children);
            //   }
            //   return arr[0];
            // };

            // model[field] = options?.[0]?.unitCode;
            await nextTick();
            hasInitMainBody = true;
          },
        });
      },
    },
    // {
    //   field: 'regionName',
    //   label: t('main.rt.大区/地区部'),
    //   component: 'Select',
    //   colProps: { span: 8 },
    //   componentProps: {
    //     options: regionOptions,
    //     placeholder: t('main.index.请选择'),
    //   },
    // },
    // {
    //   field: 'countryName',
    //   label: t('main.rt.国家'),
    //   component: 'Select',
    //   colProps: { span: 8 },
    //   componentProps: {
    //     options: countryOptions,
    //     placeholder: t('main.index.请选择'),
    //   },
    // },
    // {
    //   field: 'companyName',
    //   label: t('main.rt.子公司'),
    //   component: 'Select',
    //   colProps: { span: 8 },
    //   componentProps: {
    //     options: companyOptions,
    //     placeholder: t('main.index.请选择'),
    //   },
    // },
    // {
    //   field: 'unitName',
    //   label: t('main.rt.作战单元'),
    //   component: 'Select',
    //   colProps: { span: 8 },
    //   componentProps: {
    //     options: unitOptions,
    //     placeholder: t('main.index.请选择'),
    //   },
    // },
    {
      field: 'followUp',
      label: t('main.rt.跟进人'),
      component: 'JSelectUser',
      colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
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
      label: t('main.rt.创建时间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      componentProps: {
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        placeholder: [t('main.index.开始日期'), t('main.index.结束日期')],
        style: { width: '100%' },
      },
    },
  ];
  return {
    searchSchemas,
  };
};

export const specialCloseSearchFormSchemas: FormSchema[] = [
  {
    field: 'name',
    label: t('main.rt.缺陷名称'),
    component: 'Input',
    colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
    componentProps: {
      placeholder: t('main.rt.请输入'),
    },
  },
  {
    field: 'coding',
    label: t('main.rt.缺陷编码'),
    component: 'Input',
    colProps: { span: 8 }, // 占一行中的8个长度，一共24个长度
    componentProps: {
      placeholder: t('main.rt.请输入'),
    },
  },
  {
    field: 'flawSource',
    label: t('main.rt.缺陷来源'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('defect_source'),
      placeholder: t('main.index.请选择'),
    },
  },
];
