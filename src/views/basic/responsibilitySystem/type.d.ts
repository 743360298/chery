export class UserInfo {
  avatar: string;
  delFlag: string;
  email: string;
  id: string;
  orgCode: string;
  orgCodeDictText: string;
  realname: string;
  roleCode: string;
  status: string;
  username: string;
}
export class Unit {
  brandDictId: string;
  brandName: string;
  companyName: string;
  companyRootId: string;
  companySnapshotId: string;
  countryDictId: string;
  countryName: string;
  createTime: string;
  isEnabled: string;
  key: string;
  regionDepth: string;
  regionDepthCode: string;
  regionDictId: string;
  regionName: string;
  unitCode: string;
  unitName: string;
  updateTime: string;
}
export class CreateUserInfo {
  orgCode_dictText: string;
  orgCode: string;
  roleCode: string;
  id: string;
  avatar: string;
  delFlag: string;
  email: string;
  username: string;
  realname: string;
  status: string;
}

export class AddParam {
  memberType: string;
  type: string;
  key: string;
  commandBy: string;
  createTime: string;
  roleCode: string;

  // email: string;
  // commandByName: string;
  // department: string;
  // departmentName: string;
  // unitManagement: string;
  // createDepartment: string;
  userInfo: UserInfo = new UserInfo();
  createUserInfo: CreateUserInfo = new CreateUserInfo();
  // unit: Unit = new Unit();
  regionOrgPlatNodeOutDto: Unit = new Unit();
}
