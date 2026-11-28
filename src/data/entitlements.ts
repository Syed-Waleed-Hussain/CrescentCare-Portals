import { demoDate, policy } from './memberData'

export const facilityEntitlements = {
  'willow-hospital':['hospital'],
  'cedar-clinic':['clinic'],
  'lumen-lab':['lab'],
  'palm-hospital':['hospital'],
  'birch-lab':['lab'],
} as const
export function facilityEntitlement(facilityId:string,policyId:string){
  const services=facilityEntitlements[facilityId as keyof typeof facilityEntitlements]
  return services&&policyId===policy.id&&demoDate>=policy.startsOn&&demoDate<=policy.endsOn
    ? {facilityId,policyId,services,startsOn:policy.startsOn,endsOn:policy.endsOn,status:'Configured demo relationship'}
    : undefined
}

