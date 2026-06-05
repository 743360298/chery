import { BasicColumn } from '@/components/Table';
import { useI18n } from '@/hooks/web/useI18n';
const { t } = useI18n();

//列表数据
export const columns: BasicColumn[] = [
  {
    title: t('main.index.大区/地区部'),
    align: 'left',
    dataIndex: 'card',
    width: 1000,
  },
];
