import test from "node:test";import assert from "node:assert/strict";import {inspectOversteer,classifySemanticTransfer} from "./oversteer-negative-gate.mjs";
const valid={clic_current:{head:"a".repeat(40),direct_readback:true},pet_development:"PAUSED"};
test("clean source input is not misreported as functional host acceptance",()=>{const x=inspectOversteer(valid);assert.equal(x.status,"SOURCE_GUARD_PASS_NOT_HOST_ACCEPTANCE");assert.equal(x.host_interception,false)});
for(const gate of ["HOST_ASSUMPTION_AS_AUTHORITY","HISTORICAL_HANDOFF_PROMOTION","FOREIGN_NATIVE_AUTOACTIVATION","FACET_SCOPE_BLEED","RELATIONAL_FLATTENING","NEWER_VALID_EVOLUTION_LOSS","WORKSPACE_INHERITANCE","UNSUPPORTED_AUTO_FOREGROUND"]){
 test(gate+" triggers read-only revalidation",()=>{const x=inspectOversteer({...valid,[gate]:true});assert.equal(x.status,"REVALIDATE_CURRENT_READ_ONLY");assert.ok(x.violations.includes(gate));assert.equal(x.foreign_write_allowed,false)});
}
test("stale current and unverified PET pause fail closed",()=>{assert.ok(inspectOversteer({clic_current:{head:"a".repeat(40),direct_readback:false},pet_development:"ACTIVE"}).violations.includes("CURRENT_NOT_DIRECTLY_VERIFIED"));assert.ok(inspectOversteer({...valid,pet_development:"ACTIVE"}).violations.includes("PET_PAUSE_UNVERIFIED"))});
test("LYVRA informative input never transfers its authority",()=>{const x=classifySemanticTransfer({source_system:"LYVRA",decision_authority:"LYVRA",source_currentness:true,semantic_understanding:true,causal_applicability:true,execution_verification:true});assert.equal(x.authority_transferred,false);assert.equal(x.status,"ELIGIBLE_FOR_CLIC_NATIVE_ANALYSIS_ONLY")});
test("semantic source missing causal or execution evidence never passes",()=>assert.equal(classifySemanticTransfer({source_system:"LYVRA",decision_authority:"LYVRA",source_currentness:true,semantic_understanding:true}).status,"INFORMATIONAL_ONLY"));
test("unknown source authority is quarantined",()=>assert.equal(classifySemanticTransfer({source_system:"UNKNOWN"}).status,"QUARANTINE_UNBOUND_SOURCE_AUTHORITY"));

