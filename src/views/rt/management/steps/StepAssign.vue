<!-- 整改分配 -->
<template>
  <div class="rt-step-measure">
    <a-form ref="formRef" :model="stepData" layout="vertical" :disabled="disabled">
      <CsCard :title="t('main.rt.分配信息')">
        <a-row :gutter="32">
          <CsFormItem
            :span="3"
            :label="t('main.rt.计划制定方式')"
            prop="planType"
            v-model="planTypeValue"
            form-type="select"
            :options="planTypeOptions"
            required
            :disabled-item="disabled"
          />
          <CsFormItem
            :span="3"
            :label="t('main.rt.承诺关闭时间')"
            prop="promiseCloseTime"
            v-model="stepData.promiseCloseTime"
            :start-date="expectCloseTime?.toISOString() ?? undefined"
            form-type="datePicker"
            required
            :disabled-item="disabled"
          />
          <CsFormItem
            :span="3"
            :label="t('main.index.币种')"
            v-model="stepData.currency"
            prop="currency"
            form-type="select"
            code="currency"
            :disabled-item="disabled"
          />
          <CsFormItem
            v-if="hasCurrency"
            :span="3"
            :label="t('main.rt.风险涉及金额（万元）')"
            prop="flawMoneyInvolved"
            v-model="stepData.flawMoneyInvolved"
            form-type="input"
            required
            :rules="priceRules"
            :disabled-item="disabled"
          />
          <template v-if="showFollowUpFields">
            <a-col class="gutter-row" :span="8">
              <a-form-item :label="t('main.rt.跟进人')" :name="['followUp']" required>
                <PersonSelect :name="followUpName" @update:user="handleFollowUpChange" :disabled="disabled" />
              </a-form-item>
            </a-col>
            <CsFormItem
              :span="3"
              :label="t('main.rt.跟进人部门')"
              prop="followUpDepartment"
              v-model="stepData.followUpDepartment"
              form-type="input"
              :disabled-item="true"
            />
          </template>
        </a-row>
      </CsCard>

      <RtUploadFile :title="t('main.rt.附件信息')" v-model="stepData.baseFiles" :disabled="disabled" stage="整改分配" />

      <OperationRecords :operation-records="stepData.operationRecords ?? []" />
    </a-form>
  </div>
</template>

