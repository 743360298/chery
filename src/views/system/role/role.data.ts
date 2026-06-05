import { FormSchema } from '@/components/Table';
import { isRoleExist } from './role.api';
import { useI18n } from '@/hooks/web/useI18n';
const { t } = useI18n();

export const columns = [
  {
    title: t('layout.role.角色名称'),
    dataIndex: 'roleName',
    width: 100,
  },
  {
    title: t('layout.role.角色编码'),
    dataIndex: 'roleCode',
    width: 100,
  },
  {
    title: t('layout.role.创建时间'),
    dataIndex: 'createTime',
    width: 100,
  },
];
/**
 * 角色用户Columns
 */
export const userColumns = [
  {
    title: t('layout.role.用户账号'),
    dataIndex: 'username',
  },
  {
    title: t('layout.role.用户姓名'),
    dataIndex: 'realname',
  },
  {
    title: t('layout.role.状态'),
    dataIndex: 'status_dictText',
    width: 80,
  },
];
export const searchFormSchema: FormSchema[] = [
  {
    field: 'roleName',
    label: t('layout.role.角色名称'),
    component: 'Input',
    labelWidth: 90,
    colProps: { span: 6 },
  },
  {
    field: 'roleCode',
    label: t('layout.role.角色编码'),
    component: 'Input',
    labelWidth: 90,
    colProps: { span: 6 },
  },
];
/**
 * 角色用户搜索form
 */
export const searchUserFormSchema: FormSchema[] = [
  {
    field: 'username',
    label: t('layout.role.用户账号'),
    component: 'Input',
    colProps: { span: 12 },
    labelWidth: 80,
  },
];

export const formSchema: FormSchema[] = [
  {
    field: 'id',
    label: '',
    component: 'Input',
    show: false,
  },
  {
    field: 'roleName',
    label: t('layout.role.角色名称'),
    required: true,
    component: 'Input',
  },
  {
    field: 'roleCode',
    label: t('layout.role.角色编码'),
    required: true,
    component: 'Input',
    dynamicDisabled: ({ values }) => {
      return !!values.id;
    },
    dynamicRules: ({ values, model }) => {
      console.log('values:', values);
      return [
        {
          required: true,
          validator: (_, value) => {
            if (!value) {
              return Promise.reject('请输入角色编码');
            }
            if (values) {
              return new Promise((resolve, reject) => {
                isRoleExist({ id: model.id, roleCode: value })
                  .then((res) => {
                    res.success ? resolve() : reject(res.message || '校验失败');
                  })
                  .catch((err) => {
                    reject(err.message || '验证失败');
                  });
              });
            }
            return Promise.resolve();
          },
        },
      ];
    },
  },
  {
    label: t('layout.role.备注'),
    field: 'description',
    component: 'InputTextArea',
  },
];

export const formDescSchema = [
  {
    field: 'roleName',
    label: t('layout.role.角色名称'),
  },
  {
    field: 'roleCode',
    label: t('layout.role.角色编码'),
  },
  {
    label: t('layout.role.备注'),
    field: 'description',
  },
];

export const roleIndexFormSchema: FormSchema[] = [
  {
    field: 'id',
    label: '',
    component: 'Input',
    show: false,
  },
  {
    label: t('layout.role.角色编码'),
    field: 'roleCode',
    component: 'Input',
    dynamicDisabled: true,
  },
  {
    label: t('layout.role.首页路由'),
    field: 'url',
    component: 'Input',
    required: true,
    helpMessage: t('layout.role.首页路由的访问地址'),
  },
  {
    label: t('layout.role.组件地址'),
    field: 'component',
    component: 'Input',
    helpMessage: t('layout.role.首页路由的组件地址'),
    componentProps: {
      placeholder: t('layout.role.请输入前端组件'),
    },
    required: true,
  },
  {
    field: 'route',
    label: t('layout.role.是否路由菜单'),
    helpMessage: t('layout.role.非路由菜单设置成首页，需开启'),
    component: 'Switch',
    defaultValue: true
  },
  {
    label: t('layout.role.优先级'),
    field: 'priority',
    component: 'InputNumber',
  },
  {
    label: t('layout.role.是否开启'),
    field: 'status',
    component: 'JSwitch',
    componentProps: {
      options: ['1', '0'],
    },
  },
];
