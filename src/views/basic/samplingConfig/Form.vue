<!-- 抽样方案配置表单 -->
<template>
  <a-layout class="sampling-configform p-[16px]" :key="id">
    <a-layout-content class="mh-[280px] m-0">
      <CsCard :title="t('main.index.方案配置')">
        <div class="product-release-base-info-form">
          <a-form ref="formRef" :model="formState" layout="vertical" :wrapper-col="{ span: 24 }">
            <a-row :gutter="32">
              <a-col :span="8">
                <a-form-item :label="t('main.index.抽样方案编码')" required>
                  <div v-if="pageType === 'add'" style="color: rgba(0, 0, 0, 0.25); font-size: 14px">
                    {{ t('main.index.系统自动生成') }}
                  </div>
                  <a-input v-else :span="3" v-model:value="formState.schemeCode" required disabled />
                </a-form-item>
              </a-col>
              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.抽样方案名称')"
                v-model="formState.schemeName"
                form-type="input"
                prop="schemeName"
                :rules="schemeNameRules"
                :maxlength="50"
                required
                :disabled-item="disabled"
              />

              <CsFormItem
                :span="3"
                :label="t('main.index.发生频率')"
                v-model="formState.controlFrequency"
                prop="controlFrequency"
                form-type="select"
                code="sampling_control_frequency"
                required
                :disabled-item="disabled"
              />
              <CsFormItem
                :span="3"
                :label="t('main.index.假设样本数量')"
                v-model="formState.assumedSampleCount"
                prop="assumedSampleCount"
                form-type="select"
                code="assumed_sample_count"
                required
                :disabled-item="disabled"
                @change="(value: any) => (formState.sampleCount = value ? String(value) : '')"
              />
              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.抽样样本数量')"
                v-model="formState.sampleCount"
                prop="sampleCount"
                form-type="input"
                required
                :disabled-item="disabled"
                :rules="sampleCountRules"
              />

              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.币种')"
                v-model="formState.currency"
                prop="currency"
                form-type="select"
                code="currency"
                :disabled-item="disabled"
              />

              <a-col :span="8">
                <a-form-item class="form-item-h0">
                  <!--:label="t('main.index.金额区间')"-->
                  <template #label>
                    <span v-if="!!formState.currency && !disabled" style="color: #f56c6c; margin-right: 5px">*</span>
                    {{ t('main.index.金额区间') }}
                  </template>
                  <div v-if="!!formState.currency" style="display: flex; width: 97%">
                    <span v-if="disabled || !formState.currency">{{ formState.minAmount }}</span>
                    <CsFormItem
                      v-else
                      :span="2"
                      v-model="formState.minAmount"
                      prop="minAmount"
                      form-type="input"
                      :maxlength="15"
                      :rules="priceRules2"
                      :required="!!formState.currency"
                      :disabled-item="disabled || !formState.currency"
                      :placeholder="t('main.index.请输入最小金额')"
                    />
                    <span v-if="!!formState.currency" style="margin: 0 5px">-</span>
                    <span v-if="disabled || !formState.currency">{{ formState.maxAmount }}</span>
                    <CsFormItem
                      v-else
                      :span="2"
                      v-model="formState.maxAmount"
                      prop="maxAmount"
                      form-type="input"
                      :disabled-item="disabled || !formState.currency"
                      :maxlength="15"
                      :rules="priceRules"
                      :required="!!formState.currency"
                      :placeholder="t('main.index.请输入最大金额')"
                    />
                  </div>
                </a-form-item>
              </a-col>

              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.创建人')"
                v-model="formState.createBy_dictText"
                prop="createBy_dictText"
                form-type="input"
                disabled-item
              />
              <CsFormItem
                :span="3"
                :rows="1"
                :label="t('main.index.创建人部门')"
                v-model="formState.sysOrgCode_dictText"
                prop="sysOrgCode_dictText"
                form-type="input"
                disabled-item
              />
              <!--<CsFormItem-->
              <!--  :span="3"-->
              <!--  :rows="1"-->
              <!--  :label="t('main.index.创建时间')"-->
              <!--  v-model="formState.createTime"-->
              <!--  prop="createTime"-->
              <!--  form-type="input"-->
              <!--  disabled-item-->
              <!--/>-->
              <CsFormItem :span="3" :rows="1" :label="t('main.index.状态')" :model-value="stateText" prop="status" form-type="input" disabled-item />
            </a-row>
          </a-form>
        </div>
      </CsCard>
      <div class="form-footer">
        <a-button type="primary" @click="handleSave" v-if="pageType !== 'detail'">{{ t('sys.btn.保存') }}</a-button>
        <a-button @click="handleCancel">{{ pageType === 'detail' ? t('sys.btn.关闭') : t('sys.btn.取消') }}</a-button>
      </div>
    </a-layout-content>
  </a-layout>
</template>

