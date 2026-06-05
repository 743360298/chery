<template>
  <div
    :class="formDisabled ? `cssz-form-container-disabled cssz-form-detail-effect` : `cssz-and-modal-form`">
    <fieldset :disabled="formDisabled">
      <slot name="detail"></slot>
    </fieldset>
    <slot name="edit"> </slot>
    <fieldset disabled>
      <slot></slot>
    </fieldset>
  </div>
</template>
<script lang="ts">
  import { defineComponent, ref, watch } from 'vue';

  export default defineComponent({
    name: 'JForm',
    props: {
      disabled: {
        type: Boolean,
        default: false,
        required: false,
      },
    },
    setup(props, { emit }) {
      const formDisabled = ref<boolean>(props.disabled);
      watch(
        () => props.disabled,
        (value) => {
          formDisabled.value = value;
        }
      );

      return {
        formDisabled,
      };
    },
  });
</script>

<style scoped lang="less">

  .cssz-and-modal-form {
    :deep(.ant-form-item-label) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding-right: 6px;

      >label {
        line-height: 32px;
        display: inline;

        &::after {
          margin-right: 0;
        }
      }
    }
  }


  .cssz-form-container-disabled {
    cursor: not-allowed;
  }

  .cssz-form-container-disabled fieldset[disabled] {
    -ms-pointer-events: none;
    pointer-events: none;
  }

  .cssz-form-container-disabled :deep(.ant-select) {
    -ms-pointer-events: none;
    pointer-events: none;
  }


  // begin antdv 禁用样式
  // .cssz-form-container-disabled :deep(.ant-input-number),
  // .cssz-form-container-disabled :deep(.ant-input),
  // .cssz-form-container-disabled :deep(.ant-input-password),
  // .cssz-form-container-disabled :deep(.ant-select-single .ant-select-selector),
  // .cssz-form-container-disabled :deep(.ant-radio-wrapper .ant-radio-checked .ant-radio-inner),
  // .cssz-form-container-disabled :deep(.ant-switch),
  // .cssz-form-container-disabled :deep(.ant-picker),
  // .cssz-form-container-disabled :deep(.ant-select:not(.ant-select-customize-input) .ant-select-selector),
  // .cssz-form-container-disabled :deep(.ant-input-affix-wrapper),
  // .cssz-form-container-disabled :deep(.tox .tox-toolbar__group),
  // .cssz-form-container-disabled :deep(.tox .tox-edit-area__iframe),
  // .cssz-form-container-disabled :deep(.vditor-toolbar),
  // .cssz-form-container-disabled :deep(.vditor-preview),
  // .cssz-form-container-disabled :deep(.cssz-tinymce-img-upload) {
  //   background: rgba(51, 51, 51, 0.04);
  // }

  // .cssz-form-container-disabled :deep(.ant-radio-wrapper),
  // .cssz-form-container-disabled :deep(.ant-checkbox-wrapper),
  // .cssz-form-container-disabled :deep(.ant-btn) {
  //   color: rgba(0, 0, 0, 0.65);
  // }
  // .cssz-form-container-disabled :deep(.ant-radio-wrapper .ant-radio-inner:after),
  // .cssz-form-container-disabled :deep(.ant-checkbox-checked .ant-checkbox-inner) {
  //   background-color: rgba(51, 51, 51, 0.25);
  // }
  // .cssz-form-container-disabled :deep(.ant-radio-inner),
  // .cssz-form-container-disabled :deep(.ant-checkbox-inner) {
  //   border-color: rgba(51, 51, 51, 0.25) !important;
  // }
  // .cssz-form-container-disabled :deep(.ant-input-password > .ant-input),
  // .cssz-form-container-disabled :deep(.ant-input-affix-wrapper .ant-input) {
  //   background: none;
  // }
  html[data-theme='light'] {
    .cssz-form-detail-effect {

      :deep(.ant-select-selector),
      :deep(.ant-btn),
      :deep(.ant-input),
      :deep(.ant-input-affix-wrapper),
      :deep(.ant-picker),
      :deep(.ant-input-number) {
        color: #606266 !important;
      }

      :deep(.ant-select) {
        color: #606266 !important;
      }

      :deep(.ant-select-selection-item-content),
      :deep(.ant-select-selection-item),
      :deep(input) {
        color: #606266 !important;
      }

      :deep(.ant-radio-wrapper),
      :deep(.ant-checkbox-wrapper),
      :deep(.ant-btn) {
        color: rgba(0, 0, 0, 0.65);
      }

      :deep(.ant-radio-wrapper .ant-radio-inner:after),
      :deep(.ant-checkbox-checked .ant-checkbox-inner) {
        color: #606266 !important;
      }

      :deep(.ant-radio-inner),
      :deep(.ant-checkbox-inner) {
        border-color: rgba(51, 51, 51, 0.25) !important;
        background-color: rgba(51, 51, 51, 0.04) !important;
      }

      :deep(.ant-checkbox-checked .ant-checkbox-inner::after),
      :deep(.ant-tree-checkbox-checked .ant-tree-checkbox-inner::after) {
        border-color: rgba(51, 51, 51, 0.25) !important;
      }

      :deep(.ant-switch) {
        background-color: rgba(51, 51, 51, 0.25);
      }

      :deep(.tox .tox-toolbar__group),
      :deep(.tox .tox-edit-area__iframe),
      :deep(.vditor-toolbar),
      :deep(.vditor-preview),
      :deep(.cssz-tinymce-img-upload) {
        background: rgba(51, 51, 51, 0.04);
      }
    }
  }

  html[data-theme='dark'] {
    .cssz-form-detail-effect {

      :deep(.ant-select-selector),
      :deep(.ant-btn),
      :deep(.ant-input),
      :deep(.ant-input-affix-wrapper),
      :deep(.ant-picker),
      :deep(.ant-input-number) {
        color: rgba(255, 255, 255, 0.25) !important;
        //background-color: rgba(255, 255, 255, 0.08) !important;
      }

      :deep(.ant-select) {
        color: rgba(255, 255, 255, 0.25) !important;
      }

      :deep(.ant-select-selection-item-content),
      :deep(.ant-select-selection-item),
      :deep(input) {
        color: rgba(255, 255, 255, 0.25) !important;
      }

      :deep(.ant-radio-wrapper),
      :deep(.ant-checkbox-wrapper) {
        color: rgba(255, 255, 255, 0.25);
      }

      :deep(.ant-radio-wrapper .ant-radio-inner:after),
      :deep(.ant-checkbox-checked .ant-checkbox-inner) {
        background-color: rgba(255, 255, 255, 0.08);
      }

      :deep(.ant-radio-inner),
      :deep(.ant-checkbox-inner) {
        border-color: #424242 !important;
        background-color: rgba(255, 255, 255, 0.08);
      }

      :deep(.ant-switch) {
        background-color: rgba(51, 51, 51, 0.25);
        opacity: 0.65;
      }

      :deep(.tox .tox-toolbar__group),
      :deep(.tox .tox-edit-area__iframe),
      :deep(.vditor-toolbar),
      :deep(.vditor-preview),
      :deep(.cssz-tinymce-img-upload) {
        background: rgba(51, 51, 51, 0.04);
      }
    }
  }

  // end antdv 禁用样式

  .cssz-form-container-disabled :deep(.ant-upload-select) {
    cursor: grabbing;
  }

  .cssz-form-container-disabled :deep(.ant-upload-list) {
    cursor: grabbing;
  }

  .cssz-form-container-disabled fieldset[disabled] :deep(.ant-upload-list) {
    // -ms-pointer-events: auto !important;
    // pointer-events: auto !important;
  }

  .cssz-form-container-disabled fieldset[disabled] iframe {
    -ms-pointer-events: auto !important;
    pointer-events: auto !important;
  }

  .cssz-form-container-disabled :deep(.ant-upload-list-item-actions .anticon-delete),
  .cssz-form-container-disabled :deep(.ant-upload-list-item .anticon-close) {
    display: none;
  }

  .cssz-form-container-disabled :deep(.vditor-sv) {
    display: none !important;
    background: rgba(51, 51, 51, 0.04);
  }
</style>
