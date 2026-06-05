<!-- KCP风险信息 -->
<template>
  <a-layout class="company-cancellation-form">
    <a-spin tip="Loading..." :spinning="false">
      <a-layout-content>
        <CsCard :title="t(`main.index.${props.itemTitle}`)">
          <div class="product-release-base-info-form">
            <a-form ref="formRef" :model="props.formState" layout="vertical" :wrapper-col="{ span: 24 }">
              <a-row :gutter="32" style="margin-bottom: 16px" v-if="!disabled">
                <a-col :span="12" :offset="6">
                  <a-button type="dashed" style="width: 100%" @click="add"><PlusOutlined />{{ t('main.index.添加风险') }}</a-button>
                </a-col>
              </a-row>

              <a-form-item
                v-if="props.formState.riskList?.length === 0"
                name="riskList"
                :rules="[{ required: true, message: t('main.index.请添加风险'), trigger: 'change' }]"
                class="form-item-h0"
              />

              <template v-for="(item, index) in props.formState.riskList">
                <cs-card :title="`${t('main.index.风险点')}${props.formState.riskList.length - index}`" show-extra>
                  <template #extra>
                    <a-button
                      v-if="!disabled && index != props.formState.riskList.length - 1"
                      size="small"
                      type="primary"
                      danger
                      @click.stop="del(item, index)"
                      >{{ t('sys.btn.删除') }}</a-button
                    >
                  </template>
                  <a-row :gutter="32">
                    <!-- 风险点名称 -->
                    <a-col class="gutter-row" :span="8">
                      <a-form-item
                        :label="t('main.index.风险点名称')"
                        :name="['riskList', index, 'id']"
                        :rules="[{ required: true, message: t('main.index.请选择'), trigger: 'change' }]"
                      >
                        <TopRisk
                          v-model="item.id"
                          :name="item.level4Name"
                          :default-selected-keys="props.formState.riskList.map((v) => v.id)"
                          @update:data="(data) => getTopRisk(data, index)"
                          :disabled-default="true"
                          :disabled="disabled"
                          @update:modelValue="clearValidate(['riskList', index, 'id'])"
                        />
                      </a-form-item>
                    </a-col>

                    <!-- 风险层级 -->
                    <a-col class="gutter-row" :span="8">
                      <a-form-item :label="t('main.index.风险层级')">
                        <a-input :value="item.levelText || item.level4Name ? 'L4' : ''" :placeholder="t('main.index.请输入')" disabled />
                      </a-form-item>
                    </a-col>

                    <!-- 风险编号 -->
                    <a-col class="gutter-row" :span="8">
                      <a-form-item :label="t('main.index.风险编号')">
                        <a-input v-model:value="item.level4Code" :placeholder="t('main.index.请输入')" disabled />
                      </a-form-item>
                    </a-col>

                    <!-- 风险主体 -->
                    <a-col class="gutter-row" :span="8">
                      <a-form-item :label="t('main.index.风险主体')">
                        <a-input v-model:value="item.mainBodyText" :placeholder="t('main.index.请输入')" disabled />
                      </a-form-item>
                    </a-col>

                    <!-- 风险描述 -->
                    <a-col class="gutter-row" :span="24">
                      <a-form-item :label="t('main.index.风险描述')">
                        <a-textarea v-model:value="item.description" :placeholder="t('main.index.请输入')" :rows="4" disabled />
                      </a-form-item>
                    </a-col>
                  </a-row>
                </cs-card>
              </template>
            </a-form>
          </div>
        </CsCard>
      </a-layout-content>
    </a-spin>
  </a-layout>
</template>