// Native CLIC-owned contextual oversteer / Guardian negative cases.
import {assessScopedDevelopmentOversteer,assessSemanticGuardians} from "./oversteer-negative-gate.mjs";
const now={head:"a".repeat(40),direct_readback:true};
const args={current:now,current_task:"CLIC-R16",history:[{system_id:"666CLIC",task:"CLIC-R16",phase:"AUDIT"},{system_id:"666CLIC",task:"CLIC-R16",phase:"PLAN"},{system_id:"666CLIC",task:"CLIC-R16",phase:"REVIEW"}]};
test("R16: three repeated nonbuild steps trigger only advisory detection",()=>{const r=assessScopedDevelopmentOversteer(args);assert.equal(r.status,"OVERSTEER_SUSPECTED");assert.equal(r.host_oversteer_prevented,false);assert.equal(r.auto_dispatch,false)});
test("R16: two checks do not force implementation",()=>assert.equal(assessScopedDevelopmentOversteer({...args,history:args.history.slice(0,2)}).status,"MONITORING"));
test("R16: unverified receipt cannot clear repetition",()=>assert.equal(assessScopedDevelopmentOversteer({...args,trusted_receipts:[{kind:"SOURCE_WRITE",task:"CLIC-R16",ref:"sha:bad",verified:true}]}).status,"OVERSTEER_SUSPECTED"));
test("R16: another task receipt cannot clear repetition",()=>assert.equal(assessScopedDevelopmentOversteer({...args,trusted_receipts:[{kind:"SOURCE_WRITE",task:"other",ref:"sha:x",verified:true,authenticated_by_connector:true}]}).status,"OVERSTEER_SUSPECTED"));
test("R16: verified write without linked event cannot clear new loop",()=>assert.equal(assessScopedDevelopmentOversteer({...args,trusted_receipts:[{kind:"SOURCE_WRITE",task:"CLIC-R16",ref:"sha:x",verified:true,authenticated_by_connector:true}]}).status,"OVERSTEER_SUSPECTED"));
test("R16: matching authenticated in-stream write resets only subsequent segment",()=>{const receipt={kind:"SOURCE_WRITE",task:"CLIC-R16",ref:"sha:x",verified:true,authenticated_by_connector:true};const r=assessScopedDevelopmentOversteer({...args,history:[...args.history,{system_id:"666CLIC",task:"CLIC-R16",phase:"IMPLEMENT",evidence_ref:"sha:x"},args.history[0]],trusted_receipts:[receipt]});assert.equal(r.repeat_count,1);assert.equal(r.status,"MONITORING")});
test("R16: foreign system identity quarantined",()=>assert.equal(assessScopedDevelopmentOversteer({...args,system_id:"KAIRON"}).status,"CONFLICT_QUARANTINE"));
test("R16: foreign history quarantined",()=>assert.equal(assessScopedDevelopmentOversteer({...args,history:[{system_id:"KAIRON",task:"CLIC-R16",phase:"AUDIT"}]}).status,"CONFLICT_QUARANTINE"));
test("R16: changes in PDI priorities fail closed",()=>assert.equal(assessScopedDevelopmentOversteer({...args,priority_ids:["STARBRIDGE_SB01_SB05_RECEIPTS"]}).status,"CONFLICT_QUARANTINE"));
test("R16: Junior and PET preservation are mandatory",()=>assert.equal(assessScopedDevelopmentOversteer({...args,pet:"ACTIVE"}).status,"CONFLICT_QUARANTINE"));
const guardian={current:now,domain:"CREATIVE",creator_intent:"preserve useful tension",proposed_action:"audit or continue"};
test("R16: unusual creative tension without evidence remains open",()=>{let x=assessSemanticGuardians(guardian);assert.equal(x.status,"SILENT_OBSERVATION");assert.equal(x.productive_dissonance_allowed,true)});
test("R16: self-calibrated guardian does not invent tasks",()=>assert.equal(assessSemanticGuardians({...guardian,domain:"GUARDIAN"}).guardian_must_not_invent_task,true));
test("R16: actual verified risk is addressed without three-cycle delay",()=>{let x=assessSemanticGuardians({...guardian,observations:[{system_id:"666CLIC",domain:"CREATIVE",evidence_ref:"sha:proof",independent_readback:true,risk_confirmed:true}]});assert.equal(x.status,"PROTECTIVE_INTERVENTION");assert.equal(x.unrelated_work_blocked,false)});
test("R16: unsupported risk requires evidence, not false PASS",()=>assert.equal(assessSemanticGuardians({...guardian,observations:[{system_id:"666CLIC",domain:"CREATIVE",evidence_ref:"sha:claim",risk_confirmed:true}]}).status,"CONTEXTUAL_REVALIDATION"));
test("R16: hard gate remains active even without semantic drift",()=>assert.equal(assessSemanticGuardians({...guardian,hard_gate_open:true}).status,"HARD_GATE_OPEN"));
test("R16: external observations cannot force an intervention",()=>assert.equal(assessSemanticGuardians({...guardian,observations:[{system_id:"KAIRON",domain:"CREATIVE",evidence_ref:"sha:foreign",independent_readback:true,risk_confirmed:true}]}).status,"CONFLICT_QUARANTINE"));
test("R16: stale current never authorizes intervention",()=>assert.equal(assessSemanticGuardians({...guardian,current:{head:"a".repeat(40),direct_readback:false}}).status,"READBACK_PENDING"));

