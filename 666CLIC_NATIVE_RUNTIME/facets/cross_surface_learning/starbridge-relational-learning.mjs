// CLIC-owned StarBridge relational learning; pure source validation, no transport or foreign writes.
const SHA=/^[a-f0-9]{40}$/i;
const STATES=['CANDIDATE','LEARNING','VALIDATED','INTEGRATED','REJECTED','INSUFFICIENT_DATA'];
const LINKS=['enables','blocks','depends_on','explains','contradicts','supersedes','suggested_by'];
const validName=value=>typeof value==='string'&&value.length>=2&&value.length<=128;
const unique=values=>values.length===new Set(values).size;
export function classifyPeerLearning(caseRecord={},localFeedback=null){
 const errors=[];
 if(!validName(caseRecord.case_id))errors.push('CASE_ID_REQUIRED');
 if(!['666CLIC','LYVRA'].includes(caseRecord.origin_system))errors.push('UNKNOWN_SOURCE_AUTHORITY');
 if(!SHA.test(caseRecord.source_head??''))errors.push('SOURCE_COMMIT_REQUIRED');
 if(!validName(caseRecord.source_path)||caseRecord.source_path.includes('..'))errors.push('SAFE_SOURCE_PATH_REQUIRED');
 if(!validName(caseRecord.scope))errors.push('SCOPE_REQUIRED');
 if(!Array.isArray(caseRecord.observations)||caseRecord.observations.length===0)errors.push('ACTUAL_OBSERVATION_REQUIRED');
 if(!Array.isArray(caseRecord.relations)||caseRecord.relations.length===0)errors.push('RELATION_REQUIRED');
 else for(const r of caseRecord.relations)if(!LINKS.includes(r?.type)||!validName(r?.from)||!validName(r?.to)||!validName(r?.why))errors.push('UNEXPLAINED_RELATION');
 if(!validName(caseRecord.causal_hypothesis))errors.push('CAUSAL_HYPOTHESIS_REQUIRED');
 if(!Array.isArray(caseRecord.counterevidence))errors.push('COUNTEREVIDENCE_FIELD_REQUIRED');
 if(!Array.isArray(caseRecord.solution_alternatives)||caseRecord.solution_alternatives.length<2||!unique(caseRecord.solution_alternatives))errors.push('TWO_DISTINCT_SOLUTIONS_REQUIRED');
 if(caseRecord.authority_transfer===true||caseRecord.foreign_mutation===true||caseRecord.copy_peer_memory===true)errors.push('CROSS_SYSTEM_BOUNDARY');
 if(errors.length)return {status:'BLOCKED',errors:[...new Set(errors)],source:false,delivery:false,adoption:false,host:false,mutation:false};
 const record={status:'PEER_PROPOSAL',case_id:caseRecord.case_id,origin_system:caseRecord.origin_system,local_system:caseRecord.origin_system==='666CLIC'?'LYVRA':'666CLIC',proposed_relations:caseRecord.relations,source:true,delivery:false,adoption:false,host:false,local_learning:'INSUFFICIENT_DATA',mutation:false};
 if(!localFeedback)return record;
 if(!['666CLIC','LYVRA'].includes(localFeedback.local_owner)||localFeedback.local_owner!==record.local_system||!STATES.includes(localFeedback.state))return {...record,status:'BLOCKED',reason:'LOCAL_AUTHORITY_REQUIRED'};
 if(!validName(localFeedback.outcome_evidence)||!validName(localFeedback.local_interpretation)||!Array.isArray(localFeedback.contradictions))return {...record,status:'BLOCKED',reason:'CAUSAL_OUTCOME_EVIDENCE_REQUIRED'};
 if(localFeedback.state==='INTEGRATED'&&localFeedback.independent_native_readback!==true)return {...record,status:'BLOCKED',reason:'LOCAL_NATIVE_READBACK_REQUIRED'};
 return {...record,status:'LOCALLY_ASSESSED',local_learning:localFeedback.state,local_interpretation:localFeedback.local_interpretation,contradictions:localFeedback.contradictions,outcome_evidence:localFeedback.outcome_evidence,adoption:localFeedback.state==='INTEGRATED'&&localFeedback.independent_native_readback===true};
}

