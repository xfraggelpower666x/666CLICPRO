// CLIC-owned GitHub Contents CAS adapter; injected authenticated GitHub connector only.
// Transport factory never grants authority. No background mutation or root pointer write.
import {CLIC_LEDGER_PATH} from "./development-ledger-store.mjs";
import {createHash} from "node:crypto";
const SHA=/^[a-f0-9]{40}$/i;
const valid=x=>typeof x==="string"&&SHA.test(x);
const failure=(reason)=>({cas_accepted:false,reason});
const pick=x=>x?.result??x;

const OWNER="xfraggelpower666x/666CLICPRO";
const BRANCH="clic-migration-rev79-staging";
const blobSha=text=>{const bytes=Buffer.from(text,"utf8");return createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");};
/** Independent GitHub source reads, never a caller-supplied verified Boolean. */
export async function verifyClicPdiEventOrigin({event,github,repository=OWNER,branch=BRANCH,processed_event_ids=[]}={}){
 const deny=reason=>({status:"SOURCE_UNVERIFIED",reason,verified:false,evidence_ref_verified:false,
  source_revision:event?.source_revision??null,event_write_authorized:false});
 if(repository!==OWNER||branch!==BRANCH||!event||!valid(event.source_revision)||
  typeof event.event_id!=="string"||!event.event_id.trim()||
  typeof event.evidence_ref!=="string"||!event.evidence_ref.startsWith("666CLIC_NATIVE_RUNTIME/")||
  event.evidence_ref.includes("..")||!Array.isArray(processed_event_ids))
  return deny("EVENT_SCOPE_OR_IDENTITY_INVALID");
 if(processed_event_ids.includes(event.event_id))return deny("EVENT_REPLAY");
 if(!github||!["fetchCommit","fetchTree","fetchFile"].every(n=>typeof github[n]==="function"))
  return deny("INDEPENDENT_GITHUB_READERS_REQUIRED");
 try{
  const [rawCommit,rawTree,rawFile]=await Promise.all([
   github.fetchCommit({repository,sha:event.source_revision}),
   github.fetchTree({repository,ref:event.source_revision,recursive:true}),
   github.fetchFile({repository,path:event.evidence_ref,ref:event.source_revision})
  ]);
  const commit=pick(rawCommit),tree=pick(rawTree),file=pick(rawFile);
  const commitSha=commit?.sha??commit?.commit?.sha;
  // Some commit clients omit the SHA from their response. Ref identity alone cannot prove it.
  if(commitSha!==event.source_revision)return deny("COMMIT_IDENTITY_NOT_INDEPENDENTLY_BOUND");
  if(tree?.truncated!==false||!Array.isArray(tree.tree))return deny("COMPLETE_PINNED_TREE_REQUIRED");
  const entry=tree.tree.find(x=>x.path===event.evidence_ref&&x.type==="blob");
  if(!entry||!valid(entry.sha)||entry.sha!==file?.sha||
     typeof file?.content!=="string"||blobSha(file.content)!==entry.sha)
    return deny("COMMIT_TREE_BLOB_CONTENT_MISMATCH");
  return {status:"SOURCE_READBACK_VERIFIED_NOT_WRITE_AUTHORIZED",verified:true,
   source_revision:event.source_revision,event_id:event.event_id,
   evidence_ref_verified:true,evidence_ref:event.evidence_ref,evidence_blob_sha:entry.sha,
   event_write_authorized:false,host_authorized:false};
 }catch(e){return deny("INDEPENDENT_SOURCE_READ_FAILED");}
}

export function createClicGithubCasTransport({repository,branch,github,verifyEventSource,allowedPaths=[CLIC_LEDGER_PATH]}={}){
 if(repository!=="xfraggelpower666x/666CLICPRO"||branch!=="clic-migration-rev79-staging"||
 !github||!["readBranch","fetchFile","updateFile","fetchTree","fetchCommit"].every(k=>typeof github[k]==="function")||
 typeof verifyEventSource!=="function"||!Array.isArray(allowedPaths))
 throw Error("CLIC_NATIVE_GITHUB_CONNECTOR_REQUIRED");
 const allow=new Set(allowedPaths);
 if(!allow.has(CLIC_LEDGER_PATH))throw Error("LEDGER_NOT_ALLOWLISTED");
 let expectedHead=null,writeRecord=null;
 const getHead=async()=>{
  const x=pick(await github.readBranch({repository,branch}));
  const sha=x?.commit?.sha??x?.head_sha??x?.sha;
  if(!valid(sha))throw Error("GITHUB_BRANCH_HEAD_UNVERIFIED");
  return sha;
 };
 const read=async path=>{
  if(!allow.has(path))throw Error("TARGET_PATH_NOT_ALLOWLISTED");
  const x=pick(await github.fetchFile({repository,path,ref:branch}));
  if(!valid(x?.sha)||typeof x?.content!=="string")throw Error("GITHUB_FILE_READBACK_UNVERIFIED");
  let ledger;try{ledger=JSON.parse(x.content)}catch{throw Error("LEDGER_JSON_INVALID")}
  return {blob_sha:x.sha,ledger,version_locked:true};
 };
 const compare=async(path,expectedBlob,ledger)=>{
  if(!allow.has(path)||!valid(expectedBlob)||!ledger||!expectedHead)
   return failure("UNAUTHORIZED_OR_UNVERSIONED_TARGET");
  // Actual Git object staging + non-forced ref fast-forward at the expected head.
  // Contents.updateFile is NOT an atomic branch CAS and MUST NOT be substituted.
  const capabilities=["createBlob","createTree","createCommit","updateRef"];
  if(!capabilities.every(k=>typeof github[k]==="function"))
   return failure("ATOMIC_BRANCH_CAS_HOST_AUTHORITY_NOT_VERIFIED");
  // Host-approved, task-local authority must be injected separately from
  // caller data; connector availability alone does not grant a development write.
  if(typeof github.authorizeAtomicWrite!=="function")
   return failure("NATIVE_WRITE_AUTHORIZATION_CALLBACK_MISSING");
  if(writeRecord)return failure("ONE_CAS_WRITE_PER_TRANSPORT");
  const head=await getHead();
  if(head!==expectedHead)return failure("CONCURRENT_HEAD_CHANGE_BEFORE_CAS");
  try{
   const [baseCommitReply,baseTreeReply,baseFileReply]=await Promise.all([
    github.fetchCommit({repository,sha:head}),
    github.fetchTree({repository,ref:head,recursive:true}),
    github.fetchFile({repository,path,ref:head})
   ]);
   const baseCommit=pick(baseCommitReply),baseTree=pick(baseTreeReply),baseFile=pick(baseFileReply);
   const fullTreeSha=baseCommit?.tree?.sha??baseCommit?.commit?.tree?.sha;
   if(baseCommit?.sha!==head||!valid(fullTreeSha)||
      baseTree?.truncated!==false||!Array.isArray(baseTree?.tree)||
      !baseTree.tree.some(x=>x.path===path&&x.type==="blob"&&x.sha===expectedBlob)||
      baseFile?.sha!==expectedBlob||typeof baseFile.content!=="string"||
      blobSha(baseFile.content)!==expectedBlob)
    return failure("BASE_COMMIT_TREE_BLOB_NOT_INDEPENDENTLY_VERIFIED");
   const allowed=pick(await github.authorizeAtomicWrite({
      repository,branch,path,expected_head:head,expected_blob:expectedBlob,
      operation:"CLIC_NATIVE_PDI_EVENT_CAS"
   }));
   if(allowed?.authorized!==true||allowed?.native_scope!=="666CLIC"||
      allowed?.expected_head!==head||allowed?.expected_blob!==expectedBlob||
      typeof allowed?.evidence_ref!=="string"||!allowed.evidence_ref.trim())
    return failure("NATIVE_WRITE_AUTHORITY_NOT_EVIDENCED");
   const payload=JSON.stringify(ledger,null,2)+"\n",expectedNewBlob=blobSha(payload);
   const stagedBlob=pick(await github.createBlob({repository,content:payload,encoding:"utf-8"}));
   if(stagedBlob?.sha!==expectedNewBlob)return failure("STAGED_GIT_BLOB_MISMATCH");
   const stagedTree=pick(await github.createTree({repository,base_tree_sha:fullTreeSha,tree_elements:[
    {path,mode:"100644",type:"blob",sha:expectedNewBlob}
   ]}));
   if(!valid(stagedTree?.sha))return failure("STAGED_GIT_TREE_MISSING");
   const stagedCommit=pick(await github.createCommit({repository,message:"chore(clic): persist authorized PDI development event via branch-head CAS",
    tree_sha:stagedTree.sha,parent_sha:head}));
   if(!valid(stagedCommit?.sha))return failure("STAGED_GIT_COMMIT_MISSING");
   // Critically force:false: a branch advanced since 'head' cannot fast-forward
   // to a sibling commit. expected_sha adds the host lease assertion.
   let moved;
   try{moved=pick(await github.updateRef({repository,branch_name:branch,sha:stagedCommit.sha,force:false,expected_sha:head}))}
   catch(e){return failure("ATOMIC_REF_UPDATE_REJECTED_REVALIDATE_HEAD")}
   if(moved?.success!==true)return failure("ATOMIC_REF_UPDATE_NOT_ACKNOWLEDGED");
   // A ref ACK alone never proves persistence. Exact final readback is mandatory.
   writeRecord={path,from:head,to:stagedCommit.sha,blob:expectedNewBlob};
   try{await verifyWriteReadback(path,writeRecord)}
   catch{return failure("ATOMIC_REF_UPDATED_READBACK_PENDING")}
   return {cas_accepted:true,new_blob_sha:expectedNewBlob,commit_sha:stagedCommit.sha,
      expected_head:head,atomic_ref_used:true,host_accepted:false};
  }catch{return failure("GIT_OBJECT_OR_HOST_CAS_UNVERIFIED")}
 };
 const verifyWriteReadback=async(path,record)=>{
  const [headNow,c,t,f]=await Promise.all([
   getHead(),github.fetchCommit({repository,sha:record.to}),
   github.fetchTree({repository,ref:record.to,recursive:true}),
   github.fetchFile({repository,path,ref:record.to})
  ]);
  const commit=pick(c),tree=pick(t),file=pick(f);
  const parent=commit?.parents?.map(x=>x?.sha??x)??commit?.commit?.parents?.map(x=>x?.sha??x)??[];
  if(headNow!==record.to||commit?.sha!==record.to||!parent.includes(record.from)||
     tree?.truncated!==false||!Array.isArray(tree?.tree)||
     !tree.tree.some(x=>x.path===path&&x.type==="blob"&&x.sha===record.blob)||
     file?.sha!==record.blob||typeof file.content!=="string"||
     blobSha(file.content)!==record.blob)
    throw Error("ATOMIC_CAS_COMMIT_TREE_BLOB_READBACK_MISMATCH");
  return {blob_sha:file.sha,ledger:JSON.parse(file.content),version_locked:true};
 };
 const readBack=async path=>{
  if(!writeRecord||writeRecord.path!==path)throw Error("CAS_WRITE_RECORD_MISSING");
  const got=await verifyWriteReadback(path,writeRecord);
  if(!writeRecord||writeRecord.path!==path||got.blob_sha!==writeRecord.blob)throw Error("POSTWRITE_BLOB_MISMATCH");
  const live=await getHead();
  if(live!==writeRecord.to)throw Error("POSTWRITE_HEAD_CONFLICT");
  const c=pick(await github.fetchCommit({repository,sha:live}));
  const parents=c?.parents??c?.commit?.parents??[];
  if(!Array.isArray(parents)||!parents.some(p=>(p?.sha??p)===writeRecord.from))throw Error("CAS_PARENT_LINEAGE_MISMATCH");
  const t=pick(await github.fetchTree({repository,ref:live,recursive:true}));
  if(t?.truncated===true||!Array.isArray(t?.tree)||!t.tree.some(z=>z.path===path&&z.sha===writeRecord.blob))throw Error("COMMIT_TREE_BLOB_READBACK_MISMATCH");
  return got;
 };
 return {
  readHead:async()=>{const h=await getHead();if(!expectedHead)expectedHead=h;return h;},
  readCurrent:read,
  compareAndSwap:compare,
  readBack,
  verifyEventSource:async event=>{
   // Cross-check independent repository reads; external source verifiers may only narrow acceptance.
   const independent=await verifyClicPdiEventOrigin({event,github,repository,branch});
   if(independent.verified!==true)return independent;
   const x=await verifyEventSource(event);
   return x?.verified===true&&x?.source_revision===event?.source_revision&&x?.evidence_ref_verified===true?
     independent:{...independent,verified:false,evidence_ref_verified:false,status:"SOURCE_UNVERIFIED",reason:"SCOPED_ORIGIN_POLICY_DENIED"};
  },
  verifyLatestCasLineage:async ({base_head,head,blob_sha})=>
   writeRecord?.from===base_head&&writeRecord?.to===head&&writeRecord?.blob===blob_sha
 };
}