<script lang="ts" name="KCPRiskInfo" setup>
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import { KcpFormData, RiskItem } from '../type';
  import { ref, onMounted, watch, reactive, nextTick, provide } from 'vue';
  import { getRiskInfo } from '../api';
  import { Form, message } from 'ant-design-vue';
  import CsCard from '@/components/CsCard/index.vue';
  import microConfirm from '@/utils/microConfirm';
  import TopRisk from '@/views/components/topRisk/index.vue';

  const { t } = useI18n();
  const props = defineProps<{
    disabled: boolean;
    itemTitle: string;
    formState: KcpFormData;
  }>();

  // 表单引用
  const formRef = ref<typeof Form>();
  provide('ruleFormRef', formRef);

  // 字段错误信息
  const fieldErrors = reactive<Record<string, string>>({
    riskId: '',
  });

  // 风险点列表数据
  const riskOptions = ref<any[]>([]);

  // 验证规则配置
  const validationRules = {
    riskId: {
      required: true,
      message: t('main.index.风险点名称') + t('sys.form.不能为空'),
      validator: (value: any) => !!value,
    },
  };

  // 验证单个字段
  const validateField = (field: keyof typeof fieldErrors) => {
    const rule = validationRules[field];
    if (!rule) return true;

    const value = props.formState[field];
    if (rule.required && !rule.validator(value)) {
      fieldErrors[field] = rule.message;
      return false;
    }

    fieldErrors[field] = '';
    return true;
  };

  // 清除字段错误
  const clearFieldError = (field: keyof typeof fieldErrors) => {
    fieldErrors[field] = '';
  };

  // 验证所有字段
  const validateAllFields = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    Object.keys(fieldErrors).forEach((field) => {
      const valid = validateField(field as keyof typeof fieldErrors);
      if (!valid) {
        const fieldName = field as keyof typeof fieldErrors;
        const errorMsg = fieldErrors[fieldName];
        if (errorMsg) {
          errors.push(errorMsg);
        }
      }
    });

    return { isValid: errors.length === 0, errors };
  };

  // 获取风险点列表
  // const loadRiskList = async () => {
  //   try {
  //     const res = await getRiskInfo();
  //     if (res && Array.isArray(res)) {
  //       // 接口直接返回数组，将返回的数据转换为下拉选项格式
  //       riskOptions.value = res.map((item: any) => ({
  //         text: item.riskPointName,
  //         value: item.riskId,
  //         data: item,
  //       }));
  //     }
  //   } catch (error) {
  //     message.error(t('main.rt.获取风险点列表失败'));
  //     riskOptions.value = [];
  //   }
  // };

  // 关联
  const add = async () => {
    const newItem: RiskItem = {
      description: '',
      id: '',
      level3Code: '',
      level4Code: '',
      level4Name: '',
      levelText: '',
      mainBody: '',
      mainBodyText: '',
      mainBodyType: '',
    };
    props.formState.riskList.unshift(newItem);
  };

  const getTopRisk = async (data, index: number) => {
    if (data) {
      props.formState.riskList[index].level4Code = data.level4Code;
      props.formState.riskList[index].mainBodyText = data.mainBodyText;
      props.formState.riskList[index].level4Name = data.level4Name;
      props.formState.riskList[index].description = data.description;
      props.formState.riskList[index].id = data.id;
    }
  };

  // 删除
  const del = async (record: any, index: number) => {
    const isDel = await microConfirm.confirmDelete();
    if (!isDel) return;
    props.formState.riskList.splice(index, 1);

    // props.modelValue.rtMasterFromOtherAddParams.splice(index, 1);
    // hasDefect.value = props.modelValue.rtMasterFromOtherAddParams && props.modelValue.rtMasterFromOtherAddParams.length > 0 ? '1' : '2';
    // await clearValidate();
  };

  const clearValidate = async (fieldName) => {
    await nextTick();
    await formRef?.value?.clearValidate([fieldName]);
  };

  const validateForm = async () => {
    const valid = formRef?.value?.validate();
    if (valid) {
      await scrollToFirstError();
    }
    return valid;
  };

  const scrollToFirstError = async () => {
    await nextTick();
    await new Promise((r) => setTimeout(r, 30));
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error');
    if (errorElements.length > 0) {
      errorElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // 监听风险点选择变化，自动填充风险层级和风险描述
  // watch(
  //   () => props.formState.riskId,
  //   (newRiskId) => {
  //     if (newRiskId) {
  //       const selectedRisk = riskOptions.value.find((item) => item.value === newRiskId);
  //       if (selectedRisk) {
  //         props.formState.riskLevel = selectedRisk.data?.riskLevel || '';
  //         props.formState.riskDescription = selectedRisk.data?.riskDescription || '';
  //         props.formState.riskPointCode = selectedRisk.data?.riskPointCode || '';
  //       }
  //     }
  //   }
  // );

  // 组件挂载时加载风险点列表
  // onMounted(() => {
  //   loadRiskList();
  // });

  // 暴露验证方法
  defineExpose({
    validate: async () => {
      await validateForm();
    },
  });
</script>

<style scoped lang="less">
  .error-text {
    color: #ff4d4f;
    font-size: 12px;
    margin-top: 4px;
    line-height: 1.5;
  }

  :deep(.ant-form-item-has-error .ant-select-selector) {
    border-color: #ff4d4f !important;
  }

  :deep(.ant-form-item-has-error .ant-select-selector:focus) {
    border-color: #ff4d4f !important;
    box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.2) !important;
  }
  .form-item-h0 {
    margin-bottom: 0;
    :deep(.ant-form-item) {
      margin-bottom: 0;
    }

    :deep(.ant-form-item-control-input) {
      min-height: 0 !important;
    }
  }
</style>
