/* eslint-disable max-lines */
import { nextTick } from 'vue';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * 导出PDF配置选项
 */
export interface ExportPDFOptions {
  element: string | HTMLElement;
  filename?: string;
  width?: number; // 页面宽度（毫米）
  height?: number; // 页面高度（毫米）
  quality?: number; // 图片质量（0-1）
  margin?: [number, number, number, number]; // 边距 [上, 右, 下, 左]（毫米）
  scale?: number; // 缩放比例
  enablePagination?: boolean; // 是否启用分页
  modulePageBreaks?: string[]; // 在新页开始的模块列表
}

/**
 * 预览PDF结果
 */
export interface PreviewPDFResult {
  images: string[]; // 预览图片数组
  width: number; // 预览宽度（毫米）
  height: number; // 预览高度（毫米）
  totalPages: number; // 总页数
  isPagination: boolean; // 是否分页
}

/**
 * 预览专用：将毫米转换为高分辨率像素（用于预览显示）
 */
const mmToPxForPreview = (mm: number, dpi = 300) => {
  return (mm * dpi) / 25.4;
};

/**
 * 获取模块位置信息
 */
const getModulePositions = (targetElement: HTMLElement, modulePageBreaks: string[]) => {
  const modulePositions: Array<{ module: string; top: number; height: number }> = [];
  const pageBreakModules = new Set(modulePageBreaks);

  // 查找所有有 data-module 属性的元素
  const moduleElements = targetElement.querySelectorAll('[data-module]');
  moduleElements.forEach((el) => {
    const module = (el as HTMLElement).getAttribute('data-module');
    if (module) {
      const rect = el.getBoundingClientRect();
      const containerRect = targetElement.getBoundingClientRect();
      modulePositions.push({
        module,
        top: rect.top - containerRect.top + targetElement.scrollTop,
        height: rect.height,
      });
    }
  });

  return { modulePositions, pageBreakModules };
};

/**
 * 处理普通模块分页
 * 修改：当模块不能完整显示时，将超出的部分移动到下一页，而不是整个模块移动
 */
const processNormalModulePagination = (params: {
  modulePos: { module: string; top: number; height: number; needsPageBreak: boolean };
  pageBreaks: number[];
  currentPageEnd: number;
  pageHeight: number;
}): { newPageBreaks: number[]; newCurrentPageEnd: number } => {
  const { modulePos, pageBreaks, currentPageEnd, pageHeight } = params;
  const newPageBreaks = [...pageBreaks];
  let newCurrentPageEnd = currentPageEnd;

  // 如果用户明确要求该模块在新页开始，则在模块顶部分页
  if (modulePos.needsPageBreak) {
    if (modulePos.top < newCurrentPageEnd && modulePos.top > newPageBreaks[newPageBreaks.length - 1]) {
      newPageBreaks.push(modulePos.top);
      newCurrentPageEnd = modulePos.top + pageHeight;
    } else if (modulePos.top >= newCurrentPageEnd) {
      newPageBreaks.push(modulePos.top);
      newCurrentPageEnd = modulePos.top + pageHeight;
    }
    return { newPageBreaks, newCurrentPageEnd };
  }

  // 如果模块能完整显示在当前页，不需要分页
  const moduleEnd = modulePos.top + modulePos.height;
  if (moduleEnd <= newCurrentPageEnd) {
    return { newPageBreaks, newCurrentPageEnd };
  }

  // 模块超出当前页，需要分页
  // 如果模块部分在当前页，在当前页结束位置分页，让超出的部分在下一页显示
  if (modulePos.top < newCurrentPageEnd) {
    newPageBreaks.push(newCurrentPageEnd);
    newCurrentPageEnd = newCurrentPageEnd + pageHeight;
  } else {
    // 模块完全超出当前页，在当前页结束位置分页
    newPageBreaks.push(newCurrentPageEnd);
    newCurrentPageEnd = newCurrentPageEnd + pageHeight;
  }

  // 如果模块剩余部分仍然超出下一页，继续分页
  const remainingHeight = moduleEnd - newCurrentPageEnd;
  if (remainingHeight > pageHeight) {
    // 模块太大，需要多页显示
    let breakPoint = newCurrentPageEnd;
    while (breakPoint + pageHeight < moduleEnd) {
      breakPoint += pageHeight;
      newPageBreaks.push(breakPoint);
    }
    newCurrentPageEnd = breakPoint + pageHeight;
  } else if (remainingHeight > 0) {
    // 模块可以完整显示在下一页
    newCurrentPageEnd = moduleEnd;
  }

  return { newPageBreaks, newCurrentPageEnd };
};

