<template>
  <a-input v-model:value="entity.name" readonly :disabled="disabled" @click="modalVisible = !modalVisible" style="width: 100%">
    <template #suffix v-if="!disabled">
      <SearchOutlined @click="modalVisible = !modalVisible" />
    </template>
  </a-input>
  <Modal
    v-model="modalVisible"
    @update:user="getDate"
    :business-domain="businessDomain"
    :default-selected-keys="defaultSelectedKeys"
    :multiple="multiple"
    :disabled-default="disabledDefault"
  />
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
    disabled?: boolean;
    disabledDefault?: boolean;
    name?: string;
    businessDomain?: string;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    multiple: false,
    disabled: false,
    disabledDefault: false,
    name: '',
    businessDomain: '',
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

  // 监听props变化
  watch(
    () => props.name,
    (newVal) => {
      entity.value.name = newVal;
    },
    { immediate: true }
  );

  const emit = defineEmits(['update:modelValue', 'change', 'update:data', 'update:name']);

  const getDate = (data = []) => {
    if (data && data.length === 0) return;
    if (props.multiple) {
      // 多选 todo
    } else {
      const user = data[0];
      // 单选
      userName.value = user.level4Name;
      entity.value.name = user.level4Name;
      entity.value.id = user.id;
      emit('update:modelValue', entity.value.id);
      emit('update:name', entity.value.name);
      emit('update:data', user);
    }
  };
</script>
