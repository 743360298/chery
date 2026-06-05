import { BasicColumn } from '@/components/Table';
import { FormSchema } from '@/components/Table';
import { h } from 'vue';
import { Icon } from '@/components/Icon';
import { duplicateCheck } from '../user/user.api';
import { ajaxGetDictItems ,checkPermDuplication } from './menu.api';
import { render } from '@/utils/common/renderUtils';
import { useI18n } from "@/hooks/web/useI18n";
const { t } = useI18n()

const isDir = (type) => type === 0;
const isMenu = (type) => type === 1;
const isButton = (type) => type === 2;

// 定义可选择的组件类型
export enum ComponentTypes {
  Default = 'layouts/default/index',
  IFrame = 'sys/iframe/FrameBlank',
}

export const columns: BasicColumn[] = [
  {
    title: t('layout.menuManager.菜单名称'),
    dataIndex: 'name',
    width: 200,
    align: 'left',
  },
  {
    title: t('layout.menuManager.菜单类型'),
    dataIndex: 'menuType',
    width: 150,
    customRender: ({ text }) => {
      return render.renderDict(text, 'menu_type');
    },
  },
  {
    title: t('layout.menuManager.图标'),
    dataIndex: 'icon',
    width: 50,
    customRender: ({ record }) => {
      return h(Icon, { icon: record.icon });
    },
  },
  {
    title: t('layout.menuManager.组件'),
    dataIndex: 'component',
    align: 'left',
    width: 150,
  },
  {
    title: t('layout.menuManager.路径'),
    dataIndex: 'url',
    align: 'left',
    width: 150,
  },
  {
    title: t('layout.menuManager.排序'),
    dataIndex: 'sortNo',
    width: 50,
  },
];

export const searchFormSchema: FormSchema[] = [
  {
    field: 'name',
    label: t('layout.menuManager.菜单名称'),
    component: 'Input',
    labelWidth: 90,
    colProps: { span: 6 },
  },
];

