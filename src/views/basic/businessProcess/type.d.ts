export const STATUS_ENABLED = 1;
export const STATUS_DISABLED = 2;

export class OwnerItem {
  id: string;
  processNodeId: string;
  name: string;
  name_dictText: string;
  responsibleDepartment: string;
  responsibleDepartment_dictText: string;
  region: string;
}

export class DocsItem {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: string;
  associatePerson: string;
  associateTime: string;
  suffix: string;
  url: string;
}

export class AddNodeParam {
  name: string;
  level: string;
  parentName: string;
  parentId: string;
  ruleId: string;
  ruleName: string;
  sodId: string;
  sodName: string;
  businessDomain: string;
  processOwner: string;
  updateBy_dictText: string;
  processOwner_dictText: string;
  status: string = STATUS_ENABLED;
  businessSuccessFactors: string;
  processDefinitionPurpose: string;
  processType: string;
  docIdList: string;
  owners: OwnerItem[];
  docs: DocsItem[];
}
