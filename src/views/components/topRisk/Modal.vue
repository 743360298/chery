<template>
  <a-modal
    v-model:open="modalVisible"
    class="top-risk-modal"
    :title="t('main.saca.风险清单库')"
    width="100%"
    wrap-class-name=""
    @cancel="cancel"
    @ok="handleOk"
    :mask-closable="false"
  >
    <RiskInventory
      v-model="selectData"
      :multiple="multiple"
      @row-dbClick="rowDbClick"
      :default-selected-keys="defaultSelectedKeys"
      :disabled-default="disabledDefault"
    />
  </a-modal>
</template>

<script lang="ts" setup>
  import { defineProps, withDefaults, ref, computed, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import RiskInventory from '@/views/saca/task/components/TOPRisk/index.vue';
  import { cloneDeep } from 'lodash-es';

  const { t } = useI18n();

  interface Props {
    modelValue?: boolean;
    /** 是否多选 */
    multiple?: boolean;
    disabledDefault?: boolean;
    businessDomain?: string;
    /** 默认选中的行key */
    defaultSelectedKeys?: string[] | string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
    multiple: false,
    disabledDefault: false,
    businessDomain: '',
    defaultSelectedKeys: () => [],
  });

  const selectData = ref([]);

  // 列表页面公共参数、方法

  const emit = defineEmits(['update:modelValue', 'change', 'update:user']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: (value) => {
      emit('update:modelValue', value);
    },
  });

  const cancel = () => {
    emit('change', '');
    emit('update:user', []);
    modalVisible.value = false;
  };

  const handleOk = () => {
    if (selectData.value) {
      emit('change', cloneDeep(selectData.value));
      emit('update:user', cloneDeep(selectData.value));
    }
    modalVisible.value = false;
  };

  const rowDbClick = async (data) => {
    await nextTick();
    emit('change', data);
    emit('update:user', data);
    modalVisible.value = false;
  };
</script>

<style lang="less">
  .top-risk-modal {
    top: 50px;
  }
</style>
