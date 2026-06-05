import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
import { FormSchema } from '@/components/Form';
import { getDictItemsFromCache } from '@/utils/dict';
import { render } from '@/utils/common/renderUtils';
import { h } from 'vue';
import { Tag } from 'ant-design-vue';
import type { Router } from 'vue-router';
import CascaderLevel123Code from './Cascader.level123Code.vue';

const { t } = useI18n();

export const renderRiskWarningLevelTag = (value?: string) => {
  const dictItems = getDictItemsFromCache('risk_warning_level');
  // @ts-ignore
  const findItem = dictItems.find((item) => item.value === value);

  if (!findItem) {
    return '';
  }

  const mapColor = {
    high: 'error',
    medium: 'warning',
    low: 'success',
  };

  return h(
    Tag,
    {
      color: findItem.itemColor ?? mapColor[value!.toLowerCase()],
      style: { padding: '0 15px' },
      bordered: false,
    },
    findItem.itemText
  );
};

export const riskWarningLevelTag = (props: { value?: string }) => renderRiskWarningLevelTag(props.value);

export const searchSchemas = [
  // {
  //   // 接口入参是 mainBody
  //   field: 'mainBody' as const,
  //   label: t('main.index.风险主体'),
  //   colProps: { span: 8 },
  //   component: 'Input',
  //   render({ model, field }) {
  //     return h(CascaderMainBody, {
  //       modelValue: model[field],
  //       'onUpdate:modelValue': (value: string[]) => {
  //         model[field] = value;
  //       },
  //     });
  //   },
  // },
  {
    field: 'level123Code' as const,
    label: t('main.saca.一/二/三级风险名称'),
    component: 'Input',
    colProps: { span: 8 },
    render({ model, field }) {
      return h(CascaderLevel123Code, {
        modelValue: model[field],
        'onUpdate:modelValue': (value: string[]) => {
          model[field] = value;
        },
      });
    },
  },
  {
    field: 'level4Name' as const,
    label: t('main.saca.四级风险名称'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'riskWarningLevel' as const,
    label: t('main.saca.风险点等级'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('risk_warning_level'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'businessDomain' as const,
    label: t('main.saca.业务领域'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('business_domain'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'internalProcess' as const,
    label: t('main.saca.内控流程'),
    component: 'Input',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
    },
  },
  {
    field: 'responsiblePerson' as const,
    label: t('main.saca.风险责任人'),
    component: 'JSelectUser',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
      rowKey: 'username', // 返回账号
      labelKey: 'realname', // 显示真实姓名
      multiple: false, // 不支持多选（输入框）
      isRadioSelection: true, // 单选（对话框）
      showButton: false,
    },
  },
  {
    field: 'responsibleDepartment' as const,
    label: t('main.saca.风险责任部门'),
    component: 'JSelectDept',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请输入'),
      multiple: false, // 不支持多选（输入框）
      rowKey: 'orgCode', // 指定返回 orgCode  默认显示的是orgName
      showButton: false,
    },
  },
  {
    field: 'topAttentType' as const,
    label: t('main.saca.TOP关注'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('top_attent_type'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'responsibleTag' as const,
    label: t('main.saca.职能标签'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: getDictItemsFromCache('responsible_tag'),
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'isExecutiveAttent' as const,
    label: t('main.saca.高层关注'),
    component: 'Select',
    colProps: { span: 8 },
    componentProps: {
      options: [
        { label: '是', value: '1' },
        { label: '否', value: '2' },
      ],
      placeholder: t('main.index.请选择'),
    },
  },
  // {
  //   field: 'handlingDepartment' as const,
  //   label: t('main.index.风险处置部门'),
  //   component: 'Select',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请选择'),
  //     // todo 从风险上报机制的上报范围字典项中选择，可手动调整
  //   },
  // },
  // {
  //   field: 'handlingCcDepartment' as const,
  //   label: t('main.index.风险处置抄送通知部门'),
  //   component: 'Select',
  //   colProps: { span: 8 },
  //   componentProps: {
  //     placeholder: t('main.index.请选择'),
  //     // 从风险上报机制的抄送范围字典项中选择，可手动调整，多选
  //     multiple: true,
  //   },
  // },
  {
    field: 'createBy' as const,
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
    field: 'createTimeStartEnd' as const,
    label: t('main.index.创建时间'),
    component: 'RangeDate',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
    },
  },
  {
    field: 'updateTimeStartEnd' as const,
    label: t('main.index.更新时间'),
    component: 'RangeDate',
    colProps: { span: 8 },
    componentProps: {
      placeholder: t('main.index.请选择'),
    },
  },
] satisfies FormSchema[];

export const useColumns = (_router?: Router) => {
  const columns: BasicColumn[] = [
    {
      title: t('main.saca.一级风险名称'),
      align: 'center',
      dataIndex: 'level1Code_dictText',
      ellipsis: true,
      width: 200,
    },
    {
      title: t('main.saca.二级风险名称'),
      align: 'center',
      dataIndex: 'level2Code_dictText',
      ellipsis: true,
      width: 200,
    },
    {
      title: t('main.saca.三级风险名称'),
      align: 'center',
      dataIndex: 'level3Code_dictText',
      ellipsis: true,
      width: 200,
    },
    {
      title: t('main.saca.四级风险名称'),
      align: 'center',
      dataIndex: 'level4Name',
      ellipsis: true,
      width: 200,
    },
    {
      title: t('main.saca.风险主体类型'),
      align: 'center',
      dataIndex: 'mainBodyType',
      ellipsis: true,
      width: 150,
      customRender: ({ text }: { text?: string }) => {
        if (!text) {
          return '';
        }

        return render.renderSwitch(text, getDictItemsFromCache('main_body_type'));
      },
    },
    {
      title: t('main.saca.风险主体'),
      align: 'center',
      dataIndex: 'mainBodyText',
      ellipsis: true,
      width: 300,
    },
    {
      title: t('main.saca.业务领域'),
      align: 'center',
      dataIndex: 'businessDomain',
      ellipsis: true,
      width: 150,
      customRender: ({ text }: { text?: string }) => {
        if (!text) {
          return '';
        }

        return render.renderSwitch(text, getDictItemsFromCache('business_domain'));
      },
    },
    {
      title: t('main.saca.风险点等级'),
      align: 'center',
      dataIndex: 'riskWarningLevel_dictText',
      ellipsis: true,
      width: 100,
    },
    {
      title: t('main.saca.TOP关注'),
      align: 'center',
      dataIndex: 'topAttentType_dictText',
      ellipsis: true,
      width: 100,
    },
    {
      title: t('main.saca.高层关注'),
      align: 'center',
      dataIndex: 'isExecutiveAttent',
      ellipsis: true,
      width: 100,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('whether'));
      },
    },
    {
      title: t('main.saca.职能标签'),
      align: 'center',
      dataIndex: 'responsibleTag',
      ellipsis: true,
      width: 150,
      customRender: ({ text }) => {
        return render.renderSwitch(text, getDictItemsFromCache('responsible_tag'));
      },
    },
    {
      title: t('main.saca.风险描述'),
      align: 'center',
      dataIndex: 'description',
      ellipsis: true,
      width: 250,
    },
    {
      title: t('main.saca.内控流程'),
      align: 'center',
      dataIndex: 'internalProcess_dictText',
      ellipsis: true,
      width: 150,
    },
    {
      title: t('main.saca.风险责任人'),
      align: 'center',
      dataIndex: 'responsiblePerson_dictText',
      ellipsis: true,
      width: 150,
    },
    {
      title: t('main.saca.风险责任部门'),
      align: 'center',
      dataIndex: 'responsibleDepartment_dictText',
      ellipsis: true,
      width: 150,
    },
    {
      title: t('main.index.创建人'),
      align: 'center',
      dataIndex: 'createBy_dictText',
      width: 100,
    },
    {
      title: t('main.index.创建时间'),
      align: 'center',
      dataIndex: 'createTime',
      width: 180,
    },
    {
      title: t('main.index.更新时间'),
      align: 'center',
      dataIndex: 'updateTime',
      width: 180,
    },
  ];

  return columns;
};

export const useDefenseColumns = (type: 'department' | 'subsidiary') => {
  const columns: BasicColumn[] = [
    type === 'department'
      ? {
          title: t('main.basic.部门名称'),
          dataIndex: 'department_dictText',
        }
      : {
          title: t('main.basic.子公司名称'),
          dataIndex: 'subsidiaryName',
        },
    {
      title: t('main.saca.风险控制措施'),
      dataIndex: 'controlMeasures',
    },
    {
      title: t('main.saca.措施责任人'),
      dataIndex: 'formulatedBy_dictText',
    },
    {
      title: t('main.saca.措施责任人部门'),
      dataIndex: 'formulatedByOrg_dictText',
    },
  ];

  return columns;
};
