<template>
  <a-input v-model:value="entity.name" readonly @click="modalVisible = !modalVisible" style="width: 100%">
    <template #suffix>
      <SearchOutlined @click="modalVisible = !modalVisible" />
    </template>
  </a-input>
  <Modal v-model="modalVisible" @update:user="getDate" :business-domain="businessDomain" />
</template>

<script lang="ts" setup>
  import { SearchOutlined } from '@ant-design/icons-vue';
  import Modal from './Modal.vue';
  import { ref, watch } from 'vue';
  const userName = ref<string>('');
  const modalVisible = ref<boolean>(false);

  interface Props {
    modelValue?: string;
    /** 是否多选 */
    multiple?: boolean;
    name?: string;
    businessDomain?: string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    multiple: false,
    name: '',
    businessDomain: '',
  });

  // 用户实体信息
  const entity = ref<{
    name: string;
    id: string | number;
  }>({
    name: '',
    id: '',
  });

  // 监听props变化
  watch(
    () => props.name,
    (newVal) => {
      entity.value.name = newVal;
    },
    { immediate: true }
  );

  const emit = defineEmits(['update:modelValue', 'change', 'update:user', 'update:name']);

  const getDate = (users = []) => {
    if (users && users.length === 0) return;
    if (props.multiple) {
      // 多选 todo
    } else {
      const user = users[0];
      // 单选
      userName.value = user.name;
      entity.value.name = user.name;
      entity.value.id = user.id;
      emit('update:modelValue', entity.value.id);
      emit('update:name', entity.value.name);
      emit('update:user', user);
    }
  };
</script>