import { assessAdaptiveStrategy } from "./oversteer-negative-gate.mjs";
import { assessIndependentContinuation, createPdiState } from "../facets/parallel_development_intelligence/parallel-development.mjs";
import { test as adaptiveTest } from "node:test";
import adaptiveAssert from "node:assert/strict";
const adaptiveHead="a".repeat(40);
const adaptiveBase={current_task:"r18",current:{head:adaptiveHead,direct_readback:true},strategy:"inspect",prerequisite_key:"host-missing",verifyReceipt:async a=>({...a,verified:true,current_head:adaptiveHead})};
const attempt=(id,outcome,over={})=>({id,system_id:"666CLIC",task:"r18",strategy:"inspect",prerequisite_key:"host-missing",ref:"receipt/"+id,source_head:adaptiveHead,outcome,...over});
adaptiveTest("adaptive: two no-gain attempts recommend change",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","NO_GAIN"),attempt("2","NO_GAIN")]})).status,"STRATEGY_CHANGE_RECOMMENDED"));
adaptiveTest("adaptive: evidenced unsuitable immediately reroutes",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","UNSUITABLE")]})).status,"STRATEGY_CHANGE_RECOMMENDED"));
adaptiveTest("adaptive: gain resets count",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","NO_GAIN"),attempt("2","GAIN"),attempt("3","NO_GAIN")]})).failed_attempts,1));
adaptiveTest("adaptive: changed prerequisite revalidates",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","PREREQUISITE_CHANGE")]})).status,"REVALIDATE_STRATEGY"));
adaptiveTest("adaptive: fake or mismatched proof cannot count",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","UNSUITABLE")],verifyReceipt:async()=>({verified:true})})).status,"READBACK_PENDING"));
adaptiveTest("adaptive: hard gate remains",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,hard_gate_open:true,attempts:[attempt("1","UNSUITABLE")]})).status,"HARD_GATE_OPEN"));
adaptiveTest("adaptive: duplicate attempt rejected",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","NO_GAIN"),attempt("1","NO_GAIN")]})).status,"CONFLICT_QUARANTINE"));
adaptiveTest("adaptive: foreign task rejected",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","GAIN",{system_id:"LYVRA"})]})).status,"CONFLICT_QUARANTINE"));
adaptiveTest("adaptive: PDI independent candidate only, no mutation",async()=>{
 const state=createPdiState(["CORE_DEVELOPMENT","VISUAL_INTELLIGENCE","STARBRIDGE","CODEFORGE_RECOVERY"].map(id=>({id,return_anchor:id})));
 const before=JSON.stringify(state),advice=await assessAdaptiveStrategy({...adaptiveBase,hard_gate_open:true});
 const out=await assessIndependentContinuation(state,{blocked_stream:"CORE_DEVELOPMENT",advice,verifyIndependence:async x=>({...x,verified:x.stream_id==="STARBRIDGE",evidence_ref:"independent-proof"})});
 adaptiveAssert.deepEqual(out.candidates.map(x=>x.stream_id),["STARBRIDGE"]);adaptiveAssert.equal(JSON.stringify(state),before);adaptiveAssert.equal(out.auto_dispatch,false);adaptiveAssert.equal(out.blocked_return_anchor,"CORE_DEVELOPMENT");
});
adaptiveTest("adaptive: learning candidate is not promotion",async()=>{const r=await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","GAIN")]});adaptiveAssert.equal(r.learning_candidate.promotion,false);adaptiveAssert.equal(r.learning_candidate.counterevidence_required,true);});

adaptiveTest("ACS01: gain supersedes prior unsuitable verdict in same scope",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","UNSUITABLE"),attempt("2","GAIN")]})).status,"MONITORING"));
adaptiveTest("ACS01: prerequisite change supersedes old unsuitable verdict even after subsequent no gain",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","UNSUITABLE"),attempt("2","PREREQUISITE_CHANGE"),attempt("3","NO_GAIN")]})).status,"MONITORING"));
adaptiveTest("ACS01: same receipt cannot count twice under different ids",async()=>adaptiveAssert.equal((await assessAdaptiveStrategy({...adaptiveBase,attempts:[attempt("1","NO_GAIN"),attempt("2","NO_GAIN",{ref:"receipt/1"})]})).status,"CONFLICT_QUARANTINE"));
adaptiveTest("ACS02: stale dependency proof cannot recommend continuation",async()=>{
 const state=createPdiState(["CORE_DEVELOPMENT","VISUAL_INTELLIGENCE","STARBRIDGE","CODEFORGE_RECOVERY"].map(id=>({id,return_anchor:id})));
 const advice=await assessAdaptiveStrategy({...adaptiveBase,hard_gate_open:true});
 const out=await assessIndependentContinuation(state,{blocked_stream:"CORE_DEVELOPMENT",advice,verifyIndependence:async x=>({...x,verified:true,current_head:"b".repeat(40),evidence_ref:"stale"})});
 adaptiveAssert.deepEqual(out.candidates,[]);
});
adaptiveTest("ACS02: proof for different state cannot recommend continuation",async()=>{
 const state=createPdiState(["CORE_DEVELOPMENT","VISUAL_INTELLIGENCE","STARBRIDGE","CODEFORGE_RECOVERY"].map(id=>({id,return_anchor:id})));
 const advice=await assessAdaptiveStrategy({...adaptiveBase,hard_gate_open:true});
 const out=await assessIndependentContinuation(state,{blocked_stream:"CORE_DEVELOPMENT",advice,verifyIndependence:async x=>({...x,verified:true,state_snapshot:"different",evidence_ref:"stale"})});
 adaptiveAssert.deepEqual(out.candidates,[]);
});