export const formSchema: FormSchema[] = [
  {
    label: 'id',
    field: 'id',
    component: 'Input',
    show: false,
  },
  {
    field: 'menuType',
    label: t('layout.menuManager.菜单类型'),
    component: 'RadioButtonGroup',
    defaultValue: 0,
    componentProps: ({ formActionType, formModel }) => {
      return {
        options: [
          { label: t('layout.menuManager.一级菜单'), value: 0 },
          { label: t('layout.menuManager.子菜单'), value: 1 },
          { label: t('layout.menuManager.按钮/权限'), value: 2 },
        ],
        onChange: (e) => {
          const { updateSchema, clearValidate } = formActionType;
          const label = isButton(e) ? t('layout.menuManager.按钮/权限') : t('layout.menuManager.菜单名称');
          //清除校验
          clearValidate();
          updateSchema([
            {
              field: 'name',
              label: label,
            },
            {
              field: 'url',
              required: !isButton(e),
            },
          ]);

          if (isMenu(e) && !formModel.id && (formModel.component=='layouts/default/index' || formModel.component=='layouts/RouteView')) {
            formModel.component = '';
          }

        },
      };
    },
  },
  {
    field: 'name',
    label: t('layout.menuManager.菜单名称'),
    component: 'Input',
    required: true,
  },
  {
    field: 'parentId',
    label: t('layout.menuManager.上级菜单'),
    component: 'TreeSelect',
    required: true,
    componentProps: {

      fieldNames: {
        label: 'name',
        key: 'id',
        value: 'id',
      },

      dropdownStyle: {
        maxHeight: '50vh',
      },
      getPopupContainer: (node) => node?.parentNode,
    },
    ifShow: ({ values }) => !isDir(values.menuType),
  },
  {
    field: 'url',
    label: t('layout.menuManager.访问路径'),
    component: 'Input',
    required: true,

    ifShow: ({ values }) => !(values.component === ComponentTypes.IFrame && values.internalOrExternal),

     dynamicRules: ({ model, schema,values }) => {
       return checkPermDuplication(model, schema,  values.menuType !== 2?true:false);
    },


  },
  {
    field: 'component',
    label: t('layout.menuManager.前端组件'),
    component: 'Input',
    componentProps: {
      placeholder: t('layout.menuManager.请输入前端组件'),
    },
    defaultValue:'layouts/default/index',
    required: true,
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'componentName',
    label: t('layout.menuManager.组件名称'),
    component: 'Input',
    componentProps: {
      placeholder: t('layout.menuManager.请输入组件名称'),
    },
    helpMessage: [
      '此处名称应和vue组件的name属性保持一致。',
      '组件名称不能重复，主要用于路由缓存功能。',
      '如果组件名称和vue组件的name属性不一致，则会导致路由缓存失效。',
      '非必填，留空则会根据访问路径自动生成。',
    ],
    defaultValue: '',
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'frameSrc',
    label: t('layout.menuManager.Iframe地址'),
    component: 'Input',
    rules: [
      { required: true, message: t('layout.menuManager.请输入Iframe地址') },
      { type: 'url', message: t('layout.menuManager.请输入正确的url地址') },
    ],
    ifShow: ({ values }) => !isButton(values.menuType) && values.component === ComponentTypes.IFrame,
  },
  {
    field: 'redirect',
    label: t('layout.menuManager.默认跳转地址'),
    component: 'Input',
    ifShow: ({ values }) => isDir(values.menuType),
  },
  {
    field: 'perms',
    label: t('layout.menuManager.授权标识'),
    component: 'Input',
    ifShow: ({ values }) => isButton(values.menuType),
    // dynamicRules: ({ model }) => {
    //   return [
    //     {
    //       required: false,
    //       validator: (_, value) => {
    //         return new Promise((resolve, reject) => {
    //           let params = {
    //             tableName: 'sys_permission',
    //             fieldName: 'perms',
    //             fieldVal: value,
    //             dataId: model.id,
    //           };
    //           duplicateCheck(params)
    //             .then((res) => {
    //               res.success ? resolve() : reject(res.message || '校验失败');
    //             })
    //             .catch((err) => {
    //               reject(err.message || '校验失败');
    //             });
    //         });
    //       },
    //     },
    //   ];
    // },
  },
  {
    field: 'permsType',
    label: t('layout.menuManager.授权策略'),
    component: 'RadioGroup',
    defaultValue: '1',
    helpMessage: ['可见/可访问(授权后可见/可访问)', '可编辑(未授权时禁用)'],
    componentProps: {
      options: [
        { label: t('layout.menuManager.可见/可访问'), value: '1' },
        { label: t('layout.menuManager.可编辑'), value: '2' },
      ],
    },
    ifShow: ({ values }) => isButton(values.menuType),
  },
  {
    field: 'status',
    label: t('layout.menuManager.状态'),
    component: 'RadioGroup',
    defaultValue: '1',
    componentProps: {
      options: [
        { label: t('layout.menuManager.有效'), value: '1' },
        { label: t('layout.menuManager.无效'), value: '0' },
      ],
    },
    ifShow: ({ values }) => isButton(values.menuType),
  },
  {
    field: 'icon',
    label: t('layout.menuManager.菜单图标'),
    component: 'IconPicker',
    ifShow: ({ values }) => !isButton(values.menuType),
    componentProps: {
      allowClear: true
    },
  },
  {
    field: 'sortNo',
    label: t('layout.menuManager.排序'),
    component: 'InputNumber',
    defaultValue: 1,
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'route',
    label: t('layout.menuManager.是否路由菜单'),
    component: 'Switch',
    defaultValue: true,
    componentProps: {
      checkedChildren: '是',
      unCheckedChildren: '否',
    },
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'hidden',
    label: t('layout.menuManager.隐藏路由'),
    component: 'Switch',
    defaultValue: 0,
    componentProps: {
      checkedChildren: '是',
      unCheckedChildren: '否',
    },
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'hideTab',
    label: t('layout.menuManager.隐藏Tab'),
    component: 'Switch',
    defaultValue: 0,
    componentProps: {
      checkedChildren: '是',
      unCheckedChildren: '否',
    },
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'keepAlive',
    label: t('layout.menuManager.是否缓存路由'),
    component: 'Switch',
    defaultValue: false,
    componentProps: {
      checkedChildren: '是',
      unCheckedChildren: '否',
    },
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'alwaysShow',
    label: t('layout.menuManager.聚合路由'),
    component: 'Switch',
    defaultValue: false,
    componentProps: {
      checkedChildren: '是',
      unCheckedChildren: '否',
    },
    ifShow: ({ values }) => !isButton(values.menuType),
  },
  {
    field: 'internalOrExternal',
    label: t('layout.menuManager.打开方式'),
    component: 'Switch',
    defaultValue: false,
    componentProps: {
      checkedChildren: '外部',
      unCheckedChildren: '内部',
    },
    ifShow: ({ values }) => !isButton(values.menuType),
  },
];

