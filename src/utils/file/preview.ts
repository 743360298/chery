import { message } from 'ant-design-vue';
import { kkFileViewApi } from "@/api/attachment/attachment";
/**
 * 预览
 * @param url
 */
export async function preview(url: string) {
  if (!url) {
    message.info('文件链接不存在')
    return
  }
  try {
    const data = await kkFileViewApi(url)
    if (data.type === 1) {
      window.open(data.data)
    } else if (data.type === 2) {
      return data.data
    } else if (data.type === 3) {
      // new DocsAPI.DocEditor("onlyoffice-container", {
      //   ...data.data,
      //   width: "100%",
      //   height: "100%"
      // });
    }
  } catch (error) {
    // 处理错误
    console.error('Error:', error)
  }
}
