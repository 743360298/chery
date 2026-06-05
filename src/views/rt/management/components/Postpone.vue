<template>
  <a-layout class="company-cancellation-form p-[16px]" :key="currentRtId">
    <a-layout-content class="p-[10px] mh-[280px] m-0">
      <a-form ref="formRef" :model="stepData" name="basic" layout="vertical" autocomplete="off">
        <CsCard :title="t('main.rt.基本信息')">
          <a-row :gutter="32">
            <CsFormItem :span="3" :label="t('main.rt.缺陷编码')" prop="coding" v-model="stepData.coding" required :disabled-item="true" />
            <CsFormItem :span="3" :label="t('main.rt.缺陷名称')" prop="name" v-model="stepData.name" required :disabled-item="true" />
            <CsFormItem :span="3" :label="t('main.rt.大区/地区部')" prop="regionName" v-model="stepData.regionName" required :disabled-item="true" />
            <a-col class="gutter-row" :span="8">
              <a-form-item :label="t('main.rt.子公司名称')" :name="['companyName']" :rules="[{ message: t('sys.form.请选择'), trigger: 'change' }]">
                <a-input :value="stepData.companyName" disabled readonly :placeholder="t('main.index.请选择')" />
              </a-form-item>
            </a-col>

            <a-col class="gutter-row" :span="8">
              <a-form-item
                :label="t('main.rt.作战单元')"
                :name="['unitName']"
                :rules="[{ required: false, message: t('sys.form.请选择'), trigger: 'change' }]"
              >
                <a-input :value="stepData.unitName" disabled readonly :placeholder="t('main.index.请选择')" />
              </a-form-item>
            </a-col>
            <CsFormItem
              check
              :span="3"
              :label="t('main.rt.业务领域')"
              prop="businessDomain"
              v-model="stepData.businessDomain"
              form-type="select"
              code="business_domain"
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.流程名称')"
              prop="processName"
              v-model="stepData.processName"
              form-type="input"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.缺陷来源')"
              prop="flawSource"
              v-model="stepData.flawSource"
              code="defect_source"
              form-type="select"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.缺陷类型')"
              prop="flawType"
              v-model="stepData.flawType"
              form-type="select"
              code="defect_type"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.缺陷等级')"
              prop="flawLevel"
              v-model="stepData.flawLevel"
              form-type="select"
              code="defect_level"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.期望关闭日期')"
              prop="expectCloseTime"
              v-model="stepData.expectCloseTime"
              form-type="datePicker"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.承诺关闭日期')"
              prop="promiseCloseTime"
              v-model="stepData.promiseCloseTime"
              form-type="datePicker"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.计划制定方式')"
              prop="planType"
              v-model="planTypeDisplay"
              form-type="input"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.跟进人')"
              prop="followUp"
              v-model="stepData.followUpName"
              form-type="input"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="3"
              :label="t('main.rt.跟进人部门')"
              prop="followUpDepartment"
              v-model="stepData.followUpDepartment"
              form-type="input"
              required
              :disabled-item="true"
            />
            <CsFormItem
              :span="1"
              :label="t('main.rt.缺陷描述')"
              prop="flawDescribe"
              v-model="stepData.flawDescribe"
              form-type="textarea"
              required
              :disabled-item="true"
            />
          </a-row>
        </CsCard>

        <CsCard :title="t('main.rt.延期信息')">
          <div class="postpone-records">
            <!-- 显示已有的延期记录（保存后不可编辑） -->
            <template v-for="(postpone, index) in postponesList" :key="postpone.id || `saved-${index}`">
              <a-card class="postpone-record-item" :bordered="false">
                <template #title>
                  <div class="postpone-record-title">
                    <span class="postpone-record-index">{{ index + 1 }}</span>
                  </div>
                </template>
                <a-row :gutter="32">
                  <CsFormItem
                    :span="4"
                    :label="t('main.rt.延期关闭时间')"
                    :modelValue="(postpone as any).postponeCloseTime"
                    form-type="datePicker"
                    :disabled-item="true"
                  />
                  <CsFormItem
                    :span="1"
                    :label="t('main.rt.延期说明')"
                    :modelValue="(postpone as any).postponeMsg"
                    :maxRows="5"
                    form-type="textarea"
                    :disabled-item="true"
                  />
                </a-row>
              </a-card>
            </template>

            <!-- 新增的空白输入框（可编辑，除非页面处于只读模式） -->
            <a-card v-if="postponesList.length < 2" class="postpone-record-item" :bordered="false">
              <template #title>
                <div class="postpone-record-title">
                  <span class="postpone-record-index">{{ postponesList.length + 1 }}</span>
                </div>
              </template>
              <a-row :gutter="32">
                <!--<CsFormItem-->
                <!--  :span="4"-->
                <!--  :label="t('main.rt.延期关闭时间')"-->
                <!--  v-model="stepData.postponeCloseTime"-->
                <!--  form-type="datePicker"-->
                <!--  prop="postponeCloseTime"-->
                <!--  required-->
                <!--  :start-date="MaxExpectCloseTime"-->
                <!--/>-->
                <!--<CsFormItem :span="1" :label="t('main.rt.延期说明')" :maxRows="5" v-model="stepData.postponeMsg" form-type="textarea" prop="postponeMsg" required />-->
                <a-col>
                  <a-form-item
                    :label="t('main.rt.延期关闭时间')"
                    name="postponeCloseTime"
                    :rules="[{ required: !disabled, message: `${t('main.rt.延期关闭时间')}${t('sys.form.不能为空')}`, trigger: 'change' }]"
                  >
                    <a-date-picker
                      v-model:value="stepData.postponeCloseTime"
                      :disabled="disabled"
                      format="YYYY-MM-DD"
                      value-format="YYYY-MM-DD"
                      style="width: 200px"
                    />
                  </a-form-item>
                </a-col>
                <a-col>
                  <a-form-item
                    :label="t('main.rt.延期说明')"
                    name="postponeMsg"
                    :rules="[{ required: !disabled, message: `${t('main.rt.延期说明')}${t('sys.form.不能为空')}`, trigger: 'change' }]"
                  >
                    <a-textarea :rows="5" v-model:value="stepData.postponeMsg" :disabled="disabled" />
                  </a-form-item>
                </a-col>
              </a-row>
            </a-card>
          </div>
        </CsCard>
        <!-- 附件信息在只读模式下也显示，但设置为禁用状态 -->
        <RtUploadFile :title="t('main.rt.附件信息')" :limit="999" v-model="stepData.baseFiles" :disabled="postponesList.length >= 2" />
      </a-form>

      <div class="form-footer">
        <a-button v-if="postponesList.length < 2" type="primary" v-has="'cssz:rt_manage:submit'" @click="handleSubmit">{{
          t('sys.btn.提交')
        }}</a-button>
        <a-button @click="handleCancel">{{ t('sys.btn.关闭') }}</a-button>
      </div>
    </a-layout-content>
  </a-layout>
