import { message } from 'ant-design-vue';
import microHelper from '@/utils/microHelper';
import { useI18n } from '@/hooks/web/useI18n';

export interface RiskNavigationConfig {
  1: {
    viewId: string;
    id: string;
    detectType: string;
    tab: string;
  };
  2: {
    viewId: string;
    id: string;
    detectType: string;
    tab: string;
  };
  3: {
    viewId: string;
    id: string;
    detectType: string;
    tab: string;
  };
}

export const navigateToRiskInfo = async (clueType: string, riskRelationId: string) => {
  const { t } = useI18n();

  const risk: RiskNavigationConfig = {
    1: {
      viewId: '/dispose/list',
      id: riskRelationId,
      detectType: '',
      tab: t('main.clue.风险处置详情'),
    },
    2: {
      viewId: '/detect/list',
      id: riskRelationId,
      detectType: 'report',
      tab: t('main.clue.风险上报-详情'),
    },
    3: {
      viewId: '/detect/list',
      id: riskRelationId,
      detectType: 'model',
      tab: t('main.clue.模型预警-详情'),
    },
  };

  const config = risk[clueType];
  if (!config) {
    message.error(t('main.clue.未知的线索类型'));
    return;
  }

  const url = `/app/risk-manage${config.viewId}/detail/${config.id}?tab=${encodeURIComponent(config.tab)}&detectType=${config.detectType}`;
  await microHelper.mainPush(url);
};