<script lang="ts" name="SamplingForm" setup>
  import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import { addSampling, updateSampling, getSamplingDetail } from './api';
  import { SamplingFormData } from './type';
  import { useUserStoreWithOut } from '@/store/modules/user';
  import { Form, message, Modal } from 'ant-design-vue';
  import CsCard from '@/components/CsCard/index.vue';
  import { provide } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import type { RuleObject } from 'ant-design-vue/es/form/interface';

  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { getStateText } from './enum';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import microHelper from '@/utils/microHelper';
  import { router } from '@/router';
  import microConfirm from '@/utils/microConfirm';

  const formRef = ref<typeof Form>();
  provide('formRef', formRef);

  const { t } = useI18n();

  const route = useRoute();
  const userStore = useUserStoreWithOut();
  const pageType = route.params.type as string;
  const pageId = route.params.id;
  const id = pageId ?? 'new';
  const disabled = computed(() => {
    return pageType === 'detail' ? true : false;
  });

  const formState = ref<SamplingFormData>({
    id: 0,
    schemeCode: '',
    schemeName: '',
    controlFrequency: '',
    assumedSampleCount: '',
    sampleCount: '',
    currency: '',
    maxAmount: '',
    minAmount: '',
    createBy: '',
    sysOrgCode: '',
    createTime: '',
    status: '',
    timestamp: '',
    createBy_dictText: '',
    sysOrgCode_dictText: '',
  });

  const stateText = computed(() => {
    const status = formState.value.status || '1';
    return getStateText(Number(status));
  });

  const numberFixed2Validator: RuleObject['validator'] = (_rule, value) =>
    new Promise<void>((resolve, reject) => {
      checkNumberFixed6(_rule, (value as string) ?? '', (error?: Error) => {
        if (error) {
          reject(new Error(t('sys.validator.请输入正确金额，最多保留六位小数')));
        } else {
          resolve();
        }
      });
    });

  const compareSizes: RuleObject['validator'] = (_rule, value) => {
    const stringValue = typeof value === 'string' ? value : '';
    if (stringValue.trim() !== '' && formState.value.minAmount && formState.value.minAmount.trim() !== '') {
      const maxAmount = parseFloat(stringValue);
      const minAmount = parseFloat(formState.value.minAmount);

      if (!Number.isNaN(maxAmount) && !Number.isNaN(minAmount) && minAmount > maxAmount) {
        return Promise.reject(new Error(t('main.index.最大金额不能小于最小金额')));
      }
    }
    return Promise.resolve();
  };

  // 价格验证规则
  const priceRules = computed<RuleObject[]>(() => [
    {
      validator: numberFixed2Validator,
      trigger: 'blur',
    },
    {
      validator: compareSizes,
      trigger: 'blur',
    },
  ]);

  const priceRules2 = computed<RuleObject[]>(() => [
    {
      validator: numberFixed2Validator,
      trigger: 'blur',
    },
  ]);

  watch(
    () => formState.value.controlFrequency,
    () => {
      if (formState.value.controlFrequency && formRef.value) {
        formRef.value.clearValidate(['controlFrequency']);
      }
    },
    { deep: true }
  );

  watch(
    () => formState.value.assumedSampleCount,
    () => {
      if (formState.value.assumedSampleCount && formRef.value) {
        formRef.value.clearValidate(['assumedSampleCount']);
      }
    },
    { deep: true }
  );

  watch(
    () => formState.value.sampleCount,
    () => {
      if (formState.value.sampleCount && formRef.value) {
        formRef.value.clearValidate(['sampleCount']);
      }
    },
    { deep: true }
  );

  watch(
    () => formState.value.currency,
    (value) => {
      if (!value) {
        formState.value.minAmount = '';
        formState.value.maxAmount = '';
      }
    },
    { deep: true }
  );

  const sampleCountRules = computed<RuleObject[]>(() => [
    {
      validator: (_rule, value) => {
        const stringValue = typeof value === 'string' ? value : '';
        if (stringValue && !/^\d+$/.test(stringValue)) {
          return Promise.reject(new Error(t('sys.validator.请输入整数')));
        }
        return Promise.resolve();
      },
      trigger: 'blur',
    },
  ]);

  const schemeNameRules = computed<RuleObject[]>(() => [
    {
      validator: (_rule, value) => {
        const stringValue = typeof value === 'string' ? value : '';
        if (stringValue && stringValue.length > 49) {
          return Promise.reject(new Error(t('main.index.字符长度不能超过50个字符')));
        }
        return Promise.resolve();
      },
      trigger: 'blur',
    },
  ]);

  // 初始化时获取登录用户信息
  onMounted(() => {
    if (pageType === 'add') {
      const userInfo = userStore.getUserInfo;
      if (userInfo) {
        // 正确的变量名
        formState.value.createBy_dictText = userInfo.realname || userInfo.username || '';
        formState.value.sysOrgCode_dictText = userInfo.orgCodeDictText || userInfo.orgCode || '';
        // 填充状态 - 默认启用
        formState.value.status = '1';
      }
    }
    if ((pageType === 'detail' || pageType === 'edit') && pageId) {
      getSamplingDetail({ id: pageId }).then((res) => {
        if (res) {
          Object.assign(formState.value, res);
        }
      });
    }
  });

  const handleSave = async () => {
    try {
      if (formRef.value) {
        const fieldsToValidate = Object.keys(formState.value).filter((key) => key !== 'schemeCode');
        await formRef.value.validateFields(fieldsToValidate);
      }
    } catch (error) {
      return;
    }

    // 使用通用的保存确认方法
    const isSave = await microConfirm.confirmSave();
    if (!isSave) return;

    if (pageType === 'add') {
      try {
        await addSampling(formState.value);
        message.success(t('main.index.保存成功'));
        microHelper.closeCurrent({ name: 'Sampling' });
        await microHelper.reloadPage('Sampling');
      } catch (error) {
        // message.error(t('main.index.保存失败'));
      }
    } else {
      try {
        await updateSampling(formState.value);
        // message.success(t('main.index.保存成功'));
        microHelper.closeCurrent({ name: 'Sampling' });
        await microHelper.reloadPage('Sampling');
      } catch (error) {
        // message.error(t('main.index.保存失败'));
      }
    }
  };

  const handleCancel = async () => {
    if (pageType === 'detail') {
      await microHelper.closeAndPush({ name: 'Sampling' });
    } else {
      await microConfirm.confirmClose(true, { name: 'Sampling' });
    }
  };
</script>

<style lang="less">
  .sampling-configform {
    .form-item-h0 {
      margin-bottom: 0 !important;
    }
  }
</style>
