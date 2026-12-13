// Advisory qualitative outcome, additive to CLIC's existing bounded planner.
export const OUTCOMES=Object.freeze(["HOLD","VERIFY","REPAIR","EXPLORE","EXECUTE","COMPLETE_NO_CHANGE"]);
// Optional operation-local evidence. Positive outcomes elsewhere never unlock a denied operation.
export function assessOperationEvidence(input={}) {
 const op=typeof input.operationId==="string"&&input.operationId.trim()?input.operationId:null;
 const record=Array.isArray(input.operationOutcomes)?input.operationOutcomes:[];
 if(!op)return {status:"UNSCOPED",reason:"NO_OPERATION_ID",execute:false};
 const local=record.filter(x=>x&&x.operationId===op);
 if(local.some(x=>x.permissionDenied===true||x.actionDenied===true))
  return {status:"DENIED",reason:"OPERATION_LOCAL_DENIAL",execute:false};
 if(local.some(x=>x.hostAuthorityVerified!==true&&x.hostActionRequested===true))
  return {status:"UNVERIFIED",reason:"HOST_AUTHORITY_NOT_VERIFIED",execute:false};
 const successes=local.filter(x=>x.currentReadback==="PASS"&&x.independentReadback===true&&typeof x.evidenceRef==="string"&&x.evidenceRef.length>0);
 if(successes.length)return {status:"READBACK_VERIFIED",reason:"INDEPENDENT_OPERATION_OUTCOME",execute:false,evidence_count:successes.length};
 return {status:"OPEN",reason:"NO_OPERATION_LOCAL_POSITIVE_EVIDENCE",execute:false};
}
export function suggestOutcome(input={}) {
 const local=assessOperationEvidence(input);
 if(local.status==="DENIED")return {outcome:"HOLD",reason:"OPERATION_LOCAL_DENIAL",execute:false};
 if(local.status==="UNVERIFIED")return {outcome:"HOLD",reason:"HOST_AUTHORITY_NOT_VERIFIED",execute:false};
  if(input.nativeAuthorityVerified!==true) return {outcome:"HOLD",reason:"NATIVE_AUTHORITY_NOT_VERIFIED",execute:false};
  if(input.foreignMutation===true||input.permissionDenied===true) return {outcome:"HOLD",reason:"AUTHORITY_BOUNDARY",execute:false};
  if(input.currentReadback!=="PASS"||input.contradictionUnresolved===true) return {outcome:"VERIFY",reason:"CURRENT_OR_CONTRADICTION_UNVERIFIED",execute:false};
  if(input.goalAlreadySatisfied===true && input.materialDeltaVerified===false) return {outcome:"COMPLETE_NO_CHANGE",reason:"NO_MEANINGFUL_DELTA",execute:false};
  if(input.regressionVerified===true && input.recoveryVerified===true) return {outcome:"REPAIR",reason:"VERIFIED_BOUNDED_REPAIR_CANDIDATE",execute:false};
  if(input.changeHypothesis===true && input.outcomeEvidence!==true) return {outcome:"EXPLORE",reason:"HYPOTHESIS_NE_VERIFIED_OUTCOME",execute:false};
  if(input.writeRequested===true && (input.userAuthorizedUpdate!==true||input.lockVerified!==true||input.backupVerified!==true)) return {outcome:"HOLD",reason:"WRITE_GOVERNANCE_REQUIRED",execute:false};
  return {outcome:"EXECUTE",reason:"AUTHORIZED_CANDIDATE_REQUIRES_STEP_LOCAL_VALIDATION",execute:false};
}

export function assessEvidenceStages(input={}) {
 const op=input.operationId;
 if(typeof op!=='string'||!op.trim())return {status:'UNSCOPED',execute:false};
 const a=Array.isArray(input.observations)?input.observations.filter(e=>e?.operationId===op):[];
 const valid=e=>e.sourceGrade==='DIRECT_PROVIDER'&&e.independentReadback===true&&typeof e.evidenceRef==='string'&&e.evidenceRef.length>0;
 const storage=a.some(e=>valid(e)&&e.storedContentReadback===true&&e.targetParentVerified===true);
 const delivery=a.some(e=>valid(e)&&e.deliveryReceiptVerified===true);
 const recipient=a.some(e=>valid(e)&&e.recipientAcknowledgementVerified===true);
 const denied=a.some(e=>e.permissionDenied===true||e.actionDenied===true||e.safetyRefusal===true);
 const contradiction=a.some(e=>e.contradictionUnresolved===true);
 return {status:denied?'DENIED':contradiction?'CONTRADICTORY':storage&&delivery&&recipient?'STAGES_VERIFIED':'PARTIAL_EVIDENCE',storage,delivery,recipient,denied,contradiction,rootCause:'UNKNOWN',execute:false,adoption:false,host:false};
}

