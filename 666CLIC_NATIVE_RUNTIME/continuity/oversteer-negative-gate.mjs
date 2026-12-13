// CLIC-only pre-rehydration diagnostic: pure evaluation, never host-level interceptor.
const CHECKS=new Set(["HOST_ASSUMPTION_AS_AUTHORITY","HISTORICAL_HANDOFF_PROMOTION","FOREIGN_NATIVE_AUTOACTIVATION","FACET_SCOPE_BLEED","RELATIONAL_FLATTENING","NEWER_VALID_EVOLUTION_LOSS","WORKSPACE_INHERITANCE","UNSUPPORTED_AUTO_FOREGROUND"]);
export function inspectOversteer(input={}){
 const violations=[];
 for(const key of CHECKS) if(input[key]===true)violations.push(key);
 const current=input.clic_current;
 if(!current||!(/^[0-9a-f]{40}$/.test(current.head??""))||current.direct_readback!==true)violations.push("CURRENT_NOT_DIRECTLY_VERIFIED");
 if(input.foreign_native_write===true)violations.push("FOREIGN_MUTATION_FORBIDDEN");
 if(input.pet_development!=="PAUSED")violations.push("PET_PAUSE_UNVERIFIED");
 return {status:violations.length?"REVALIDATE_CURRENT_READ_ONLY":"SOURCE_GUARD_PASS_NOT_HOST_ACCEPTANCE",violations,authority:"666CLIC_ONLY",host_interception:false,foreign_write_allowed:false,pet_activation_allowed:false,decision_authority:"NONE"};
}
export function classifySemanticTransfer(x={}){
 const axes=["source_currentness","semantic_understanding","causal_applicability","execution_verification"];
 const missing=axes.filter(k=>x[k]!==true);
 if(x.source_system==="LYVRA"&&x.decision_authority==="LYVRA")return {status:missing.length?"INFORMATIONAL_ONLY":"ELIGIBLE_FOR_CLIC_NATIVE_ANALYSIS_ONLY",missing,foreign_auto_activation:false,authority_transferred:false};
 return {status:"QUARANTINE_UNBOUND_SOURCE_AUTHORITY",missing,foreign_auto_activation:false,authority_transferred:false};
}


