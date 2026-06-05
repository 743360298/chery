import { defHttp } from '@/utils/http/axios';
import { useMessage } from '@/hooks/web/useMessage';
import { useGlobSetting } from '@/hooks/setting';
import type { UploadFileParams } from '/#/axios';

const { createMessage, createWarningModal } = useMessage();
const glob = useGlobSetting();

/**
 * 导出文件xlsx的mime-type
 */
export const XLSX_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
/**
 * 导出文件xlsx的文件后缀
 */
export const XLSX_FILE_SUFFIX = '.xlsx';

export function useMethods() {
  /**
   * 导出xls
   * @param name
   * @param url
   */
  async function exportXls(name, url, params, isXlsx = false) {
    const data = await defHttp.post({ url: url, params: params, responseType: 'blob', timeout: 60000 }, { isTransformResponse: false });

    if (!data) {
      createMessage.warning('文件下载失败');
      return;
    }

    const reader = new FileReader();
    reader.readAsText(data, 'utf-8');
    reader.onload = async () => {
      if (reader.result) {
        const resultStr = reader.result.toString();
        if (resultStr.indexOf('success') !== -1) {
          try {
            const { success, message } = JSON.parse(resultStr);
            if (!success) {
              createMessage.warning('导出失败，失败原因：' + message);
            } else {
              exportExcel(name, isXlsx, data);
            }
            return;
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            createMessage.warning(`解析导出结果异常：${errorMessage}`);
            exportExcel(name, isXlsx, data);
          }
        }
      }
      exportExcel(name, isXlsx, data);
    };
  }

  /**
   * 导入xls
   * @param data 导入的数据
   * @param url
   * @param success 成功后的回调
   */
  async function importXls(data, url, success) {
    const isReturn = (fileInfo) => {
      try {
        if (fileInfo.code === 201) {
          let {
            message,
            result: { msg, fileUrl, fileName },
          } = fileInfo;
          let href = glob.uploadUrl + fileUrl;
          createWarningModal({
            title: message,
            centered: false,
            content: `<div>
                                <span>${msg}</span><br/>
                                <span>具体详情请<a href = ${href} download = ${fileName}> 点击下载 </a> </span>
                              </div>`,
          });
        } else if (fileInfo.code === 500 || fileInfo.code === 510) {
          createMessage.error(fileInfo.message || `${data.file.name} 导入失败`);
        } else {
          createMessage.success(fileInfo.message || `${data.file.name} 文件上传成功`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        createMessage.error(`导入的数据异常：${errorMessage}`);
      } finally {
        if (typeof success === 'function') {
          success(fileInfo);
        }
      }
    };
    if (!data?.file) {
      createMessage.error('导入文件不存在，请重新上传');
      return;
    }
    const uploadParams: UploadFileParams = {
      file: data.file,
    };
    if (data?.filename) {
      uploadParams.filename = data.filename;
    }
    if (data?.name) {
      uploadParams.name = data.name;
    }
    if (data?.data && typeof data.data === 'object') {
      uploadParams.data = data.data;
    }
    await defHttp.uploadFile({ url }, uploadParams, { success: isReturn });
  }

  return {
    handleExportXls: (name: string, url: string, params?: object) => exportXls(name, url, params),
    handleImportXls: (data, url, success) => importXls(data, url, success),
    handleExportXlsx: (name: string, url: string, params?: object) => exportXls(name, url, params, true),
  };

  /**
   * 导出excel
   * @param name
   * @param isXlsx
   * @param data
   */
  function exportExcel(name, isXlsx, data) {
    if (!name || typeof name !== 'string') {
      name = '导出文件';
    }
    let blobOptions = { type: 'application/vnd.ms-excel' };
    let fileSuffix = '.xls';
    if (isXlsx) {
      blobOptions['type'] = XLSX_MIME_TYPE;
      fileSuffix = XLSX_FILE_SUFFIX;
    }
    const navigatorWithSave = window.navigator as Navigator & { msSaveBlob?: (blob: Blob, fileName: string) => void };
    if (typeof navigatorWithSave.msSaveBlob === 'function') {
      navigatorWithSave.msSaveBlob(new Blob([data], blobOptions), name + fileSuffix);
    } else {
      let url = window.URL.createObjectURL(new Blob([data], blobOptions));
      let link = document.createElement('a');
      link.style.display = 'none';
      link.href = url;
      link.setAttribute('download', name + fileSuffix);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link); //下载完成移除元素
      window.URL.revokeObjectURL(url); //释放掉blob对象
    }
  }
}
