(function(){
'use strict';
var A=window.RC={};
A.$=function(i){return document.getElementById(i);};
var $=A.$;
A.each=function(l,f){Array.prototype.forEach.call(l||[],f);};
A.esc=function(s){var m={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};return String(s==null?'':s).replace(/[&<>"']/g,function(c){return m[c];});};
A.ic=function(n,c){return '<svg class="ic '+(c||'')+'"><use href="#i-'+n+'"/></svg>';};
A.fail=function(w,e){var b=A.$('boot');if(!b)return;b.hidden=false;b.textContent+='['+w+'] '+(e&&e.message?e.message:e)+'\n';};
var D={
new:['Новая задача','New issue'],n1:['Обзор','Overview'],n2:['Мои задачи','My issues'],n3:['Доска','Board'],n4:['Журнал','Journal'],n5:['Настройки','Settings'],
osub:['Сводка: цифры, горящие сроки и что изменилось. Сами задачи — во вкладке «Мои задачи».','Summary: counts, deadlines and changes. Issues live in My issues.'],
s1:['Назначено мне','Assigned to me'],s2:['Создано мной','Created by me'],s3:['Под наблюдением','Watched'],s4:['Всего активных','Total active'],
odl:['Дедлайны','Deadlines'],odlh:['Просроченные и срок в ближайшие 3 дня. Клик — открыть задачу.','Overdue and due within 3 days. Click to open.'],
oac:['Последняя активность','Recent activity'],oall:['Весь журнал →','Full journal →'],
oach:['Что изменилось при синхронизации и ваши действия. Клик открывает задачу.','What changed during sync and your actions. Click to open.'],
calm:['Горящих сроков нет','No burning deadlines'],noact:['Пока нет событий','No events yet'],
q:['Поиск по всем задачам…','Search all issues…'],u1:['По обновлению','By update'],u2:['По приоритету','By priority'],u3:['По сроку','By due date'],u4:['По номеру','By number'],
reset:['Сбросить','Reset'],issueSearch:['Поиск','Search'],issueFilters:['Фильтры','Filters'],updateAutoInstall:['Устанавливать обновления автоматически','Install updates automatically'],
updTitle:['Обновления','Updates'],
updSubGh:['Новые версии берутся из релизов проекта на GitHub. Проверка запускается кнопкой (или раз в сутки, если включено ниже).','New versions come from the project releases on GitHub. The check runs when you press the button (or once a day if enabled below).'],
updSubSv:['Новые версии берутся с подключённого сервера Redmine (папка public/updates/companion), интернет не нужен.','New versions come from the connected Redmine server (public/updates/companion folder), no internet needed.'],
updSrc:['Источник обновлений','Update source'],updSrcD:['Для сети без интернета выберите сервер Redmine','Choose the Redmine server for networks without internet'],
updSrcGh:['GitHub (релизы проекта)','GitHub (project releases)'],updSrcSv:['Сервер Redmine (без интернета)','Redmine server (no internet)'],
updCheck:['Проверить обновления','Check for updates'],updRelease:['Страница релиза','Release page'],
updAutoCheck:['Проверять обновления раз в сутки','Check for updates once a day'],
updNone:['Обновления ещё не проверялись.','Updates have not been checked yet.'],updNotes:['Описание обновления','Release notes'],updInstall:['Установить обновление','Install update'],
donTitle:['Поддержать проект','Support the project'],donText:['Приложение бесплатное. Если оно помогает в работе, можно угостить автора кофе.','The app is free. If it helps you at work, you can buy the author a coffee.'],
donTon:['и USDT в сети TON','and USDT on the TON network'],donTron:['в сети TRON (TRC20)','on the TRON network (TRC20)'],donCopy:['Копировать','Copy'],donCopied:['Адрес скопирован','Address copied'],v1:['Все','All'],v2:['Горящие','Burning'],v3:['Просроченные','Overdue'],v4:['Срок на неделе','Due this week'],v5:['Закрытые задачи','Closed issues'],
g1:['Назначены мне','Assigned to me'],g2:['Созданы мной','Created by me'],g3:['Под наблюдением','Watched'],
eT:['Ничего не найдено','Nothing found'],eD:['Измените фильтры или запрос.','Change filters or the query.'],
allP:['Все проекты','All projects'],allT:['Все трекеры','All trackers'],allS:['Все статусы','All statuses'],
ka:['Активные','Active'],khint:['Перетаскивайте карточки между колонками, чтобы менять статус.','Drag cards between columns to change status.'],
keT:['По выбранным фильтрам задач нет','No issues match the filters'],keD:['Доска скрыта. Измените фильтры или создайте задачу.','Board hidden. Change filters or create an issue.'],
drop:['Перетащите задачу сюда','Drop an issue here'],
jx:['Экспорт CSV','Export CSV'],jc:['Очистить','Clear'],jsub:['Полная история событий. Клик по записи открывает задачу.','Full history. Click a row to open the issue.'],
jeT:['Журнал пуст','Journal is empty'],jeD:['События появятся здесь.','Events will appear here.'],
t1:['Профиль','Profile'],t2:['Синхронизация','Sync'],t3:['Уведомления','Notifications'],
pl:['Профиль (сервер Redmine)','Profile (Redmine server)'],pn:['Название профиля','Profile name'],pu:['Адрес Redmine','Redmine URL'],pk:['API-ключ','API key'],

save:['Сохранить','Save'],syncnow:['Синхронизировать','Sync now'],conn:['Подключение','Connection'],ver:['Версия','Version'],
sd:['Запрашиваются только изменения с прошлой синхронизации — дельта-синхронизация.','Only changes since the last sync are fetched — delta sync.'],
si:['Интервал синхронизации','Sync interval'],sid:['Как часто опрашивать сервер','How often to poll the server'],
m1:['1 минута','1 minute'],m5:['5 минут','5 minutes'],m10:['10 минут','10 minutes'],m30:['30 минут','30 minutes'],
sa:['Автосинхронизация','Auto-sync'],sad:['Фоновая дельта-синхронизация','Background delta sync'],
sm:['Максимум задач','Max issues'],smd:['Ограничение выборки','Fetch limit'],
app:['Приложение','Application'],th:['Тема оформления','Theme'],thd:['Тёмная','Dark'],thl:['Светлая','Light'],ths:['Как в системе','System'],
lang:['Язык интерфейса','Interface language'],langd:['Автоопределение по языку Windows при первом запуске','Auto-detected from Windows on first run'],
as:['Запускать вместе с Windows','Launch with Windows'],mi:['Запускать свёрнутым в трей','Start minimized to tray'],hks:['Горячие клавиши','Hotkeys'],
h1:['новая задача','new issue'],h2:['поиск','search'],h3:['закрыть','close'],h4:['отправить комментарий','send comment'],
ngen:['Общие правила','General rules'],dnd:['Не беспокоить','Do not disturb'],dndd:['Без всплывающих окон, журнал пишется','No pop-ups, journal still records'],
qh:['Тихие часы','Quiet hours'],scope:['По каким задачам уведомлять','Which issues to notify about'],
nev:['О чём уведомлять (по умолчанию)','What to notify about (default)'],nevh:['Применяется к проектам без собственных правил.','Applies to projects without own rules.'],
e1:['Новые задачи','New issues'],e2:['Комментарии','Comments'],e3:['Смена статуса','Status change'],e4:['Смена исполнителя','Assignee change'],e5:['Смена приоритета','Priority change'],e6:['Смена срока','Due date change'],
npr:['Уведомления по проектам','Notifications by project'],allon:['Включить все','Enable all'],alloff:['Отключить все','Disable all'],
nprh:['Переключатель включает или отключает проект. «Настроить» — события этого проекта.','The switch enables or mutes a project. Configure picks its events.'],
configure:['Настроить','Configure'],muted:['Уведомления выключены','Muted'],inherit:['Как в общих правилах','Same as general'],noprojects:['Проекты появятся после синхронизации.','Projects appear after sync.'],
pmon:['Уведомления по проекту','Project notifications'],pmond:['Выключите, чтобы проект молчал','Turn off to mute this project'],pmih:['Как в общих правилах','Same as general rules'],
pmh1:['Проект использует общие типы событий.','This project uses general event types.'],pmh2:['Выберите события только для этого проекта.','Pick events for this project only.'],
ct:['Новая задача','New issue'],cp:['Проект','Project'],ctr:['Трекер','Tracker'],cs:['Тема','Subject'],csp:['Коротко и по сути…','Short and to the point…'],
cd:['Описание','Description'],cdp:['Что нужно сделать, контекст, ссылки…','What needs to be done, context, links…'],ca:['Исполнитель','Assignee'],
cancel:['Отмена','Cancel'],cok:['Создать задачу','Create issue'],cep:['Выберите проект','Select a project'],ces:['Укажите тему задачи','Enter a subject'],
choose:['— выберите проект —','— select project —'],unassigned:['Не назначен','Unassigned'],me:['я','me'],
project:['Проект','Project'],assignee:['Исполнитель','Assignee'],priority:['Приоритет','Priority'],due:['Срок','Due date'],nodue:['Не указан','Not set'],
take:['Взять себе','Assign to me'],taken:['Задача назначена на вас','Issue assigned to you'],done:['Закрыть','Close'],rejectTask:['Отклонить','Reject'],
comments:['Комментарии','Comments'],nocomments:['Комментариев пока нет — будьте первым.','No comments yet — be the first.'],
commentPh:['Написать комментарий…','Write a comment…'],ctrlEnter:['Ctrl+Enter — отправить','Ctrl+Enter to send'],send:['Отправить','Send'],sent:['Комментарий отправлен','Comment sent'],
tpl1:['Взял в работу','Taken into work'],tpl2:['Нужна дополнительная информация','Need more information'],tpl3:['Готово, проверяйте','Done, please review'],
over:['Просрочена на {n} {w}','Overdue by {n} {w}'],soon:['Срок через {n} {w}','Due in {n} {w}'],today:['Срок сегодня','Due today'],
overB:['Задача просрочена на {n} {w}','This issue is overdue by {n} {w}'],soonB:['До срока осталось {n} {w}','Due in {n} {w}'],todayB:['Срок истекает сегодня','Due today'],
created:['Задача создана','Issue created'],createdId:['Задача #{id} создана','Issue #{id} created'],open:['Открыть','Open'],
undo:['Отменить','Undo'],undone:['Изменение отменено','Change reverted'],fail:['Не удалось выполнить действие','Action failed'],
statusTo:['Статус → {s}','Status → {s}'],asgTo:['Исполнитель → {s}','Assignee → {s}'],priTo:['Приоритет → {s}','Priority → {s}'],dueTo:['Срок → {s}','Due date → {s}'],
commented:['Добавлен комментарий','Comment added'],
delta:['Дельта-синхронизация','Delta sync'],dnew:['новых','new'],dchg:['изменено','changed'],dsame:['без изм.','unchanged'],
dmeta:['{ms} мс · только изменённые задачи','{ms} ms · changed issues only'],
deltaInfo:['Дельта-синхронизация: <b>{a}</b> новых · <b>{c}</b> изменено · {s} без изменений · {ms} мс.','Delta sync: <b>{a}</b> new · <b>{c}</b> changed · {s} unchanged · {ms} ms.'],
full:['Полная синхронизация','Full sync'],up:['Всё актуально','Up to date'],same:['{n} задач без изменений','{n} issues unchanged'],
saved:['Сохранено','Saved'],prf:['Профиль: {n}','Profile: {n}'],exported:['Журнал экспортирован в CSV','Journal exported to CSV'],
cleared:['Журнал очищен','Journal cleared'],prsaved:['Правила проекта сохранены','Project rules saved'],
connecting:['Подключаемся…','Connecting…'],connected:['Подключено','Connected'],error:['Ошибка подключения','Connection error'],
notconf:['Укажите адрес Redmine и API-ключ','Set the Redmine URL and API key'],loading:['Загружаем задачи…','Loading issues…'],
eNotConf:['Укажите адрес Redmine и API-ключ в настройках','Set the Redmine URL and API key in settings'],
eAuth:['Неверный API-ключ или REST API выключен','Invalid API key or REST API disabled'],
eForb:['Нет прав на это действие','No permission for this action'],eNotFound:['Не найдено — проверьте адрес','Not found — check the URL'],
eTimeout:['Сервер не отвечает','Server is not responding'],eVal:['Redmine не принял изменения','Redmine rejected the change'],eNet:['Сервер недоступен','Server unreachable'],
trayOk:['Назначено мне: {n}','Assigned to me: {n}']
};
A.lang='ru';
A.t=function(k,p){var r=D[k],s=r?r[A.lang==='en'?1:0]:k;if(p)for(var q in p)s=s.split('{'+q+'}').join(p[q]);return s;};
A.tr=function(){A.each(document.querySelectorAll('[data-i]'),function(e){e.innerHTML=A.t(e.getAttribute('data-i'));});
A.each(document.querySelectorAll('[data-p]'),function(e){e.placeholder=A.t(e.getAttribute('data-p'));});document.documentElement.lang=A.lang;};
A.plural=function(n){if(A.lang==='en')return Math.abs(n)===1?'day':'days';var a=Math.abs(n)%100,b=a%10;
if(a>10&&a<20)return 'дней';if(b>1&&b<5)return 'дня';if(b===1)return 'день';return 'дней';};
A.st={ui:null,conn:null,profiles:{list:[],active:null},me:null,
cache:new Map(),sets:{assigned:new Set(),authored:new Set(),watched:new Set()},
statuses:[],priorities:[],since:null,n:0,delta:{a:0,c:0,s:0,ms:0},last:null,busy:false,err:null,ready:false,
view:'all',q:'',sort:'updated',f:{p:'',t:'',s:''},
kSrc:{assigned:true,authored:false,watched:false},kMode:'active',kP:'',kT:'',
journal:[],drawer:null,pm:null,members:{},projects:[],projectsLoaded:false,projectTrackers:{},timeActivities:[],timeActivitiesProjectId:null};
var st=A.st,api=window.api;A.api=api;
A.fmt=function(e){var raw=String(e&&e.message||e).replace(/^RC:/,'');var parts=raw.split('|'),m=parts.shift(),detail=parts.join('|');
var map={NOT_CONFIGURED:'eNotConf',AUTH:'eAuth',FORBIDDEN:'eForb',NOT_FOUND:'eNotFound',TIMEOUT:'eTimeout',VALIDATION:'eVal'};
var msg=map[m]?A.t(map[m]):A.t('eNet')+' ('+m+')';return detail?msg+': '+detail:msg;};
A.parseTimeInput=function(value){var text=String(value==null?'':value).trim();if(!text)return null;var m;if((m=/^(\d{1,2}):([0-5]\d)$/.exec(text))){var h=Number(m[1]),min=Number(m[2]);if(h>24||(h===24&&min>0))return null;var total=h*60+min;return total>0?total:null;}if(/^\d{1,2}$/.test(text)){var hours=Number(text);return hours>0&&hours<=24?hours*60:null;}return null;};
A.formatTimeInput=function(totalMinutes){var n=Math.max(1,Math.min(1440,Math.round(Number(totalMinutes)||1)));return Math.floor(n/60)+':'+('0'+(n%60)).slice(-2);};
A.fT=function(ts){var d=new Date(ts);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);};
A.t0=function(){var d=new Date();d.setHours(0,0,0,0);return d.getTime();};
A.stat=function(id){for(var i=0;i<st.statuses.length;i++)if(st.statuses[i].id==id)return st.statuses[i];return null;};
A.prio=function(id){for(var i=0;i<st.priorities.length;i++)if(st.priorities[i].id==id)return st.priorities[i];return null;};
A.closed=function(id){var s=A.stat(id);return s?!!s.is_closed:false;};
A.due=function(i){if(!i||!i.due_date)return null;if(i.status&&A.closed(i.status.id))return null;
var p=String(i.due_date).split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);d.setHours(0,0,0,0);
var n=Math.round((d.getTime()-A.t0())/864e5);
if(n<0)return{k:'over',d:-n};if(n<=3)return{k:'soon',d:n};return null;};
A.dueText=function(x){return x.k==='over'?A.t('over',{n:x.d,w:A.plural(x.d)}):(x.d===0?A.t('today'):A.t('soon',{n:x.d,w:A.plural(x.d)}));};
A.badge=function(i){var x=A.due(i);if(!x)return '';return '<span class="due '+x.k+'">'+A.ic('flame','fi '+(x.k==='over'?'over':''))+A.esc(A.dueText(x))+'</span>';};
A.ini=function(n){var p=String(n||'?').trim().split(/\s+/);return ((p[0]||'?')[0]+(p[1]?p[1][0]:'')).toUpperCase();};
A.av=function(n,big){return '<span class="av"'+(big?' style="width:32px;height:32px;font-size:11px"':'')+' title="'+A.esc(n||'')+'">'+A.esc(A.ini(n))+'</span>';};
A.rel=function(ts){var s=Math.max(1,Math.round((Date.now()-ts)/1000));if(s<60)return s+(A.lang==='en'?'s':'с');
var m=Math.round(s/60);if(m<60)return m+(A.lang==='en'?'m':'мин');var h=Math.round(m/60);if(h<24)return h+(A.lang==='en'?'h':'ч');
var d=Math.round(h/24);return d+' '+A.plural(d);};
A.all=function(){return [...st.cache.values()];};
A.find=function(id){return st.cache.get(String(id))||null;};
A.isA=function(i){return st.sets.assigned.has(String(i.id));};
A.isB=function(i){return st.sets.authored.has(String(i.id));};
A.isC=function(i){return st.sets.watched.has(String(i.id));};
A.projects=function(){if(st.projectsLoaded)return st.projects.slice();var s={},o=[];A.all().forEach(function(i){if(i.project&&!s[i.project.id]){s[i.project.id]=1;o.push(i.project);}});
o.sort(function(a,b){return String(a.name).localeCompare(String(b.name));});return o;};
A.trackers=function(){var s={},o=[];A.all().forEach(function(i){if(i.tracker&&!s[i.tracker.id]){s[i.tracker.id]=1;o.push(i.tracker);}});return o;};
A.people=function(pid){var s={},o=[];
var add=function(u){if(u&&u.id&&!s[String(u.id)]){s[String(u.id)]=1;o.push({id:u.id,name:u.name,kind:u.kind||'user'});}};
if(st.me)add({id:st.me.id,name:(st.me.firstname+' '+st.me.lastname).trim(),kind:'user'});
(pid&&st.members[pid]||[]).forEach(add);
// Для конкретного проекта используем только его memberships. Не подмешиваем
// исполнителей из старых задач: среди них могут быть заблокированные или уже
// не состоящие в проекте пользователи. Текущий исполнитель карточки при необходимости
// отдельно добавляется в renderDrawer, чтобы не терять значение при редактировании.
if(!pid)A.all().forEach(function(i){add(i.assigned_to);});
return o;};
A.person=function(id){var l=A.people(null);for(var i=0;i<l.length;i++)if(l[i].id==id)return l[i];
Object.keys(st.members||{}).some(function(pid){var a=st.members[pid]||[];for(var j=0;j<a.length;j++)if(String(a[j].id)===String(id)){l.push(a[j]);return true;}return false;});
for(var k=0;k<l.length;k++)if(String(l[k].id)===String(id))return l[k];return null;};
A.pw=function(p){return p?(p.position||p.id||0):0;};
A.match=function(i){
if(st.q){var h=(i.subject+' '+(i.description||'')+' #'+i.id+' '+(i.project?i.project.name:'')).toLowerCase();if(h.indexOf(st.q.toLowerCase())<0)return false;}
if(st.f.p&&(!i.project||i.project.id!=st.f.p))return false;
if(st.f.t&&(!i.tracker||i.tracker.id!=st.f.t))return false;
if(st.f.s&&(!i.status||i.status.id!=st.f.s))return false;
if(st.view==='closed')return !!(i.status&&A.closed(i.status.id));
if(i.status&&A.closed(i.status.id))return false;
var x=A.due(i);
if(st.view==='fire')return !!x;
if(st.view==='over')return !!x&&x.k==='over';
if(st.view==='week'){if(!i.due_date||(i.status&&A.closed(i.status.id)))return false;
var p=String(i.due_date).split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);d.setHours(0,0,0,0);
var n=Math.round((d.getTime()-A.t0())/864e5);return n>=0&&n<=7;}
return true;};
A.sort=function(arr){var a=arr.slice(),ts=function(i){return i.updated_on?new Date(i.updated_on).getTime():0;};
if(st.sort==='priority')a.sort(function(x,y){return A.pw(y.priority)-A.pw(x.priority)||ts(y)-ts(x);});
else if(st.sort==='due')a.sort(function(x,y){return String(x.due_date||'9999').localeCompare(String(y.due_date||'9999'));});
else if(st.sort==='id')a.sort(function(x,y){return y.id-x.id;});
else a.sort(function(x,y){return ts(y)-ts(x);});return a;};
A.hl=function(s){var e=A.esc(s);if(!st.q)return e;var q=A.esc(st.q),i=e.toLowerCase().indexOf(q.toLowerCase());
if(i<0)return e;return e.slice(0,i)+'<mark>'+e.slice(i,i+q.length)+'</mark>'+e.slice(i+q.length);};
A.opts=function(a,l){var h='<option value="">'+l+'</option>';a.forEach(function(x){h+='<option value="'+x.id+'">'+A.esc(x.name)+'</option>';});return h;};
A.addJ=function(kind,id,text,proj,subj){var i=A.find(id);
st.journal.unshift({at:Date.now(),kind:kind,id:id,text:text,proj:(i&&i.project?i.project.name:proj)||'',subj:(i?i.subject:subj)||''});
if(st.journal.length>250)st.journal.pop();};
A.toast=function(o){var col={success:'var(--green)',info:'var(--blue)',warning:'var(--amber)',danger:'var(--red)',sync:'var(--teal)'};
var el=document.createElement('div');el.className='ts';el.style.setProperty('--tc',col[o.type||'info']);
var life=o.timeout||5000,h=A.ic(o.icon||'bell')+'<div style="flex:1;min-width:0"><div class="t">'+A.esc(o.title)+'</div>';
if(o.desc)h+='<div class="d">'+A.esc(o.desc)+'</div>';
if(o.actions)h+='<div class="a">'+o.actions.map(function(a,n){return '<button data-ai="'+n+'" class="'+(a.acc?'acc':'')+'">'+A.esc(a.label)+'</button>';}).join('')+'</div>';
h+='</div><button class="ib" style="width:26px;height:26px;border:none;background:none" data-close>'+A.ic('x')+'</button><span class="pb" style="animation-duration:'+life+'ms"></span>';
el.innerHTML=h;A.$('toasts').appendChild(el);
var kill=function(){el.classList.add('out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},250);};
var tm=setTimeout(kill,life);
el.querySelector('[data-close]').addEventListener('click',function(){clearTimeout(tm);kill();});
A.each(el.querySelectorAll('[data-ai]'),function(b){b.addEventListener('click',function(){var a=o.actions[+b.getAttribute('data-ai')];clearTimeout(tm);kill();if(a&&a.fn)a.fn();});});};
A.patch=function(id,fields,kind,text,quiet){
var i=A.find(id);if(!i)return Promise.resolve();
var snap={assigned_to:i.assigned_to,due_date:i.due_date,priority:i.priority,status:i.status};
if('assigned_to_id' in fields){var u=A.person(fields.assigned_to_id);
i.assigned_to=u?{id:u.id,name:u.name}:null;
if(u&&st.me&&u.id==st.me.id)st.sets.assigned.add(String(id));else st.sets.assigned.delete(String(id));}
if('due_date' in fields)i.due_date=fields.due_date||null;
if('priority_id' in fields){var p=A.prio(fields.priority_id);if(p)i.priority={id:p.id,name:p.name};}
if('status_id' in fields){var s=A.stat(fields.status_id);if(s)i.status={id:s.id,name:s.name};}
A.renderAll();if(st.drawer===String(id))A.renderDrawer();
return api.updateIssue(id,fields).then(function(){
A.addJ(kind||'status',id,text||'');A.renderAll();
if(quiet)return;
var back={};
if('assigned_to_id' in fields)back.assigned_to_id=snap.assigned_to?snap.assigned_to.id:null;
if('due_date' in fields)back.due_date=snap.due_date||null;
if('priority_id' in fields)back.priority_id=snap.priority?snap.priority.id:null;
if('status_id' in fields)back.status_id=snap.status?snap.status.id:null;
A.toast({type:'success',icon:'check',title:text||A.t('saved'),desc:i.subject,actions:[{label:A.t('undo'),fn:function(){
A.patch(id,back,'status',A.t('undone'),true);A.toast({type:'info',icon:'undo',title:A.t('undone')});}}]});
}).catch(function(e){
i.assigned_to=snap.assigned_to;i.due_date=snap.due_date;i.priority=snap.priority;i.status=snap.status;
A.renderAll();if(st.drawer===String(id))A.renderDrawer();
A.toast({type:'danger',icon:'x',title:A.t('fail'),desc:A.fmt(e)});});};
A.setStatus=function(id,sid){var s=A.stat(sid);return A.patch(id,{status_id:sid},'status',A.t('statusTo',{s:s?s.name:sid}));};
var timer=null;
A.auto=function(){if(timer)clearInterval(timer);timer=null;
if(st.ui&&st.ui.autoSync)timer=setInterval(function(){A.sync(false);},(st.ui.interval||60)*1000);};
A.sync=function(force){
if(st.busy)return Promise.resolve();
st.busy=true;A.markBusy(true);
var t0=Date.now();
return api.me().then(function(me){
st.me=me;
var full=force||!st.cache.size||!st.since||(st.n%10===9);
return (full?api.dash():api.dashSince(st.since)).then(function(d){
var a=0,c=0;
if(full){st.cache.clear();st.sets={assigned:new Set(),authored:new Set(),watched:new Set()};}
(d.all||[]).forEach(function(i){var k=String(i.id);if(!full){if(st.cache.has(k))c++;else a++;}st.cache.set(k,i);});
['assigned','authored','watched'].forEach(function(k){(d[k]||[]).forEach(function(i){st.sets[k].add(String(i.id));});});
if(d.statuses&&d.statuses.length)st.statuses=d.statuses.slice().sort(function(x,y){return (x.position||0)-(y.position||0);});
if(d.priorities&&d.priorities.length)st.priorities=d.priorities;
st.n++;st.since=new Date(Date.now()-120000).toISOString().split('.')[0]+'Z';
st.delta={a:full?0:a,c:full?0:c,s:Math.max(0,st.cache.size-(full?0:a+c)),ms:Date.now()-t0};
st.last=Date.now();st.err=null;st.ready=true;
var open=0;st.sets.assigned.forEach(function(k){var i=st.cache.get(k);if(i&&i.status&&!A.closed(i.status.id))open++;});
api.trayStatus(A.t('trayOk',{n:open})).catch(function(){});
var sets={};['assigned','authored','watched'].forEach(function(k){sets[k]=Array.from(st.sets[k]||[]);});
return api.notifyCheck(A.all(),me.id,false,sets).catch(function(){return [];});});
}).then(function(evs){
(evs||[]).forEach(function(e){
A.addJ(e.kind,e.id,e.text,e.project,e.subject);
api.notifyShow({title:'#'+e.id+' '+e.subject,body:e.text,id:e.id}).catch(function(){});});
if((evs||[]).length)A.toast({type:'sync',icon:'sync',timeout:4200,title:A.t('delta')+': '+evs.length,desc:A.t('dmeta',{ms:st.delta.ms}),actions:[{label:A.t('n4'),acc:true,fn:function(){A.show('journal');}}]});
else if(force&&st.ready)A.toast({type:'sync',icon:'check',timeout:2600,title:A.t('up'),desc:A.t('same',{n:st.delta.s})});
}).catch(function(e){st.err=A.fmt(e);st.ready=true;
if(force)A.toast({type:'danger',icon:'x',title:A.t('error'),desc:st.err});
}).then(function(){st.busy=false;A.markBusy(false);A.renderAll();});};
A.boot=async function(){
if(!api){A.fail('preload','window.api missing');return;}
st.ui=await api.uiGet();A.lang=st.ui.lang||'ru';
st.conn=await api.connGet();st.profiles=await api.profiles();
A.applyTheme();A.langToggle();A.tr();A.fillFilters();A.fillSettings();A.wire();A.renderAll();A.auto();
if(st.conn.serverUrl&&st.conn.apiKey)Promise.resolve(A.loadProjects?A.loadProjects():null).then(function(){A.sync(true);});else{st.err=A.t('notconf');A.renderAll();}
};
})();