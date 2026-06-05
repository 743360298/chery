export interface IndicatorLibraryFormData {
  coding: string | null;
  name: string;
  status: string;
  category: string | null;
  deptIds: string[];
  frequency: string | null;
  type: string | null;
  indicatorDesc: string;
  calcFormula: string;
  dataCaliber: string;
  inputData: string;
  outputData: string;
  dataSource: string | null;
  sourceSystem: string[];
}