</template>
<script setup name="Postpone" lang="ts">
  import { ref, onMounted, computed, provide, nextTick } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import RtUploadFile from '@/views/rt/management/components/RtUploadFile.vue';
  import { getPostponeDetail, rectifyPostponeSubmit } from '@/views/rt/management/api';
  import { useI18n } from '@/hooks/web/useI18n';
  import { useMessage } from '@/hooks/web/useMessage';
  import microHelper from '@/utils/microHelper';
  import microConfirm from '@/utils/microConfirm';
  import dayjs from 'dayjs';
  import { Form } from 'ant-design-vue';

  const formRef = ref<typeof Form>();

  provide('ruleFormRef', formRef);

  const { t } = useI18n();
  const { createMessage } = useMessage();
  const route = useRoute();
  const router = useRouter();

  const props = defineProps({
    id: {
      type: String,
      default: '',
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  });

  const currentRtId = ref(props.id || (route.query.id as string));

  const isPageDisabled = ref(false);
  // 计算是否处于只读模式
  // 结合组件props中的disabled属性和路由参数中的readOnly参数
  // const isPageDisabled = computed(() => {
  //   // 从路由参数获取readOnly参数，如果为'true'则为只读模式
  //   const readOnlyFromRoute = route.query.readOnly === 'true';
  //   // 组件props中的disabled属性优先级高
  //   return props.disabled || readOnlyFromRoute;
  // });

  // 延期记录列表
  const postponesList = ref([]);

  // 新增延期数据
  const newPostponeData = ref({
    postponeCloseTime: '',
    postponeMsg: '',
  });

  const stepData = ref({
    name: '',
    coding: '',
    regionName: '',
    companyName: '',
    unitName: '',
    businessDomain: '',
    processName: '',
    flawSource: '',
    flawType: '',
    flawLevel: '',
    expectCloseTime: '',
    promiseCloseTime: '',
    planType: '',
    followUp: '',
    followUpName: '',
    followUpDepartment: '',
    flawDescribe: '',
    postponeCloseTime: '',
    postponeMsg: '',
    baseFiles: [],
  });

  // 重置新增延期数据
  const resetNewPostponeData = () => {
    newPostponeData.value = {
      postponeCloseTime: '',
      postponeMsg: '',
    };
  };

  // 获取延期详情数据
  const fetchPostponeDetail = async (id: string) => {
    if (!id) return;

    try {
      const postponeRes = await getPostponeDetail({ id });
      if (postponeRes) {
        isPageDisabled.value = postponeRes.postponesList.length > 1 || postponeRes.rtInfo.stage !== '5' || false;
      }

      if (postponeRes.postponesList && postponeRes.postponesList.length > 0) {
        postponesList.value = postponeRes.postponesList.sort((a, b) => {
          const timeA = new Date(a.postponeTime || 0).getTime();
          const timeB = new Date(b.postponeTime || 0).getTime();
          return timeB - timeA;
        });
      } else {
        postponesList.value = [];
      }

      if (postponeRes.rtInfo) {
        Object.assign(stepData.value, postponeRes.rtInfo);
        stepData.value.postponeCloseTime = '';
        stepData.value.postponeMsg = '';
      }
    } catch (error) {
      // console.error('获取延期详情数据失败:', error);
    }
  };

  const planTypeOptions = [
    { text: t('main.rt.本人制定本人执行'), value: '1' },
    { text: t('main.rt.本人制定他人执行'), value: '2' },
  ];
  const planTypeDisplay = computed(() => {
    const planType = stepData.value.planType;
    if (planType === undefined || planType === null || planType === '') {
      return '';
    }

    const option = planTypeOptions.find((opt) => opt.value === String(planType));
    return option ? option.text : String(planType);
  });

  // 大于承诺关闭时间
  const MaxExpectCloseTime = computed(() => {
    if (!stepData.value.promiseCloseTime) return '';
    // 在 promiseCloseTime （原先的承诺关闭时间）基础上加一天
    return dayjs(stepData.value.promiseCloseTime).add(1, 'day').format('YYYY-MM-DD');
  });

  onMounted(() => {
    const id = currentRtId.value;
    if (id) {
      fetchPostponeDetail(id);
    }
  });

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

  // 提交延期申请
  const handleSubmit = async () => {
    try {
      // const hasSavedPostpone = postponesList.value.length > 0;
      // const hasNewPostponeData = newPostponeData.value.postponeCloseTime && newPostponeData.value.postponeMsg;

      // if (!hasSavedPostpone && !hasNewPostponeData) {
      //   createMessage.error(t('main.rt.暂无延期记录可提交'));
      //   return;
      // }
      const valid = await validateForm();
      if (!valid) return false;

      if (!currentRtId.value) {
        return;
      }

      const isSubmit = await microConfirm.confirmSubmission();
      if (!isSubmit) return;

      const requestParams = {
        id: currentRtId.value,
        rtMasterId: currentRtId.value,
        postponeCloseTime: stepData.value.postponeCloseTime || '',
        postponeMsg: stepData.value.postponeMsg || '',
        baseFiles: stepData.value.baseFiles || [],
      };

      const response = await rectifyPostponeSubmit(requestParams);

      if (response) {
        createMessage.success(t('main.rt.延期提交成功'));
        // 提交成功后重置新的延期数据
        resetNewPostponeData();
        // // 重新获取延期详情数据以刷新页面
        await fetchPostponeDetail(currentRtId.value);
        await microHelper.closeCurrent({ name: 'RTManagement' });
      } else {
        // createMessage.error(response?.message || t('main.rt.延期提交失败'));
      }
    } catch (error) {
      // createMessage.error(t('main.rt.延期提交失败'));
    }
  };

  const handleCancel = async () => {
    await microHelper.closeCurrent({ name: 'RTManagement' });
  };

  // 定义暴露给父组件的方法
  defineExpose({
    getData: () => stepData.value,
    getPostponesList: () => postponesList.value,
    fetchPostponeDetail,
    handleSubmit,
    handleCancel,
    resetNewPostponeData,
  });
</script>

<style scoped lang="less">
  .postpone-records {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .postpone-record-item {
    background-color: #fafafa;
  }

  .postpone-record-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .postpone-record-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 4px;
    background-color: #f5222d;
    color: #fff;
    font-weight: 600;
  }

  .postpone-record-time {
    color: var(--ant-color-text-secondary);
  }

  .file-item {
    margin-top: 8px;
    display: inline-block;
    margin-right: 8px;
  }
</style>
