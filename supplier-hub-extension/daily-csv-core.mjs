import {premiumUrl} from './premium-core.mjs';

export const DAILY_CSV_ALARM='supplier-daily-csv';
export const csvName=filename=>(String(filename||'').split(/[\\/]/).pop()||'').match(/^basic_operation_rocket_(\d{8})(\d{8})(?: \(\d+\))?\.csv$/i)?.[0]||'';
export function kstDay(now){return new Date(now+9*3600000).toISOString().slice(0,10);}
// A scheduled slot admits a new request only in its ten-minute start window.
// In-flight generation/file retrieval continues under the existing durable state.
export function supplierBatchRetrySlot(now){
  const local=new Date(now+9*3600000),minutes=local.getUTCHours()*60+local.getUTCMinutes();
  const slot=[['09:00',540],['09:30',570],['11:00',660],['14:00',840],['18:00',1080]].find(([,start])=>minutes>=start&&minutes<start+10);
  return slot?kstDay(now)+'T'+slot[0]+'+09:00':'';
}
const completedStale=job=>job?.stage==='stopped'&&job.reason==='csv_period_incomplete'&&Number.isInteger(job.downloadId)&&job.downloadId>0&&!!job.requestedAt;
// On the first day, Supplier may retain the full previous-month range.
// Accept that range OR the previous day only; both require native validation.
export function supplierCsvNames(day) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day||''))throw Error('csv_day_invalid');
  const at=new Date(day+'T00:00:00Z');
  if(!Number.isFinite(+at)||at.toISOString().slice(0,10)!==day)throw Error('csv_day_invalid');
  const end=new Date(+at-86400000),start=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth(),1));
  const compact=d=>d.toISOString().slice(0,10).replaceAll('-','');
  const name=d=>'basic_operation_rocket_'+compact(d)+compact(end);
  return at.getUTCDate()===1?[...new Set([name(start),name(end)])]:[name(start)];
}
export function supplierDownload(item,job){
  const started=Date.parse(item?.startTime),requested=Date.parse(job?.requestedAt);
  if(!csvName(item?.filename)||!Number.isFinite(started)||!Number.isFinite(requested)||kstDay(started)!==kstDay(requested))return false;
  if(job?.batchRetrySlot&&(started<requested||item?.id===job.previousDownloadId||!supplierCsvNames(kstDay(requested)).includes(csvName(item.filename).replace(/(?: \(\d+\))?\.csv$/i,''))))return false;
  try {
    const url=new URL(item.url),ref=item.referrer?new URL(item.referrer):null;
    return premiumUrl(item.referrer)||(url.protocol==='blob:'&&url.origin==='https://supplier.coupang.com')||(!ref&&url.origin==='https://supplier.coupang.com');
  }catch{return false;}
}
// State is persisted before clicks. A restarted worker searches the same request,
// and never re-clicks an ambiguous request merely because no event was observed.
export class DailyCsv {
  constructor(io){this.io=io;this.running=false;this.runningSince=null;this.activePhase=null;}
  async read(){return await this.io.load()||{};}
  async set(job,patch){const next={...job,...patch,checkedAt:new Date(this.io.now()).toISOString()};await this.io.save(next);return next;}
  async tick({automatic=false}={}){
    if(this.running)return this.read();this.running=true;
    this.runningSince=Date.now();this.activePhase='state_load';
    let job,loaded=false;
    try {
      job=await this.read();loaded=true;this.activePhase='processing';
      const day=kstDay(this.io.now());
      if(job.day===day&&job.stage==='complete') {await this.io.publishStatus();return job;}
      // Migrate a same-day terminal result from the pre-batch-retry worker by
      // revalidating only its exact completed download: no new export or publish.
      if(job.day===day&&completedStale(job)&&this.io.batchRetry){
        if(!job.batchEvidenceRecorded&&!job.batchEvidenceChecked){
          let observed;try{observed=(await this.io.downloads(job)).filter(item=>item.id===job.downloadId&&item.state==='complete'&&supplierDownload(item,job));}catch{return job;}
          if(observed.length===1){
            let checked;try{checked=await this.io.validate({filename:observed[0].filename,day:job.day,requestedAt:job.requestedAt,downloadId:job.downloadId,batchRetrySlot:job.batchRetrySlot,batchEvidenceOnly:true});}catch{return job;}
            if(!['csv_queue_busy','daily_bridge_timeout','daily_bridge_failed','daily_local_connection_error'].includes(checked?.reason)){
              job=await this.set(job,{batchEvidenceRecorded:checked?.status==='batch_lag',batchEvidenceChecked:true});
            }
          }
        }
        const slot=supplierBatchRetrySlot(this.io.now());
        if(!job.batchEvidenceRecorded||!slot)return job;
        let grant;try{grant=await this.io.batchRetry(job,slot);}catch{return job;}
        if(grant?.ready!==true||grant.day!==day||grant.scanSlot!==slot)return job;
        // Persist the new generation BEFORE authentication or a new click.
        // Never reuse request/export/download IDs from the stale generation.
        job=await this.set({}, {day,stage:'authentication',reason:'batch_retry_granted',batchRetrySlot:slot,previousDownloadId:job.downloadId});
      }
      if(job.day===day&&job.batchRetrySlot&&!job.requestedAt&&['authentication','page'].includes(job.stage)&&supplierBatchRetrySlot(this.io.now())!==job.batchRetrySlot)return await this.set(job,{stage:'stopped',reason:'batch_retry_start_window_expired',noClickConfirmed:true});
      if(this.io.claim && !await this.io.claim())return job;
      if(job.day!==day){
        const signal=await this.io.signal();
        if(!signal?.ready||signal.day!==day)return job;
        job=await this.set({}, {day,stage:'authentication',reason:'morning_scan_complete',scanCompletedAt:signal.completedAt,scanBrowser:signal.source||null,scanRunId:signal.runId||null,scanSlot:signal.scanSlot||null});
      }
      // Earlier versions armed a request even when the exact button was absent.
      // That path never clicked; still check download history before resuming it.
      if(job.stage==='stopped'&&job.reason==='csv_button_missing'&&job.requestedAt&&!job.downloadId){
        const candidates=(await this.io.downloads(job)).filter(item=>supplierDownload(item,job));
        if(candidates.length)return await this.set(job,{stage:'download',reason:'existing_download_observed'});
        job=await this.set(job,{stage:'authentication',reason:'no_click_retry',previousRequestedAt:job.requestedAt,requestedAt:null,pageChecks:0});
      }
      if(job.stage==='stopped'&&!job.requestedAt&&!job.noClickConfirmed&&(await this.io.authState?.())?.status==='connected')job=await this.set(job,{stage:'authentication',authChecks:0,reason:'authentication_restored'});
      // A confirmed server request may appear in the history after the original
      // 65-minute observation window. Re-check that same request without ever
      // submitting a second export. Once the file click is armed, the stricter
      // no-repeat rule below still applies.
      if(job.stage==='uncertain'&&job.reason==='csv_download_not_observed'&&job.exportClicked&&!job.fileClickAt)job=await this.set(job,{stage:'download',reason:'export_generation_recheck_restored'});
      if(['stopped','uncertain'].includes(job.stage))return job;
      if(job.stage==='authentication'){
        const auth=await this.io.authenticate({automatic});
        if(auth?.status!=='connected'){
          const holdHandoff=['access_blocked','verification_required','credentials_required'].includes(auth?.status);
          if(holdHandoff)await this.io.blocked?.();
          const waiting=['checking','logging_in','connection_error','unverified'].includes(auth?.status);
          const retries=(job.authChecks||0)+1;
          return await this.set(job,{stage:waiting&&retries<5?'authentication':'stopped',authChecks:retries,holdHandoff,reason:auth?.reason||'authentication_unconfirmed'});
        }
        job=await this.set(job,{stage:'page',reason:'authentication_confirmed'});
      }
      if(job.stage==='page'){
        const page=await this.io.openPage(!job.pageChecks,{automatic});
        if(page?.status!=='page_opened'){
          const holdHandoff=['access_blocked','verification'].includes(page?.status);
          if(holdHandoff)await this.io.blocked?.();
          if(page?.status==='login_required')return await this.set(job,{stage:'authentication',reason:'premium_login_required'});
          const retries=(job.pageChecks||0)+1;
          return await this.set(job,{stage:page?.status==='unverified'&&retries<5?'page':'stopped',pageChecks:retries,holdHandoff,reason:page?.reason||'csv_page_not_ready'});
        }
        const ready=await this.io.prepare?.()||{ok:true};
        if(!ready.ok){
          if(ready.reason==='csv_login_required')return await this.set(job,{stage:'authentication',reason:'premium_login_required'});
          const retries=(job.pageChecks||0)+1;
          const retryable=['csv_button_missing','csv_page_not_ready','csv_busy'].includes(ready.reason);
          return await this.set(job,{stage:retryable&&retries<5?'page':'stopped',pageChecks:retries,reason:ready.reason||'csv_page_not_ready',noClickConfirmed:true});
        }
        // Arm only after readiness, before the actual click. Unknown click errors
        // remain durable and must never be blindly retried after worker restart.
        if(job.batchRetrySlot&&supplierBatchRetrySlot(this.io.now())!==job.batchRetrySlot)return await this.set(job,{stage:'stopped',reason:'batch_retry_start_window_expired',noClickConfirmed:true});
        if(this.io.reserve && !await this.io.reserve())return job;
        job=await this.set(job,{stage:'download',reason:'awaiting_download',requestedAt:new Date(this.io.now()).toISOString()});
        const click=await this.io.click();
        if(!click?.ok){
          const retries=(job.pageChecks||0)+1;
          if(click?.clicked===false&&['csv_button_missing','csv_page_not_ready'].includes(click.reason)){
            await this.io.unclicked?.();
            return await this.set(job,{stage:retries<5?'page':'stopped',pageChecks:retries,reason:click.reason,previousRequestedAt:job.requestedAt,requestedAt:null,noClickConfirmed:true});
          }
          return await this.set(job,{stage:'stopped',reason:click?.reason||'csv_click_error'});
        }
      }
      if(job.stage==='download'||job.stage==='validating'){
        const candidates=(await this.io.downloads(job)).filter(item=>supplierDownload(item,job));
        if(candidates.length>1)return await this.set(job,{stage:'uncertain',reason:'csv_download_ambiguous'});
        if(!candidates.length){
          // Journal the server-side confirmation separately from opening the dialog.
          if(this.io.exportForm&&!job.exportRequestAt){
            const form=await this.io.exportForm(job);
            if(form?.phase==='form'){
              job=await this.set(job,{exportRequestAt:new Date(this.io.now()).toISOString(),reason:'export_request_armed'});
              const submitted=await this.io.exportForm(job,true);
              if(submitted?.phase!=='requested')return await this.set(job,{stage:'uncertain',reason:submitted?.reason||'export_request_unconfirmed'});
              job=await this.set(job,{reason:'export_requested_awaiting_file',exportClicked:true});
            }else if(form?.phase==='unverified')return await this.set(job,{stage:'stopped',reason:form.reason});
          }
          if(job.exportClicked&&!job.fileClickAt&&this.io.receiveFile){
            const file=await this.io.receiveFile(job,false,{automatic});
            if(file?.phase==='ready'){
              job=await this.set(job,{fileClickAt:new Date(this.io.now()).toISOString(),exportRequestId:file.requestId,reason:'export_file_click_armed'});
              const received=await this.io.receiveFile(job,true,{automatic});
              if(received?.phase!=='clicked')return await this.set(job,{stage:'uncertain',reason:received?.reason||'export_file_click_unconfirmed'});
              job=await this.set(job,{reason:'export_file_clicked_awaiting_download'});
            }else if(file?.phase==='unverified')return await this.set(job,{stage:'stopped',reason:file.reason});
            else job=await this.set(job,{reason:file?.reason||'export_generation_pending'});
          }
          const waitFrom=job.fileClickAt||job.exportRequestAt||job.requestedAt;
          const waitMinutes=job.exportClicked&&!job.fileClickAt?65:20;
          if(this.io.now()-Date.parse(waitFrom)>waitMinutes*60000)return await this.set(job,{stage:'uncertain',reason:'csv_download_not_observed'});
          return job;
        }
        const item=candidates[0];
        if(item.state==='interrupted')return await this.set(job,{stage:'stopped',reason:'csv_download_interrupted'});
        if(item.state!=='complete')return job;
        job=await this.set(job,{stage:'validating',reason:'download_complete',downloadId:item.id});
        const checked=await this.io.validate({filename:item.filename,day:job.day,requestedAt:job.requestedAt,downloadId:item.id,batchRetrySlot:job.batchRetrySlot});
        if(['csv_queue_busy','daily_bridge_timeout','daily_bridge_failed','daily_local_connection_error'].includes(checked?.reason)){
          return await this.set(job,{reason:checked.reason});
        }
        if(!checked?.ok)return await this.set(job,{stage:'stopped',reason:checked?.reason||'csv_validation_failed',batchEvidenceRecorded:checked?.status==='batch_lag',batchEvidenceChecked:true});
        return await this.set(job,{stage:'complete',reason:'csv_validated_publish_queued',asOfDate:checked.asOfDate,monthThrough:checked.monthThrough});
      }
      return job;
    }catch(error){
      if(!loaded)throw error;
      return await this.set(job,{stage:job.day&&!job.requestedAt?'stopped':job.stage,reason:'daily_local_connection_error'});
    }finally{
      this.activePhase='terminal_cleanup';
      try{
        if(loaded){
        const state=await this.read();
        if(state.day===kstDay(this.io.now()) && state.requestedAt && ['stopped','uncertain'].includes(state.stage))await this.io.inspect?.();
        if(state.day===kstDay(this.io.now()) && state.stage==='stopped' && !state.requestedAt){
          const hold=state.holdHandoff || /access_(?:blocked|message)|verification|credential|captcha|automatic_login_disabled|retry_blocked|interrupted_attempt/.test(state.reason||'');
          if(hold)await this.io.blocked?.();
          else await this.io.release?.();
        }
        }
      }finally{this.running=false;this.runningSince=null;this.activePhase=null;}
    }
  }
}

// Exact publication remains a separate fact. Optional scheduled auth is allowed
// only when the local bridge positively confirms there is no current-day queue.
// A validated CSV needs publication recovery, not another Supplier login; a
// missing/timeout/malformed proof must not trigger an optional page access.
export function supplierScheduledAuthRequired(reply,day,job) {
  if(job?.day===day && job.stage==='complete')return false;
  return reply?.ok===true && reply.day===day && reply.status==='not_queued' && reply.deploymentVerified===false;
}

// Only an exact same-day deployment receipt proves publication.
export function supplierPublicationComplete(reply,day) {
  return reply?.ok===true && reply.day===day && reply.status==='published' &&
    reply.deploymentVerified===true && /^[a-f0-9]{40}$/.test(reply.publicationCommit||'');
}
