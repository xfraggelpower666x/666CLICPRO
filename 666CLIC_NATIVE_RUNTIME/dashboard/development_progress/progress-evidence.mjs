// Pure verified CLIC task-ledger presenter. Does not detect background activity.
const STATUSES=new Set(["OPEN","IN_PROGRESS","DONE","BLOCKED"]);
export function renderProgress(candidate={}) {
  if(candidate.status!=="ACTIVE"||candidate.authority!=="666CLIC_REPO_CURRENT"||!candidate.source_revision||!Array.isArray(candidate.tasks)) return {visible:false,reason:"NO_VERIFIED_ACTIVE_CLIC_WORK"};
  const ids=new Set();let done=0;
  for(const task of candidate.tasks){
    if(!task||typeof task.id!=="string"||!task.id||ids.has(task.id)||!STATUSES.has(task.status)) return {visible:false,reason:"INVALID_TASK_LEDGER"};
    ids.add(task.id);
    if(task.status==="DONE"){if(!Array.isArray(task.evidence)||task.evidence.length===0||task.evidence.some(x=>typeof x!=="string"||!x.trim()))return{visible:false,reason:"DONE_WITHOUT_EVIDENCE"};done++;}
  }
  if(!ids.size)return {visible:false,reason:"NO_VERIFIED_TASK_IDS"};
  return {visible:true,total:ids.size,done,percent:Math.round(done/ids.size*100),source_revision:candidate.source_revision};
}

// Presentation only: advisory evidence is not task completion.
export function renderAdaptivePosition(position,current_head){
 if(!position||position.status!=="ADVISORY_ONLY"||position.current_head!==current_head||position.mutation!==false||position.auto_dispatch!==false||!position.advice)return {visible:false,reason:"ADAPTIVE_POSITION_UNVERIFIED"};
 return {visible:true,kind:"ADVISORY_ONLY",current_head,stream_id:position.stream_id,return_anchor:position.return_anchor,strategy_status:position.advice.status,reason:position.advice.reason,next_action:position.advice.next_action,continuation:position.continuation?.candidates??[],learning_status:position.learning?.status??"INSUFFICIENT_DATA",completion_claim:false,auto_dispatch:false};
}

// Report depth never changes source evidence, modality or authority.
export function renderSemanticEvidenceReport(position,current_head,detail="standard"){
 if(!position||position.status!=="ADVISORY_ONLY"||position.current_head!==current_head||position.execute!==false||!position.method||!["compact","standard","expert"].includes(detail))return {visible:false,reason:"REPORT_SOURCE_UNVERIFIED"};
 const d=position.diagnosis;
 return {visible:true,detail,current_head,task:position.task,method_status:position.method.status,method_reason:position.method.reason??null,diagnosis_status:d?.status??"NOT_ASSESSED",supported_hypothesis:d?.supported_hypothesis??null,confirmed_cause:null,probe_ref:d?.probe_ref??null,blocked:position.plan.blocked,execution_authority:"NONE",completion_claim:false,...(detail==="expert"?{method:position.method,diagnosis:d,plan:position.plan}:{})};
}
