/**
 * 手机号码
 * @param {*} s
 */
import { nextTick } from 'vue';
export function isMobile(s) {
  return /^1[0-9]{10}$/.test(s);
}

/**
 * 电话号码
 * @param {*} s
 */
export function isPhone(s) {
  return /^([0-9]{3,4}-)?[0-9]{7,8}$/.test(s);
}

/**
 * 手机号校验
 * @param rule
 * @param value
 * @param callback
 * @returns {Promise<never>|Promise<void>}
 */
export const validateMobile = (rule, value, callback) => {
  if (value && !/^1[0-9]{10}$/.test(value)) {
    return callback(new Error('invalid'));
  }
  return callback();
};

/**
 * 电子邮箱校验
 * @param rule
 * @param value
 * @param callback
 * @returns {Promise<never>|Promise<void>}
 */
export const validateEmail = (rule, value, callback) => {
  if (value && !/^[A-Za-z0-9\u4e00-\u9fa5_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/.test(value)) {
    return callback(new Error('invalid'));
  }
  return callback();
};

/**
 * 校验数字是否整数
 * @param rule
 * @param value
 * @param callback
 */
export const checkNumberInteger = (rule, value, callback) => {
  if (value && !/^(0|[1-9]\d*)$/.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
};

/**
 * 校验数字，保留一位小数
 * @param rule
 * @param value
 * @param callback
 */
export const checkNumberFixed = (rule, value, callback) => {
  if (value && !/^(\d+\.\d{1}|\d+)$/.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
};

/**
 * 校验数字，保留两位小数
 * @param rule
 * @param value
 * @param callback
 */
export const checkNumberFixed2 = (rule: any, value: string | null, callback: (error?: Error) => void) => {
  if (value && !/^(\d+\.\d{1,2}|\d+)$/.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
};
/**
 * 校验数字，保留5位小数
 * @param rule
 * @param value
 * @param callback
 */
export const checkNumberFixed5 = (rule: any, value: string | null, callback: (error?: Error) => void) => {
  if (value && !/^(\d+\.\d{1,5}|\d+)$/.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
};
/**
 * 校验数字，保留5位小数
 * @param rule
 * @param value
 * @param callback
 */
export const checkNumberFixed6 = (rule: any, value: string | null, callback: (error?: Error) => void) => {
  if (value && !/^(\d+\.\d{1,6}|\d+)$/.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
};

/**
 * 链接校验
 * @param rule
 * @param value
 * @param callback
 */
export function validateQueryLink(rule, value, callback) {
  const query = /^(?=.*system_no)(?=.*condition_no).*$/.test(value);
  if (!query) {
    callback(new Error('invalid'));
  }
  if (value && !/^((https|http|ftp|rtsp|mms)?:\/\/)[^\s]+/gi.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
}

export function validateLink(rule, value, callback) {
  if (value && !/^((https|http|ftp|rtsp|mms)?:\/\/)[^\s]+/gi.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
}

/**
 * 附件验证
 * @param rule
 * @param value
 * @param callback
 */
export function validateAttachment(rule, value, callback) {
  if (!value) {
    callback(new Error(rule.message || '请上传附件'));
  } else if (rule.ref && this.$refs[rule.ref]) {
    const comp = this.$refs[rule.ref];
    if (comp.fileList.length === 0) {
      callback(new Error(rule.message || '请上传附件'));
    } else {
      callback();
    }
  } else {
    callback();
  }
}

/**
 * 多附件类型验证
 * @param rule
 * @param value
 * @param callback
 */
export function validateAttachments(rule, value, callback) {
  if (!value) {
    callback(new Error(rule.message || `请上传${rule.label || '附件'}`));
    return;
  }

  if (rule.options?.length && rule.ref && this.$refs[rule.ref]) {
    const fileList = this.$refs[rule.ref].fileList;
    if (fileList.length === 0) {
      callback(new Error(rule.message || `请上传${rule.label || '附件'}`));
      return;
    }
    const uploadTypes = fileList.map((value) => value.parentType);
    const requireTypes = [];
    const options = rule.options;
    // for (let i = 0; i < options.length; i++) {
    //   const option = options[i]
    //   if (option.required && !uploadTypes.includes(option.code)) {
    //     requireTypes.push(option.name)
    //   }
    // }
    for (const option of options) {
      if (option.required && !uploadTypes.includes(option.code)) {
        requireTypes.push(option.name);
      }
    }
    if (requireTypes.length) {
      callback(new Error(`请上传${requireTypes.join('、')}`));
      return;
    }
  }
  callback();
}

export function validateIdCard(rule, value, callback) {
  if (value && !/^[1-9][0-9]{5}(18|19|(2[0-9]))[0-9]{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)[0-9]{3}[0-9Xx]$/.test(value)) {
    callback(new Error('invalid'));
  } else {
    callback();
  }
}

export async function validateAndScroll(form: any) {
  if (!form || typeof form.validate !== 'function') return;
  try {
    await form.validate();
  } catch (e: any) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 60));
    const firstField = e?.errorFields?.[0];
    if (firstField?.name && typeof form.scrollToField === 'function') {
      form.scrollToField(firstField.name, { behavior: 'smooth', block: 'center' });
    }
    const errorElements = document.querySelectorAll('.ant-form-item-explain-error, .ant-form-item-has-error');
    if (errorElements.length > 0) {
      (errorElements[0] as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    throw e;
  }
}
