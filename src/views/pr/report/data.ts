import { BasicColumn } from '@/components/Table';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { useI18n } from '@/hooks/web/useI18n';
import { h, nextTick, ref } from 'vue';
import { Button as AButton } from 'ant-design-vue';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
import { RegOrgNode } from '@/views/ct/task/data';
//import { render } from '@/utils/common/renderUtils';

const { t } = useI18n();

// 列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.pr.报告编码'),
    align: 'center',
    dataIndex: 'reportCoding',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.pr.报告名称'),
    align: 'center',
    dataIndex: 'reportName',
    ellipsis: true,
    width: 180,
  },
  {
    title: t('main.pr.PR编码'),
    align: 'center',
    dataIndex: 'coding',
    ellipsis: true,
    width: 180,
    customRender: ({ text, record }) =>
      h(
        AButton,
        {
          type: 'link',
          style: { padding: 0 },
          onClick: () => {
            const event = new CustomEvent('prToDetail', { detail: record });
            window.dispatchEvent(event);
          },
        },
        () => text
      ),
  },
  {
    title: t('main.pr.PR项目名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.pr.大区地区部'),
    align: 'center',
    dataIndex: 'regionName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.pr.国家'),
    align: 'center',
    dataIndex: 'countryName',
    ellipsis: true,
    width: 120,
  },
  {
    title: t('main.pr.子公司'),
    align: 'center',
    dataIndex: 'companyName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.pr.作战单元'),
    align: 'center',
    dataIndex: 'unitName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.pr.项目PM'),
    align: 'center',
    dataIndex: 'projectPm_dictText',
    ellipsis: true,
    width: 120,
  },
  {
    title: t('main.pr.业务领域'),
    align: 'center',
    dataIndex: 'businessDomain_dictText',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.pr.流程名称'),
    align: 'center',
    dataIndex: 'processName',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.pr.审批状态'),
    dataIndex: 'reportApprovalStatus',
    key: 'reportApprovalStatus',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.发布状态'),
    align: 'center',
    key: 'releaseStatus',
    dataIndex: 'releaseStatus',
    ellipsis: true,
    width: 150,
  },
  {
    title: t('main.pr.发布人'),
    align: 'center',
    dataIndex: 'reportPublisher_dictText',
    ellipsis: true,
    width: 120,
    customRender: ({ text, record }) => (record.reportApprovalStatus === '审批中' ? '' : text),
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
    // 默认显示的两个字段
    {
      field: 'name',
      label: t('main.pr.PR项目名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请输入'),
      },
    },
    {
      field: 'projectPm',
      label: t('main.pr.项目PM'),
      component: 'JSelectUser',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请选择'),
        rowKey: 'username',
        labelKey: 'realname',
        multiple: false,
        isRadioSelection: true,
        showButton: false,
      },
    },
    // 高级搜索字段
    {
      field: 'releaseStatus',
      label: t('main.pr.发布状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('pr_release_status'),
        placeholder: t('main.basic.请选择'),
      },
    },
    {
      field: 'reportApprovalStatus',
      label: t('main.pr.审批状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('pr_approval_status'),
        placeholder: t('main.basic.请选择'),
      },
    },
    {
      field: 'reportCoding',
      label: t('main.pr.报告编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请输入'),
      },
    },
    {
      field: 'coding',
      label: t('main.pr.PR编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请输入'),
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
      label: t('main.pr.业务领域'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('business_domain'),
        placeholder: t('main.basic.请选择'),
      },
    },
    {
      field: 'processName',
      label: t('main.pr.流程名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请输入'),
      },
    },

    {
      field: 'reportPublisher',
      label: t('main.pr.发布人'),
      component: 'JSelectUser',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请选择'),
        rowKey: 'username',
        labelKey: 'realname',
        multiple: false,
        isRadioSelection: true,
        showButton: false,
      },
    },
  ];
  return {
    searchSchemas,
  };
};