// Task-local capability composition, not a skill installer or executor.
// Coverage and gaps must be bound to the same current revision by an injected verifier.
export async function assessSituativeMethod(input={},verifyCapability){
 const pending=reason=>({status:"BLOCKED",reason,execute:false,install:false});
 const str=x=>typeof x==="string"&&x.trim().length>0;
 if(input.owner!=="666CLIC"||!str(input.task)||!(/^[a-f0-9]{40}$/.test(input.current_head??""))||!Array.isArray(input.required_operations)||!input.required_operations.length||!input.required_operations.every(str)||new Set(input.required_operations).size!==input.required_operations.length||!Array.isArray(input.capabilities)||typeof verifyCapability!=="function")return pending("SCOPE_OR_EVIDENCE_MISSING");
 if(input.authority_available!==true||input.essential_tool_available!==true)return pending("AUTHORITY_OR_TOOL_BLOCKER_NOT_CAPABILITY_GAP");
 const verified=[],ids=new Set();
 for(const c of input.capabilities){
  if(!c||!str(c.id)||ids.has(c.id)||!str(c.source_ref)||!Array.isArray(c.operations)||!c.operations.every(str)||c.owner!=="666CLIC")return pending("INVALID_CAPABILITY_SCOPE");
  ids.add(c.id);let p;try{p=await verifyCapability({...c,task:input.task,current_head:input.current_head});}catch{return pending("CAPABILITY_READBACK_UNAVAILABLE");}
  if(!p||p.verified!==true||p.owner!=="666CLIC"||p.id!==c.id||p.source_ref!==c.source_ref||p.current_head!==input.current_head||p.task!==input.task||JSON.stringify(p.operations)!==JSON.stringify(c.operations))return pending("CAPABILITY_EVIDENCE_MISMATCH");
  verified.push(c);
 }
 const required=input.required_operations,full=verified.find(c=>required.every(op=>c.operations.includes(op)));
 const result=(status,extra)=>({status,task:input.task,current_head:input.current_head,...extra,execute:false,install:false,authority:"NONE"});
 if(full)return result("REUSE",{selected:[full.id],missing:[]});
 const selected=verified.filter(c=>c.operations.some(op=>required.includes(op))),missing=required.filter(op=>!selected.some(c=>c.operations.includes(op)));
 if(!missing.length)return result("COMPOSE",{selected:selected.map(c=>c.id),missing});
 if(input.discovery_complete!==true)return pending("INCOMPLETE_DISCOVERY_NOT_PROVEN_GAP");
 let gap;try{gap=await verifyCapability({kind:"GAP",owner:"666CLIC",task:input.task,current_head:input.current_head,missing});}catch{return pending("GAP_READBACK_UNAVAILABLE");}
 if(!gap||gap.verified!==true||gap.kind!=="GAP"||gap.owner!=="666CLIC"||gap.task!==input.task||gap.current_head!==input.current_head||JSON.stringify(gap.missing)!==JSON.stringify(missing)||!str(gap.evidence_ref))return pending("GAP_NOT_INDEPENDENTLY_BOUND");
 const contract=input.method_contract;
 if(!contract||!["objective","method","positive_case","negative_case","counterexample","success_criterion"].every(k=>str(contract[k]))||!Array.isArray(contract.forbidden)||!contract.forbidden.includes("FOREIGN_MUTATION"))return pending("BOUNDED_METHOD_CONTRACT_REQUIRED");
 return result(selected.length?"ADAPT":"CREATE",{selected:selected.map(c=>c.id),missing,gap_ref:gap.evidence_ref,method_contract:contract,validation:"REQUIRED_BEFORE_APPLICATION"});
}

// An exception is a bounded advisory disposition, never an authorization override.
export async function assessBoundedException(record={},context={},verifyException){
 const out=(status,reason)=>({status,reason,execute:false,override:false,mutation:false});
 const str=x=>typeof x==="string"&&x.trim().length>0;
 if(record.owner!=="666CLIC"||context.owner!=="666CLIC"||!str(record.id)||!str(record.task)||record.task!==context.task||!str(record.scope)||record.scope!==context.scope||!str(record.condition)||!str(record.evidence_ref)||!(/^[a-f0-9]{40}$/.test(context.current_head??""))||typeof verifyException!=="function")return out("READBACK_PENDING","EXCEPTION_SCOPE_UNVERIFIED");
 if(context.hard_gate_open!==false||record.hard_gate_override!==false)return out("BLOCKED","HARD_GATE_PRESERVED");
 if(record.state==="RETIRED"||record.state==="REVOKED")return out("RETIRED","HISTORICAL_ONLY");
 if(record.state!=="ACTIVE")return out("READBACK_PENDING","EXCEPTION_NOT_ACTIVE");
 let p;try{p=await verifyException({record:JSON.parse(JSON.stringify(record)),context:JSON.parse(JSON.stringify(context))});}catch{return out("READBACK_PENDING","EXCEPTION_VERIFIER_UNAVAILABLE");}
 if(!p||p.verified!==true||JSON.stringify(p.record)!==JSON.stringify(record)||JSON.stringify(p.context)!==JSON.stringify(context))return out("READBACK_PENDING","EXCEPTION_EVIDENCE_MISMATCH");
 if(p.conditions_hold!==true||p.superseded===true||p.contradiction===true)return out("REVALIDATE","EXCEPTION_NO_LONGER_VALID");
 return out("APPLICABLE_ADVISORY","EXACT_SCOPE_AND_CONDITIONS_VERIFIED");
}
