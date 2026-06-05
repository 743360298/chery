<template>
  <a-input
    class="input-hover"
    v-model:value="entity.name"
    readonly
    @click="modalVisible = !modalVisible"
    style="width: 100%"
    allow-clear
    :disabled="disabled"
  >
    <template #suffix>
      <CloseCircleOutlined v-show="entity.name" @click.stop="clearSelection" class="clear-icon" />
      <SearchOutlined @click="modalVisible = !modalVisible" />
    </template>
  </a-input>
  <Modal v-model="modalVisible" @update:user="getDate" :default-selected-keys="defaultSelectedKeys" />
</template>

<script lang="ts" setup>
  import { SearchOutlined, CloseCircleOutlined } from '@ant-design/icons-vue';
  import Modal from './Modal.vue';
  import { ref, watch, onMounted, onUnmounted } from 'vue';
  import { useRouter } from 'vue-router';
  import { useI18n } from '@/hooks/web/useI18n';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';

  interface Props {
    modelValue?: string | number;
    /** 是否多选 */
    multiple?: boolean;
    disabled?: boolean;
    check?: boolean;
    name?: string;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    multiple: false,
    disabled: false,
    check: false,
    name: '',
    defaultSelectedKeys: () => [],
  });

  // 用户实体信息
  const entity = ref<{
    name: string;
    id: string | number;
  }>({
    name: '',
    id: '',
  });
  const userName = ref<string>('');
  const modalVisible = ref<boolean>(false);
  const router = useRouter();
  const { t } = useI18n();

  // 监听props变化
  watch(
    () => props.name,
    (newVal) => {
      entity.value.name = newVal;
      entity.value.id = props.modelValue;
    },
    { immediate: true }
  );

  const emit = defineEmits(['update:modelValue', 'change', 'update:user', 'update:name']);

  const getDate = async (users = []) => {
    if (users && users.length === 0) return;
    if (props.multiple) {
      // 多选 todo
    } else {
      const user = users[0];
      if (props.check) {
        const isConfirm = await checkInput(user);
        if (!isConfirm) return;
      }

      // 单选
      userName.value = user.schemeName;
      entity.value.name = user.schemeName;
      entity.value.id = user.id;
      emit('update:modelValue', entity.value.id);
      emit('update:name', entity.value.name);
      emit('update:user', user);
    }
  };

  // 点击抽样方案编码跳转详情
  const handleSamplingToDetail = (event: CustomEvent) => {
    const id = event.detail.id;
    router.push({
      name: 'SamplingForm',
      params: { type: 'detail', id },
      query: { tab: `${t('main.index.抽样方案')}-${t('main.index.查看')}` },
    });
  };

  // 清空
  const clearSelection = () => {
    entity.value.name = '';
    entity.value.id = '';
    userName.value = '';
    emit('update:modelValue', '');
    emit('update:name', '');
    emit('update:user', null);
  };

  const checkInput = async (user) => {
    if (entity.value.id !== user.id) {
      const isConfirm = await microConfirm.confirmSubmission(t('main.ct.修改抽样方案会导致样本列表被清空是否继续'), t('main.index.提示'));
      return isConfirm;
    }
    return false;
  };

  // 监听事件
  onMounted(() => {
    window.addEventListener('samplingToDetail', handleSamplingToDetail as EventListener);
  });

  onUnmounted(() => {
    window.removeEventListener('samplingToDetail', handleSamplingToDetail as EventListener);
  });
</script>

<style scoped>
  .clear-icon {
    margin-right: 4px;
    color: #bfbfbf;
    opacity: 0;
    transition: opacity 0.3s;
  }

  .input-hover:hover .clear-icon {
    opacity: 1;
  }
</style>
