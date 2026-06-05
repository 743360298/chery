import { baseFileItem } from '@/views/rectification/defectLedger/type';

export class fileUploadItem {
  id: string;
  fileName: string;
  fileSize: string;
  suffix: string;
  fileType: string;
  url: string;
  uploadBy: string;
  uploadTime: string;
  browseCount: string;
  downCount: string;
}

export class controlPointsItem {
  rtMasterId: string;
  kcpMaintenanceId: string;
  processName: string;
  controlPointCode: string;
  controlPointName: string;
  isKeyControlPoint: string;
  isImpactFinancialReport: string;
  internalControlDesc: string;
  testScenario: string;
  controlActivities: string;
  internalTestProcedure: string;

  docIdList: string[];
  fileUploadList: fileUploadItem[];
}

export class flawItem {
  coding: string;
  name: string;
  flawLevel: string;
  flawType: string;
  businessDomain: string;
  unitCode: string;
  processId: string;
  processName: string;
  flawDescribe: string;
  rectificationSuggestions: string;
  baseFiles: baseFileItem[];
}

/**
 * 表单数据
 */
export class FormData {
  workNo: string;
  createBy: string;
  createBy_dictText: string;
  sysOrgCode: string;
  id: string;
  coding: string;
  name: string;
  state: string;
  flawType: string;
  flawLevel: string;
  flawSource: string;
  businessDomain: string;
  admPersonCharge: string;
  principalPersonCharge: string;
  principalPersonCode: string;
  flawDescribe: string;
  rectificationSuggestions: string;
  unitCode: string;
  unitName: string;
  flawSubject: string;
  processId: string;
  processName: string;
  principalPersonChargeName: string;
  principalPersonName: string;
  admPersonChargeName: string;
  principalPersonCode_dictText: string;

  supervisoryPerson: string;
  supervisoryPersonName: string;
  supervisoryPersonWorkNo: string;
  supervisoryPersonCode: string;

  baseFiles: baseFileItem[];
  controlPointsList: controlPointsItem[];

  flawList: flawItem[];
}
