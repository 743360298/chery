<template>
  <a-modal
    v-model:open="modalVisible"
    :title="t('main.rectification.转交任务')"
    width="500px"
    wrap-class-name=""
    @cancel="cancel"
    @ok="handleOk"
    :mask-closable="false"
  >
    <a-spin tip="Loading..." :spinning="loading">
      <a-form ref="ruleFormRef" :model="formState" name="basic" layout="vertical" autocomplete="off" class="DeliverTo-modal">
        <a-row :gutter="20" style="padding: 20px 10px">
          <a-col class="gutter-row" :span="24">
            <a-form-item
              :label="t('main.rectification.接收人')"
              name="deliverToName"
              :rules="[{ required: true, message: t('sys.form.请选择'), trigger: 'change' }]"
            >
              <PersonSelect
                :model-value="formState.deliverTo"
                :name="formState.deliverToName"
                @update:user="
                  (user) => {
                    ((formState.deliverTo = user.username), (formState.deliverToName = user.realname)), clearValidate('deliverToName');
                  }
                "
              />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-spin>
  </a-modal>
</template>

<script lang="ts" setup>
  import { ref, computed, provide, nextTick } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import { Form, message } from 'ant-design-vue';
  import { deliverTo } from '@/views/rectification/management/api';
  const { t } = useI18n();

  interface Props {
    modelValue?: boolean;
    ids: any[];
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: false,
  });

  const loading = ref(false);

  const ruleFormRef = ref<typeof Form>();
  provide('ruleFormRef', ruleFormRef);

  const formState = ref({
    deliverTo: '',
    deliverToName: '',
    id: [],
  });

  const emit = defineEmits(['update:modelValue', 'change']);

  const modalVisible = computed({
    get: () => props.modelValue,
    set: (value) => {
      emit('update:modelValue', value);
    },
  });

  const cancel = () => {
    modalVisible.value = false;
  };

  const handleOk = async () => {
    const valid = await ruleFormRef?.value?.validate();
    if (!valid) return;
    const params = {
      ids: props.ids,
      deliverTo: formState.value.deliverTo,
    };
    await deliverTo(params);
    message.success(t('main.rectification.转交成功'));
    emit('change');
    modalVisible.value = false;
  };

  const clearValidate = async (key) => {
    await nextTick();
    await ruleFormRef.value?.clearValidate([key]);
  };
</script>

<style lang="less">
  .DeliverTo-modal {
    .ant-row {
      margin-left: 0 !important;
      margin-right: 0 !important;
    }
  }
</style>
