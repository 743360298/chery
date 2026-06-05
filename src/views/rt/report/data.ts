import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { render } from '@/utils/common/renderUtils';
import { getDictItemsFromCache } from '@/utils/dict';
import { h, nextTick, ref } from 'vue';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
import { RegOrgNode } from '@/views/rt/management/data';

const { t } = useI18n();

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.index.RT报告编码'),
    align: 'center',
    dataIndex: 'reportCode',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.RT报告名称'),
    align: 'center',
    dataIndex: 'reportName',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.缺陷编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.缺陷名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.内控矩阵分类'),
    align: 'center',
    dataIndex: 'processMatrixId',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.缺陷类型'),
    align: 'center',
    dataIndex: 'flawType',
    ellipsis: true,
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('defect_type'));
    },
  },
  {
    title: t('main.index.缺陷等级'),
    align: 'center',
    dataIndex: 'flawLevel',
    ellipsis: true,
    width: 120,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('defect_level'));
    },
  },
  {
    title: t('main.index.大区/地区部'),
    align: 'center',
    dataIndex: 'regionName',
    width: 150,
  },
  {
    title: t('main.index.国家'),
    align: 'center',
    dataIndex: 'countryName',
    width: 150,
  },
  {
    title: t('main.index.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    width: 200,
  },
  {
    title: t('main.index.作战单元'),
    align: 'center',
    dataIndex: 'unitName',
    width: 200,
  },
  {
    title: t('main.index.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain',
    width: 130,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
    },
  },
  {
    title: t('main.index.流程名称'),
    align: 'center',
    dataIndex: 'processName',
    width: 150,
  },
  {
    title: t('main.index.跟进人'),
    align: 'center',
    dataIndex: 'followUpName',
    width: 150,
  },
  {
    title: t('main.index.发布状态'),
    align: 'center',
    dataIndex: 'releaseStatus',
    width: 150,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('release_status'));
    },
  },
  {
    title: t('main.index.关闭时间'),
    align: 'center',
    dataIndex: 'flawPracticalCloseTime',
    width: 150,
  },
  {
    title: t('main.index.发布人'),
    align: 'center',
    dataIndex: 'publisherName',
    width: 150,
  },
  {
    title: t('main.index.发布时间'),
    align: 'center',
    dataIndex: 'releaseTime',
    width: 150,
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
      field: 'reportName',
      label: t('main.rt.RT报告名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.rt.请输入'),
      },
    },
    {
      field: 'reportCode',
      label: t('main.rt.RT报告编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.rt.请输入'),
      },
    },
    {
      field: 'name',
      label: t('main.rt.缺陷名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.rt.请输入'),
      },
    },
    {
      field: 'flawType',
      label: t('main.rt.缺陷类型'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('defect_type'),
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
        placeholder: t('main.rt.请选择'),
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
      field: 'followUp',
      label: t('main.rt.跟进人'),
      component: 'JSelectUser',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.index.请选择'),
        rowKey: 'username', // 返回账号
        labelKey: 'realname',
        multiple: false,
        isRadioSelection: true, // 单选（对话框）
        showButton: false,
      },
    },
  ];
  return {
    searchSchemas,
  };
};
