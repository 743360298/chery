<template>
  <CsCard
    :title="title || (+modelValue.stage === 7 ? t('main.rt.附件归档') : t('main.rectification.整改问题列表'))"
    :collapsed="!expanded"
    @toggle="$emit('update:expanded', $event)"
    :show-extra="[3, 5, 6].includes(+modelValue.stage)"
  >
    <template #extra>
      <a-button type="primary" size="small" v-if="+modelValue.stage === 3 && hasReviewRecord" @click.stop="reviewRecord(1)">{{
        t('main.ct.复核记录')
      }}</a-button>
      <a-button type="primary" size="small" v-if="+modelValue.stage === 5 && hasReviewRecord" @click.stop="reviewRecord(2)">{{
        t('main.rectification.验收记录')
      }}</a-button>
      <a-button type="primary" size="small" v-if="+modelValue.stage === 6 && hasReviewRecord" @click.stop="reviewRecord(3)">{{
        t('main.rectification.验收记录')
      }}</a-button>
    </template>

    <a-tabs v-model:activeKey="activeKey" @change="changeTab">
      <a-tab-pane v-for="(item, index) in modelValue.rectifyIssues" :key="index">
        <template #tab>
          <slot name="tab" :item="item" :index="index" :active-key="activeKey">
            <div class="tab-title" :title="`${t('main.rectification.整改问题')}：${item.name}`">{{
              `${t('main.rectification.整改问题')}：${item.name}`
            }}</div>
          </slot>
        </template>
        <slot :item="item" :index="index" :active-key="activeKey"></slot>
      </a-tab-pane>
    </a-tabs>

    <!--1-->
    <a-row v-if="stageShow(1) && modelValue.rectifyIssues?.length > 0" :gutter="32">
      <CsFormItem :span="3" :label="t('main.ct.缺陷名称')" v-model="modelValue.rectifyIssues[activeKey].name" disabled-item />
      <CsFormItem
        :span="3"
        :label="t('main.ct.缺陷等级')"
        v-model="modelValue.rectifyIssues[activeKey].flawLevel"
        disabled-item
        form-type="select"
        code="defect_level"
      />
      <CsFormItem
        :span="3"
        :label="t('main.ct.业务领域')"
        v-model="modelValue.rectifyIssues[activeKey].businessDomain"
        disabled-item
        form-type="select"
        code="business_domain"
      />
      <!--<CsFormItem-->
      <!--  :span="1"-->
      <!--  :label="t('main.ct.缺陷描述')"-->
      <!--  v-model="modelValue.rectifyIssues[activeKey].issueDescribe"-->
      <!--  form-type="textarea"-->
      <!--  disabled-item-->
      <!--/>-->
      <!--<CsFormItem-->
      <!--  :span="1"-->
      <!--  :label="t('main.ct.根因分析')"-->
      <!--  v-model="modelValue.rectifyIssues[activeKey].rootCauseAnalysis"-->
      <!--  form-type="textarea"-->
      <!--  disabled-item-->
      <!--/>-->
      <a-col :span="24">
        <a-form-item :label="t('main.ct.缺陷描述')">
          <JEditor
            :value="modelValue.rectifyIssues[activeKey].issueDescribe || modelValue.rectifyIssues[activeKey].flawDescribe"
            :showImageUpload="false"
            :autoFocus="false"
            :height="200"
            :disabled="true"
            :plugins="'advlist lists fullscreen'"
            :toolbar="'undo redo | bold italic | fontsizeselect | alignleft aligncenter alignright | bullist numlist | outdent indent | fullscreen'"
          />
        </a-form-item>
      </a-col>
      <a-col :span="24" v-if="modelValue.type !== '5'">
        <a-form-item :label="t('main.ct.根因分析')">
          <JEditor
            v-model:value="modelValue.rectifyIssues[activeKey].rootCauseAnalysis"
            :showImageUpload="false"
            :autoFocus="false"
            :height="200"
            :disabled="true"
            :plugins="'advlist lists fullscreen'"
            :toolbar="'undo redo | bold italic | fontsizeselect | alignleft aligncenter alignright | bullist numlist | outdent indent | fullscreen'"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <!--2-->
    <a-row v-if="stageShow(2) && modelValue.rectifyIssues?.length > 0" :gutter="32">
      <CsFormItem
        :span="3"
        :label="t('main.rectification.承诺关闭日期')"
        v-model="modelValue.rectifyIssues[activeKey].promiseCloseTime"
        form-type="datePicker"
        current-time
        :prop="['rectifyIssues', activeKey, 'promiseCloseTime']"
        :disabled-item="+currentStep !== 2"
        :required="+currentStep === 2"
      />
      <CsFormItem
        :span="1"
        :label="t('main.rectification.整改措施')"
        v-model="modelValue.rectifyIssues[activeKey].rectificationMeasures"
        form-type="textarea"
        :prop="['rectifyIssues', activeKey, 'rectificationMeasures']"
        :disabled-item="+currentStep !== 2"
        :required="+currentStep === 2"
      />
      <CsFormItem
        :span="1"
        :label="t('main.rectification.后续举措说明')"
        v-model="modelValue.rectifyIssues[activeKey].subsequentMeasures"
        form-type="textarea"
        :prop="['rectifyIssues', activeKey, 'subsequentMeasures']"
        :disabled-item="+currentStep !== 2"
        :required="+currentStep === 2"
      />
      <a-col>
        <a-form-item :label="fileTitle" v-if="+modelValue.stage !== 1">
          <UploadFile
            v-model="modelValue.rectifyIssues[activeKey].baseFiles"
            :key="activeKey + 2"
            limit="999"
            :disabled="disabled || +currentStep !== 2"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <!-- 3 || 8 -->
    <template v-if="(stageShow(3) || stageShow(8)) && modelValue.infoParams?.length > 0">
      <!--<div class="group-title mb-2 flex" :class="{ 'group-title': specifiedStep !== 0 }">-->
      <!--  <span>{{ t('main.rectification.方案复核确认') }}</span>-->

      <!--  <span v-if="!disabled">-->
      <!--    <a-button type="primary" @click="reviewRecord(1, modelValue.infoParams[activeKey].issueId)">{{ t('main.ct.复核记录') }}</a-button>-->
      <!--  </span>-->
      <!--</div>-->
      <a-row :gutter="32">
        <CsFormItem
          :span="3"
          :label="t('main.rectification.确认人')"
          :model-value="modelValue.infoParams[activeKey].admPersonChargeDictText"
          disabled-item
        />
        <CsFormItem
          :span="3"
          :label="t('main.rectification.确认人部门')"
          :model-value="modelValue.infoParams[activeKey].orgCodeDictText"
          disabled-item
        />
        <CsFormItem :span="3" :label="t('main.rectification.确认时间')" :model-value="modelValue.infoParams[activeKey].notarizeDate" disabled-item />

        <CsFormItem
          :span="3"
          :label="t('main.rectification.确认结果')"
          v-model="modelValue.infoParams[activeKey].confirmResult"
          form-type="select"
          :prop="['infoParams', activeKey, 'confirmResult']"
          code="nk_review_results"
          :disabled-item="+currentStep !== 3 && +currentStep !== 8"
          :required="[3, 8].includes(+currentStep)"
        />
        <CsFormItem
          :span="1"
          :label="t('main.rectification.结果说明')"
          v-model="modelValue.infoParams[activeKey].confirmMsg"
          form-type="textarea"
          :prop="['infoParams', activeKey, 'confirmMsg']"
          :disabled-item="+currentStep !== 3 && +currentStep !== 8"
          :required="[3, 8].includes(+currentStep)"
        />

        <a-col v-if="+currentStep === 3">
          <a-form-item :label="fileTitle" v-if="+modelValue.stage !== 1">
            <UploadFile
              v-model="modelValue.infoParams[activeKey].baseFiles1"
              :key="activeKey + 3"
              limit="999"
              :disabled="disabled || +currentStep !== 3"
            />
          </a-form-item>
        </a-col>

        <a-col v-if="+currentStep === 8">
          <a-form-item :label="fileTitle" v-if="+modelValue.stage !== 1">
            <UploadFile
              v-model="modelValue.infoParams[activeKey].baseFiles4"
              :key="activeKey + 8"
              limit="999"
              :disabled="disabled || +currentStep !== 8"
            />
          </a-form-item>
        </a-col>
      </a-row>
    </template>

    <!--4-->
    <template v-if="stageShow(4) && modelValue.progressParams?.length > 0">
      <ProgressForm
        ref="progressFormRef"
        :model-value="modelValue.progressParams[activeKey]"
        :disabled="disabled || +currentStep !== 4"
        :active-key="activeKey"
        :current-step="currentStep"
      />

      <a-col>
        <a-form-item :label="fileTitle">
          <UploadFile
            v-model="modelValue.progressParams[activeKey].baseFiles"
            :key="activeKey + 4"
            limit="999"
            :disabled="disabled || +currentStep !== 4"
          />
        </a-form-item>
      </a-col>
    </template>

    <!--5-->
    <a-row v-if="stageShow(5) && modelValue.reviewParams5?.length > 0" :gutter="32">
      <!--<div v-if="!disabled" class="inspection-record">-->
      <!--  <a-button type="primary" @click="reviewRecord(2, modelValue.reviewParams5[activeKey].issueId)">{{-->
      <!--    t('main.rectification.验收记录')-->
      <!--  }}</a-button>-->
      <!--</div>-->
      <CsFormItem
        :span="3"
        :label="t('main.rectification.整改是否通过')"
        v-model="modelValue.reviewParams5[activeKey].confirmResult"
        :prop="['reviewParams5', activeKey, 'confirmResult']"
        form-type="select"
        :required="+currentStep === 5"
        :disabled-item="+currentStep !== 5"
      />
      <CsFormItem
        :span="1"
        :label="t('main.rectification.说明')"
        v-model="modelValue.reviewParams5[activeKey].confirmMsg"
        :prop="['reviewParams5', activeKey, 'confirmMsg']"
        form-type="textarea"
        :required="+currentStep === 5"
        :disabled-item="+currentStep !== 5"
      />

      <a-col>
        <a-form-item :label="fileTitle">
          <UploadFile
            v-model="modelValue.reviewParams5[activeKey].baseFiles2"
            :key="activeKey + 5"
            limit="999"
            :disabled="disabled || +currentStep !== 5"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <!--6-->
    <a-row v-if="stageShow(6) && modelValue.reviewParams6?.length > 0" :gutter="32">
      <!--<div v-if="!disabled" class="inspection-record">-->
      <!--  <a-button type="primary" @click="reviewRecord(3, modelValue.reviewParams6[activeKey].issueId)">{{-->
      <!--    t('main.rectification.验收记录')-->
      <!--  }}</a-button>-->
      <!--</div>-->
      <CsFormItem
        :span="3"
        :label="t('main.rectification.缺陷是否关闭')"
        v-model="modelValue.reviewParams6[activeKey].confirmResult"
        form-type="select"
        :prop="['reviewParams6', activeKey, 'confirmResult']"
        :disabled-item="+currentStep !== 6"
        :required="+currentStep === 6"
      />
      <template v-if="+modelValue.reviewParams6[activeKey].confirmResult === 1">
        <CsFormItem
          :span="3"
          :label="t('main.rectification.实际关闭日期')"
          v-model="modelValue.reviewParams6[activeKey].flawPracticalCloseTime"
          form-type="datePicker"
          current-time
          :prop="['reviewParams6', activeKey, 'flawPracticalCloseTime']"
          :disabled-item="+currentStep !== 6"
          :required="+currentStep === 6"
        />
        <CsFormItem
          :span="3"
          :label="t('main.rectification.币种')"
          v-model="modelValue.reviewParams6[activeKey].currency"
          form-type="select"
          code="currency"
          :prop="['reviewParams6', activeKey, 'currency']"
          :disabled-item="+currentStep !== 6"
          :required="+currentStep === 6"
        />
        <CsFormItem
          :span="3"
          :label="t('main.rectification.风险挽损金额')"
          v-model="modelValue.reviewParams6[activeKey].reduceLossesMoney"
          :rules="priceRules"
          :prop="['reviewParams6', activeKey, 'reduceLossesMoney']"
          :disabled-item="+currentStep !== 6"
          :required="+currentStep === 6"
        />
      </template>
      <CsFormItem
        :span="1"
        :label="t('main.rectification.说明')"
        v-model="modelValue.reviewParams6[activeKey].confirmMsg"
        form-type="textarea"
        :prop="['reviewParams6', activeKey, 'confirmMsg']"
        :disabled-item="+currentStep !== 6"
        :required="+currentStep === 6"
      />

      <a-col>
        <a-form-item :label="fileTitle">
          <UploadFile
            v-model="modelValue.reviewParams6[activeKey].baseFiles3"
            :key="activeKey + 6"
            limit="999"
            :disabled="disabled || +currentStep !== 6"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <template v-if="stageShow(7) && modelValue.reviewParams7?.length > 0">
      <AttachmentArchiving :model-value="modelValue.reviewParams7[activeKey]" />
    </template>

    <!--整改附件/附件信息-->
    <!--<a-form-item :label="fileTitle" v-if="+modelValue.stage !== 1">-->
    <!--  <UploadFile v-model="modelValue.rectifyIssues[activeKey].baseFiles" />-->
    <!--</a-form-item>-->
  </CsCard>
