(function(){
'use strict';
var A=window.RC;if(!A)return;
var $=A.$,each=A.each,esc=A.esc,ic=A.ic,t=A.t,st=A.st,api=A.api;
var safe=function(name,fn){try{fn();}catch(e){A.fail(name,e);}};

var PERM_CSS=[
'.lk{width:13px;height:13px;flex:none;color:var(--fa)}',
'.ro{display:inline-flex;align-items:center;gap:7px;min-width:0;width:100%;font-size:12.5px;font-weight:700;color:var(--mu);background:var(--b3);border:1px dashed var(--ln2);border-radius:9px;padding:6px 9px;height:32px;box-sizing:border-box}',
'.ro .x{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.dm.locked{opacity:.92}',
'.btn.locked{opacity:.5;cursor:not-allowed;filter:grayscale(.5)}',
'.btn.locked:hover{transform:none;border-color:var(--ln)}',
'.permchip{display:inline-flex;align-items:center;gap:6px;font-size:10.5px;font-weight:800;border-radius:99px;padding:4px 10px;border:1px solid transparent;white-space:nowrap}',
'.permchip .lk{width:12px;height:12px;color:inherit}',
'.permchip.full{color:var(--gT);background:rgba(61,214,140,.12);border-color:rgba(61,214,140,.35)}',
'.permchip.note{color:var(--aT);background:rgba(255,178,36,.12);border-color:rgba(255,178,36,.35)}',
'.permchip.read{color:var(--mu);background:var(--b3);border-color:var(--ln2)}',
'.permchip.wait{color:var(--blT);background:rgba(76,125,255,.12);border-color:rgba(76,125,255,.35)}',
'.permchip.sim{color:var(--vT);background:rgba(157,107,255,.14);border-color:rgba(157,107,255,.4)}',
'.permnote{display:flex;align-items:center;gap:10px;background:var(--b2);border:1px dashed var(--ln2);border-radius:12px;padding:13px 15px;font-size:12.5px;font-weight:650;color:var(--mu)}',
'.permnote .lk{width:16px;height:16px}',
'.kc.locked{cursor:not-allowed;opacity:.82}',
'.kc.locked:hover{transform:none;box-shadow:none;border-color:var(--ln)}',
'.rights{display:flex;flex-direction:column;gap:9px}',
'.prow2{display:flex;align-items:center;gap:12px;background:var(--b2);border:1px solid var(--ln);border-radius:12px;padding:11px 13px;flex-wrap:wrap}',
'.prow2 .pi{flex:1;min-width:150px}',
'.caps{display:flex;gap:6px;flex-wrap:wrap}',
'.cap{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;border-radius:99px;padding:4px 9px;border:1px solid transparent;white-space:nowrap}',
'.cap .lk{width:11px;height:11px;color:inherit}',
'.cap.y{color:var(--gT);background:rgba(61,214,140,.12);border-color:rgba(61,214,140,.3)}',
'.cap.n{color:var(--rT);background:rgba(229,72,77,.12);border-color:rgba(229,72,77,.32)}',
'.cap.u{color:var(--mu);background:var(--b3);border-color:var(--ln2)}',
 '.dtimer{display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;width:auto;min-width:0;max-width:190px;min-height:34px;padding:8px 13px;font-size:11.5px;font-weight:800;line-height:1;flex:0 0 auto;border-radius:11px;background:linear-gradient(115deg,rgba(255,154,75,.98),rgba(239,82,111,.98));border:1px solid rgba(255,255,255,.16);color:#fff;box-shadow:0 5px 16px rgba(239,82,111,.2);transition:transform .16s ease,box-shadow .16s ease,filter .16s ease}',
 '.dtimer .ic{width:14px;height:14px;flex:none}',
 '.dtimer:hover{transform:translateY(-1px);filter:brightness(1.06);box-shadow:0 7px 20px rgba(239,82,111,.28)}',
 '.dtimer.running{background:linear-gradient(115deg,rgba(218,74,83,.98),rgba(180,48,75,.98));border-color:rgba(255,255,255,.18);color:#fff;box-shadow:0 5px 16px rgba(218,74,83,.22)}',
 '.tentry{display:flex;flex-direction:column;gap:9px;padding:12px;margin:0 0 14px;background:var(--b2);border:1px solid var(--ln2);border-radius:12px}',
 '.tentry .thdr{font-size:12px;font-weight:800;color:var(--tx)}',
 '.tentry .trow{display:flex;gap:8px;flex-wrap:wrap}',
 '.tentry input,.tentry select{min-width:0;flex:1;height:34px;padding:6px 9px;border:1px solid var(--ln);border-radius:8px;background:var(--b1);color:var(--tx);font:inherit}',
 '.tentry .trow button{flex:none}',
'.psrc{font-size:10.5px;color:var(--fa);margin-top:3px}',
'.permhint{display:flex;align-items:center;gap:9px;background:rgba(255,178,36,.08);border:1px solid rgba(255,178,36,.32);border-radius:11px;padding:10px 13px;font-size:12px;font-weight:650;color:var(--aT);margin-top:12px}',
'.permhint .lk{width:15px;height:15px;color:inherit}',
'.pdiag{background:rgba(229,72,77,.08);border:1px solid rgba(229,72,77,.32);border-radius:12px;padding:12px 14px;font-size:12px;color:var(--rT);line-height:1.6;margin-bottom:12px}',
'.pdiag code{display:block;font:600 11px/1.7 ui-monospace,Consolas,monospace;color:var(--tx);background:var(--b3);border-radius:8px;padding:7px 9px;margin-top:6px;overflow-wrap:anywhere}',
'.simbar{display:flex;align-items:center;gap:11px;flex-wrap:wrap;padding:9px 22px;background:rgba(157,107,255,.12);border-bottom:1px solid rgba(157,107,255,.35);font-size:12.5px;font-weight:700;color:var(--vT)}',
'.simbar .lk{width:15px;height:15px;color:inherit}',
'.simbar .sp{flex:1}',
'.simrow{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}',
'.simrow .l{font-size:12.5px;font-weight:700;color:var(--mu)}',
'select option:disabled{color:var(--fa)}'
].join('\n');
safe('permCss',function(){var s=document.createElement('style');s.id='permCss';s.textContent=PERM_CSS;document.head.appendChild(s);});
safe('lockIcon',function(){var svg=document.querySelector('svg[aria-hidden="true"]');
if(svg&&!document.getElementById('i-lock')){
var sy=document.createElementNS('http://www.w3.org/2000/svg','symbol');
sy.setAttribute('id','i-lock');sy.setAttribute('viewBox','0 0 24 24');
sy.innerHTML='<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>';
svg.appendChild(sy);}});

var PL={
denied:['Недостаточно прав','Not enough permissions'],
deniedD:['Роль в этом проекте не разрешает действие — поле заблокировано.','Your role does not allow this — the field is locked.'],
noPerm:['Недоступно для вашей роли','Not available for your role'],
full:['Полный доступ','Full access'],noteOnly:['Только комментарии','Comments only'],readOnly:['Только чтение','Read only'],wait:['Права уточняются','Checking rights'],
rights:['Права доступа','Access rights'],
rightsH:['Что ваша роль может делать в каждом проекте. Заблокированные поля не отправляют запросов.','What your role can do per project. Locked fields send no requests.'],
check:['Проверить','Check'],checkAll:['Проверить все','Check all'],checking:['Проверяем…','Checking…'],
cEdit:['Изменение','Edit'],cNote:['Комментарии','Comments'],cAdd:['Создание','Create'],
yes:['разрешено','allowed'],no:['запрещено','denied'],unk:['не проверено','unchecked'],
srcAdmin:['администратор Redmine','Redmine administrator'],srcProbe:['по проверке сервера','from server probe'],srcLearn:['по ответу сервера','learned from server'],
noNote:['Комментарии недоступны для вашей роли в этом проекте.','Comments are not available for your role here.'],
noAdd:['В этом проекте нельзя создавать задачи.','You cannot create issues in this project.'],
lockedProj:[' — нет прав',' — no permission'],
preview:['Проверка интерфейса','Interface preview'],
pvReal:['Реальная роль','Real role'],pvNote:['Только комментарии','Comments only'],pvRead:['Только чтение','Read only'],
pvBar:['Включён просмотр ограничений: интерфейс показывает урезанную роль. Реальные права не изменены.','Restriction preview is on: the UI shows a reduced role. Real permissions are unchanged.'],
pvOff:['Выключить','Turn off'],pvChip:['просмотр','preview'],
diag:['Серверные проверки прав недоступны. Модуль учится на ответах 403: запретное действие блокируется. Для точных проверок добавь:','Server permission checks are unavailable. The module learns from 403. For exact checks add:'],
 timerStart:['Включить таймер','Start timer'],timerStop:['Остановить','Stop'],
 timerSave:['Списать время','Log time'],timerCancel:['Отмена','Cancel'],
 timerActivity:['Вид деятельности','Activity'],timerComment:['Комментарий к списанию','Time entry comment'],
 timerHours:['Время (часы:минуты)','Time (hours:minutes)'],timerStarted:['Таймер запущен','Timer started'],
 timerStopped:['Таймер остановлен','Timer stopped'],timerLogged:['Время успешно списано','Time entry saved'],
 timerNoActivities:['Redmine не вернул виды деятельности. Проверь права и настройки учёта времени.','Redmine returned no time entry activities. Check permissions and time tracking settings.'],
 timerInvalid:['Укажи корректное время, например 1:30.','Enter a valid time, e.g. 1:30.']
};
var pt=function(k,p){var r=PL[k],s=r?r[A.lang==='en'?1:0]:k;if(p)for(var q in p)s=s.split('{'+q+'}').join(p[q]);return s;};
var timerKey=function(id){return 'rc21:issue-timer:'+encodeURIComponent((st.conn&&st.conn.serverUrl)||'')+':'+String(id);};
A.timerRead=function(id){try{var v=JSON.parse(localStorage.getItem(timerKey(id))||'null');return v&&v.startedAt?Number(v.startedAt):null;}catch(e){return null;}};
A.timerWrite=function(id,started){try{if(started)localStorage.setItem(timerKey(id),JSON.stringify({startedAt:started}));else localStorage.removeItem(timerKey(id));}catch(e){}};
A.timerFmt=function(ms){var n=Math.max(0,Math.floor(ms/1000)),h=Math.floor(n/3600),m=Math.floor((n%3600)/60),s=n%60;return [h,m,s].map(function(v){return ('0'+v).slice(-2);}).join(':');};
A.timerTicker=function(){
 if(A._timerTicker)return;
 A._timerTicker=setInterval(function(){
  var b=$('dTimer'),id=st.drawer,started=id&&A.timerRead(id);
  if(!b||!started){clearInterval(A._timerTicker);A._timerTicker=null;return;}
  b.innerHTML=ic('square')+esc(pt('timerStop'))+' · '+A.timerFmt(Date.now()-started);
 },1000);
};
A.localDate=function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
A.toggleIssueTimer=function(issueId){
 var started=A.timerRead(issueId);
 if(!started){
  A.timerWrite(issueId,Date.now());
  A.toast({type:'success',icon:'play',title:pt('timerStarted')});
  A.renderDrawer();A.timerTicker();return;
 }
 var elapsed=Date.now()-started;
 A.timerWrite(issueId,null);
 var elapsedMinutes=Math.max(1,Math.min(1440,Math.round(elapsed/60000)));
 st.timerDraft={issueId:Number(issueId),timeText:A.formatTimeInput(elapsedMinutes)};
 if(A._timerTicker){clearInterval(A._timerTicker);A._timerTicker=null;}
 A.toast({type:'success',icon:'stop',title:pt('timerStopped')});
 var issue=A.find(issueId),projectId=issue&&issue.project?issue.project.id:null;
 st.timeActivities=[];st.timeActivitiesProjectId=projectId;
 A.renderDrawer();
 api.timeActivities(projectId).then(function(list){
  st.timeActivities=Array.isArray(list)?list:[];st.timeActivitiesProjectId=projectId;
  if(String(st.drawer)===String(issueId)&&$('dTimeActivity')){
   $('dTimeActivity').innerHTML='<option value="">'+esc(pt('timerActivity'))+'</option>'+st.timeActivities.map(function(a){return '<option value="'+a.id+'">'+esc(a.name)+'</option>';}).join('');
   if(!st.timeActivities.length)A.toast({type:'warning',title:pt('timerNoActivities')});
  }
 }).catch(function(e){A.toast({type:'danger',title:t('fail'),desc:A.fmt(e)});});
};
A.saveTimerDraft=function(){
 var d=st.timerDraft,i=d&&A.find(d.issueId);if(!d||!i)return;
 var minutes=A.parseTimeInput($('dTimeHours').value),hours=minutes===null?NaN:minutes/60,activityRaw=$('dTimeActivity').value,activityId=activityRaw===''?null:Number(activityRaw),comments=$('dTimeComment').value.trim();
 if(!Number.isFinite(hours)||hours<=0||hours>24||(activityId!==null&&(!Number.isInteger(activityId)||activityId<=0))){A.toast({type:'warning',title:pt('timerInvalid')});return;}
 var b=$('dTimeSave');b.disabled=true;
 api.logTime({issueId:i.id,hours:hours,activityId:activityId,comments:comments,spentOn:A.localDate()})
 .then(function(){st.timerDraft=null;A.toast({type:'success',icon:'check',title:pt('timerLogged')});A.renderDrawer();})
 .catch(function(e){A.toast({type:'danger',title:t('fail'),desc:A.fmt(e)});})
 .then(function(){if($('dTimeSave'))$('dTimeSave').disabled=false;});
};


var hasIPC=typeof api.permCheck==='function',ipcFail=false;
var sim=function(){return (st.ui&&st.ui.permSim)||'off';};
var host=function(){return ((st.conn&&st.conn.serverUrl)||'').replace(/^https?:\/\//,'').replace(/\/+$/,'');};
var uid=function(){return st.me&&st.me.id?st.me.id:0;};
var key=function(pid){return host()+'|'+uid()+'|'+pid;};
var TTL=432e5,TTL_LOCK=3e5,TTL_LEARN=9e5;
var bag=function(){
if(!st.ui.caps||!st.ui.capsV2){st.ui.caps={};st.ui.capsV2=1;if(api.uiSet)api.uiSet({caps:{},capsV2:1}).catch(function(){});}
return st.ui.caps;};
var raw=function(pid){
if(!pid)return null;var c=bag()[key(pid)]||null;if(!c)return null;
var age=Date.now()-(c.at||0);
if(age>TTL)return null;
if(c.source==='learn'&&age>TTL_LEARN)return null;
return c;};
var fresh=function(pid){var c=raw(pid);if(!c)return false;
var locked=c.edit===false||c.note===false||c.create===false;
return Date.now()-c.at<(locked?TTL_LOCK:TTL);};
var persist=function(){if(api.uiSet)api.uiSet({caps:bag()}).catch(function(){});};
var eff=function(pid){
var c=raw(pid)||{},e=c.edit,n=c.note,a=c.create,o=!!c.editOwn,m=sim();
if(m==='read'){e=false;n=false;a=false;o=false;}else if(m==='note'){e=false;n=true;o=false;}
return {edit:e,note:n,create:a,own:o,source:c.source};};
var canEdit=function(pid){return eff(pid).edit!==false;};
var canNote=function(pid){return eff(pid).note!==false;};
var canAdd=function(pid){return eff(pid).create!==false;};
// Редактирование конкретной задачи: либо роль разрешает всё, либо только свои задачи (edit_own_issues)
var canEditIssue=function(i){if(!i)return true;var e=eff(i.project?i.project.id:null);
if(e.edit!==false)return true;
return !!(e.own&&st.me&&i.author&&i.author.id===st.me.id);};
var setCap=function(pid,what,val){
if(!pid)return;
var c=raw(pid)||{at:0,source:'learn'};
if(c[what]===val)return;
c[what]=val;c.at=Date.now();if(!c.source)c.source='learn';
bag()[key(pid)]=c;persist();decorate();};
var learn=function(pid,what,issueId){
var locked=function(){A.toast({type:'warning',icon:'lock',title:pt('denied'),desc:pt('deniedD')});};
if(!hasIPC){setCap(pid,what,false);locked();return;}
// Отказ 403 не доказывает, что роль запрещает действие (закрытый проект, workflow...).
// Поэтому сначала спрашиваем у сервера, какие права у роли, и блокируем только если она запрещает.
ensure(pid,issueId||null,true).then(function(c){
var v=c&&c[what];
if(v===true){A.toast({type:'danger',icon:'x',title:t('fail'),desc:t('eForb')});return;}
if(v!==false)setCap(pid,what,false);
locked();});};
var pidOf=function(id){var i=A.find(id);return i&&i.project?i.project.id:null;};
var is403=function(e){return /FORBIDDEN/.test(String(e&&e.message));};
var busy={};
var ensure=function(pid,issueId,force){
if(!pid||!hasIPC)return Promise.resolve(raw(pid));
if(!force&&fresh(pid))return Promise.resolve(raw(pid));
var k=key(pid);if(busy[k])return busy[k];
busy[k]=api.permCheck(pid,issueId||null).then(function(r){
ipcFail=false;
var p=raw(pid)||{},pick=function(v,old){return v===null||v===undefined?old:v;};
bag()[k]={edit:pick(r.edit,p.edit),note:pick(r.note,p.note),create:pick(r.create,p.create),editOwn:!!r.editOwn,at:Date.now(),source:r.source||'roles'};
persist();delete busy[k];decorate();return bag()[k];
}).catch(function(){ipcFail=true;delete busy[k];decorate();return raw(pid);});
return busy[k];};

var ro=function(sel,fallback){
var el=document.querySelector(sel);if(!el)return;
var box=el.closest('.dm')||el.parentNode;
var txt=el.tagName==='SELECT'?(el.options[el.selectedIndex]?el.options[el.selectedIndex].text:''):(el.value||'');
var sp=document.createElement('span');sp.className='ro';sp.title=pt('noPerm');
sp.innerHTML='<span class="x">'+esc(txt||fallback||'—')+'</span>'+ic('lock','lk');
el.parentNode.replaceChild(sp,el);if(box.classList)box.classList.add('locked');};
var lockBtn=function(sel){var el=document.querySelector(sel);if(!el)return;
el.disabled=true;el.classList.add('locked');el.title=pt('noPerm');
if(!el.querySelector('.lk'))el.insertAdjacentHTML('afterbegin',ic('lock','lk'));};
var chipFor=function(pid){
var c=eff(pid),m=sim();
if(m!=='off')return['sim',(m==='read'?pt('readOnly'):pt('noteOnly')),pt('pvChip')];
if(c.edit===false&&c.note===false)return['read',pt('readOnly'),''];
if(c.edit===false)return['note',pt('noteOnly'),''];
if(c.edit===true)return['full',pt('full'),''];
return['wait',busy[key(pid)]?pt('wait'):pt('unk'),''];};
var statusOpts=function(i){
var sel=document.getElementById('dStatus');
if(!sel||!i||!Array.isArray(i.allowed_statuses)||!i.allowed_statuses.length)return;
var ok={};i.allowed_statuses.forEach(function(s){ok[s.id]=1;});
if(i.status)ok[i.status.id]=1;
each([].slice.call(sel.options),function(o){if(!ok[o.value])o.parentNode.removeChild(o);});};

function decorateDrawer(){
var dr=$('drawer');if(!dr||dr.hidden)return;
var i=A.find(st.drawer);if(!i)return;
var pid=i.project?i.project.id:null,ed=canEditIssue(i),nt=canNote(pid);
var sig=(ed?1:0)+'/'+(nt?1:0);
if(dr.getAttribute('data-pl')&&dr.getAttribute('data-pl')!==sig){dr.setAttribute('data-pl',sig);A.renderDrawer();return;}
dr.setAttribute('data-pl',sig);
var head=dr.querySelector('.drh');
if(head){
var old=head.querySelector('.permchip');if(old)old.parentNode.removeChild(old);
var k=chipFor(pid),sp=document.createElement('span');
sp.className='permchip '+k[0];
var src=eff(pid).source;
sp.title=k[2]||(src==='admin'?pt('srcAdmin'):src==='learn'?pt('srcLearn'):pt('srcProbe'));
sp.innerHTML=(k[0]==='full'?'':ic('lock','lk'))+'<span>'+esc(k[1])+'</span>';
var timer=head.querySelector('#dTimer');
if(timer)head.insertBefore(sp,timer);else{var anchor=head.querySelector('.sp');if(anchor)head.insertBefore(sp,anchor);else head.appendChild(sp);}}
statusOpts(i);
if(!ed){
ro('#dStatus',i.status?i.status.name:'');
ro('#dAsg',i.assigned_to?i.assigned_to.name:t('unassigned'));
ro('#dPri',i.priority?i.priority.name:'');
ro('#dDue',i.due_date||t('nodue'));
lockBtn('#dTake');lockBtn('#dDone');}
if(!nt){var comp=dr.querySelector('.comp');
if(comp&&!comp.dataset.locked){comp.dataset.locked='1';
comp.innerHTML='<div class="permnote">'+ic('lock','lk')+'<span>'+esc(pt('noNote'))+'</span></div>';}}}

function decorateCreate(){
var w=$('mWrap');if(!w||w.hidden)return;
var sel=$('mProj');if(!sel)return;
each(sel.options,function(o){
if(!o.value)return;
var ok=canAdd(+o.value),nm=o.textContent.replace(pt('lockedProj'),'');
o.disabled=!ok;o.textContent=nm+(ok?'':pt('lockedProj'));});
var pid=+sel.value,ok=!pid||canAdd(pid),btn=$('mOk');
if(btn){btn.disabled=!ok;btn.classList.toggle('locked',!ok);btn.title=ok?'':pt('noAdd');}
var hint=document.getElementById('permHint');
if(!ok){if(!hint){hint=document.createElement('div');hint.id='permHint';hint.className='permhint';w.querySelector('.mb').appendChild(hint);}
hint.innerHTML=ic('lock','lk')+'<span>'+esc(pt('noAdd'))+'</span>';hint.hidden=false;}
else if(hint)hint.hidden=true;}

function decorateBoard(){
var b=$('board');if(!b||b.hidden)return;
each(b.querySelectorAll('.kc'),function(el){
var i=A.find(el.getAttribute('data-id'));if(!i)return;
var ok=canEditIssue(i);
el.setAttribute('draggable',ok?'true':'false');
el.classList.toggle('locked',!ok);
el.title=ok?'':pt('noPerm');
var l=el.querySelector('.lk');
if(!ok&&!l)el.insertAdjacentHTML('beforeend',ic('lock','lk'));
if(ok&&l)l.parentNode.removeChild(l);});}

var pill=function(v,label){
var cls=v===true?'y':v===false?'n':'u',txt=v===true?pt('yes'):v===false?pt('no'):pt('unk');
return '<span class="cap '+cls+'">'+(v===false?ic('lock','lk'):'')+esc(label)+': '+esc(txt)+'</span>';};

function renderRights(){
var box=document.getElementById('permList');if(!box)return;
var e;
e=document.getElementById('permTitle');if(e)e.textContent=pt('rights');
e=document.getElementById('permSub');if(e)e.textContent=pt('rightsH');
e=document.getElementById('permPvLabel');if(e)e.textContent=pt('preview');
e=document.getElementById('permAll');if(e&&!e.disabled)e.innerHTML=ic('sync')+esc(pt('checkAll'));
each(document.querySelectorAll('#permPv button'),function(b){
var v=b.getAttribute('data-pv');
b.textContent=v==='real'?pt('pvReal'):v==='note'?pt('pvNote'):pt('pvRead');
b.classList.toggle('on',v===(sim()==='off'?'real':sim()));});
e=document.getElementById('permDiag');
if(e){var bad=!hasIPC||ipcFail;e.hidden=!bad;
if(bad)e.innerHTML=esc(pt('diag'))+'<code>main.js: require("./perm").register({ client: client, h: h });</code><code>preload.js: permCheck: (p,i) =&gt; call("perm:check",{projectId:p,issueId:i}),</code>';}
var ps=A.projects();
if(!ps.length){box.innerHTML='<div class="sub">'+esc(t('noprojects'))+'</div>';return;}
box.innerHTML=ps.map(function(p){
var c=raw(p.id),src=c?(c.source==='admin'?pt('srcAdmin'):c.source==='learn'?pt('srcLearn'):pt('srcProbe')):pt('unk');
return '<div class="prow2"><span class="pd"></span><div class="pi"><div class="pnm">'+esc(p.name)+'</div><div class="psrc">'+esc(src)+'</div></div>'
+'<div class="caps">'+pill(c?c.edit:undefined,pt('cEdit'))+pill(c?c.note:undefined,pt('cNote'))+pill(c?c.create:undefined,pt('cAdd'))+'</div>'
+'<button class="btn g sm" data-pchk="'+p.id+'"'+(hasIPC?'':' disabled')+'>'+ic('sync')+esc(pt('check'))+'</button></div>';}).join('');
each(box.querySelectorAll('[data-pchk]'),function(b){b.addEventListener('click',function(){
var pid=+b.getAttribute('data-pchk'),iss=null;
A.all().some(function(i){if(i.project&&i.project.id===pid){iss=i.id;return true;}return false;});
b.disabled=true;b.textContent=pt('checking');
ensure(pid,iss,true).then(function(){renderRights();decorate();});});});}

function mountRights(){
var pane=$('s-profile');if(!pane||document.getElementById('permList'))return;
var d=document.createElement('div');
d.innerHTML='<div class="dv"></div><div class="shd">'+ic('lock')+'<span id="permTitle"></span>'
+'<span class="sp"></span><button class="btn g sm" id="permAll"></button></div>'
+'<p class="sub" id="permSub"></p><div class="pdiag" id="permDiag" hidden></div>'
+'<div class="simrow"><span class="l" id="permPvLabel"></span>'
+'<div class="seg" id="permPv"><button data-pv="real"></button><button data-pv="note"></button><button data-pv="read"></button></div></div>'
+'<div class="rights" id="permList"></div>';
pane.appendChild(d);
document.getElementById('permAll').addEventListener('click',function(){
var btn=this;btn.disabled=true;btn.textContent=pt('checking');
var chain=Promise.resolve();
A.projects().forEach(function(p){chain=chain.then(function(){
var iss=null;A.all().some(function(i){if(i.project&&i.project.id===p.id){iss=i.id;return true;}return false;});
return ensure(p.id,iss,true);});});
chain.then(function(){btn.disabled=false;renderRights();decorate();});});
document.getElementById('permPv').addEventListener('click',function(e){
var b=e.target.closest('button');if(!b)return;
var v=b.getAttribute('data-pv');st.ui.permSim=v==='real'?'off':v;
if(api.uiSet)api.uiSet({permSim:st.ui.permSim}).catch(function(){});
simBar();A.renderAll();});
renderRights();}

function simBar(){
var m=sim(),bar=document.getElementById('permSimBar');
if(m==='off'){if(bar)bar.hidden=true;return;}
if(!bar){var hd=document.querySelector('header.hd');if(!hd)return;
bar=document.createElement('div');bar.id='permSimBar';bar.className='simbar';
hd.parentNode.insertBefore(bar,hd.nextSibling);
bar.addEventListener('click',function(e){
if(!e.target.closest('#permSimOff'))return;
st.ui.permSim='off';if(api.uiSet)api.uiSet({permSim:'off'}).catch(function(){});
simBar();A.renderAll();});}
bar.hidden=false;
bar.innerHTML=ic('lock','lk')+'<span>'+esc(pt('pvBar'))+' ('+esc(m==='read'?pt('pvRead'):pt('pvNote'))+')</span>'
+'<span class="sp"></span><button class="btn g sm" id="permSimOff">'+esc(pt('pvOff'))+'</button>';}

function decorate(){safe('perm',function(){mountRights();renderRights();simBar();decorateDrawer();decorateCreate();decorateBoard();});}

A.applyTheme=function(){var v=(st.ui&&st.ui.theme)||'dark';
if(v==='system')v=(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark';
document.documentElement.setAttribute('data-theme',v);};
A.markBusy=function(on){var b=$('syncBox');if(b)b.classList.toggle('busy',!!on);};
A.show=function(n){each(document.querySelectorAll('.pg'),function(p){p.hidden=true;});
var p=$('p-'+n);if(p)p.hidden=false;
each(document.querySelectorAll('#tabs .tb'),function(b){b.classList.toggle('on',b.getAttribute('data-page')===n);});
var pop=$('pop');if(pop)pop.hidden=true;window.scrollTo(0,0);};
A.langState=function(){var l=$('langs');if(l)each(l.querySelectorAll('button'),function(b){b.classList.toggle('on',b.getAttribute('data-lng')===A.lang);});};
A.setLang=function(v){A.lang=v;st.ui.lang=v;api.uiSet({lang:v});A.tr();A.langState();A.fillSettings();A.renderAll();if(st.drawer)A.renderDrawer();};
A.langToggle=function(){var br=document.querySelector('.br');if(!br||$('langs'))return;
var d=document.createElement('div');d.className='langs';d.id='langs';
d.innerHTML='<button data-lng="ru">RU</button><button data-lng="en">EN</button>';
br.appendChild(d);
d.addEventListener('click',function(e){var b=e.target.closest('button');if(b)A.setLang(b.getAttribute('data-lng'));});
A.langState();};
A.badges=function(){
$('tabI').textContent=A.all().filter(function(i){return A.isA(i)&&!(i.status&&A.closed(i.status.id));}).length;
$('tabJ').textContent=st.journal.length;};
A.card=function(i){var x=A.due(i),pr=i.priority||{},hi=A.pw(pr)>=4,lo=A.pw(pr)<=1;
return '<article class="cd'+(x?(x.k==='over'?' over':' soon'):'')+'" data-id="'+i.id+'" style="--pc:var(--red)">'
+'<div class="top"><span class="pj">'+esc(i.project?i.project.name:'—')+'</span><span class="iid">#'+i.id+'</span></div>'
+'<div class="sj">'+A.hl(i.subject)+'</div><div class="meta">'
+'<span class="tg tg-s">'+esc(i.status?i.status.name:'')+'</span>'
+'<span class="tg tg-t">'+esc(i.tracker?i.tracker.name:'')+'</span>'
+'<span class="tg tg-p'+(hi?' hi':lo?' lo':'')+'">'+esc(pr.name||'')+'</span>'
+A.badge(i)+'<span class="sp"></span>'+A.av(i.assigned_to?i.assigned_to.name:'')+'</div></article>';};
A.renderIssues=function(){
var g={A:[],B:[],C:[]};
A.all().forEach(function(i){if(!A.match(i))return;
if(A.isA(i))g.A.push(i);if(A.isB(i))g.B.push(i);if(A.isC(i))g.C.push(i);});
var any=false;
['A','B','C'].forEach(function(k){var l=A.sort(g[k]);
$('list'+k).innerHTML=l.map(A.card).join('');$('cnt'+k).textContent=l.length;if(l.length)any=true;});
['A','B','C'].forEach(function(k){$('sec'+k).style.display=any?'':'none';});
$('issEmpty').hidden=any||!st.ready;
if(!st.ready){$('secA').style.display='';$('listA').innerHTML='<div class="calm" style="color:var(--mu)">'+ic('clock')+esc(st.err||t('loading'))+'</div>';}};
A.kList=function(){return A.all().filter(function(i){
var ok=(st.kSrc.assigned&&A.isA(i))||(st.kSrc.authored&&A.isB(i))||(st.kSrc.watched&&A.isC(i));
if(!ok)return false;
if(st.kMode==='active'&&i.status&&A.closed(i.status.id))return false;
if(st.kP&&(!i.project||i.project.id!=st.kP))return false;
if(st.kT&&(!i.tracker||i.tracker.id!=st.kT))return false;
return true;});};
A.kCard=function(i){var x=A.due(i),pr=i.priority||{},hi=A.pw(pr)>=4,lo=A.pw(pr)<=1;
return '<div class="kc'+(x&&x.k==='over'?' over':'')+'" draggable="true" data-id="'+i.id+'">'
+'<div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--fa)"><span>'+esc(i.project?i.project.name:'')+'</span><span class="iid">#'+i.id+'</span></div>'
+'<div class="sj">'+esc(i.subject)+'</div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'
+'<span class="tg tg-p'+(hi?' hi':lo?' lo':'')+'">'+esc(pr.name||'')+'</span>'
+(x?ic('flame','fi '+(x.k==='over'?'over':'')):'')+'<span class="sp"></span>'+A.av(i.assigned_to?i.assigned_to.name:'')+'</div></div>';};
A.renderKanban=function(){var l=A.kList(),b=$('board');
if(!l.length){b.hidden=true;$('kHint').hidden=true;$('kEmpty').hidden=!st.ready;return;}
b.hidden=false;$('kHint').hidden=false;$('kEmpty').hidden=true;
var cols=st.statuses.length?st.statuses:[{id:0,name:'—'}];
var pal=['var(--blue)','var(--amber)','var(--green)','var(--violet)','var(--teal)','var(--fa)'];
b.innerHTML=cols.map(function(s,idx){
var c=l.filter(function(i){return i.status&&i.status.id===s.id;}).sort(function(a,d){return new Date(d.updated_on||0)-new Date(a.updated_on||0);});
return '<section class="kl" data-status="'+s.id+'" style="--kc:'+pal[idx%6]+'"><div class="kh"><span class="kt">'+esc(s.name)+'</span><span class="kn">'+c.length+'</span></div>'
+'<div class="kb">'+(c.length?c.map(A.kCard).join(''):'<div class="kdrop">'+esc(t('drop'))+'</div>')+'</div></section>';}).join('');
b.style.setProperty('--kanban-columns',String(cols.length));
decorateBoard();};
A.jTitle=function(j){var s=j.subj||('#'+j.id);return (j.proj?'<span class="pj">['+esc(j.proj)+']</span> ':'')+esc(s);};
A.renderOverview=function(){
var act=A.all().filter(function(i){return !(i.status&&A.closed(i.status.id));});
$('sA').textContent=act.filter(A.isA).length;$('sB').textContent=act.filter(A.isB).length;
$('sC').textContent=act.filter(A.isC).length;$('sD').textContent=act.length;
var dl=A.all().filter(function(i){return A.due(i);}).sort(function(a,b){return String(a.due_date).localeCompare(String(b.due_date));});
$('dlList').innerHTML=dl.length?dl.map(function(i){var x=A.due(i);
return '<div class="dl '+x.k+'" data-id="'+i.id+'"><span class="fl">'+ic('flame','fi '+(x.k==='over'?'over':''))+'</span>'
+'<span class="sj">'+esc(i.subject)+'</span>'+A.badge(i)+'</div>';}).join('')
:'<div class="calm">'+ic('check')+esc(t('calm'))+'</div>';
var a=st.journal.slice(0,6);
$('actList').innerHTML=a.length?a.map(function(j){
return '<div class="ar" data-id="'+j.id+'">'+ic('zap')+'<time>'+A.fT(j.at)+'</time><span class="sj">'+A.jTitle(j)+'</span></div>';}).join('')
:'<div class="calm" style="color:var(--mu)">'+ic('clock')+esc(t('noact'))+'</div>';};
var JC={new:'var(--green)',comment:'var(--blue)',status:'var(--amber)',assigned:'var(--violet)',priority:'var(--fire)',due:'var(--teal)',create:'var(--red)'};
A.renderJournal=function(){
if(!st.journal.length){$('jList').innerHTML='';$('jEmpty').hidden=false;return;}
$('jEmpty').hidden=true;
$('jList').innerHTML=st.journal.map(function(j){
return '<div class="jr" data-id="'+j.id+'" style="--jc:'+(JC[j.kind]||'var(--blue)')+'"><time>'+A.fT(j.at)+'</time>'
+'<div style="flex:1;min-width:0"><div class="h">'+A.jTitle(j)+'</div><div class="x">'+esc(j.text)+'</div></div></div>';}).join('');};
A.fillFilters=function(){
$('fP').innerHTML=A.opts(A.projects(),t('allP'));$('fP').value=st.f.p;
$('fT').innerHTML=A.opts(A.trackers(),t('allT'));$('fT').value=st.f.t;
$('fS').innerHTML=A.opts(st.statuses,t('allS'));$('fS').value=st.f.s;
$('kP').innerHTML=A.opts(A.projects(),t('allP'));$('kP').value=st.kP;
$('kT').innerHTML=A.opts(A.trackers(),t('allT'));$('kT').value=st.kT;};
A.renderHeader=function(){
$('connDot').classList.toggle('bad',!!st.err);
$('connText').textContent=st.err?t('error'):(st.ready?t('connected'):t('connecting'));
$('syncTime').textContent=st.last?A.fT(st.last):'—';
var n=st.delta.a+st.delta.c;$('deltaChip').hidden=n===0;$('deltaChip').textContent='Δ '+n;
$('dInfo').innerHTML=t('deltaInfo',st.delta);
$('cName').textContent=st.me?(st.me.firstname+' '+st.me.lastname).trim():'—';
$('cAv').textContent=A.ini(st.me?st.me.firstname+' '+st.me.lastname:'');
$('cInfo').textContent=((st.conn&&st.conn.serverUrl)||'').replace(/^https?:\/\//,'')||'—';
$('cState').textContent=st.err?st.err:t(st.ready?'connected':'connecting');
if(!$('pop').hidden)A.renderPop();};
A.renderPop=function(){var d=st.delta,iv=((st.ui.interval||60)/60)+(A.lang==='en'?' min':' мин');
$('pop').innerHTML='<h4>'+ic('sync')+esc(t('delta'))+'</h4><div class="ds"><div class="a"><b>'+d.a+'</b><span>'+esc(t('dnew'))+'</span></div><div class="b"><b>'+d.c+'</b><span>'+esc(t('dchg'))+'</span></div><div class="c"><b>'+d.s+'</b><span>'+esc(t('dsame'))+'</span></div></div>'
+'<div class="meta">'+esc(t('dmeta',{ms:d.ms}))+' · '+esc(iv)+'</div>'
+'<button class="btn g sm" id="popFull">'+esc(t('full'))+'</button><button class="btn p sm" id="popSync">'+esc(t('syncnow'))+'</button>';
$('popFull').addEventListener('click',function(){st.since=null;st.n=0;A.sync(true);});
$('popSync').addEventListener('click',function(){A.sync(true);});};
A.ruleFor=function(id){if(!st.ui.rules)st.ui.rules={};if(!st.ui.rules[id])st.ui.rules[id]={on:true,inherit:true,events:{}};return st.ui.rules[id];};
A.renderRules=function(){var ps=A.projects();
$('prList').innerHTML=ps.length?ps.map(function(p){var c=A.ruleFor(p.id);
var n=A.all().filter(function(i){return i.project&&i.project.id===p.id;}).length;
var mode=!c.on?t('muted'):(c.inherit?t('inherit'):Object.keys(c.events).filter(function(k){return c.events[k];}).length+' / 6');
return '<div class="pr'+(c.on?' on':'')+'"><label class="sw"><input type="checkbox" data-pon="'+p.id+'"'+(c.on?' checked':'')+'><span class="tr"></span><span class="th"></span></label>'
+'<span class="pd"></span><div class="pi"><div class="pnm">'+esc(p.name)+'</div><div class="psb">'+esc(mode)+' · '+n+'</div></div>'
+'<button class="btn g sm" data-cfg="'+p.id+'">'+ic('gear')+esc(t('configure'))+'</button></div>';}).join('')
:'<div class="sub">'+esc(t('noprojects'))+'</div>';
each($('prList').querySelectorAll('[data-pon]'),function(i){i.addEventListener('change',function(){
A.ruleFor(+i.getAttribute('data-pon')).on=i.checked;api.uiSet({rules:st.ui.rules});A.renderRules();});});
each($('prList').querySelectorAll('[data-cfg]'),function(b){b.addEventListener('click',function(){A.openPM(+b.getAttribute('data-cfg'));});});};
A.renderAll=function(){
safe('header',A.renderHeader);safe('overview',A.renderOverview);safe('issues',A.renderIssues);
safe('kanban',A.renderKanban);safe('journal',A.renderJournal);safe('badges',A.badges);
safe('filters',A.fillFilters);safe('rules',A.renderRules);decorate();};

A.patch=function(id,fields,kind,text,quiet){
var i=A.find(id);if(!i)return Promise.resolve();
var pid=i.project?i.project.id:null;
var snap={assigned_to:i.assigned_to,due_date:i.due_date,priority:i.priority,status:i.status};
if('assigned_to_id' in fields){var u=fields.assigned_to_id?A.person(fields.assigned_to_id):null;
i.assigned_to=u?{id:u.id,name:u.name}:null;
if(u&&st.me&&u.id==st.me.id)st.sets.assigned.add(String(id));else st.sets.assigned.delete(String(id));}
if('due_date' in fields)i.due_date=fields.due_date||null;
if('priority_id' in fields){var p=A.prio(fields.priority_id);if(p)i.priority={id:p.id,name:p.name};}
if('status_id' in fields){var s=A.stat(fields.status_id);if(s)i.status={id:s.id,name:s.name};}
A.renderAll();if(st.drawer===String(id))A.renderDrawer();
return api.updateIssue(id,fields).then(function(){
setCap(pid,'edit',true);
A.addJ(kind||'status',id,text||'');A.renderAll();
if(quiet)return;
var back={};
if('assigned_to_id' in fields)back.assigned_to_id=snap.assigned_to?snap.assigned_to.id:null;
if('due_date' in fields)back.due_date=snap.due_date||null;
if('priority_id' in fields)back.priority_id=snap.priority?snap.priority.id:null;
if('status_id' in fields)back.status_id=snap.status?snap.status.id:null;
A.toast({type:'success',icon:'check',title:text||t('saved'),desc:i.subject,actions:[{label:t('undo'),fn:function(){
A.patch(id,back,'status',t('undone'),true);A.toast({type:'info',icon:'undo',title:t('undone')});}}]});
}).catch(function(e){
i.assigned_to=snap.assigned_to;i.due_date=snap.due_date;i.priority=snap.priority;i.status=snap.status;
if(is403(e))learn(pid,'edit',id);
else A.toast({type:'danger',icon:'x',title:t('fail'),desc:A.fmt(e)});
A.renderAll();if(st.drawer===String(id))A.renderDrawer();});};
A.setStatus=function(id,n){
var i0=A.find(id);
if(i0&&!canEditIssue(i0)){A.toast({type:'warning',icon:'lock',title:pt('denied'),desc:pt('noPerm')});return Promise.resolve();}
return A.patch(id,{status_id:n},'status',t('statusTo',{s:(A.stat(n)||{}).name||n}));};

A.openDrawer=function(id){st.drawer=String(id);$('drawer').removeAttribute('data-pl');A.renderDrawer();$('scrim').hidden=false;$('drawer').hidden=false;
var i=A.find(id),pid=i&&i.project?i.project.id:null;
if(pid&&!st.members[pid])api.members(pid).then(function(m){st.members[pid]=m||[];if(st.drawer===String(id))A.renderDrawer();}).catch(function(){});
if(pid)ensure(pid,id).then(function(){safe('drawerPerm',decorateDrawer);});
api.issue(id).then(function(f){st.cache.set(String(id),f);if(st.drawer===String(id))A.renderDrawer();A.renderAll();})
.catch(function(e){A.toast({type:'danger',title:t('fail'),desc:A.fmt(e)});});};
A.closeDrawer=function(){st.drawer=null;$('scrim').hidden=true;$('drawer').hidden=true;};
A.sel=function(list,cur){return list.map(function(x){return '<option value="'+x.id+'"'+(x.id==cur?' selected':'')+'>'+esc(x.name)+'</option>';}).join('');};
A.renderDrawer=function(){
var i=A.find(st.drawer),dr=$('drawer');
if(!i){dr.innerHTML='<div class="drh"><span class="iid">#'+esc(st.drawer)+'</span><span class="sp"></span><button class="ib" id="dX">'+ic('x')+'</button></div><div class="drb">'+esc(t('loading'))+'</div>';
$('dX').addEventListener('click',A.closeDrawer);return;}
var x=A.due(i),bn='';
if(x)bn='<div class="bnr '+x.k+'">'+ic('flame','fi '+(x.k==='over'?'over':''))+esc(x.k==='over'?t('overB',{n:x.d,w:A.plural(x.d)}):(x.d===0?t('todayB'):t('soonB',{n:x.d,w:A.plural(x.d)})))+'</div>';
var pid=i.project?i.project.id:null;
var people=A.people(pid);
if(i.assigned_to&&!people.some(function(u){return u.id==i.assigned_to.id;}))people.push(i.assigned_to);
var pris=st.priorities.length?st.priorities:(i.priority?[i.priority]:[]);
var js=(i.journals||[]).filter(function(j){return j.notes&&j.notes.trim();});
var cm=js.map(function(j){var mine=st.me&&j.user&&j.user.id===st.me.id;
return '<div class="co'+(mine?' mine':'')+'">'+A.av(j.user?j.user.name:'',1)+'<div class="b"><div class="w"><b>'+esc(j.user?j.user.name:'?')+'</b><time>'+A.rel(new Date(j.created_on).getTime())+'</time></div><div class="x">'+esc(j.notes)+'</div></div></div>';}).join('');
var closed=i.status&&A.closed(i.status.id),mineA=st.me&&i.assigned_to&&i.assigned_to.id===st.me.id;
var timerStarted=A.timerRead(i.id),timerRunning=!!timerStarted;
var timerButton=timerRunning?ic('square')+esc(pt('timerStop'))+' · '+A.timerFmt(Date.now()-timerStarted):ic('play')+esc(pt('timerStart'));
var draft=st.timerDraft&&String(st.timerDraft.issueId)===String(i.id)?st.timerDraft:null;
var timerBox=draft?'<div class="tentry" id="dTimeEntry"><div class="thdr">'+esc(pt('timerStopped'))+' · '+esc(pt('timerHours'))+'</div><div class="trow"><input id="dTimeHours" type="text" inputmode="numeric" maxlength="5" placeholder="'+esc(A.lang==='en'?'1 or 0:30':'1 или 0:30')+'" value="'+esc(String(draft.timeText||'1:00'))+'"><select id="dTimeActivity"><option value="">'+esc(pt('timerActivity'))+'</option>'+((st.timeActivitiesProjectId===pid)?(st.timeActivities||[]):[]).map(function(a){return '<option value="'+a.id+'">'+esc(a.name)+'</option>';}).join('')+'</select></div><input id="dTimeComment" type="text" maxlength="255" placeholder="'+esc(pt('timerComment'))+'"><div class="trow"><button class="btn p sm" id="dTimeSave">'+ic('check')+esc(pt('timerSave'))+'</button><button class="btn g sm" id="dTimeCancel">'+esc(pt('timerCancel'))+'</button></div></div>':'';
dr.innerHTML='<div class="drh"><span class="iid">#'+i.id+'</span><span class="tg tg-t">'+esc(i.tracker?i.tracker.name:'')+'</span>'
+'<select id="dStatus">'+A.sel(st.statuses,i.status?i.status.id:null)+'</select>'
+'<button class="btn p sm dtimer'+(timerRunning?' running':'')+'" id="dTimer" data-issue-id="'+i.id+'">'+timerButton+'</button><span class="sp"></span>'
+'<button class="ib red" id="dOpen">'+ic('ext')+'</button><button class="ib" id="dX">'+ic('x')+'</button></div>'
+'<div class="drb">'+timerBox+'<h2 class="drs">'+esc(i.subject)+'</h2>'+bn
+(i.description?'<div class="drd">'+esc(i.description)+'</div>':'')
+'<div class="drm">'
+'<div class="dm"><div class="k">'+esc(t('project'))+'</div><div class="v"><span class="pd"></span><span class="x">'+esc(i.project?i.project.name:'—')+'</span></div></div>'
+'<div class="dm"><div class="k">'+esc(t('assignee'))+'</div><div class="v"><select id="dAsg"><option value="">'+esc(t('unassigned'))+'</option>'+A.sel(people,i.assigned_to?i.assigned_to.id:null)+'</select></div></div>'
+'<div class="dm"><div class="k">'+esc(t('priority'))+'</div><div class="v"><select id="dPri">'+A.sel(pris,i.priority?i.priority.id:null)+'</select></div></div>'
+'<div class="dm"><div class="k">'+esc(t('due'))+'</div><div class="v"><input type="date" id="dDue" value="'+esc(i.due_date||'')+'"></div></div>'
+'</div><div class="dra">'+(!mineA?'<button class="btn g sm" id="dTake">'+ic('user')+esc(t('take'))+'</button>':'')
+(!closed?'<button class="btn d sm" id="dDone">'+ic('check')+esc(t('done'))+'</button><button class="btn g sm" id="dReject">'+ic('x')+esc(t('rejectTask'))+'</button>':'')+'</div>'
+'<div class="cmt">'+ic('chat')+esc(t('comments'))+'<span class="n">'+js.length+'</span></div>'
+'<div id="cList">'+(cm||'<div style="color:var(--fa);font-size:12.5px;padding:6px 0">'+esc(t('nocomments'))+'</div>')+'</div></div>'
+'<div class="comp"><div class="tpl"><button data-tpl="tpl1">'+esc(t('tpl1'))+'</button><button data-tpl="tpl2">'+esc(t('tpl2'))+'</button><button data-tpl="tpl3">'+esc(t('tpl3'))+'</button></div>'
+'<textarea id="cIn" placeholder="'+esc(t('commentPh'))+'"></textarea>'
+'<div class="row"><span class="hint">'+esc(t('ctrlEnter'))+'</span><button class="btn p sm" id="cSend">'+ic('send')+esc(t('send'))+'</button></div></div>';
$('dX').addEventListener('click',A.closeDrawer);
$('dOpen').addEventListener('click',function(){api.open(((st.conn&&st.conn.serverUrl)||'').replace(/\/+$/,'')+'/issues/'+i.id);});
$('dTimer').addEventListener('click',function(){A.toggleIssueTimer(i.id);});
if($('dTimeSave'))$('dTimeSave').addEventListener('click',A.saveTimerDraft);
if($('dTimeCancel'))$('dTimeCancel').addEventListener('click',function(){st.timerDraft=null;A.renderDrawer();});
if(timerRunning)A.timerTicker();
if(draft&&st.timeActivities&&st.timeActivitiesProjectId===pid&&$('dTimeActivity'))$('dTimeActivity').innerHTML='<option value="">'+esc(pt('timerActivity'))+'</option>'+st.timeActivities.map(function(a){return '<option value="'+a.id+'">'+esc(a.name)+'</option>';}).join('');

$('dStatus').addEventListener('change',function(e){A.setStatus(i.id,+e.target.value);});
$('dAsg').addEventListener('change',function(e){var v=e.target.value?+e.target.value:null,u=v?A.person(v):null;
A.patch(i.id,{assigned_to_id:v},'assigned',t('asgTo',{s:u?u.name:t('unassigned')}));});
$('dPri').addEventListener('change',function(e){var v=+e.target.value,p=A.prio(v);
A.patch(i.id,{priority_id:v},'priority',t('priTo',{s:p?p.name:v}));});
$('dDue').addEventListener('change',function(e){var v=e.target.value||null;
A.patch(i.id,{due_date:v},'due',t('dueTo',{s:v||t('nodue')}));});
if($('dTake'))$('dTake').addEventListener('click',function(){A.patch(i.id,{assigned_to_id:st.me.id},'assigned',t('taken'));});
function statusName(s){return String(s&&s.name||'').toLowerCase().replace(/ё/g,'е').trim();}
 A.statusForAction=function(action){
 var closedStatuses=st.statuses.filter(function(s){return !!s.is_closed;});
 var rejected=function(s){return /отклон|reject|declin|отказ/.test(statusName(s));};
 if(action==='reject'){var r=closedStatuses.filter(rejected);return r.length?r[0]:null;}
 var candidates=closedStatuses.filter(function(s){return !rejected(s);});
 if(!candidates.length)return null;
 var preferred=candidates.filter(function(s){return /^(закрыта|закрыто|closed|resolved|выполнена|выполнено|завершена|завершено|done|complete|completed)$/.test(statusName(s));});
 return preferred[0]||candidates[0];
 };
 if($('dDone'))$('dDone').addEventListener('click',function(){
 var target=A.statusForAction('close');
 if(target)A.setStatus(i.id,target.id);
 else A.toast({type:'warning',icon:'alert-circle',title:t('fail'),desc:A.lang==='en'?'No non-rejected closed status is configured in Redmine.':'В Redmine не найден отдельный закрытый статус (кроме отклонения).'});
 });
 if($('dReject'))$('dReject').addEventListener('click',function(){
 var target=A.statusForAction('reject');
 if(target)A.setStatus(i.id,target.id);
 else A.toast({type:'warning',icon:'alert-circle',title:t('fail'),desc:A.lang==='en'?'No rejected status is configured in Redmine.':'В Redmine не найден статус отклонения.'});
 });
each(dr.querySelectorAll('[data-tpl]'),function(b){b.addEventListener('click',function(){$('cIn').value=t(b.getAttribute('data-tpl'));$('cIn').focus();});});
$('cSend').addEventListener('click',A.sendComment);
$('cIn').addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();A.sendComment();}});
decorateDrawer();};
A.sendComment=function(){
var i=A.find(st.drawer);if(!i)return;
var pid=i.project?i.project.id:null;
if(pid&&!canNote(pid)){A.toast({type:'warning',icon:'lock',title:pt('denied'),desc:pt('noNote')});return;}
var v=$('cIn').value.trim();if(!v){$('cIn').focus();return;}
$('cSend').disabled=true;
api.comment(i.id,v).then(function(){
setCap(pid,'note',true);
A.addJ('comment',i.id,t('commented'));A.toast({type:'success',icon:'send',title:t('sent')});
return api.issue(i.id);}).then(function(f){st.cache.set(String(i.id),f);A.renderDrawer();A.renderAll();})
.catch(function(e){if(is403(e))learn(pid,'note',i.id);else A.toast({type:'danger',title:t('fail'),desc:A.fmt(e)});})
.then(function(){if($('cSend'))$('cSend').disabled=false;});};
A.loadProjects=function(force){
 if(st.projectsLoaded&&!force)return Promise.resolve(st.projects);
 return api.projects().then(function(list){
  st.projects=Array.isArray(list)?list:[];st.projectsLoaded=true;
  if($('mWrap')&&!$('mWrap').hidden)A.renderCreateProjects();
  A.renderAll();return st.projects;
 }).catch(function(){st.projectsLoaded=false;return A.projects();});
};
A.renderCreateProjects=function(){
 var el=$('mProj');if(!el)return;
 var selected=el.value;
 el.innerHTML='<option value="">'+esc(t('choose'))+'</option>'+A.projects().map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+'</option>';}).join('');
 if(selected&&A.projects().some(function(p){return String(p.id)===String(selected);}))el.value=selected;
 decorateCreate();
};
A.fillProjectTrackers=function(pid){
 var el=$('mTrack');if(!el)return;
 var list=pid&&st.projectTrackers[pid]?st.projectTrackers[pid]:[];
 el.innerHTML='<option value="">'+esc(A.lang==='en'?'— select tracker —':'— выберите трекер —')+'</option>'+list.map(function(x){return '<option value="'+x.id+'">'+esc(x.name)+'</option>';}).join('');
};
A.loadProjectTrackers=function(pid){
 var el=$('mTrack');if(!pid){if(el)el.innerHTML='<option value="">'+esc(A.lang==='en'?'Select a project first':'Сначала выберите проект')+'</option>';return Promise.resolve([]);}
 if(st.projectTrackers[pid]){A.fillProjectTrackers(pid);return Promise.resolve(st.projectTrackers[pid]);}
 if(el)el.innerHTML='<option value="">'+esc(A.lang==='en'?'Loading trackers…':'Загрузка трекеров…')+'</option>';
 return api.projectTrackers(pid).then(function(list){st.projectTrackers[pid]=Array.isArray(list)?list:[];
  if(el&&$('mProj')&&String($('mProj').value)===String(pid))A.fillProjectTrackers(pid);
  return st.projectTrackers[pid];
 }).catch(function(){st.projectTrackers[pid]=[];if(el&&$('mProj')&&String($('mProj').value)===String(pid))A.fillProjectTrackers(pid);return [];});
};
A.fillMembers=function(pid,sel){var l=A.people(pid),el=$(sel);if(!el)return;
el.innerHTML='<option value="">'+esc(t('unassigned'))+'</option>'+l.map(function(u){
var label=esc(u.name)+(u.kind==='group'?(A.lang==='en'?' · group':' · группа'):'')+(st.me&&u.kind!=='group'&&u.id===st.me.id?' ('+esc(t('me'))+')':'');
return '<option value="'+u.id+'"'+(st.me&&u.kind!=='group'&&u.id===st.me.id?' selected':'')+'>'+label+'</option>';}).join('');};
A.loadMembers=function(pid,sel){
 if(!pid){A.fillMembers(null,sel);return Promise.resolve([]);}
 if(st.members[pid]){A.fillMembers(pid,sel);return Promise.resolve(st.members[pid]);}
 var el=$(sel);if(el)el.innerHTML='<option value="">'+esc(A.lang==='en'?'Loading all assignable users…':'Загрузка всех доступных исполнителей…')+'</option>';
 return api.members(pid).then(function(m){st.members[pid]=Array.isArray(m)?m:[];
  if(el&&$('mProj')&&String($('mProj').value)===String(pid))A.fillMembers(pid,sel);
  return st.members[pid];
 }).catch(function(e){st.members[pid]=[];if(el&&$('mProj')&&String($('mProj').value)===String(pid))A.fillMembers(pid,sel);A.toast({type:'danger',title:t('fail'),desc:A.fmt(e)});return [];});
};
A.openCreate=function(){
 $('mProj').innerHTML='<option value="">'+esc(A.lang==='en'?'Loading projects…':'Загрузка проектов…')+'</option>';
 $('mTrack').innerHTML='<option value="">'+esc(A.lang==='en'?'Select a project first':'Сначала выберите проект')+'</option>';
 A.fillMembers(null,'mAsg');
 $('mSubj').value='';$('mDesc').value='';$('mCount').textContent='0/120';
 $('wProj').classList.remove('bad');$('wSubj').classList.remove('bad');
 $('mWrap').hidden=false;decorateCreate();
 A.loadProjects().then(function(){A.renderCreateProjects();if(hasIPC)A.projects().forEach(function(p){ensure(p.id,null);});});
 setTimeout(function(){$('mSubj').focus();},60);
};
A.closeCreate=function(){$('mWrap').hidden=true;};
A.submitCreate=function(){
var pid=+$('mProj').value;
if(pid&&!canAdd(pid)){A.toast({type:'warning',icon:'lock',title:pt('denied'),desc:pt('noAdd')});return;}
var s=$('mSubj').value.trim();
$('wProj').classList.toggle('bad',!pid);$('wSubj').classList.toggle('bad',!s);
if(!pid||!s){(!pid?$('mProj'):$('mSubj')).focus();return;}
var f={project_id:pid,subject:s,description:$('mDesc').value.trim()};
var tr=+$('mTrack').value;if(tr)f.tracker_id=tr;
var as=+$('mAsg').value;if(as)f.assigned_to_id=as;
$('mOk').disabled=true;
api.createIssue(f).then(function(c){setCap(pid,'create',true);A.closeCreate();return api.issue(c.id);})
.then(function(full){st.cache.set(String(full.id),full);st.sets.authored.add(String(full.id));
if(st.me&&full.assigned_to&&full.assigned_to.id===st.me.id)st.sets.assigned.add(String(full.id));
A.addJ('create',full.id,t('created'));A.renderAll();
A.toast({type:'success',icon:'check',title:t('createdId',{id:full.id}),desc:full.subject,actions:[{label:t('open'),acc:true,fn:function(){A.openDrawer(full.id);}}]});})
.catch(function(e){if(is403(e))learn(pid,'create');else A.toast({type:'danger',icon:'x',title:t('fail'),desc:A.fmt(e)});})
.then(function(){$('mOk').disabled=false;});};
A.pmSync=function(){var h=$('pmInh').checked;$('pmHint').textContent=h?t('pmh1'):t('pmh2');
each($('pmEv').querySelectorAll('[data-pev]'),function(i){i.disabled=h;i.parentNode.classList.toggle('dim',h);i.parentNode.classList.toggle('on',!h&&i.checked);});};
A.openPM=function(id){st.pm=id;var r=A.ruleFor(id),p=A.projects().filter(function(x){return x.id===id;})[0];
$('pmTitle').textContent=p?p.name:('#'+id);$('pmOn').checked=r.on;$('pmInh').checked=r.inherit;
each($('pmEv').querySelectorAll('[data-pev]'),function(i){i.checked=!!r.events[i.getAttribute('data-pev')];});
A.pmSync();$('pmWrap').hidden=false;};
A.closePM=function(){$('pmWrap').hidden=true;st.pm=null;};
A.savePM=function(){var id=st.pm;if(!id){A.closePM();return;}var r=A.ruleFor(id);
r.on=$('pmOn').checked;r.inherit=$('pmInh').checked;
each($('pmEv').querySelectorAll('[data-pev]'),function(i){r.events[i.getAttribute('data-pev')]=i.checked;});
api.uiSet({rules:st.ui.rules});A.renderRules();A.closePM();A.toast({type:'success',icon:'check',title:t('prsaved')});};
A.fillProfiles=function(){$('pSel').innerHTML=st.profiles.list.map(function(p){
return '<option value="'+p.id+'"'+(p.id===st.profiles.active?' selected':'')+'>'+esc(p.name)+'</option>';}).join('');
var a=st.profiles.list.filter(function(p){return p.id===st.profiles.active;})[0];$('pName').value=a?a.name:'';};
A.updSub=function(){var s=$('uSub'),src=$('uSource');if(!s||!src)return;var k=src.value==='server'?'updSubSv':'updSubGh';s.setAttribute('data-i',k);s.textContent=A.t(k);};
A.fillSettings=function(){var u=st.ui,c=st.conn||{};
$('sTheme').value=u.theme;$('sLang').value=A.lang;$('sInt').value=String(u.interval);$('sMax').value=String(u.maxIssues);
$('sAuto').checked=!!u.autoSync;$('sStart').checked=!!u.autostart;$('sMin').checked=!!u.minimized;if($('uAutoInstall'))$('uAutoInstall').checked=!!u.updateAutoInstall;
if($('uAutoCheck'))$('uAutoCheck').checked=u.updateAutoCheck!==false;
if($('uSource')){$('uSource').value=u.updateSource==='server'?'server':'github';A.updSub();}
$('nDnd').checked=!!u.dnd;$('nQuiet').checked=!!u.quiet;$('nFrom').value=u.quietFrom;$('nTo').value=u.quietTo;$('nScope').value=u.scope;
each($('evGrid').querySelectorAll('[data-ev]'),function(i){i.checked=!!u.events[i.getAttribute('data-ev')];i.parentNode.classList.toggle('on',i.checked);});
$('pUrl').value=c.serverUrl||'';$('pKey').value=c.apiKey||'';
A.fillProfiles();A.langState();mountRights();renderRights();};

/* ---------- подключение и профили ---------- */
A.reload=function(keepJournal){
return Promise.all([api.connGet(),api.profiles()]).then(function(r){
st.conn=r[0];st.profiles=r[1];
st.cache.clear();st.sets={assigned:new Set(),authored:new Set(),watched:new Set()};
st.since=null;st.n=0;st.me=null;st.ready=false;st.err=null;st.members={};st.projects=[];st.projectsLoaded=false;st.projectTrackers={};st.timeActivities=[];st.timeActivitiesProjectId=null;
if(!keepJournal)st.journal=[];
A.closeDrawer();A.fillProfiles();A.fillSettings();A.renderAll();
if(st.conn.serverUrl&&st.conn.apiKey)return A.loadProjects(true).then(function(){return A.sync(true);});
st.err=A.t('notconf');A.renderAll();});};
A.saveConn=function(){
var o={serverUrl:$('pUrl').value.trim(),apiKey:$('pKey').value.trim()};
var name=$('pName').value.trim(),act=st.profiles.list.filter(function(p){return p.id===st.profiles.active;})[0];
return api.connSet(o).then(function(){return (name&&act&&name!==act.name)?api.profileRename(act.id,name):null;})
.then(function(){A.toast({type:'success',icon:'check',title:t('saved')});return A.reload(true);})
.catch(function(e){A.toast({type:'danger',icon:'x',title:t('fail'),desc:A.fmt(e)});});};

/* после синхронизации узнаём права по проектам (кэшируются, повторно не спрашиваем) */
var oSync=A.sync;
A.sync=function(){return oSync.apply(this,arguments).then(function(r){
if(hasIPC)A.projects().forEach(function(p){ensure(p.id,null);});
return r;});};

A.exportJournal=function(){
var q=function(s){return '"'+String(s==null?'':s).replace(/"/g,'""')+'"';};
var rows=[['time','kind','issue','project','subject','text']].concat(st.journal.map(function(j){
return [new Date(j.at).toISOString(),j.kind,j.id,j.proj,j.subj,j.text];}));
var csv='\ufeff'+rows.map(function(r){return r.map(q).join(';');}).join('\r\n');
var a=document.createElement('a');
a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
a.download='redmine-journal-'+new Date().toISOString().slice(0,10)+'.csv';
document.body.appendChild(a);a.click();
setTimeout(function(){URL.revokeObjectURL(a.href);if(a.parentNode)a.parentNode.removeChild(a);},500);
A.toast({type:'success',icon:'check',title:t('exported')});};

/* ---------- привязка обработчиков ---------- */
A.wire=function(){
/* клик по системному уведомлению открывает задачу */
if(api.onNotificationOpen)api.onNotificationOpen(function(id){A.openDrawer(id);});
var on=function(id,ev,fn){var e=$(id);if(e)e.addEventListener(ev,fn);};
var setUi=function(k,v){st.ui[k]=v;var o={};o[k]=v;return api.uiSet(o).catch(function(){});};
var openId=function(e){var n=e.target.closest('[data-id]');if(n)A.openDrawer(n.getAttribute('data-id'));};

/* шапка */
on('syncBox','click',function(e){e.stopPropagation();var p=$('pop');p.hidden=!p.hidden;if(!p.hidden)A.renderPop();});
document.addEventListener('click',function(e){var p=$('pop');
if(p&&!p.hidden&&!e.target.closest('#pop')&&!e.target.closest('#syncBox'))p.hidden=true;});
on('rmLink','click',function(){var u=((st.conn&&st.conn.serverUrl)||'').replace(/\/+$/,'');if(u)api.open(/^https?:\/\//i.test(u)?u:'https://'+u);});
on('newBtn','click',A.openCreate);on('kNew','click',A.openCreate);on('kNew2','click',A.openCreate);
on('tabs','click',function(e){var b=e.target.closest('.tb');if(b)A.show(b.getAttribute('data-page'));});
on('goJournal','click',function(){A.show('journal');});
on('dlList','click',openId);on('actList','click',openId);on('jList','click',openId);
each(['listA','listB','listC'],function(id){on(id,'click',openId);});
on('scrim','click',A.closeDrawer);

/* задачи */
each(document.querySelectorAll('.sec .sh'),function(h){h.addEventListener('click',function(){h.parentNode.classList.toggle('closed');});});
on('q','input',function(e){st.q=e.target.value;A.renderIssues();});
on('fP','change',function(e){st.f.p=e.target.value;A.renderIssues();});
on('fT','change',function(e){st.f.t=e.target.value;A.renderIssues();});
on('fS','change',function(e){st.f.s=e.target.value;A.renderIssues();});
on('fSort','change',function(e){st.sort=e.target.value;A.renderIssues();});
on('chips','click',function(e){var b=e.target.closest('.chip');if(!b)return;st.view=b.getAttribute('data-view');
each($('chips').querySelectorAll('.chip'),function(c){c.classList.toggle('on',c===b);});A.renderIssues();});
var resetIssues=function(){st.q='';st.f={p:'',t:'',s:''};st.view='all';st.sort='updated';$('q').value='';$('fSort').value='updated';A.fillFilters();
each($('chips').querySelectorAll('.chip'),function(c){c.classList.toggle('on',c.getAttribute('data-view')==='all');});A.renderIssues();};
on('fReset','click',resetIssues);on('issReset2','click',resetIssues);

/* доска */
var kSync=function(){
each($('kSrc').querySelectorAll('button'),function(b){b.classList.toggle('on',!!st.kSrc[b.getAttribute('data-src')]);});
each($('kMode').querySelectorAll('button'),function(b){b.classList.toggle('on',b.getAttribute('data-mode')===st.kMode);});};
on('kSrc','click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.getAttribute('data-src');
st.kSrc[k]=!st.kSrc[k];if(!st.kSrc.assigned&&!st.kSrc.authored&&!st.kSrc.watched)st.kSrc[k]=true;kSync();A.renderKanban();});
on('kMode','click',function(e){var b=e.target.closest('button');if(!b)return;st.kMode=b.getAttribute('data-mode');kSync();A.renderKanban();});
on('kP','change',function(e){st.kP=e.target.value;A.renderKanban();});
on('kT','change',function(e){st.kT=e.target.value;A.renderKanban();});
on('kReset','click',function(){st.kP='';st.kT='';st.kSrc={assigned:true,authored:false,watched:false};st.kMode='active';A.fillFilters();kSync();A.renderKanban();});
var board=$('board'),dragId=null;
if(board){
board.addEventListener('click',function(e){var c=e.target.closest('.kc');if(c)A.openDrawer(c.getAttribute('data-id'));});
board.addEventListener('dragstart',function(e){var c=e.target.closest('.kc');if(!c)return;dragId=c.getAttribute('data-id');
try{e.dataTransfer.setData('text/plain',dragId);e.dataTransfer.effectAllowed='move';}catch(x){}c.classList.add('dragging');});
board.addEventListener('dragend',function(){dragId=null;
each(board.querySelectorAll('.dragging'),function(n){n.classList.remove('dragging');});
each(board.querySelectorAll('.dragover'),function(n){n.classList.remove('dragover');});});
board.addEventListener('dragover',function(e){var col=e.target.closest('.kl');if(!col||!dragId)return;e.preventDefault();
each(board.querySelectorAll('.kl.dragover'),function(n){if(n!==col)n.classList.remove('dragover');});col.classList.add('dragover');});
board.addEventListener('drop',function(e){var col=e.target.closest('.kl');if(!col||!dragId)return;e.preventDefault();
col.classList.remove('dragover');
var sid=+col.getAttribute('data-status'),i=A.find(dragId),id=dragId;dragId=null;
if(i&&sid&&(!i.status||i.status.id!==sid))A.setStatus(id,sid);});}

/* журнал */
on('jExp','click',A.exportJournal);
on('jClr','click',function(){st.journal=[];A.renderAll();A.toast({type:'info',icon:'check',title:t('cleared')});});

/* окно «Новая задача» */
on('mX','click',A.closeCreate);on('mX2','click',A.closeCreate);on('mOk','click',A.submitCreate);
on('mWrap','click',function(e){if(e.target===$('mWrap'))A.closeCreate();});
on('mProj','change',function(e){var v=+e.target.value;$('wProj').classList.remove('bad');A.loadMembers(v||null,'mAsg');A.loadProjectTrackers(v||null);});
on('mSubj','input',function(e){$('mCount').textContent=e.target.value.length+'/120';$('wSubj').classList.remove('bad');});
each(['mSubj','mDesc'],function(id){on(id,'keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();A.submitCreate();}});});

/* окно правил проекта */
on('pmX','click',A.closePM);on('pmX2','click',A.closePM);on('pmOk','click',A.savePM);
on('pmWrap','click',function(e){if(e.target===$('pmWrap'))A.closePM();});
on('pmInh','change',A.pmSync);
each($('pmEv').querySelectorAll('[data-pev]'),function(i){i.addEventListener('change',function(){i.parentNode.classList.toggle('on',i.checked);});});
var setAllRules=function(v){A.projects().forEach(function(p){A.ruleFor(p.id).on=v;});api.uiSet({rules:st.ui.rules});A.renderRules();};
on('prAll','click',function(){setAllRules(true);});on('prNone','click',function(){setAllRules(false);});

/* настройки: вкладки и профиль */
on('stabs','click',function(e){var b=e.target.closest('[data-stab]');if(!b)return;var n=b.getAttribute('data-stab');
each($('stabs').querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});
each(document.querySelectorAll('.spn'),function(p){p.hidden=p.id!=='s-'+n;});});
on('pEye','click',function(){var k=$('pKey');k.type=k.type==='password'?'text':'password';});
on('pSave','click',A.saveConn);
on('pSync','click',function(){A.sync(true);});
on('pSel','change',function(e){var nm=e.target.options[e.target.selectedIndex].text;
api.profileSwitch(e.target.value).then(function(){A.toast({type:'info',icon:'check',title:t('prf',{n:nm})});return A.reload(false);})
.catch(function(x){A.toast({type:'danger',icon:'x',title:t('fail'),desc:A.fmt(x)});});});
on('pNew','click',function(){
api.profileAdd('Redmine '+((st.profiles.list||[]).length+1)).then(function(){return A.reload(false);})
.then(function(){var n=$('pName');if(n){n.focus();n.select();}})
.catch(function(x){A.toast({type:'danger',icon:'x',title:t('fail'),desc:A.fmt(x)});});});
on('pDel','click',function(){
if((st.profiles.list||[]).length<=1)return;
if(!window.confirm(A.lang==='en'?'Delete this profile?':'Удалить этот профиль?'))return;
api.profileRemove(st.profiles.active).then(function(){return A.reload(false);})
.catch(function(x){A.toast({type:'danger',icon:'x',title:t('fail'),desc:A.fmt(x)});});});

/* настройки: синхронизация и приложение */
on('sTheme','change',function(e){setUi('theme',e.target.value);A.applyTheme();});
on('sLang','change',function(e){A.setLang(e.target.value);});
on('sInt','change',function(e){setUi('interval',+e.target.value);A.auto();});
on('sAuto','change',function(e){setUi('autoSync',e.target.checked);A.auto();});
on('sMax','change',function(e){setUi('maxIssues',+e.target.value);});
on('sStart','change',function(e){setUi('autostart',e.target.checked);if(api.autostart)api.autostart(e.target.checked).catch(function(){});});
on('sMin','change',function(e){setUi('minimized',e.target.checked);});
on('uAutoInstall','change',function(e){setUi('updateAutoInstall',e.target.checked);});
on('uAutoCheck','change',function(e){setUi('updateAutoCheck',e.target.checked);});
/* Источник обновлений: GitHub или сервер Redmine */
on('uSource','change',function(e){setUi('updateSource',e.target.value);A.updSub();
 if($('uStatus'))$('uStatus').textContent=A.t('updNone');
 each(['uInstall','uRelease','uNotesBox'],function(id){if($(id))$(id).hidden=true;});});
on('uRelease','click',function(){api.openUpdateRelease().catch(function(){});});
var checkUpdates=function(manual){
 var b=$('uCheck'),status=$('uStatus'),install=$('uInstall'),notesBox=$('uNotesBox'),rel=$('uRelease');
 if(manual&&b)b.disabled=true;
 var fromServer=$('uSource')&&$('uSource').value==='server';
 if(status)status.textContent=fromServer?(A.lang==='en'?'Checking Redmine server…':'Проверяем сервер Redmine…'):(A.lang==='en'?'Checking GitHub…':'Проверяем GitHub…');
 if(install)install.hidden=true;if(notesBox)notesBox.hidden=true;if(rel)rel.hidden=true;
 return api.checkServerUpdate().then(function(r){
  if(status)status.textContent=(r.message||'')+'  '+(r.current||'')+(r.version?' → '+r.version:'')+' ['+(r.channel||'')+']';
  if(r.notes&&$('uNotes')){$('uNotes').textContent=r.notes;notesBox.hidden=false;}
  if(install)install.hidden=!r.available||!r.installerExists||r.canInstall===false;
  if(rel)rel.hidden=!(r.available&&r.releaseUrl);
  if(r.available&&!r.installerExists&&status)status.textContent+=A.lang==='en'?' Installer not found.':' Установщик не найден.';
  else if(r.available&&r.canInstall===false&&status)status.textContent+=A.lang==='en'?' Download it from the release page.':' Скачайте его на странице релиза.';
  var checkedAt=Date.now();setUi('updateLastCheck',checkedAt);
  if(r.available&&r.installerExists&&r.canInstall!==false&&st.ui&&st.ui.updateAutoInstall){
   if(status)status.textContent+=' Установка начнётся автоматически…';
   return api.installServerUpdate().catch(function(e){
    if(status)status.textContent=(A.lang==='en'?'Automatic update failed: ':'Не удалось установить обновление автоматически: ')+String(e.message||e);
    A.toast({type:'danger',icon:'x',title:A.lang==='en'?'Automatic update failed':'Не удалось установить обновление',desc:String(e.message||e)});
   });
  }
  if(!manual&&r.available){
   A.toast({type:'sync',icon:'sync',title:A.lang==='en'?'Update available':'Доступно обновление',desc:r.installerExists?(A.lang==='en'?'Open Settings → Sync to install.':'Откройте Настройки → Обновления для установки.'):(r.source==='github'?(A.lang==='en'?'The release has no installer.':'В релизе нет установщика.'):(A.lang==='en'?'Installer is missing on the Redmine server.':'На сервере Redmine отсутствует установщик.'))});
  }
  return r;
 }).catch(function(e){
  if(status)status.textContent=(A.lang==='en'?'Update check failed: ':'Ошибка проверки: ')+String(e.message||e);
  setUi('updateLastCheck',Date.now());
 }).finally(function(){if(manual&&b)b.disabled=false;});
};
on('uCheck','click',function(){checkUpdates(true);});
on('uInstall','click',function(){
 var button=$('uInstall');
 if(button.disabled)return;
 if(!window.confirm(A.lang==='en'?'Install the update and restart the app now?':'Установить обновление и перезапустить приложение сейчас?'))return;
 button.disabled=true;
 var oldText=button.textContent;
 button.textContent=A.lang==='en'?'Downloading installer…':'Скачиваем установщик…';
 api.installServerUpdate().catch(function(e){
  button.disabled=false;button.textContent=oldText;
  A.toast({type:'danger',icon:'x',title:A.lang==='en'?'Update failed':'Не удалось запустить обновление',desc:String(e.message||e)});
 });
});
 each(document.querySelectorAll('[data-copy]'),function(btn){btn.addEventListener('click',function(){
  var el=$(btn.getAttribute('data-copy'));if(!el)return;var text=el.textContent.trim();
  var done=function(){A.toast({type:'success',icon:'check',title:A.t('donCopied')});};
  var fallback=function(){var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
   try{document.execCommand('copy');done();}catch(x){}document.body.removeChild(ta);};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,fallback);else fallback();});});
on('toggleSearch','click',function(){
 var panel=$('searchPanel'),open=panel.hidden;panel.hidden=!open;$('toggleSearch').setAttribute('aria-expanded',String(open));
 if(open){$('q').focus();}
});
on('toggleFilters','click',function(){
 var panel=$('filterPanel'),open=panel.hidden;panel.hidden=!open;$('toggleFilters').setAttribute('aria-expanded',String(open));
});
/* Проверка обновлений: при запуске и не чаще одного раза в сутки (можно выключить в настройках). */
var dailyUpdateCheck=function(){
 if(st.ui&&st.ui.updateAutoCheck===false)return;
 var last=Number(st.ui&&st.ui.updateLastCheck||0);
 if(!last||Date.now()-last>=24*60*60*1000)checkUpdates(false);
};
dailyUpdateCheck();
setInterval(dailyUpdateCheck,60*60*1000);

/* настройки: уведомления */
on('nDnd','change',function(e){setUi('dnd',e.target.checked);});
on('nQuiet','change',function(e){setUi('quiet',e.target.checked);});
on('nFrom','change',function(e){setUi('quietFrom',e.target.value);});
on('nTo','change',function(e){setUi('quietTo',e.target.value);});
on('nScope','change',function(e){setUi('scope',e.target.value);});
each($('evGrid').querySelectorAll('[data-ev]'),function(i){i.addEventListener('change',function(){
if(!st.ui.events)st.ui.events={};st.ui.events[i.getAttribute('data-ev')]=i.checked;
i.parentNode.classList.toggle('on',i.checked);api.uiSet({events:st.ui.events}).catch(function(){});});});

/* клавиатура: N - новая задача, / - поиск, Esc - закрыть */
var closeTop=function(){
if(!$('mWrap').hidden){A.closeCreate();return true;}
if(!$('pmWrap').hidden){A.closePM();return true;}
if(st.drawer){A.closeDrawer();return true;}
if(!$('pop').hidden){$('pop').hidden=true;return true;}
return false;};
document.addEventListener('keydown',function(e){
var tg=e.target,typing=!!tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable);
if(e.key==='Escape'){if(!closeTop()&&typing&&tg.blur)tg.blur();return;}
if(e.ctrlKey||e.metaKey||e.altKey||typing)return;
if(!$('mWrap').hidden||!$('pmWrap').hidden)return;
if(e.code==='KeyN'){e.preventDefault();A.openCreate();}
else if(e.key==='/'||e.code==='Slash'){e.preventDefault();A.show('issues');if($('searchPanel'))$('searchPanel').hidden=false;if($('toggleSearch'))$('toggleSearch').setAttribute('aria-expanded','true');var q=$('q');if(q){q.focus();q.select();}}});

/* версия приложения */
if(api.appInfo)api.appInfo().then(function(i){
if($('verChip'))$('verChip').textContent=i.version;if($('cVer'))$('cVer').textContent=i.version;}).catch(function(){});
};

A.boot().catch(function(e){A.fail('boot',e);});
})();
