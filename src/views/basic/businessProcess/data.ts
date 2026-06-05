import { BasicColumn } from '@/components/Table';
import { render } from '@/utils/common/renderUtils';
import { useI18n } from '@/hooks/web/useI18n';
import { getDictItemsFromCache } from '@/utils/dict';

const { t } = useI18n();

//列表数据
export const columns: BasicColumn[] = [
  // {
  //   title: t('main.index.流程编码'),
  //   align: 'center',
  //   dataIndex: 'coding',
  //   ellipsis: true,
  //   width: 200,
  // },
  {
    title: t('main.index.流程名称'),
    align: 'center',
    dataIndex: 'name',
    ellipsis: true,
    width: 200,
  },
  {
    title: t('main.index.层级'),
    align: 'center',
    dataIndex: 'level',
    ellipsis: true,
    width: 120,
  },
  {
    title: t('main.index.上级记录'),
    align: 'center',
    dataIndex: 'parentName',
    ellipsis: true,
    width: 200,
  },
  // {
  //   title: t('main.index.SOD名称'),
  //   align: 'center',
  //   dataIndex: 'sodName',
  //   ellipsis: true,
  //   width: 200,
  // },
  {
    title: t('main.index.流程类型'),
    align: 'center',
    dataIndex: 'processType_dictText',
    ellipsis: true,
    width: 150,
  },
  // {
  //   title: t('main.index.责任部门'),
  //   align: 'center',
  //   dataIndex: 'sodName',
  //   ellipsis: true,
  //   width: 200,
  // },
  {
    title: t('main.index.创建人'),
    align: 'center',
    dataIndex: 'createBy_dictText',
    width: 150,
  },
  {
    title: t('main.index.创建时间'),
    align: 'center',
    dataIndex: 'createTime',
    width: 150,
  },
  {
    title: t('main.index.状态'),
    align: 'center',
    dataIndex: 'status',
    width: 120,
    customRender: ({ text }) => {
      return render.renderSwitch(text, getDictItemsFromCache('sampling_staus'));
    },
  },
];
