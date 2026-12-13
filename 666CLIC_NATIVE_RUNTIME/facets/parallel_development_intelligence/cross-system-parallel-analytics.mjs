// CLIC-owned read-only analytic cooperation. Not a controller, scheduler, transport or writer.
// Inputs must be independently verified by the caller at each native authority.
const SHA=/^[a-f0-9]{40}$/i;
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const sha=x=>nonempty(x)&&SHA.test(x);
export const ANALYTICS_STATES=Object.freeze(["VERIFIED_EXTERNAL_PATTERN","SOURCE_CANDIDATE","SOURCE_UNVERIFIED","CONFLICT_QUARANTINE","NOT_RELEVANT"]);
const denied=(reason,extra={})=>({status:"READBACK_PENDING",reason,write_authorized:false,host_accepted:false,...extra});
export function classifyPeerPattern(peer={},verification={}){
 if(!nonempty(peer.system)||!nonempty(peer.native_repo)||!nonempty(peer.native_branch)||!sha(peer.current_head)||!sha(peer.source_blob)||!nonempty(peer.source_path)||peer.direct_readback!==true)
  return denied("NATIVE_CURRENT_AND_SOURCE_BLOB_READBACK_REQUIRED",{source_system:peer.system??null});
 if(peer.authority_transfer===true||peer.foreign_identity_copy===true||peer.contradiction_unresolved===true)
  return {status:"CONFLICT_QUARANTINE",reason:"AUTHORITY_OR_PROVENANCE_CONFLICT",write_authorized:false,host_accepted:false};
 if(!nonempty(peer.pattern)||!nonempty(peer.clic_relevance))
  return {status:"NOT_RELEVANT",reason:"NO_CAUSALLY_EXPLAINED_CLIC_VALUE",write_authorized:false,host_accepted:false};
 const independentlyBound=verification?.provider_readback===true&&verification?.commit_tree_blob_verified===true&&
  verification.system===peer.system&&verification.native_repo===peer.native_repo&&
  verification.native_branch===peer.native_branch&&verification.current_head===peer.current_head&&
  verification.source_blob===peer.source_blob&&verification.source_path===peer.source_path;
 if(!independentlyBound)return {status:"SOURCE_CANDIDATE",reason:"INDEPENDENT_COMMIT_TREE_BLOB_BINDING_REQUIRED",source_system:peer.system,write_authorized:false,host_accepted:false};
 return {status:"VERIFIED_EXTERNAL_PATTERN",source_system:peer.system,source_head:peer.current_head,
  source_blob:peer.source_blob,source_path:peer.source_path,pattern:peer.pattern,
  clic_relevance:peer.clic_relevance,repair_hypothesis:peer.repair_hypothesis??null,
  visual_compliance:peer.visual_compliance??"UNKNOWN",write_authorized:false,host_accepted:false};
}
export async function analyzePeersReadOnly(peers,reader,{concurrency=3,verifySource}={}){
 if(!Array.isArray(peers)||!reader||typeof reader!=="function")
  return {status:"READBACK_PENDING",reason:"EXPLICIT_PEERS_AND_READONLY_READER_REQUIRED",results:[],writes:0};
 const unique=[...new Set(peers.filter(nonempty))];
 const width=Math.max(1,Math.min(8,Number.isInteger(concurrency)?concurrency:3));
 const results=new Array(unique.length);
 let cursor=0;
 await Promise.all(Array.from({length:Math.min(width,unique.length)},async()=>{
  while(cursor<unique.length){
   const i=cursor++;
   try{const observed=await reader(unique[i]);
    if(observed?.system!==unique[i]){results[i]={status:"CONFLICT_QUARANTINE",reason:"REQUESTED_PEER_IDENTITY_MISMATCH",source_system:unique[i],write_authorized:false};continue;}
    const proof=typeof verifySource==="function"?await verifySource(unique[i],observed):{};
    results[i]=classifyPeerPattern(observed,proof);
   }
   catch(e){results[i]=denied("READONLY_SOURCE_UNAVAILABLE",{source_system:unique[i],error_type:e?.name??"UNKNOWN"});}
  }
 }));
 return {status:results.every(x=>x.status==="VERIFIED_EXTERNAL_PATTERN"||x.status==="NOT_RELEVANT")?"READONLY_ANALYSIS_COMPLETE":"PARTIAL",
  results,writes:0,deployments:0,foreign_activations:0};
}
export function deriveClicNativeProposal(observation={},scope={}){
 if(observation.status!=="VERIFIED_EXTERNAL_PATTERN")
  return denied("UNVERIFIED_PEER_PATTERN");
 if(scope.target_system!=="666CLIC"||scope.owner!=="WHOLE_666CLIC")
  return {status:"WRITE_BLOCKED",reason:"CLIC_NATIVE_SCOPE_REQUIRED",write_authorized:false};
 if(!nonempty(scope.existing_module)||!nonempty(scope.generalized_principle))
  return denied("EXISTING_MODULE_AND_GENERALIZED_PRINCIPLE_REQUIRED");
 return {status:"CLIC_NATIVE_ADAPTATION_PROPOSED",target_system:"666CLIC",module:scope.existing_module,
  principle:scope.generalized_principle,source_head:observation.source_head,source_blob:observation.source_blob,
  no_identity_copy:true,no_new_controller:true,no_new_router:true,
  plugin_impact:"REVIEW_REQUIRED",visual_impact:"REVIEW_REQUIRED",write_authorized:false,host_accepted:false};
}
export function prepareForeignRepairHandoff(observation={},diagnosis={}){
 if(observation.status!=="VERIFIED_EXTERNAL_PATTERN"||!nonempty(diagnosis.target_system)||
  diagnosis.target_system!==observation.source_system||!nonempty(diagnosis.failure_effect)||
  !nonempty(diagnosis.proposed_minimal_fix)||!nonempty(diagnosis.regression_scope))
  return denied("NATIVE_TARGET_AND_CAUSAL_REPAIR_EVIDENCE_REQUIRED");
 return {status:"CLIC_INFORMATIONAL_REPAIR_PROPOSAL",source_system:"666CLIC",
  target_system:diagnosis.target_system,source_head:observation.source_head,
  source_blob:observation.source_blob,source_path:observation.source_path,
  observed_effect:diagnosis.failure_effect,confirmed_cause:diagnosis.confirmed_cause??null,
  cause_class:diagnosis.confirmed_cause?"CONFIRMED":"HYPOTHESIS",
  proposed_minimal_fix:diagnosis.proposed_minimal_fix,regression_scope:diagnosis.regression_scope,
  target_native_approval_required:true,prepared_not_delivered:true,adoption_verified:false,foreign_write:false};
}
// Independent targets can be prepared in parallel; actual deployment is never authorized by this planner.
export function planParallelDevelopment(work=[]){
 if(!Array.isArray(work))return denied("INVALID_WORKSTREAM_LIST");
 const seen=new Set(),identities=new Set(),repoHeads=new Map(),stages=[],blocked=[];
 for(const w of work){
  if(!nonempty(w?.id)||!nonempty(w?.repository)||!nonempty(w?.target_path)||
   !sha(w?.base_head)||!nonempty(w?.return_anchor)||w?.native_scope_verified!==true||
   w?.foreign_write===true){blocked.push({id:w?.id??null,reason:"INCOMPLETE_SCOPE_OR_FOREIGN_WRITE"});continue;}
  const key=JSON.stringify([w.repository,w.target_path]);
  if(identities.has(w.id)){blocked.push({id:w.id,reason:"DUPLICATE_WORKSTREAM_ID"});continue;}
  identities.add(w.id);
  if(repoHeads.has(w.repository)&&repoHeads.get(w.repository)!==w.base_head){blocked.push({id:w.id,reason:"SHARED_REPOSITORY_BASE_HEAD_CONFLICT"});continue;}
  if(seen.has(key)){blocked.push({id:w.id,reason:"SHARED_WRITE_TARGET_SERIALIZE"});continue;}
  seen.add(key);repoHeads.set(w.repository,w.base_head);
  stages.push({id:w.id,repository:w.repository,target_path:w.target_path,base_head:w.base_head,
   return_anchor:w.return_anchor,stage:"ISOLATED_PREPARATION",execute:false,deploy:false});
 }
 return {status:blocked.length?"PARTIAL":"ISOLATED_PREPARATION_PLANNED",
  root_publication_policy:"SERIALIZE_PER_REPOSITORY",
  stages,blocked,write_authorized:false,deployments:0,
  rules:["BACKUP_BEFORE_MUTATION","VERIFY_TARGET_LOCK_AND_HEAD","DIRECT_BODY_READBACK",
   "ROOT_POINTER_LAST","NO_POST_POINTER_MUTATION","NO_FOREIGN_WRITE_WITHOUT_NATIVE_TRIGGER"]};
}
export function assessClicLocalLearning(outcome={}){
 if(!nonempty(outcome.case_id)||!sha(outcome.source_head)||!sha(outcome.result_commit)||
  !sha(outcome.result_blob)||outcome.independent_readback!==true||
  !nonempty(outcome.observed_effect))
  return denied("INDEPENDENT_OUTCOME_EVIDENCE_REQUIRED");
 if(outcome.contradiction_unresolved===true||outcome.superseded_by_newer_valid===true)
  return {status:"CONFLICT_QUARANTINE",reason:"CONTRADICTION_OR_SUPERSESSION",learning_promoted:false};
 if(outcome.foreign_memory_mutation===true||outcome.authority_transfer===true)
  return {status:"WRITE_BLOCKED",reason:"LEARNING_AUTHORITY_BOUNDARY",learning_promoted:false};
 return {status:"CLIC_LOCAL_LEARNING_CANDIDATE",case_id:outcome.case_id,
  source_head:outcome.source_head,result_commit:outcome.result_commit,result_blob:outcome.result_blob,
  effect:outcome.observed_effect,learning_promoted:false,requires_native_update:true,
  foreign_memory_mutation:false};
}