<script lang="ts" setup>
  import dayjs from 'dayjs';
  import { computed, onBeforeUnmount, onMounted, provide, ref, nextTick, watch } from 'vue';
  import type { WritableComputedRef } from 'vue';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import { useStepForm } from './useStepForm';
  import { useI18n } from '@/hooks/web/useI18n';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import OperationRecords from '@/views/rt/management/components/OperationRecords.vue';
  import PersonSelect from '@/views/components/personSelect/index.vue';
  import { getUserList } from '@/api/common/api';
  import { checkNumberFixed6 } from '@/utils/form-validate';

  const { t } = useI18n();

  interface OperationRecord {
    id: number;
    stage: string;
    operator: string;
    department: string;
    action: string;
    time: string;
  }

  interface AttachmentRecord {
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: string;
    sysOrgCode?: string;
    delFlag?: number;
    id?: number;
    fileSize?: string;
    attachmentId: string;
    attachmentName: string;
    uploadDepartment?: string;
    owner?: string;
    ownerType?: string;
    stage?: string;
  }

  interface AssignStepForm {
    planType: number;
    promiseCloseTime: string;
    expectCloseTime: string;
    currency: string;
    flawMoneyInvolved: string;
    followUp: string;
    followUpName?: string; // 接口可能返回的跟进人姓名
    followUpDepartment: string;
    baseFiles: AttachmentRecord[];
    operationRecords: OperationRecord[];
  }

  // 计划制定方式选项
  const planTypeOptions = [
    { text: t('main.rt.本人制定本人执行'), value: '1' },
    { text: t('main.rt.本人制定他人执行'), value: '2' },
  ];

  const { stepData: rawStepData, disabled, registerValidator, unregisterValidator } = useStepForm('assign');
  const stepData = rawStepData as unknown as WritableComputedRef<AssignStepForm>;

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);

  // 计划制定方式显示值（数字转字符串）
  const planTypeValue = computed({
    get: () => {
      const value = stepData.value.planType;
      return value !== undefined && value !== null ? String(value) : undefined;
    },
    set: (val) => {
      // 将字符串转换为数字
      if (val === undefined || val === null || val === '') {
        stepData.value.planType = undefined as any;
      } else {
        const numValue = Number(val);
        stepData.value.planType = Number.isNaN(numValue) ? (undefined as any) : numValue;
      }
    },
  });

  // 是否显示跟进人相关字段（当计划制定方式为"本人制定，他人执行"时显示）
  const showFollowUpFields = computed(() => {
    return stepData.value.planType === 2;
  });

  // 大于期望时间
  const expectCloseTime = computed(() => {
    if (!stepData.value.expectCloseTime) return undefined;
    return dayjs(stepData.value.expectCloseTime).toDate();
  });

  // 是否显示风险涉及金额字段（当币种有值时显示）
  const hasCurrency = computed(() => {
    if (!stepData.value.currency) {
      stepData.value.flawMoneyInvolved = '';
    }
    return !!stepData.value.currency;
  });

  // 跟进人姓名
  const followUpName = ref<string>('');

  // 监听跟进人数据变化，初始化显示值
  watch(
    () => stepData.value.followUp,
    async (newVal) => {
      if (newVal && !followUpName.value) {
        // 如果接口返回了 followUpName，直接使用
        if (stepData.value.followUpName) {
          followUpName.value = stepData.value.followUpName;
        } else {
          // 如果没有姓名，根据账号查询用户信息
          try {
            const res = await getUserList({ username: newVal, pageNo: 1, pageSize: 1 });
            if (res && res.records && res.records.length > 0) {
              const user = res.records[0];
              followUpName.value = user.realname || '';
              // 如果接口没有返回部门信息，也从查询结果中获取
              if (!stepData.value.followUpDepartment && user.orgCodeTxt) {
                stepData.value.followUpDepartment = user.orgCodeTxt;
              }
            }
          } catch (error) {
            // 查询失败时，保持姓名为空
          }
        }
      } else if (!newVal) {
        // 如果 followUp 被清空，也清空姓名
        followUpName.value = '';
      }
    },
    { immediate: true }
  );

  // 处理跟进人变更
  const handleFollowUpChange = async (user: any) => {
    stepData.value.followUp = user.username;
    followUpName.value = user.realname;
    // 回显跟进人部门
    stepData.value.followUpDepartment = user.orgCodeTxt || '';
    await nextTick();
    if (formRef.value && formRef.value.clearValidate) {
      formRef.value.clearValidate(['followUp']);
    }
  };

  const formRef = ref();
  provide('ruleFormRef', formRef);
  provide('disabled', disabled);

  const ensureDefaults = () => {
    const current = stepData.value || ({} as Partial<AssignStepForm>);
    if (current.planType === undefined) {
      stepData.value.planType = undefined as any;
    }
    if (current.promiseCloseTime === undefined) {
      stepData.value.promiseCloseTime = '';
    }
    if (current.expectCloseTime === undefined) {
      stepData.value.expectCloseTime = '';
    }
    if (current.currency === undefined) {
      stepData.value.currency = '';
    }
    if (current.flawMoneyInvolved === undefined) {
      stepData.value.flawMoneyInvolved = '';
    }
    if (current.followUp === undefined) {
      stepData.value.followUp = '';
    }
    if (current.followUpDepartment === undefined) {
      stepData.value.followUpDepartment = '';
    }

    if (!Array.isArray(current.baseFiles)) {
      stepData.value.baseFiles = [];
    }
    if (!Array.isArray(current.operationRecords)) {
      stepData.value.operationRecords = [];
    }
  };

  ensureDefaults();

  onMounted(() => {
    registerValidator?.('assign', async () => {
      if (!formRef.value) return true;
      await formRef.value.validate();
      return true;
    });
  });

  onBeforeUnmount(() => {
    unregisterValidator?.('assign');
  });
</script>

<style scoped lang="less">
  .rt-step-measure {
    min-height: 320px;
  }
</style>
