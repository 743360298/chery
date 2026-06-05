import { BasicColumn } from '@/components/Table';
//import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';

//const { t } = useI18n();

import { useI18n } from '@/hooks/web/useI18n';
import { ref, h, nextTick } from 'vue';
import CascaderMainBody from '@/views/components/mainBody/Cascader.mainBody.vue';
import { RegOrgNode } from '@/views/ct/task/data';

const { t } = useI18n();

// 列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.pr.PR项目编码'),
    dataIndex: 'coding',
    key: 'coding',
    align: 'center',
    width: 180,
    ellipsis: true,
  },
  {
    title: t('main.pr.PR项目名称'),
    dataIndex: 'name',
    key: 'name',
    align: 'center',
    width: 200,
    ellipsis: true,
  },
  {
    title: t('main.pr.创建人'),
    dataIndex: 'createBy_dictText',
    key: 'createBy',
    align: 'center',
    width: 200,
    ellipsis: true,
  },
  {
    title: t('main.pr.项目PM'),
    dataIndex: 'projectPm_dictText',
    key: 'projectPm',
    align: 'center',
    width: 120,
    ellipsis: true,
  },
  {
    title: t('main.pr.PR阶段'),
    dataIndex: 'stage',
    key: 'stage',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.审批状态'),
    dataIndex: 'planApprovalStatus',
    key: 'planApprovalStatus',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.计划状态'),
    dataIndex: 'prPlanStatus',
    key: 'prPlanStatus',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.是否生成报告'),
    dataIndex: 'isGenerateReport_dictText',
    key: 'isGenerateReport',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.计划指定人'),
    dataIndex: 'planSpecifyPerson_dictText',
    key: 'planSpecifyPerson',
    align: 'center',
    width: 200,
    ellipsis: true,
  },
  {
    title: t('main.pr.大区/地区部'),
    dataIndex: 'regionName',
    key: 'regionName',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.国家'),
    dataIndex: 'countryName',
    key: 'countryName',
    align: 'center',
    width: 120,
    ellipsis: true,
  },
  {
    title: t('main.pr.子公司'),
    dataIndex: 'companyName',
    key: 'companyId',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.作战单元'),
    dataIndex: 'unitName',
    key: 'unitId',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.业务领域'),
    dataIndex: 'businessDomain_dictText',
    key: 'businessDomain',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.流程名称'),
    dataIndex: 'processName',
    key: 'processName',
    align: 'center',
    width: 150,
    ellipsis: true,
  },
  {
    title: t('main.pr.计划审视期间'),
    key: 'reviewPeriod',
    align: 'center',
    width: 200,
    ellipsis: true,
    customRender: ({ record }) => {
      const start = record.planAuditPeriodStart || '';
      const end = record.planAuditPeriodEnd || '';
      if (start && end) return `${start} - ${end}`;
      return start || end || '';
    },
  },
  {
    title: t('main.pr.计划启动时间'),
    dataIndex: 'planStartTime',
    key: 'planStartTime',
    align: 'center',
    width: 200,
    ellipsis: true,
  },

  {
    title: t('main.pr.创建时间'),
    dataIndex: 'createTime',
    key: 'createTime',
    align: 'center',
    width: 200,
    ellipsis: true,
  },
];

export const useSearchSchemas = () => {
  let hasInitMainBody = false;

  const apiSelectRef = ref();

  const searchSchemas: FormSchema[] = [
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
      field: 'coding',
      label: t('main.pr.PR项目编码'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请输入'),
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
    {
      field: 'planSpecifyPerson',
      label: t('main.pr.计划指定人'),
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
    {
      field: 'prPlanStatus',
      label: t('main.pr.计划状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('pr_plan_status').map((item) => {
          return {
            text: item.text,
            label: item.text,
            value: item.text,
          };
        }),
        placeholder: t('main.basic.请选择'),
      },
    },
    {
      field: 'stage',
      label: t('main.pr.PR阶段'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('pr_stage').map((item) => {
          return {
            text: item.text,
            label: item.text,
            value: item.text,
          };
        }),
        placeholder: t('main.basic.请选择'),
      },
    },
    {
      field: 'planApprovalStatus',
      label: t('main.pr.审批状态'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('pr_approval_status').map((item) => {
          return {
            text: item.text,
            label: item.text,
            value: item.text,
          };
        }),
        placeholder: t('main.basic.请选择'),
      },
    },
    {
      field: 'isGenerateReport',
      label: t('main.pr.是否生成报告'),
      component: 'Select',
      colProps: { span: 8 },
      componentProps: {
        options: getDictItemsFromCache('isCompleted'),
        placeholder: t('main.basic.请选择'),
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
      label: t('main.pr.流程名称'),
      component: 'Input',
      colProps: { span: 8 },
      componentProps: {
        placeholder: t('main.basic.请输入'),
      },
    },
    {
      field: 'planAuditPeriod',
      label: t('main.pr.计划审视期间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      componentProps: {
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        placeholder: [t('main.basic.开始日期'), t('main.basic.结束日期')],
        style: { width: '100%' },
      },
    },
    {
      field: 'planStartTimeRange',
      label: t('main.pr.计划启动时间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      componentProps: {
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        placeholder: [t('main.basic.开始日期'), t('main.basic.结束日期')],
        style: { width: '100%' },
      },
    },
    {
      field: 'createTime',
      label: t('main.pr.创建时间'),
      component: 'RangePicker',
      colProps: { span: 8 },
      componentProps: {
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        placeholder: [t('main.basic.开始日期'), t('main.basic.结束日期')],
        style: { width: '100%' },
      },
    },
  ];
  return {
    searchSchemas,
  };
};
