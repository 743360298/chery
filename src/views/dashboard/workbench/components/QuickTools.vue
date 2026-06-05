<template>
 <a-card style="height: 430px;" :bodyStyle="{ padding: '16px' }">
   <div class="quick-tools-container">
    <h3 class="quick-tools-title">{{t('layout.workbench.快捷工具')}}</h3>
    <div class="quick-tools-grid">
      <div
        v-for="item in quickTools"
        :key="item.title"
        class="quick-tool-item"
        @click="handleToolClick(item.title)"
        style="cursor: pointer"
      >
        <div class="quick-tool-icon-container" :style="{ backgroundColor: item.color + '20' }">
          <Icon :icon="item.icon" :color="item.color" size="20" />
        </div>
        <span class="quick-tool-label">{{ item.title }}</span>
      </div>
    </div>
  
  </div>
</a-card>
 
</template>
<script lang="ts" setup>
  import { Icon } from '/@/components/Icon';
  import { useRouter } from 'vue-router';
  import {useI18n} from "vue-i18n";


  const { t } = useI18n();
  const router = useRouter();
  interface QuickTool {
    title: string;
    icon: string;
    color: string;
  }

  // 快捷工具数据
  const quickTools: QuickTool[] = [
    {
      title: t('layout.workbench.子公司筹建'),
      icon: 'ant-design:diff-outlined',
      color: '#7b68ee'
    },
    {
      title: t('layout.workbench.子公司变更'),
      icon: 'ant-design:form-outlined',
      color: '#7b68ee'
    },
    {
      title: t('layout.workbench.子公司注销'),
      icon: 'ant-design:edit-filled',
      color: '#7b68ee'
    },
    {
      title: t('layout.workbench.子公司补录'),
      icon: 'ant-design:file-add-outlined',
      color: '#7b68ee'
    },
    {
      title: t('layout.workbench.子公司维护'),
      icon: 'ant-design:profile-outlined',
      color: '#7b68ee'
    },
    {
      title: t('layout.workbench.合作方维护'),
      icon: 'ant-design:usergroup-delete-outlined',
      color: '#7b68ee'
    }
  ];


  
  // 处理快捷工具点击事件
  function handleToolClick(title: string) {
    // 根据工具标题跳转到对应的页面
    switch (title) {
      case t('layout.workbench.子公司筹建'):
        router.push('/company/preparation');
        break;
      case t('layout.workbench.子公司变更'): 
        router.push('/company/change');
        break;
      case t('layout.workbench.子公司注销'):
        router.push('/company/cancellation');
        break;
      case t('layout.workbench.子公司补录'):
        router.push('/company/supplement');
        break;
      case t('layout.workbench.子公司维护'):
        router.push('/company/infoMaintenance');
        break;
      case t('layout.workbench.合作方维护'):
        router.push('/company/partnersManagement');
        break;
      default:
        // oxlint-disable-next-line no-console
        console.warn(`未找到${title}对应的页面路由`);
    }
  }
</script>
<style scoped lang="less">
  .quick-tools-container {
    height: 420px;
  }



  /* 快捷工具标题样式 */
  .quick-tools-title {
    font-size: 17px;
    font-weight: 600;
    margin-bottom: 20px;
  }

  /* 快捷工具网格样式 */
  .quick-tools-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 2rem;
  }

  /* .quick-tools-grid-bottom {
    margin-top: 100px;
  } */

  /* 响应式网格布局 */
  @media (max-width: 768px) {
    .quick-tools-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  .quick-tool-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    transition:
      transform 0.3s ease,
      box-shadow 0.3s ease;
  }

  .quick-tool-item:hover {
    transform: translateY(-3px);
  }

  .quick-tool-icon-container {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 8px;
  }

  .quick-tool-label {
    font-size: 12px;
    text-align: center;
  }
</style>