/**
 * PDF导出Hook
 */
export function useExportPDF() {
  /**
   * 生成预览图片（带边距效果，支持分页）
   * 重写版本：使用高分辨率直接生成预览，确保清晰度
   */
  const previewPDF = async (options: Omit<ExportPDFOptions, 'filename'>): Promise<PreviewPDFResult> => {
    const {
      element,
      width = 210,
      height = 297,
      quality: _quality = 1, // 预览始终使用最高质量，此参数保留以保持接口一致性
      margin = [10, 10, 10, 10],
      scale: _scale = 2, // 预览时使用固定高分辨率，此参数保留以保持接口一致性
      enablePagination = false,
      modulePageBreaks = [],
    } = options;

    let targetElement: HTMLElement | null = null;
    if (typeof element === 'string') {
      targetElement = document.querySelector(element) as HTMLElement;
    } else {
      targetElement = element;
    }

    if (!targetElement) {
      throw new Error('未找到要导出的元素');
    }

    await nextTick();

    const { modulePositions, pageBreakModules } = getModulePositions(targetElement, modulePageBreaks);

    // 预览使用高分辨率：html2canvas scale = 3，确保源画布清晰
    const sourceScale = 3;
    const sourceCanvas = await html2canvas(targetElement, {
      scale: sourceScale,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      width: targetElement.scrollWidth,
      height: targetElement.scrollHeight,
      allowTaint: false,
      removeContainer: false,
    });

    // 计算内容尺寸（毫米）
    const contentWidth = width - margin[1] - margin[3];
    const contentHeight = (sourceCanvas.height * contentWidth) / sourceCanvas.width;
    const pageHeight = height - margin[0] - margin[2];

    // 预览使用300 DPI高分辨率，确保预览图片足够清晰
    // 300 DPI = 每英寸300像素，这是打印质量的标准分辨率
    const previewDpi = 300;
    const previewWidthPx = mmToPxForPreview(width, previewDpi);
    const pageHeightPx = mmToPxForPreview(height, previewDpi);
    const marginTopPx = mmToPxForPreview(margin[0], previewDpi);
    const marginRightPx = mmToPxForPreview(margin[1], previewDpi);
    const marginLeftPx = mmToPxForPreview(margin[3], previewDpi);
    const contentWidthPx = previewWidthPx - marginLeftPx - marginRightPx;

    const images: string[] = [];

    // 如果启用了分页，且（内容超过一页 或 配置了模块分页），则执行分页逻辑
    const hasModulePageBreaks = modulePageBreaks.length > 0;
    if (enablePagination && (contentHeight > pageHeight || hasModulePageBreaks)) {
      const modulePositionsInMm = modulePositions.map((mp) => {
        const canvasTop = (mp.top * sourceCanvas.height) / targetElement.scrollHeight;
        const canvasHeight = (mp.height * sourceCanvas.height) / targetElement.scrollHeight;
        const topInMm = (canvasTop * contentWidth) / sourceCanvas.width;
        const heightInMm = (canvasHeight * contentWidth) / sourceCanvas.width;
        return {
          module: mp.module,
          top: topInMm,
          height: heightInMm,
          needsPageBreak: pageBreakModules.has(mp.module),
        };
      });

      const pageBreaks: number[] = [0];
      let currentPageEnd = pageHeight;

      // 处理普通模块分页，累积分页点
      for (const modulePos of modulePositionsInMm) {
        const result = processNormalModulePagination({
          modulePos,
          pageBreaks: [...pageBreaks], // 传递当前的分页点列表
          currentPageEnd,
          pageHeight,
        });
        // 更新分页点和当前页结束位置，保留已有的分页点
        pageBreaks.splice(0, pageBreaks.length, ...result.newPageBreaks);
        currentPageEnd = result.newCurrentPageEnd;
      }

      pageBreaks.sort((a, b) => a - b);
      const uniquePageBreaks = Array.from(new Set(pageBreaks)).filter((pb) => pb >= 0 && pb <= contentHeight);

      if (uniquePageBreaks.length === 0 || uniquePageBreaks[0] !== 0) {
        uniquePageBreaks.unshift(0);
        uniquePageBreaks.sort((a, b) => a - b);
      }

      // 使用普通分页逻辑
      const lastPageBreak = uniquePageBreaks[uniquePageBreaks.length - 1];
      if (lastPageBreak + pageHeight < contentHeight) {
        let currentBreak = lastPageBreak;
        while (currentBreak + pageHeight < contentHeight) {
          currentBreak += pageHeight;
          uniquePageBreaks.push(currentBreak);
        }
      }

      for (let page = 0; page < uniquePageBreaks.length; page++) {
        const contentStartY = uniquePageBreaks[page];
        const contentEndY = Math.min(page === uniquePageBreaks.length - 1 ? contentHeight : uniquePageBreaks[page + 1], contentHeight);

        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = previewWidthPx;
        previewCanvas.height = pageHeightPx;
        const previewCtx = previewCanvas.getContext('2d', {
          // 使用最高质量设置
          alpha: true,
          desynchronized: false,
          willReadFrequently: false,
        });

        if (!previewCtx) {
          throw new Error('无法创建预览画布');
        }

        previewCtx.fillStyle = '#ffffff';
        previewCtx.fillRect(0, 0, previewWidthPx, pageHeightPx);

        // 使用最高质量图像平滑算法
        previewCtx.imageSmoothingEnabled = true;
        previewCtx.imageSmoothingQuality = 'high';

        const contentPageHeight = contentEndY - contentStartY;
        const sourceY = (contentStartY * sourceCanvas.height) / contentHeight;
        const sourceHeight = (contentPageHeight * sourceCanvas.height) / contentHeight;
        const targetY = marginTopPx;
        const targetHeight = mmToPxForPreview(contentPageHeight, previewDpi);

        previewCtx.drawImage(sourceCanvas, 0, sourceY, sourceCanvas.width, sourceHeight, marginLeftPx, targetY, contentWidthPx, targetHeight);

        // 预览使用最高质量以确保清晰度（PNG格式，质量1.0）
        images.push(previewCanvas.toDataURL('image/png', 1.0));
      }

      return {
        images,
        width,
        height: (previewDpi / 25.4) * height, // 返回实际像素高度
        totalPages: images.length,
        isPagination: true,
      };
    }

    // 单页预览：创建高分辨率预览画布
    const totalHeightPx = mmToPxForPreview(contentHeight + margin[0] + margin[2], previewDpi);
    const previewCanvas = document.createElement('canvas');
    previewCanvas.width = previewWidthPx;
    previewCanvas.height = totalHeightPx;
    const previewCtx = previewCanvas.getContext('2d', {
      alpha: true,
      desynchronized: false,
      willReadFrequently: false,
    });

    if (!previewCtx) {
      throw new Error('无法创建预览画布');
    }

    // 填充白色背景
    previewCtx.fillStyle = '#ffffff';
    previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);

    // 设置最高质量图像平滑
    previewCtx.imageSmoothingEnabled = true;
    previewCtx.imageSmoothingQuality = 'high';

    // 计算内容高度（像素）
    const imgHeightPx = mmToPxForPreview(contentHeight, previewDpi);

    // 直接绘制，保持原始清晰度
    previewCtx.drawImage(sourceCanvas, 0, 0, sourceCanvas.width, sourceCanvas.height, marginLeftPx, marginTopPx, contentWidthPx, imgHeightPx);

    // 使用PNG格式，最高质量（1.0）
    images.push(previewCanvas.toDataURL('image/png', 1.0));

    return {
      images,
      width,
      height: totalHeightPx, // 返回实际像素高度
      totalPages: 1,
      isPagination: false,
    };
  };

  /**
   * 导出指定元素为 PDF
   */
  const exportToPDF = async (options: ExportPDFOptions) => {
    const {
      element,
      filename = `report-${Date.now()}.pdf`,
      width = 210,
      height = 297,
      quality = 1,
      margin = [10, 10, 10, 10],
      scale = 2,
      enablePagination = false,
      modulePageBreaks = [],
    } = options;

    let targetElement: HTMLElement | null = null;
    if (typeof element === 'string') {
      targetElement = document.querySelector(element) as HTMLElement;
    } else {
      targetElement = element;
    }

    if (!targetElement) {
      throw new Error('未找到要导出的元素');
    }

    await nextTick();

    const { modulePositions, pageBreakModules } = getModulePositions(targetElement, modulePageBreaks);

    const canvas = await html2canvas(targetElement, {
      scale,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      width: targetElement.scrollWidth,
      height: targetElement.scrollHeight,
    });

    const imgWidth = width - margin[1] - margin[3];
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const pageHeight = height - margin[0] - margin[2];

    const imgData = canvas.toDataURL('image/png', quality);

    // 如果启用了分页，且（内容超过一页 或 配置了模块分页），则执行分页逻辑
    const hasModulePageBreaks = modulePageBreaks.length > 0;
    if (enablePagination && (imgHeight > pageHeight || hasModulePageBreaks)) {
      const modulePositionsInMm = modulePositions.map((mp) => {
        const canvasTop = (mp.top * canvas.height) / targetElement.scrollHeight;
        const canvasHeight = (mp.height * canvas.height) / targetElement.scrollHeight;
        const topInMm = (canvasTop * imgWidth) / canvas.width;
        const heightInMm = (canvasHeight * imgWidth) / canvas.width;
        return {
          module: mp.module,
          top: topInMm,
          height: heightInMm,
          needsPageBreak: pageBreakModules.has(mp.module),
        };
      });

      const pageBreaks: number[] = [0];
      let currentPageEnd = pageHeight;

      // 处理普通模块分页，累积分页点
      for (const modulePos of modulePositionsInMm) {
        const result = processNormalModulePagination({
          modulePos,
          pageBreaks: [...pageBreaks], // 传递当前的分页点列表
          currentPageEnd,
          pageHeight,
        });
        // 更新分页点和当前页结束位置，保留已有的分页点
        pageBreaks.splice(0, pageBreaks.length, ...result.newPageBreaks);
        currentPageEnd = result.newCurrentPageEnd;
      }

      pageBreaks.sort((a, b) => a - b);
      const uniquePageBreaks = Array.from(new Set(pageBreaks)).filter((pb) => pb >= 0 && pb <= imgHeight);

      if (uniquePageBreaks.length === 0 || uniquePageBreaks[0] !== 0) {
        uniquePageBreaks.unshift(0);
        uniquePageBreaks.sort((a, b) => a - b);
      }

      const lastPageBreak = uniquePageBreaks[uniquePageBreaks.length - 1];
      if (lastPageBreak + pageHeight < imgHeight) {
        let currentBreak = lastPageBreak;
        while (currentBreak + pageHeight < imgHeight) {
          currentBreak += pageHeight;
          uniquePageBreaks.push(currentBreak);
        }
      }

      // eslint-disable-next-line new-cap
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [width, height],
        compress: true, // 启用压缩
      });

      for (let page = 0; page < uniquePageBreaks.length; page++) {
        const contentStartY = uniquePageBreaks[page];
        const contentEndY = Math.min(page === uniquePageBreaks.length - 1 ? imgHeight : uniquePageBreaks[page + 1], imgHeight);

        if (page > 0) {
          pdf.addPage();
        }

        const contentPageHeight = contentEndY - contentStartY;
        const sourceY = (contentStartY * canvas.height) / imgHeight;
        const sourceHeight = (contentPageHeight * canvas.height) / imgHeight;

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = sourceHeight;
        const tempCtx = tempCanvas.getContext('2d');

        if (!tempCtx) {
          throw new Error('无法创建页面画布');
        }

        tempCtx.drawImage(canvas, 0, sourceY, canvas.width, sourceHeight, 0, 0, canvas.width, sourceHeight);

        const pageImgData = tempCanvas.toDataURL('image/png', quality);

        pdf.addImage(pageImgData, 'PNG', margin[3], margin[0], imgWidth, contentPageHeight);
      }

      pdf.save(filename);
    } else {
      const pdfHeight = imgHeight + margin[0] + margin[2];

      // eslint-disable-next-line new-cap
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [width, pdfHeight],
        compress: true, // 启用压缩
      });

      pdf.addImage(imgData, 'PNG', margin[3], margin[0], imgWidth, imgHeight);
      pdf.save(filename);
    }
  };

  return {
    previewPDF,
    exportToPDF,
  };
}