</template>

<script lang="ts" setup>
  import { computed, ref, provide } from 'vue';
  import { useI18n } from '@/hooks/web/useI18n';
  import CsCard from '@/components/CsCard/index.vue';
  import CsFormItem from '@/components/CsForm/CsFormItem.vue';
  import type { FormData } from '../type';
  import UploadFile from '@/views/components/upload/UploadFile.vue';
  import ProgressForm from './ProgressForm.vue';
  import AttachmentArchiving from './AttachmentArchiving.vue';
  import microHelper from '@/utils/microHelper';
  import { checkNumberFixed6 } from '@/utils/form-validate';
  import { useRoute } from 'vue-router';
  import JEditor from '/@/components/Form/src/jeecg/components/JEditor.vue';

  interface Props {
    modelValue?: FormData;
    disabled?: boolean;
    expanded?: boolean;
    hasReviewRecord?: boolean;
    currentStep: number;
    specifiedStep?: number;
    title?: string;
  }
  const props = withDefaults(defineProps<Props>(), {
    modelValue: Object.create(null),
    disabled: false,
    hasReviewRecord: false,
    expanded: true,
    specifiedStep: 0,
    currentStep: 0,
  });

  const progressFormRef = ref<typeof ProgressForm>();

  provide(
    'disabled',
    computed(() => props.disabled)
  );

  const { t } = useI18n();

  const activeKey = ref(0);
  const route = useRoute();
  const id = route.params.id?.toString();

  const stageShow = computed(() => {
    return (steps) => {
      if (props.specifiedStep) return props.specifiedStep === steps;
      return +props.modelValue.stage === steps;
    };
  });

  const priceRules = computed(() => [
    {
      validator: checkNumberFixed6,
      message: t('sys.validator.请输入正确金额，最多保留六位小数'),
      trigger: 'blur',
    },
  ]);

  const fileTitle = computed(() => {
    const DEFAULT_TITLE = t('main.rectification.附件信息');
    const titleMap: Record<number, string> = {
      1: DEFAULT_TITLE,
      2: t('main.rectification.整改附件'),
      4: t('main.rectification.整改进展附件'),
    };
    if (props.specifiedStep) return DEFAULT_TITLE;
    const functionType = Number(props.modelValue.stage);
    return titleMap[functionType] ?? DEFAULT_TITLE;
  });

  const changeTab = (val) => {};

  /***
   * 复核记录 & 验收记录
   * @param type
   */
  const reviewRecord = async (type) => {
    const tabTitle = +type === 1 ? t('main.rectification.复核记录') : t('main.rectification.验收记录');
    await microHelper.forcePush({ name: 'RectificationReviewRecord', params: { id, type }, query: { tab: tabTitle } });
  };

  defineExpose({
    activeKey,
    progressFormRef,
  });
</script>

<style lang="less" scoped>
  .group-title {
    padding: 8px 16px;
    background: #fafafa;
    border-left: 4px solid @primary-color;
    font-size: 14px;
    color: #333;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .dark {
    .group-title {
      background: #1f2d3d;
      color: #f7f7f7;
    }
  }

  .inspection-record {
    width: 100%;
    display: flex;
    justify-content: end;
    padding: 0 20px;
  }
  .tab-title {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