// Local learning intake: no peer identity transfer, no automatic promotion.
export async function assessLocalAdaptiveLearning(candidate,{current_head,verifyOutcome}={}){
 const pending=reason=>({status:"READBACK_PENDING",reason,promotion:false,mutation:false});
 if(!candidate||candidate.status!=="CANDIDATE"||candidate.promotion!==false||!SHA.test(current_head??"")||!SHA.test(candidate.source_head??"")||!validName(candidate.task)||!validName(candidate.strategy)||!validName(candidate.prerequisite_key)||!validName(candidate.evidence_ref)||typeof verifyOutcome!=="function")return pending("LOCAL_CANDIDATE_OR_VERIFIER_MISSING");
 let proof;try{proof=await verifyOutcome({...candidate,current_head});}catch{return pending("OUTCOME_READBACK_UNAVAILABLE");}
 if(!proof||proof.verified!==true||proof.owner!=="666CLIC"||proof.current_head!==current_head||["task","strategy","prerequisite_key","source_head","evidence_ref","observed_outcome"].some(k=>proof[k]!==candidate[k]))return pending("OUTCOME_NOT_BOUND");
 if(!validName(proof.intervention)||!validName(proof.causal_hypothesis)||!validName(proof.outcome_evidence)||!Array.isArray(proof.counterevidence)||!proof.counterevidence.every(validName)||!Array.isArray(proof.validity_conditions)||!proof.validity_conditions.length||!proof.validity_conditions.every(validName)||!validName(proof.counterprobe))return pending("CAUSAL_FIELDS_MISSING");
 return {status:"LOCAL_LEARNING_REVIEW_CANDIDATE",owner:"666CLIC",current_head,task:candidate.task,strategy:candidate.strategy,prerequisite_key:candidate.prerequisite_key,source_head:candidate.source_head,evidence_ref:candidate.evidence_ref,observed_outcome:candidate.observed_outcome,intervention:proof.intervention,causal_hypothesis:proof.causal_hypothesis,outcome_evidence:proof.outcome_evidence,counterevidence:[...proof.counterevidence],validity_conditions:[...proof.validity_conditions],counterprobe:proof.counterprobe,promotion:false,mutation:false};
}

// Revalidate retained evidence by dependency, not by age alone. Never delete history.
export async function revalidateLocalExperience(records,current_head,verifyDependency){
 const pending=reason=>({status:"READBACK_PENDING",reason,retained:[],mutation:false});
 if(!SHA.test(current_head??"")||!Array.isArray(records)||typeof verifyDependency!=="function")return pending("CURRENT_OR_VERIFIER_MISSING");
 const byId=new Map();
 for(const r of records){if(!r||!validName(r.id)||byId.has(r.id)||!SHA.test(r.source_head??"")||!validName(r.evidence_ref)||!Array.isArray(r.dependencies)||!Array.isArray(r.validity_conditions)||!r.validity_conditions.length)return pending("INVALID_EXPERIENCE_RECORD");byId.set(r.id,r);}
 const results=new Map(),visiting=new Set();
 async function visit(id){
  if(results.has(id))return results.get(id);
  if(visiting.has(id)||!byId.has(id))return "READBACK_PENDING";
  visiting.add(id);const r=byId.get(id);let status="REUSABLE";
  for(const d of r.dependencies){const s=await visit(d);if(s!=="REUSABLE")status="REVALIDATE";}
  let p;try{p=await verifyDependency({id:r.id,source_head:r.source_head,evidence_ref:r.evidence_ref,current_head,validity_conditions:[...r.validity_conditions],dependencies:[...r.dependencies]});}catch{}
  if(!p||p.verified!==true||p.id!==r.id||p.source_head!==r.source_head||p.evidence_ref!==r.evidence_ref||p.current_head!==current_head||JSON.stringify(p.validity_conditions)!==JSON.stringify(r.validity_conditions)||JSON.stringify(p.dependencies)!==JSON.stringify(r.dependencies)||p.conditions_hold!==true)status="REVALIDATE";
  visiting.delete(id);results.set(id,status);return status;
 }
 for(const id of byId.keys())await visit(id);
 return {status:"ADVISORY_ONLY",current_head,retained:records.map(r=>({id:r.id,status:results.get(r.id),evidence_ref:r.evidence_ref,source_head:r.source_head})),mutation:false,promotion:false};
}
