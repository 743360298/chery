import { FormSchema } from '@/components/Form';
import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';

export function useAddressConfig() {
  const { t } = useI18n();

  const columns: BasicColumn[] = [
    {
      title: t('layout.address.姓名'),
      dataIndex: 'realname',
      width: 150,
    },
    {
      title: t('layout.address.工号'),
      dataIndex: 'workNo',
      width: 100,
    },
    {
      title: t('layout.address.部门'),
      dataIndex: 'departName',
      width: 200,
    },
    {
      title: t('layout.address.职务'),
      dataIndex: 'post',
      width: 150,
      slots: { customRender: 'post' },
    },
    {
      title: t('layout.address.手机'),
      width: 150,
      dataIndex: 'phone',
    },
    {
      title: t('layout.address.邮箱'),
      width: 150,
      dataIndex: 'email',
    },
  ];

  const searchFormSchema: FormSchema[] = [
    {
      label: t('layout.address.姓名'),
      field: 'realname',
      component: 'Input',
      colProps: { span: 10 },
    },
    {
      label: t('layout.address.工号'),
      field: 'workNo',
      component: 'Input',
      colProps: { span: 12 },
    },
  ];

  return {
    columns,
    searchFormSchema,
  };
}
