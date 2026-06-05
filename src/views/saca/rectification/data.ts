import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { reactive, ref, h, nextTick } from 'vue';
import type { FormData } from './type.d';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
import { RegOrgNode } from '@/views/ct/task/data';

const { t } = useI18n();

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.saca.缺陷编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.缺陷名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.缺陷等级'),
    align: 'center',
    dataIndex: 'flawLevel',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
    },
  },
  {
    title: t('main.saca.SACA任务编码'),
    align: 'center',
    dataIndex: 'sacaTaskCoding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.SACA名称'),
    align: 'center',
    dataIndex: 'sacaName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.大区地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.作战单元'),
    align: 'center',
    dataIndex: 'unitName',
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
    width: 140,
  },
  {
    title: t('main.saca.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
    },
  },
  {
    title: t('main.saca.流程名称'),
    align: 'center',
    dataIndex: 'processName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.saca.复核状态'),
    align: 'center',
    dataIndex: 'reCheckStage',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_recheck_status'));
    },
  },
  {
    title: t('main.saca.整改状态'),
    align: 'center',
    dataIndex: 'state',
    ellipsis: true,
    width: 200,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('rt_rectify_state'));
    },
  },
  {
    title: t('main.saca.跟进人'),
    align: 'center',
    dataIndex: 'followUp_dictText',
    ellipsis: true,
    width: 200,
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    {
      field: 'sacaName',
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
      field: 'coding',
      label: t('main.saca.缺陷编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'name',
      label: t('main.saca.缺陷名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'flawLevel',
      label: t('main.saca.缺陷等级'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('defect_level'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'sacaTaskCoding',
      label: t('main.saca.SACA任务编码'),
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
      field: 'processName',
      label: t('main.saca.流程名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请输入'),
      },
    },
    {
      field: 'state',
      label: t('main.saca.整改状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('rt_rectify_state'),
        placeholder: t('main.index.请选择'),
      },
    },
    {
      field: 'reCheckStage',
      label: t('main.saca.复核状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('rt_recheck_status'),
        placeholder: t('main.index.请选择'),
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
  ];
  return {
    searchSchemas,
  };
};
