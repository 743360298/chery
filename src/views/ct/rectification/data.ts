import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { reactive, h, nextTick, ref } from 'vue';
import type { FormData } from './type.d';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
import { RegOrgNode } from '@/views/ct/task/data';

const { t } = useI18n();

/**
 * 创建初始化的表单状态
 */
export function createFormState(): FormData {
  return {
    id: 0,
  };
}

/**
 * 创建响应式表单状态
 */
export function useFormState() {
  return reactive<FormData>(createFormState());
}

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.ct.缺陷编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.缺陷名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.缺陷等级'),
    align: 'center',
    dataIndex: 'flawLevel',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.CT计划编码'),
    align: 'center',
    dataIndex: 'ctPlanCoding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.CT名称'),
    align: 'center',
    dataIndex: 'ctName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.大区地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
    width: 200,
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
    dataIndex: 'unitName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
    },
  },
  {
    title: t('main.ct.流程名称'),
    align: 'center',
    dataIndex: 'processName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.ct.整改状态'),
    align: 'center',
    dataIndex: 'state',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_rectify_state'));
    },
  },
  {
    title: t('main.ct.审批状态'),
    align: 'center',
    dataIndex: 'oaState',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_oa_state'));
    },
  },
  {
    title: t('main.ct.跟进人'),
    align: 'center',
    dataIndex: 'followUpName',
    ellipsis: true,
    width: 200,
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    {
      field: 'name',
      label: t('main.ct.缺陷名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'followUp',
      label: t('main.ct.跟进人'),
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
      field: 'coding',
      label: t('main.ct.缺陷编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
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
      field: 'ctPlanCoding',
      label: t('main.ct.CT计划编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'ctName',
      label: t('main.ct.CT名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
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
    {
      field: 'businessDomain',
      label: t('main.rt.业务领域'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('business_domain'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'processName',
      label: t('main.ct.流程名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'oaState',
      label: t('main.rt.审批状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('rt_oa_state'),
        placeholder: t('main.index.请选择'),
      },
    },
  ];
  return {
    searchSchemas,
  };
};
