<template>
  <div class="person-select-clearable" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
    <a-input v-model:value="entity.realname" readonly style="width: 100%" @click="toggleModal" :placeholder="t('main.pr.请选择')">
      <template #suffix>
        <CloseCircleOutlined v-if="allowClear && entity.realname && isHovering" class="clear-icon" @click.stop="handleClear" />
        <UserOutlined v-else @click="toggleModal" />
      </template>
    </a-input>
  </div>
  <SelectPersonModal v-model="modalVisible" @update:user="getUser" />
</template>

<script lang="ts" setup>
  import { UserOutlined, CloseCircleOutlined } from '@ant-design/icons-vue';
  import { defineAsyncComponent, ref, watch } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';

  const { t } = useI18n();

  const SelectPersonModal = defineAsyncComponent(() => import('@/views/components/personSelect/SelectPersonModal.vue'));
  // 避免未使用提示（模板中实际使用）
  const __icons = [UserOutlined, CloseCircleOutlined];

  interface Props {
    modelValue?: string;
    /** 是否多选 */
    multiple?: boolean;
    name?: string;
    allowClear?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    multiple: false,
    name: '',
    allowClear: true,
  });

  const emit = defineEmits(['update:modelValue', 'change', 'update:user', 'update:name']);

  const modalVisible = ref<boolean>(false);
  const isHovering = ref(false);

  // 用户实体信息
  const entity = ref<{
    realname: string;
    id: string | number;
  }>({
    realname: '',
    id: '',
  });

  // 监听 props.name 变化，回显
  watch(
    () => props.name,
    (newVal) => {
      entity.value.realname = newVal;
    },
    { immediate: true }
  );

  const toggleModal = () => {
    modalVisible.value = !modalVisible.value;
  };

  const handleMouseEnter = () => {
    isHovering.value = true;
  };

  const handleMouseLeave = () => {
    isHovering.value = false;
  };

  const handleClear = () => {
    entity.value.realname = '';
    entity.value.id = '';
    emit('update:modelValue', '');
    emit('update:name', '');
    emit('update:user', undefined);
  };

  const getUser = (users: any[] = []) => {
    if (users && users.length === 0) return;
    if (props.multiple) {
      // 多选 todo
    } else {
      const user = users[0];
      entity.value.realname = user.realname;
      entity.value.id = user.id;
      emit('update:modelValue', entity.value.id);
      emit('update:name', entity.value.realname);
      emit('update:user', user);
    }
  };
</script>