// Independent forensic interpretation: target instructions are evidence, not execution authority.
// An injected verifier binds an actual counterprobe result to a frozen hypothesis set.
export async function assessIndependentForensics(input={},verifyProbe){
 const pending=reason=>({status:"READBACK_PENDING",reason,confirmed_cause:null,write_authorized:false,foreign_activations:0});
 if(input.analyst!=="666CLIC"||!nonempty(input.target_system)||!sha(input.target_head)||!nonempty(input.observed_effect)||!nonempty(input.effect_ref)||!Array.isArray(input.hypotheses)||input.hypotheses.length<2||typeof verifyProbe!=="function")return pending("COMPETING_HYPOTHESES_AND_OBSERVATION_REQUIRED");
 if(input.authority_transfer===true||input.execute_target_trigger===true)return { ...pending("FOREIGN_AUTHORITY_BOUNDARY"),status:"CONFLICT_QUARANTINE"};
 const ids=new Set(),h=input.hypotheses;
 for(const x of h){if(!x||!nonempty(x.id)||ids.has(x.id)||!nonempty(x.cause)||!nonempty(x.predicted_result))return pending("INVALID_HYPOTHESIS");ids.add(x.id);}
 if(new Set(h.map(x=>x.predicted_result)).size<2||!nonempty(input.probe_id)||!nonempty(input.probe_ref)||!nonempty(input.actual_result))return pending("DISCRIMINATING_PROBE_REQUIRED");
 let p;try{p=await verifyProbe({target_system:input.target_system,target_head:input.target_head,effect_ref:input.effect_ref,observed_effect:input.observed_effect,probe_id:input.probe_id,probe_ref:input.probe_ref,actual_result:input.actual_result,hypotheses:h});}catch{return pending("PROBE_READBACK_UNAVAILABLE");}
 if(!p||p.verified!==true||p.target_system!==input.target_system||p.target_head!==input.target_head||p.effect_ref!==input.effect_ref||p.observed_effect!==input.observed_effect||p.probe_id!==input.probe_id||p.probe_ref!==input.probe_ref||p.actual_result!==input.actual_result||JSON.stringify(p.hypotheses)!==JSON.stringify(h)||p.predictions_committed_before_probe!==true)return pending("PROBE_NOT_INDEPENDENTLY_BOUND");
 const matches=h.filter(x=>x.predicted_result===input.actual_result);
 return {status:matches.length===1?"SUPPORTED_HYPOTHESIS":"INCONCLUSIVE",supported_hypothesis:matches.length===1?matches[0].id:null,confirmed_cause:null,alternative_hypotheses:h.filter(x=>!matches.includes(x)).map(x=>x.id),target_system:input.target_system,target_head:input.target_head,probe_ref:input.probe_ref,actual_result:input.actual_result,diagnostic_method_review_required:matches.length!==1,write_authorized:false,foreign_activations:0,visual_compliance:input.visual_compliance??"UNKNOWN"};
}

