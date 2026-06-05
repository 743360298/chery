<template>
  <div class="mb-6">
    <div class="lg:flex gap-6">
      <div class="lg:w-8/10 w-full">
        <!-- 公司状态统计 -->
        <CompanyStatus :statusData="workbenchData?.companyStatus" />
        <!-- 待办/预警列表 -->
        <TodoList :enableInternalRequest="true" class="mt-4" />
      </div>
      <div class="lg:w-2/10 w-full">
        <!-- 用户信息 -->
        <UserInfo />
        <!-- 快捷工具和消息通知卡片 -->
        <div class="dashboard-card">
          <!-- 快捷工具 -->
          <QuickTools :loading="loading" />
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import CompanyStatus from './components/CompanyStatus.vue';
import TodoList from './components/TodoList.vue';
import QuickTools from './components/QuickTools.vue';
import UserInfo from './components/UserInfo.vue';
import { getWorkbenchOverview } from './api';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const loading = ref(true);
const workbenchData = ref<any>({
  cancelledCount: 0,
  changingCount: 0,
  establishingCount: 0,
  approved: 0,
  brandCount: 0,
});

// 加载工作台数据
const loadWorkbenchData = async () => {
  try {
    loading.value = true;
    const res = await getWorkbenchOverview();

    if (res) {
      workbenchData.value = res;
      workbenchData.value.approved = parseInt(workbenchData.value.approved || '0', 10);
      workbenchData.value.brandCount = parseInt(workbenchData.value.brandCount || '0', 10);
      workbenchData.value.cancelledCount = parseInt(workbenchData.value.cancelledCount || '0', 10);
      workbenchData.value.changingCount = parseInt(workbenchData.value.changingCount || '0', 10);
      workbenchData.value.establishingCount = parseInt(workbenchData.value.establishingCount || '0', 10);
      // 将分散的状态字段重新组合成符合CompanyStatus接口的companyStatus对象
      workbenchData.value.companyStatus = [
        {
          status: t('layout.workbench.已注销'),
          icon: 'CloseCircleOutlined',
          count: workbenchData.value.cancelledCount,
          onClick: '/company/cancellation',
          query: 'AllDONE'
        },
        {
          status: t('layout.workbench.变更中'),
          icon: 'EditOutlined',
          count: workbenchData.value.changingCount,
          onClick: '/company/change',
          query: 'IN_BUILDING,IN_PROGRESS'
        },
        {
          status: t('layout.workbench.筹建中'),
          icon: 'SyncOutlined',
          count: workbenchData.value.establishingCount,
          onClick: '/company/preparation',
          query: 'IN_BUILDING,IN_PROGRESS'
        },
        {
          status: t('layout.workbench.已设立'),
          icon: 'CheckCircleOutlined',
          count: workbenchData.value.approved,
          onClick: '/company/preparation',
          query: 'COMPLETED'
        },
        {
          status: t('layout.workbench.品牌裂变'),
          icon: 'DiffOutlined',
          count: workbenchData.value.brandCount,
          onClick: '/company/unitManagement',
          query: ''
        },
      ];
    }
  } catch (error) {
    // 出错时设置默认数据
    workbenchData.value = {
      cancelledCount: 0,
      changingCount: 0,
      establishingCount: 0,
      approved: 0,
      brandCount: 0,
    };
  } finally {
    loading.value = false;
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadWorkbenchData();
});
</script>
<style scoped lang="less">
.gap-6 {
  gap: 1.5rem;
  background-color: @component-background;
}
.mt-4 {
  margin-top: 1rem;
}
.mb-6 {
  margin-bottom: 1.5rem;
  background-color: @component-background;
  padding: 20px;
}

/* 合成卡片容器样式 */
.dashboard-card {
  width: 100%;
  height: 430px;
  margin-top: 1rem;
  background-color: @component-background;
}

</style>
