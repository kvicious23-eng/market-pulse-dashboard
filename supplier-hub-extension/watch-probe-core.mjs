// Read-only observations have a bounded caller wait, but unresolved browser
// operations remain visible and are never overlapped or treated as idle.
export class ReadOnlyWatchProbe {
  constructor({timeoutMs=8000}={}){
    this.timeoutMs=timeoutMs;this.pending=null;this.lastStatus='idle';
  }
  async run(inspect){
    if(this.pending){
      this.lastStatus='watch_probe_pending';
      return {ok:false,reason:this.lastStatus};
    }
    const controller=new AbortController();
    const flight=Promise.resolve().then(()=>inspect(controller.signal));
    this.pending=flight;
    const result=flight.then(value=>({ok:true,value}),()=>({ok:false,reason:'watch_probe_failed'}));
    result.then(()=>{if(this.pending===flight)this.pending=null;});
    let timer;
    const outcome=await Promise.race([result,new Promise(resolve=>{
      timer=setTimeout(()=>{controller.abort();resolve({ok:false,reason:'watch_probe_timeout'});},this.timeoutMs);
    })]).finally(()=>clearTimeout(timer));
    this.lastStatus=outcome.ok?'completed':outcome.reason;
    return outcome;
  }
}

export function maintenanceBusyReasons(s){
  const reasons=[];
  if(s.dailyRunning)reasons.push('daily_tick');
  if(s.connectorRunning)reasons.push('session_check');
  if(s.premiumRunning)reasons.push('premium_check');
  if(s.csvClickRunning)reasons.push('csv_click');
  if(s.edgeWatchRunning)reasons.push('edge_watch');
  if(s.watchProbePending)reasons.push('edge_watch_pending');
  if(s.stage==='download')reasons.push('csv_download');
  if(s.stage==='validating')reasons.push('csv_validating');
  return reasons;
}
