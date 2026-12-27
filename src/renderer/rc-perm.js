(function(){
'use strict';
var A=window.RC;if(!A||!A.$||!A.api)return;
var $=A.$,each=A.each,esc=A.esc,ic=A.ic,st=A.st,api=A.api;
var L={
denied:['Недостаточно прав','Not enough permissions'],
deniedD:['Сервер отклонил изменение: роль в этом проекте не разрешает его. Поля заблокированы.','The server rejected the change: your role does not allow it. Fields are now locked.'],
noPerm:['Запрещено вашей ролью в этом проекте','Forbidden by your role in this project'],
full:['Полный доступ','Full access'],noteOnly:['Только комментарии','Comments only'],readOnly:['Только чтение','Read only'],wait:['Проверяем права…','Checking rights…'],
rights:['Права доступа','Access rights'],
rightsH:['Приложение спрашивает сервер пустым запросом: если приходит отказ, поля блокируются и запросы больше не отправляются.','The app asks the server with an empty request; on refusal the fields lock and no further requests are sent.'],
check:['Проверить','Check'],checkAll:['Проверить все','Check all'],checking:['Проверяем…','Checking…'],
cEdit:['Изменение','Edit'],cNote:['Комментарии','Comments'],cAdd:['Создание','Create'],
yes:['разрешено','allowed'],no:['запрещено','denied'],unk:['не проверено','unchecked'],
srcProbe:['проверено сервером','verified by server'],srcLearn:['по отказу сервера','from server refusal'],
noNote:['Комментарии запрещены вашей ролью в этом проекте.','Comments are forbidden by your role here.'],
noAdd:['В этом проекте нельзя создавать задачи.','You cannot create issues in this project.'],
lockedProj:[' — нет прав',' — no permission'],
preview:['Просмотр ограничений','Restriction preview'],
pvReal:['Реальная роль','Real role'],pvNote:['Только комментарии','Comments only'],pvRead:['Только чтение','Read only'],
pvBar:['Показан урезанный набор прав для проверки интерфейса. Реальные права не изменены.','A reduced permission set is shown to verify the UI. Real permissions are unchanged.'],
pvOff:['Выключить','Turn off'],pvChip:['просмотр','preview']
};
function t(k,p){var r=L[k],s=r?r[A.lang==='en'?1:0]:k;if(p)for(var q in p)s=s.split('{'+q+'}').join(p[q]);return s;}
function msg(e){return String(e&&e.message||e);}
function forbidden(e){return /FORBIDDEN/.test(msg(e));}
var svg=document.querySelector('svg[aria-hidden="true"]');
if(svg&&!document.getElementById('i-lock')){
var sy=document.createElementNS('http://www.w3.org/2000/svg','symbol');
sy.setAttribute('id','i-lock');sy.setAttribute('viewBox','0 0 24 24');
sy.innerHTML='<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>';
svg.appendChild(sy);}
if(!document.getElementById('permCss')){var lk=document.createElement('link');lk.id='permCss';lk.rel='stylesheet';lk.href='rc-perm.css';document.head.appendChild(lk);}
function sim(){return (st.ui&&st.ui.permSim)||'off';}
function host(){return ((st.conn&&st.conn.serverUrl)||'').replace(/^https?:\/\//,'').replace(/\/+$/,'');}
function key(pid){return host()+'|'+pid;}
function bag(){if(!st.ui)return {};if(!st.ui.caps)st.ui.caps={};return st.ui.caps;}
function raw(pid){return pid?bag()[key(pid)]||null:null;}
function persist(){if(st.ui&&api.uiSet)api.uiSet({caps:bag()}).catch(function(){});}
function store(pid,patch){var c=raw(pid)||{};for(var k in patch)c[k]=patch[k];c.at=Date.now();bag()[key(pid)]=c;persist();return c;}
var pend={};
function checking(pid){return !!(pid&&pend[key(pid)]);}
function eff(pid){
var c=raw(pid)||{},e=c.edit,n=c.note,a=c.create,m=sim();
if(m==='read'){e=false;n=false;a=false;}
else if(m==='note'){e=false;n=true;}
return {edit:e,note:n,create:a,source:c.source};}
function canEdit(pid){return eff(pid).edit!==false;}
function canNote(pid){return eff(pid).note!==false;}
function canAdd(pid){return eff(pid).create!==false;}
function firstIssue(pid){var r=null;A.all().some(function(i){if(i.project&&i.project.id==pid){r=i.id;return true;}return false;});return r;}
function probeEdit(pid,force){
if(!pid)return Promise.resolve(null);
var c=raw(pid);
if(!force&&c&&c.edit!==undefined)return Promise.resolve(c.edit);
var iid=firstIssue(pid);if(!iid)return Promise.resolve(null);
var k=key(pid);if(pend[k])return pend[k];
pend[k]=api.updateIssue(iid,{}).then(function(){return true;})
.catch(function(e){return forbidden(e)?false:null;})
.then(function(v){delete pend[k];if(v!==null)store(pid,{edit:v,source:'probe'});decorate();return v;});
return pend[k];}
function probeCreate(pid){
if(!pid)return Promise.resolve(null);
return api.createIssue({project_id:pid,subject:''}).then(function(){return null;})
.catch(function(e){var m=msg(e);
if(/FORBIDDEN/.test(m))return false;
if(/VALIDATION|422/.test(m))return true;
return null;})
.then(function(v){if(v!==null)store(pid,{create:v,source:'probe'});decorate();return v;});}
function learn(pid,what){
store(pid,(function(){var o={source:'learn'};o[what]=false;return o;})());
decorate();
A.toast({type:'warning',icon:'lock',title:t('denied'),desc:t('deniedD')});}
function pidOf(id){var i=A.find(id);return i&&i.project?i.project.id:null;}
function wrap(name,what,getPid){
var orig=api[name];if(typeof orig!=='function')return;
api[name]=function(){
var args=arguments,pid=null;try{pid=getPid.apply(null,args);}catch(e){}
return orig.apply(api,args).catch(function(e){
if(pid&&forbidden(e))learn(pid,what);
throw e;});};}
wrap('updateIssue','edit',function(id){return pidOf(id);});
wrap('comment','note',function(id){return pidOf(id);});
wrap('createIssue','create',function(f){return f&&f.project_id;});
function ro(sel,fallback){
var el=document.querySelector(sel);if(!el)return;
var box=el.closest('.dm')||el.parentNode;
var txt=el.tagName==='SELECT'?(el.options[el.selectedIndex]?el.options[el.selectedIndex].text:''):(el.value||'');
var sp=document.createElement('span');sp.className='ro';sp.title=t('noPerm');
sp.innerHTML='<span class="x">'+esc(txt||fallback||'—')+'</span>'+ic('lock','lk');
el.parentNode.replaceChild(sp,el);if(box.classList){box.classList.add('locked');box.classList.remove('checking');}}
function lockBtn(sel){var el=document.querySelector(sel);if(!el)return;
el.disabled=true;el.classList.add('locked');el.title=t('noPerm');
if(!el.querySelector('.lk'))el.insertAdjacentHTML('afterbegin',ic('lock','lk'));}
function waitSel(sel){var el=document.querySelector(sel);if(!el)return;
el.disabled=true;var b=el.closest('.dm');if(b)b.classList.add('checking');}
function chipFor(pid){
var m=sim();
if(m!=='off')return['sim',m==='read'?t('readOnly'):t('noteOnly')];
if(checking(pid))return['wait',t('wait')];
var c=eff(pid);
if(c.edit===false&&c.note===false)return['read',t('readOnly')];
if(c.edit===false)return['note',t('noteOnly')];
if(c.edit===true)return['full',t('full')];
return['wait',t('wait')];}
function statusOpts(i){
var sel=document.getElementById('dStatus');
if(!sel||!i||!Array.isArray(i.allowed_statuses)||!i.allowed_statuses.length)return;
var ok={};i.allowed_statuses.forEach(function(s){ok[s.id]=1;});
if(i.status)ok[i.status.id]=1;
each([].slice.call(sel.options),function(o){if(!ok[o.value])o.parentNode.removeChild(o);});}
function decorateDrawer(){
var dr=$('drawer');if(!dr||dr.hidden)return;
var i=A.find(st.drawer);if(!i)return;
var pid=i.project?i.project.id:null,ed=canEdit(pid),nt=canNote(pid),wt=checking(pid);
var head=dr.querySelector('.drh');
if(head){
var old=head.querySelector('.permchip');if(old)old.parentNode.removeChild(old);
var k=chipFor(pid),sp=document.createElement('span');
sp.className='permchip '+k[0];
sp.title=eff(pid).source==='learn'?t('srcLearn'):t('srcProbe');
sp.innerHTML=(k[0]==='full'?'':ic('lock','lk'))+'<span>'+esc(k[1])+'</span>';
var anchor=head.querySelector('.sp');
if(anchor)head.insertBefore(sp,anchor);else head.appendChild(sp);}
statusOpts(i);
if(!ed){
ro('#dStatus',i.status?i.status.name:'');
ro('#dAsg',i.assigned_to?i.assigned_to.name:A.t('unassigned'));
ro('#dPri',i.priority?i.priority.name:'');
ro('#dDue',i.due_date||A.t('nodue'));
lockBtn('#dTake');lockBtn('#dDone');
}else if(wt){
waitSel('#dStatus');waitSel('#dAsg');waitSel('#dPri');waitSel('#dDue');
lockBtn('#dTake');lockBtn('#dDone');}
if(!nt){var comp=dr.querySelector('.comp');
if(comp&&!comp.dataset.locked){comp.dataset.locked='1';
comp.innerHTML='<div class="permnote">'+ic('lock','lk')+'<span>'+esc(t('noNote'))+'</span></div>';}}}
function decorateCreate(){
var w=$('mWrap');if(!w||w.hidden)return;
var sel=$('mProj');if(!sel)return;
each(sel.options,function(o){
if(!o.value)return;
var ok=canAdd(+o.value),nm=o.textContent.replace(t('lockedProj'),'');
o.disabled=!ok;o.textContent=nm+(ok?'':t('lockedProj'));});
var pid=+sel.value,ok=!pid||canAdd(pid),btn=$('mOk');
if(btn){btn.disabled=!ok;btn.classList.toggle('locked',!ok);btn.title=ok?'':t('noAdd');}
var hint=document.getElementById('permHint');
if(!ok){if(!hint){hint=document.createElement('div');hint.id='permHint';hint.className='permhint';
w.querySelector('.mb').appendChild(hint);}
hint.innerHTML=ic('lock','lk')+'<span>'+esc(t('noAdd'))+'</span>';hint.hidden=false;}
else if(hint)hint.hidden=true;}
function decorateBoard(){
var b=$('board');if(!b||b.hidden)return;
each(b.querySelectorAll('.kc'),function(el){
var i=A.find(el.getAttribute('data-id'));if(!i)return;
var pid=i.project?i.project.id:null,ok=canEdit(pid)&&!checking(pid);
el.setAttribute('draggable',ok?'true':'false');
el.classList.toggle('locked',!ok);
el.title=ok?'':t('noPerm');
var l=el.querySelector('.lk');
if(!ok&&!l)el.insertAdjacentHTML('beforeend',ic('lock','lk'));
if(ok&&l)l.parentNode.removeChild(l);});}
function pill(v,label){
var cls=v===true?'y':v===false?'n':'u',txt=v===true?t('yes'):v===false?t('no'):t('unk');
return '<span class="cap '+cls+'">'+(v===false?ic('lock','lk'):'')+esc(label)+': '+esc(txt)+'</span>';}
function renderRights(){
var box=document.getElementById('permList');if(!box)return;
var e=document.getElementById('permTitle');if(e)e.textContent=t('rights');
e=document.getElementById('permSub');if(e)e.textContent=t('rightsH');
e=document.getElementById('permPvLabel');if(e)e.textContent=t('preview');
e=document.getElementById('permAll');if(e&&!e.disabled)e.innerHTML=ic('sync')+esc(t('checkAll'));
each(document.querySelectorAll('#permPv button'),function(b){
var v=b.getAttribute('data-pv');
b.textContent=v==='real'?t('pvReal'):v==='note'?t('pvNote'):t('pvRead');
b.classList.toggle('on',v===(sim()==='off'?'real':sim()));});
var ps=A.projects();
if(!ps.length){box.innerHTML='<div class="sub">'+esc(A.t('noprojects'))+'</div>';return;}
box.innerHTML=ps.map(function(p){
var c=raw(p.id),src=c?(c.source==='learn'?t('srcLearn'):t('srcProbe')):t('unk');
return '<div class="prow2"><span class="pd"></span><div class="pi"><div class="pnm">'+esc(p.name)+'</div><div class="psrc">'+esc(src)+'</div></div>'
+'<div class="caps">'+pill(c?c.edit:undefined,t('cEdit'))+pill(c?c.note:undefined,t('cNote'))+pill(c?c.create:undefined,t('cAdd'))+'</div>'
+'<button class="btn g sm" data-pchk="'+p.id+'">'+ic('sync')+esc(t('check'))+'</button></div>';}).join('');
each(box.querySelectorAll('[data-pchk]'),function(b){b.addEventListener('click',function(){
var pid=+b.getAttribute('data-pchk');
b.disabled=true;b.textContent=t('checking');
Promise.all([probeEdit(pid,true),probeCreate(pid)]).then(function(){renderRights();decorate();});});});}
function mountRights(){
var pane=$('s-profile');if(!pane||document.getElementById('permList'))return;
var d=document.createElement('div');d.id='permBlock';
d.innerHTML='<div class="dv"></div><div class="shd">'+ic('lock')+'<span id="permTitle"></span>'
+'<span class="sp"></span><button class="btn g sm" id="permAll"></button></div>'
+'<p class="sub" id="permSub"></p>'
+'<div class="simrow"><span class="l" id="permPvLabel"></span>'
+'<div class="seg" id="permPv"><button data-pv="real"></button><button data-pv="note"></button><button data-pv="read"></button></div></div>'
+'<div class="rights" id="permList"></div>';
pane.appendChild(d);
document.getElementById('permAll').addEventListener('click',function(){
var btn=this;btn.disabled=true;btn.textContent=t('checking');var chain=Promise.resolve();
A.projects().forEach(function(p){chain=chain.then(function(){return Promise.all([probeEdit(p.id,true),probeCreate(p.id)]);});});
chain.then(function(){btn.disabled=false;renderRights();decorate();});});
document.getElementById('permPv').addEventListener('click',function(ev){
var b=ev.target.closest('button');if(!b||!st.ui)return;
var v=b.getAttribute('data-pv');st.ui.permSim=v==='real'?'off':v;
if(api.uiSet)api.uiSet({permSim:st.ui.permSim}).catch(function(){});
simBar();A.renderAll();decorate();});
renderRights();}
function simBar(){
var bar=document.getElementById('permSimBar'),m=sim();
if(m==='off'){if(bar)bar.hidden=true;return;}
if(!bar){var hd=document.querySelector('header.hd');if(!hd)return;
bar=document.createElement('div');bar.id='permSimBar';bar.className='simbar';
hd.parentNode.insertBefore(bar,hd.nextSibling);
bar.addEventListener('click',function(ev){
if(!ev.target.closest('#permSimOff')||!st.ui)return;
st.ui.permSim='off';if(api.uiSet)api.uiSet({permSim:'off'}).catch(function(){});
simBar();A.renderAll();decorate();});}
bar.hidden=false;
bar.innerHTML=ic('lock','lk')+'<span>'+esc(t('pvBar'))+' ('+esc(m==='read'?t('pvRead'):t('pvNote'))+')</span>'
+'<span class="sp"></span><button class="btn g sm" id="permSimOff">'+esc(t('pvOff'))+'</button>';}
function decorate(){try{mountRights();renderRights();simBar();decorateDrawer();decorateCreate();decorateBoard();}catch(e){A.fail('perm',e);}}
var oDrawer=A.renderDrawer;A.renderDrawer=function(){oDrawer.apply(this,arguments);decorateDrawer();};
var oAll=A.renderAll;A.renderAll=function(){oAll.apply(this,arguments);decorate();};
var oOpen=A.openDrawer;A.openDrawer=function(id){
oOpen.apply(this,arguments);
var i=A.find(id),pid=i&&i.project?i.project.id:null;
if(pid){decorateDrawer();probeEdit(pid).then(decorate);}};
var oCreate=A.openCreate;A.openCreate=function(){oCreate.apply(this,arguments);decorateCreate();};
if(A.patch){var oPatch=A.patch;A.patch=function(id,fields,kind,text,quiet){
var pid=pidOf(id);
if(pid&&(checking(pid)||!canEdit(pid))){
A.toast({type:'warning',icon:'lock',title:t('denied'),desc:t('noPerm')});return Promise.resolve();}
return oPatch.apply(this,arguments);};}
var oSet=A.setStatus;A.setStatus=function(id,sid){
var pid=pidOf(id);
if(pid&&(checking(pid)||!canEdit(pid))){
A.toast({type:'warning',icon:'lock',title:t('denied'),desc:t('noPerm')});return Promise.resolve();}
return oSet.apply(this,arguments);};
var oSubmit=A.submitCreate;A.submitCreate=function(){
var pid=+$('mProj').value;
if(pid&&!canAdd(pid)){A.toast({type:'warning',icon:'lock',title:t('denied'),desc:t('noAdd')});return;}
return oSubmit.apply(this,arguments);};
var oSend=A.sendComment;A.sendComment=function(){
var pid=pidOf(st.drawer);
if(pid&&!canNote(pid)){A.toast({type:'warning',icon:'lock',title:t('denied'),desc:t('noNote')});return;}
return oSend.apply(this,arguments);};
var oSync=A.sync;A.sync=function(){return oSync.apply(this,arguments).then(function(r){
var ps=A.projects();
ps.slice(0,3).forEach(function(p){if(!raw(p.id))probeEdit(p.id);});
decorate();return r;});};
var mp=$('mProj');if(mp)mp.addEventListener('change',decorateCreate);
var bd=$('board');
if(bd)bd.addEventListener('dragstart',function(ev){
var c=ev.target.closest('.kc');if(!c)return;
var pid=pidOf(c.getAttribute('data-id'));
if(pid&&(checking(pid)||!canEdit(pid))){ev.preventDefault();ev.stopPropagation();
A.toast({type:'warning',icon:'lock',title:t('denied'),desc:t('noPerm')});}
},true);
setTimeout(decorate,250);
setTimeout(decorate,1200);
})();