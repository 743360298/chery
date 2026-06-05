<template>
  <div class="company-status-container">
    <!-- 公司状态统计 -->
    <div class="status-cards-container">
      <div class="status-item" v-for="item in displayData" :key="item.status">
        <a-card :bordered="false" class="status-title-card" :style="{ backgroundColor: getBackgroundColor(item.status) }">
          <div class="status-title-content">
            <CheckCircleOutlined />
            <span class="status-title-text">{{ item.status }}</span>
          </div>
        </a-card>
        <a-card :bordered="false" class="status-count-card" @click="toDetail(item)">
          <div class="status-count">
            <div class="status-count-label">{{ t('layout.workbench.总数') }}</div>
            <div class="status-count-number">
              {{ item.count }}
            </div>
          </div>
        </a-card>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
  import { defineProps, computed } from 'vue';
  import { Card } from 'ant-design-vue';
  import { useRouter } from 'vue-router';
  import { CheckCircleOutlined } from '@ant-design/icons-vue';

  import { useI18n } from 'vue-i18n';

  const { t } = useI18n();
    const router = useRouter();

  interface CompanyStatusData {
    status: string;
    count: number;
    icon: string;
    onClick: string;
    query: string;
  }

  // 定义props
  const props = defineProps({
    statusData: {
      type: Array as () => CompanyStatusData[],
      default: () => [],
    },
  });

  // 注册组件别名
  const aCard = Card;

  // 计算显示数据 - 如果没有API数据，则使用默认数据
  const displayData = computed(() => {
    return props.statusData && props.statusData.length > 0 ? props.statusData : null;
  });

  // 跳转详情页
  const toDetail = (item: CompanyStatusData) => {
    localStorage.setItem('companyStatusQuery', item.query);
    if (item.onClick) {
      router.push(item.onClick);
    }
  };

  // 根据状态获取背景颜色
  const getBackgroundColor = (status: string) => {
    // 根据状态返回不同的背景色
    switch (status) {
      case t('layout.workbench.已设立'):
        return 'rgba(245, 214, 147, 0.5)'; // 浅黄色背景
      case t('layout.workbench.筹建中'):
        return 'rgba(247, 165, 159, 0.5)'; // 浅红色背景
      case t('layout.workbench.变更中'):
        return 'rgba(124, 213, 255, 0.5)'; // 浅蓝色背景
      case t('layout.workbench.已注销'):
        return 'rgba(151, 229, 74, 0.5)'; // 浅绿色背景
      case t('layout.workbench.品牌裂变'):
        return 'rgba(144, 252, 223, 0.5)'; // 浅灰色背景
      default:
        return 'rgba(240, 242, 245, 0.5)'; // 默认背景色
    }
  };
</script>
<style scoped lang="less">
  .company-status-container {
    width: 100%;
    /* 移除100%高度，避免占用全部空间 */
    box-sizing: border-box;
  }

  /* 公告栏样式 */
  .announcement-bar {
    background-color: rgba(238, 255, 254, 0.5);
    padding: 12px 16px;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
  }

  .announcement-tag {
    color: #0084ff;
    font-size: 16px;
    font-weight: 500;
    margin-right: 8px;
    margin-left: 18px;
    display: flex;
    align-items: center;
    position: relative;
  }

  .announcement-tag::after {
    content: '';
    position: absolute;
    right: -18px;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 16px;
    background-color: #0084ff;
  }

  .announcement-title {
    font-weight: 500;
    font-size: 16px;
    margin-left: 25px;
  }

  /* 卡片容器 - 使用弹性布局 */
  .status-cards-container {
    display: flex;
    flex-wrap: wrap;
    /* 允许换行，避免挤压其他组件 */
    width: 100%;
    gap: 0;
  }

  /* 每个状态项 */
  .status-item {
    flex: 0 0 20%;
    /* 固定宽度，不掉行 */
    max-width: 20%;
    box-sizing: border-box;
    padding: 0px 15px;
    /* 添加卡片之间的间隙 */
  }

  /* 状态卡片样式 */
  .status-title-card,
  .status-count-card {
    width: 100%;
    min-height: 60px;
    box-shadow: none;
    border-radius: 5px;
    word-break: keep-all;
    cursor: pointer;
    transition:
      box-shadow 0.3s ease-in-out,
      transform 0.3s ease-in-out;
    /* 添加过渡动画 */
  }

  /* 为标题卡片添加不同的背景颜色 */
  .status-title-card {
    background-color: #f0f2f5;
  }

  /* 触摸阴影动画效果 */
  .status-title-card:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }

  .status-count-card:hover {
    box-shadow: -2px 4px 6px rgb(164, 185, 243);
  }

  .status-title-content {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 40px;
    font-size: 20px;
  }

  .status-icon {
    margin-right: 4px;
  }

  .status-count {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 40px;
  }

  /* 确保卡片大小一致 */
  .ant-card {
    width: 100% !important;
    box-sizing: border-box;
    margin: 10px 0 !important; /* 设置上下间隙为4px */
  }

  .status-count-label {
    font-size: 18px;
    margin-bottom: 4px;
  }

  .status-count-number {
    font-size: 24px;
    font-weight: 600;
  }
</style>