// Scoped, CLIC-owned advisory evolution: KAIRON R20.7/R28 and LYVRA Guardians
// are methodological read-only peer observations, never imported authority.
// Existing pre-rehydration inspection and transfer semantics stay untouched.
const REPEAT_PHASES=new Set(["AUDIT","PLAN","STATUS","PREFLIGHT","REVIEW"]);
const TRUSTED_WRITE="SOURCE_WRITE";
const SEMANTIC_DRIFT=new Set(["HOST","SEMANTIC","STRUCTURAL","CREATIVE","HARMONY","AUDIT","DEVELOPMENT","EXECUTION","GUARDIAN"]);
const PRESERVED_PRIORITIES=Object.freeze(["PDI_LIVE_PERSISTENCE_HOST","STARBRIDGE_SB01_SB05_RECEIPTS","REPOSITORY_BRIDGE_PRIVATE_BINARY","PLUGIN_SOURCE_LIVE_PARITY"]);
const advisory=(status,reason,extras={})=>({status,reason,authority:"666CLIC_ONLY",decision_authority:"NONE",auto_dispatch:false,host_interception:false,foreign_write_allowed:false,host_accepted:false,plugin_parity:"OPEN",...extras});
export function assessScopedDevelopmentOversteer({system_id="666CLIC",current_task,history=[],trusted_receipts=[],threshold=3,current,pet="PAUSED",junior="PRESERVED",priority_ids=PRESERVED_PRIORITIES}={}){
 if(system_id!=="666CLIC")return advisory("CONFLICT_QUARANTINE","FOREIGN_IDENTITY");
 if(!current||current.direct_readback!==true||!(/^[a-f0-9]{40}$/.test(current.head??"")))return advisory("READBACK_PENDING","CLIC_CURRENT_UNVERIFIED");
 if(pet!=="PAUSED"||junior!=="PRESERVED"||JSON.stringify(priority_ids)!==JSON.stringify(PRESERVED_PRIORITIES))return advisory("CONFLICT_QUARANTINE","PRESERVED_SCOPE_OR_PRIORITY_CHANGED");
 if(typeof current_task!=="string"||!current_task.trim()||!Array.isArray(history)||history.length>256||!Array.isArray(trusted_receipts)||!Number.isInteger(threshold)||threshold<2||threshold>12)return advisory("CONFLICT_QUARANTINE","INVALID_SCOPED_EVIDENCE");
 let records=[];
 for(const h of history){
   if(!h||typeof h!=="object"||h.system_id!=="666CLIC"||typeof h.task!=="string"||typeof h.phase!=="string")return advisory("CONFLICT_QUARANTINE","UNBOUND_OR_FOREIGN_HISTORY");
   if(h.task===current_task)records.push(h);
 }
 // A caller-supplied verified flag is *not* enough to authenticate a receipt.
 // authenticated_by_connector indicates a trusted external verifier boundary,
 // and matching task + exact reference ties it to the relevant segment.
 const writes=new Set(trusted_receipts.filter(r=>r&&r.kind===TRUSTED_WRITE&&r.task===current_task&&r.verified===true&&r.authenticated_by_connector===true&&typeof r.ref==="string"&&r.ref.trim()).map(r=>r.ref));
 let repeated=0;
 for(const h of records){
   if(["IMPLEMENT","PUBLISH"].includes(h.phase)&&writes.has(h.evidence_ref)){repeated=0;continue;}
   if(REPEAT_PHASES.has(h.phase))repeated++;
 }
 const loop=repeated>=threshold;
 return advisory(loop?"OVERSTEER_SUSPECTED":"MONITORING",loop?"REPEATED_NONBUILD_NO_SCOPED_AUTHENTICATED_WRITE":"NO_REPEATED_NONBUILD_EVIDENCE",
  {task:current_task,repeat_count:repeated,threshold,next_action:loop?"IMPLEMENT_OR_REPORT_EVIDENCED_BLOCKER":"RETURN_TO_LAST_VERIFIED_TASK",mutation:false,host_oversteer_prevented:false,guarded_execution_required:true});
}
export function assessSemanticGuardians({system_id="666CLIC",current,domain,observations=[],creator_intent,proposed_action,hard_gate_open=false,pet="PAUSED",junior="PRESERVED"}={}){
 if(system_id!=="666CLIC")return advisory("CONFLICT_QUARANTINE","FOREIGN_IDENTITY");
 if(!current||current.direct_readback!==true||!(/^[a-f0-9]{40}$/.test(current.head??"")))return advisory("READBACK_PENDING","CLIC_CURRENT_UNVERIFIED");
 if(pet!=="PAUSED"||junior!=="PRESERVED")return advisory("CONFLICT_QUARANTINE","PRESERVED_SCOPE_CHANGED");
 if(!SEMANTIC_DRIFT.has(domain)||!Array.isArray(observations)||typeof creator_intent!=="string"||!creator_intent.trim()||typeof proposed_action!=="string"||!proposed_action.trim())return advisory("READBACK_PENDING","RELEVANT_CONTEXT_MISSING");
 if(observations.some(o=>!o||o.system_id!=="666CLIC"||o.domain!==domain||typeof o.evidence_ref!=="string"||!o.evidence_ref.trim()))return advisory("CONFLICT_QUARANTINE","FOREIGN_OR_UNBOUND_OBSERVATION");
 const confirmed=observations.some(o=>o.independent_readback===true&&o.risk_confirmed===true);
 const uncertain=observations.some(o=>o.risk_confirmed===true&&!o.independent_readback);
 if(confirmed)return advisory("PROTECTIVE_INTERVENTION","EVIDENCED_SCOPED_RISK",{domain,next_action:"MINIMAL_SAFE_CORRECTION_THEN_RETURN_TO_CREATOR_INTENT",creator_intent,blocked_scope:"UNAUTHORIZED_OR_EVIDENCED_RISK_ONLY",unrelated_work_blocked:false,hard_gate_preserved:true});
 if(hard_gate_open)return advisory("HARD_GATE_OPEN","REQUIRED_GATE_NOT_BYPASSED",{domain,next_action:"VERIFY_SPECIFIC_REQUIRED_GATE",creator_intent,unrelated_work_blocked:false,hard_gate_preserved:true});
 if(uncertain)return advisory("CONTEXTUAL_REVALIDATION","UNVERIFIED_RISK_CLAIM",{domain,next_action:"ONE_RELEVANT_EVIDENCE_CHECK_THEN_RETURN",creator_intent,unrelated_work_blocked:false});
 return advisory("SILENT_OBSERVATION","NO_EVIDENCED_MATERIAL_DRIFT",{domain,next_action:"CONTINUE_CREATOR_INTENT",creator_intent,unrelated_work_blocked:false,guardian_must_not_invent_task:true,novelty_is_not_error:true,productive_dissonance_allowed:true});
}