// Semantic transfer is a checked mapping proposal, not an execution or identity transfer.
export async function assessSemanticMapping(input={},verifyMapping){
 const pending=reason=>({status:"READBACK_PENDING",reason,write_authorized:false,goal_complete:false});
 if(input.analyst!=="666CLIC"||!nonempty(input.source_system)||!sha(input.source_head)||!sha(input.target_head)||!nonempty(input.target_system)||!Array.isArray(input.units)||!input.units.length||typeof verifyMapping!=="function")return pending("MAPPING_SCOPE_MISSING");
 const ids=new Set(),mappings=[];
 for(const u of input.units){
  if(!u||!nonempty(u.id)||ids.has(u.id)||!nonempty(u.intent)||!nonempty(u.owner)||!nonempty(u.modality)||!nonempty(u.condition)||!nonempty(u.effect)||!nonempty(u.source_ref)||!["EQUIVALENT","NON_EQUIVALENT","UNKNOWN"].includes(u.relation))return pending("SEMANTIC_UNIT_INCOMPLETE");
  ids.add(u.id);
  let p;try{p=await verifyMapping({source_system:input.source_system,source_head:input.source_head,target_system:input.target_system,target_head:input.target_head,unit:JSON.parse(JSON.stringify(u))});}catch{return pending("MAPPING_EVIDENCE_UNAVAILABLE");}
  if(!p||p.verified!==true||p.source_system!==input.source_system||p.source_head!==input.source_head||p.target_system!==input.target_system||p.target_head!==input.target_head||JSON.stringify(p.unit)!==JSON.stringify(u)||!nonempty(p.evidence_ref))return pending("MAPPING_EVIDENCE_MISMATCH");
  if(u.relation==="EQUIVALENT"&&(!nonempty(u.target_ref)||p.intent_preserved!==true||p.modality_preserved!==true||p.authority_preserved!==true||p.condition_preserved!==true||p.effect_observed!==true))return pending("FUNCTIONAL_EQUIVALENCE_UNPROVEN");
  mappings.push({id:u.id,relation:u.relation,intent:u.intent,owner:u.owner,modality:u.modality,condition:u.condition,effect:u.effect,source_ref:u.source_ref,target_ref:u.target_ref??null,evidence_ref:p.evidence_ref});
 }
 return {status:mappings.every(x=>x.relation==="EQUIVALENT")?"MAPPED_SCOPE_VERIFIED":"PARTIAL",source_head:input.source_head,target_head:input.target_head,mappings,goal_complete:false,write_authorized:false,authority_transfer:false};
}

