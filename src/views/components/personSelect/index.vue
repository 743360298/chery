<template>
  <a-input v-model:value="entity.realname" readonly @click="modalVisible = !modalVisible" :disabled="disabled" style="width: 100%">
    <template #suffix>
      <user-outlined @click="modalVisible = !modalVisible" />
    </template>
  </a-input>
  <SelectPersonModal v-model="modalVisible" @update:user="getUser" />
</template>

<script lang="ts" setup>
  import { UserOutlined } from '@ant-design/icons-vue';
  import SelectPersonModal from './SelectPersonModal.vue';
  import { ref, watch } from 'vue';
  const userName = ref<string>('');
  const modalVisible = ref<boolean>(false);

  interface Props {
    modelValue?: string;
    /** 是否多选 */
    multiple?: boolean;
    name?: string;
    disabled?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    multiple: false,
    disabled: false,
    name: '',
  });

  // 用户实体信息
  const entity = ref<{
    realname: string;
    id: string | number;
  }>({
    realname: '',
    id: '',
  });

  // 监听props变化
  watch(
    () => props.name,
    (newVal) => {
      entity.value.realname = newVal;
    },
    { immediate: true }
  );

  const emit = defineEmits(['update:modelValue', 'change', 'update:user', 'update:name']);

  const getUser = (users = []) => {
    if (users && users.length === 0) return;
    if (props.multiple) {
      // 多选 todo
    } else {
      const user = users[0];
      // 单选
      userName.value = user.realname;
      entity.value.realname = user.realname;
      entity.value.id = user.id;
      emit('update:modelValue', entity.value.id);
      emit('update:name', entity.value.realname);
      emit('update:user', user);
    }
  };
</script>