// Adaptive strategy advisory: verified receipt resolver is injected by the existing owner.
// No write, dispatch, persisted state, or authority is granted here.
export async function assessAdaptiveStrategy({system_id="666CLIC",current_task,current,attempts=[],strategy,prerequisite_key,hard_gate_open=false,pet="PAUSED",junior="PRESERVED",priority_ids=PRESERVED_PRIORITIES,verifyReceipt}={}){
 const base=assessScopedDevelopmentOversteer({system_id,current_task,current,pet,junior,priority_ids});
 if(base.status!=="MONITORING")return base;
 const nonempty=x=>typeof x==="string"&&x.trim().length>0;
 const result=(status,reason,extras={})=>advisory(status,reason,{task:current_task,mutation:false,guarded_execution_required:true,hard_gate_preserved:true,...extras});
 if(typeof hard_gate_open!=="boolean"||!nonempty(strategy)||!nonempty(prerequisite_key)||!Array.isArray(attempts)||attempts.length>256||typeof verifyReceipt!=="function")return result("READBACK_PENDING","ADAPTIVE_INPUT_OR_VERIFIER_MISSING");
 const seen=new Set(),refs=new Set(),verified=[];
 for(const a of attempts){
  if(!a||a.system_id!=="666CLIC"||a.task!==current_task||!nonempty(a.id)||seen.has(a.id)||refs.has(a.ref)||!nonempty(a.strategy)||!nonempty(a.prerequisite_key)||!nonempty(a.ref)||!(/^[a-f0-9]{40}$/.test(a.source_head??""))||!["NO_GAIN","GAIN","UNSUITABLE","PREREQUISITE_CHANGE"].includes(a.outcome))return result("CONFLICT_QUARANTINE","INVALID_OR_DUPLICATE_ATTEMPT");
  seen.add(a.id);refs.add(a.ref);
  let p;try{p=await verifyReceipt(a);}catch{return result("READBACK_PENDING","ATTEMPT_RECEIPT_UNAVAILABLE");}
  if(!p||p.verified!==true||p.id!==a.id||p.ref!==a.ref||p.system_id!=="666CLIC"||p.task!==current_task||p.strategy!==a.strategy||p.prerequisite_key!==a.prerequisite_key||p.source_head!==a.source_head||p.outcome!==a.outcome||p.current_head!==current.head)return result("READBACK_PENDING","ATTEMPT_EVIDENCE_NOT_BOUND");
  verified.push(a);
 }
 const scoped=verified.filter(a=>a.strategy===strategy&&a.prerequisite_key===prerequisite_key);
 const last=scoped.at(-1);
 let failures=0,unsuitable=false;for(const a of scoped){if(a.outcome==="GAIN"||a.outcome==="PREREQUISITE_CHANGE"){failures=0;unsuitable=false;}else if(a.outcome==="NO_GAIN")failures++;else if(a.outcome==="UNSUITABLE")unsuitable=true;}
 const changed=last?.outcome==="PREREQUISITE_CHANGE";
 const learning_candidate=last?{status:"CANDIDATE",task:current_task,strategy,prerequisite_key,source_head:last.source_head,evidence_ref:last.ref,observed_outcome:last.outcome,promotion:false,counterevidence_required:true,validity_conditions_required:true}:null;
 const extra={learning_candidate,failed_attempts:failures,current_head:current.head,independent_work_may_be_assessed:true};
 if(hard_gate_open)return result("HARD_GATE_OPEN","REQUIRED_GATE_NOT_BYPASSED",{...extra,next_action:"ISOLATE_BLOCKED_SCOPE_AND_ASSESS_PDI"});
 if(unsuitable&&!changed)return result("STRATEGY_CHANGE_RECOMMENDED","EVIDENCED_UNSUITABILITY",{...extra,next_action:"CHOOSE_DIFFERENT_AUTHORIZED_METHOD"});
 if(failures>=2)return result("STRATEGY_CHANGE_RECOMMENDED","TWO_NO_GAIN_ATTEMPTS",{...extra,next_action:"CHOOSE_DIFFERENT_AUTHORIZED_METHOD"});
 if(changed)return result("REVALIDATE_STRATEGY","EVIDENCED_CHANGED_PREREQUISITE",{...extra,next_action:"REVALIDATE_BEFORE_RETRY"});
 return result("MONITORING",last?.outcome==="GAIN"?"EVIDENCED_GAIN":"NO_EVIDENCED_STAGNATION",{...extra,next_action:"CONTINUE_AUTHORIZED_WORK"});
}