export const dataRuleColumns: BasicColumn[] = [
  {
    title: t('layout.menuManager.规则名称'),
    dataIndex: 'ruleName',
    width: 150,
  },
  {
    title: t('layout.menuManager.规则字段'),
    dataIndex: 'ruleColumn',
    width: 100,
  },
  {
    title: t('layout.menuManager.规则值'),
    dataIndex: 'ruleValue',
    width: 100,
  },
];

export const dataRuleSearchFormSchema: FormSchema[] = [
  {
    field: 'ruleName',
    label: t('layout.menuManager.规则名称'),
    component: 'Input',
    // colProps: { span: 6 },
  },
  {
    field: 'ruleValue',
    label: t('layout.menuManager.规则值'),
    component: 'Input',
    // colProps: { span: 6 },
  },
];

export const dataRuleFormSchema: FormSchema[] = [
  {
    label: 'id',
    field: 'id',
    component: 'Input',
    show: false,
  },
  {
    field: 'ruleName',
    label: t('layout.menuManager.规则名称'),
    component: 'Input',
    required: true,
  },
  {
    field: 'ruleColumn',
    label: t('layout.menuManager.规则字段'),
    component: 'Input',
    ifShow: ({ values }) => {
      const ruleConditions = Array.isArray(values.ruleConditions) ? values.ruleConditions[0] : values.ruleConditions;
      return ruleConditions !== 'USE_SQL_RULES';
    },
  },
  {
    field: 'ruleConditions',
    label: t('layout.menuManager.条件规则'),
    required: true,
    component: 'ApiSelect',
    componentProps: {
      api: ajaxGetDictItems,
      params: { code: 'rule_conditions' },
      labelField: 'text',
      valueField: 'value',
      getPopupContainer: (node) => document.body,
    },
  },

  {
    field: 'ruleValue',
    component: 'JInputSelect',
    label: t('layout.menuManager.规则值'),
    required: true,
    componentProps: {
      selectPlaceholder: t('layout.menuManager.可选择系统变量'),
      inputPlaceholder: t('layout.menuManager.请输入'),
      getPopupContainer: () => document.body,
      selectWidth: '200px',
      options: [
        {
          label: t('layout.menuManager.登录用户账号'),
          value: '#{sys_user_code}',
        },
        {
          label: t('layout.menuManager.登录用户名称'),
          value: '#{sys_user_name}',
        },
        {
          label: t('layout.menuManager.当前日期'),
          value: '#{sys_date}',
        },
        {
          label: t('layout.menuManager.当前时间'),
          value: '#{sys_time}',
        },
        {
          label: t('layout.menuManager.登录用户部门'),
          value: '#{sys_org_code}',
        },
        {
          label: t('layout.menuManager.用户拥有部门'),
          value: '#{sys_multi_org_code}',
        },
        {
          label: t('layout.menuManager.登录用户租户'),
          value: '#{tenant_id}',
        },
      ],
    },
  },

  {
    field: 'status',
    label: t('layout.menuManager.状态'),
    component: 'RadioButtonGroup',
    defaultValue: '1',
    componentProps: {
      options: [
        { label: t('layout.menuManager.无效'), value: '0' },
        { label: t('layout.menuManager.有效'), value: '1' },
      ],
    },
  },
];