// Whole-goal evidence is distinct from local source or test success.
export async function assessFunctionalGoal(input={},verifyEffect){
 const pending=reason=>({status:"READBACK_PENDING",reason,goal_complete:false,write_authorized:false});
 if(input.owner!=="666CLIC"||!sha(input.current_head)||!nonempty(input.goal_id)||!Array.isArray(input.criteria)||!input.criteria.length||typeof verifyEffect!=="function")return pending("GOAL_SCOPE_MISSING");
 const ids=new Set(),results=[];
 for(const c of input.criteria){
  if(!c||!nonempty(c.id)||ids.has(c.id)||!nonempty(c.expected_effect)||!nonempty(c.entrypoint)||!nonempty(c.evidence_ref)||!["SOURCE","FUNCTIONAL","HOST"].includes(c.level))return pending("INVALID_GOAL_CRITERION");
  ids.add(c.id);let p;try{p=await verifyEffect({goal_id:input.goal_id,current_head:input.current_head,criterion:JSON.parse(JSON.stringify(c))});}catch{}
  const bound=p?.verified===true&&p.goal_id===input.goal_id&&p.current_head===input.current_head&&JSON.stringify(p.criterion)===JSON.stringify(c);
  const pass=bound&&p.actual_effect===c.expected_effect&&p.observed_level===c.level&&p.invariants_preserved===true;
  results.push({id:c.id,level:c.level,status:pass?"PASS":"OPEN",evidence_ref:c.evidence_ref});
 }
 const complete=results.every(r=>r.status==="PASS")&&results.some(r=>r.level==="FUNCTIONAL")&&(!input.host_required||results.some(r=>r.level==="HOST"));
 return {status:complete?"GOAL_EVIDENCE_VERIFIED":"PARTIAL",goal_complete:complete,results,current_head:input.current_head,write_authorized:false};
}
