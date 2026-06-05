<template>
  <Card style="width: 100%;" :bordered="false" class="my-4" :style="{ boxShadow: 'none' }">
    <div class="user-info-content">
      <Avatar :size="80" :src="avatarUrl" class="user-info-avatar" />
      <div class="user-info-name">{{ displayUserInfo.realname }}</div>
      <div class="user-info-details">
        <div class="user-info-item">{{ t('layout.workbench.岗位')}}：{{ displayUserInfo.postText }}</div>
        <div class="user-info-item">{{ t('layout.workbench.账号ID')}}：{{ displayUserInfo.username }}</div>
      </div>
    </div>
  </Card>
</template>
<script lang="ts" setup>
  import { Avatar, Card } from 'ant-design-vue';
  import { computed, reactive, onMounted } from 'vue';
  import { useUserStore } from '@/store/modules/user';
  import { getFileAccessHttpUrl } from '@/utils/common/compUtils';
  import { getUserData } from '@/views/dashboard/workbench/api';
  import {useI18n} from "vue-i18n";



  const { t } = useI18n();
  const userStore = useUserStore();
  const userInfo = computed(() => userStore.getUserInfo);
  
  // 存储API获取的用户信息
  const apiUserInfo = reactive({
    realname: '',
    postText: '',
    username: '',
    avatar: ''
  });

  // 显示的用户信息，优先使用API数据
  const displayUserInfo = computed(() => ({ 
    realname: apiUserInfo.realname || userInfo.value?.realname || '',
    postText: apiUserInfo.postText || userInfo.value?.post || '',
    username: apiUserInfo.username || userInfo.value?.username || '',
    avatar:  userInfo.value?.avatar || ''
  }));

  // 与导航栏相同的头像处理逻辑
  const avatarUrl = computed(() => {
    let { avatar } = displayUserInfo.value;
    return getFileAccessHttpUrl(avatar);
  });

  // 从API获取用户信息
  const fetchUserData = async () => {
    try {
      const response = await getUserData();
      if (response) {
        // 将API返回的数据赋值给apiUserInfo
        // 根据实际API返回格式进行调整
        if (response.success && response.result) {
          // 如果API返回有success和result字段
          Object.assign(apiUserInfo, response.result);
        } else {
          // 如果API直接返回数据对象
          Object.assign(apiUserInfo, response);
        }
      }
    } catch (error) {
      // oxlint-disable-next-line no-console
      console.error('获取用户信息失败:', error);
    }
  };

  // 组件挂载时获取用户信息
  onMounted(() => {
    fetchUserData();
  });
</script>
<style scoped lang="less">
  /* 用户信息内容样式 */
  .user-info-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin-bottom: 10px;
    padding: 0  !important;
  }

  /* 强制覆盖Card组件的内边距 */
  :deep(.ant-card-body) {
    padding: 0  !important;
  }

  /* 用户头像样式 */
  .user-info-avatar {
    margin-bottom: 15px;
  }

  /* 用户名称样式 */
  .user-info-name {
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 8px;
  }

  /* 用户详细信息样式 */
  .user-info-details {
 
 
    width: 100%;
 
  }

  /* 用户信息项样式 */
  .user-info-item {
    position: relative;
    font-size: 14px;
    margin-top: 4px;
    left: 0;
  }

  /* 响应式样式 */
  @media (max-width: 768px) {
    .user-info-avatar {
      width: 60px;
      height: 60px;
    }

    .user-info-name {
      font-size: 16px;
    }

    .user-info-item {
      font-size: 14px;
    }
  }
</style>
