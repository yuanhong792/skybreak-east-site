'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const gameShots=[
 ['cockpit','座舱视角','歼-36 掠海突防。留意高度表，依次穿过三个航标。'],
 ['intercept','空中拦截','歼-50 尾追视角。目标框由青色变成橙色，导弹准备就绪。'],
 ['explosion','击毁回放','按 G 查看最近一次击毁，观察火球扩散和碎片的轨迹。'],
 ['hangar','战机选择','在选机界面拖动战机，查看歼-36 的三发无尾布局。'],
 ['instruments','暮色突击','在黄昏空域爬升，听从塔台指令优先清除护盾节点。']
];
const burger=$('#burger'),nav=$('#nav');
function menu(open){
 nav.classList.toggle('open',open);
 burger.setAttribute('aria-expanded',String(open));
 burger.setAttribute('aria-label',open?'收起导航':'展开导航');
}
burger.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))menu(false)});
const sections=all('main section[id]');
function setSection(){
 let active=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.33).pop()||sections[0];
 if(document.documentElement.scrollHeight-scrollY-innerHeight<10)active=sections.at(-1);
 for(const a of all('#nav a')){
  if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
}
addEventListener('scroll',setSection,{passive:true});
addEventListener('resize',()=>{menu(false);setSection()});
setSection();
function swipe(el,cb){
 let pos;
 el.addEventListener('touchstart',e=>{pos=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!pos)return;
  const t=e.changedTouches[0],x=t.clientX-pos.clientX;
  if(Math.abs(x)>45&&Math.abs(x)>Math.abs(t.clientY-pos.clientY)*1.45)cb(x<0?1:-1);
  pos=null;
 },{passive:true});
}
const light=$('#light'),guide=$('#guide'),shots=$('#shots');
let head=0,preview=0;
const wrap=n=>(n+gameShots.length)%gameShots.length;
function drawShots(step=0){
 head=wrap(head+step);
 $('#count').innerHTML='<b>'+pad(head+1)+'</b> / 05';
 shots.replaceChildren();
 for(let i=0;i<3;i++){
  const n=wrap(head+i),[key,title]=gameShots[n],b=document.createElement('button');
  b.className='shot';
  b.innerHTML='<img src="assets/shots/'+key+'.jpg" alt=""><b>'+title+'</b><svg aria-hidden="true"><use href="#enlarge"/></svg>';
  b.onclick=()=>{stopRadio();showPhoto(n);light.showModal()};
  shots.append(b);
 }
}
function showPhoto(n){
 preview=wrap(n);
 const [key,title,caption]=gameShots[preview];
 $('#photoCount').textContent=pad(preview+1)+' / 05';
 $('#photoTitle').textContent=title;
 $('#photo').src='assets/shots/'+key+'.jpg';
 $('#photo').alt=title;
 $('#photoNote').textContent=caption;
}
drawShots();
for(const d of [-1,1]){
 const selector=d===1?'.next':'.prev';
 $('#gallery '+selector).onclick=()=>drawShots(d);
 $('#light '+selector).onclick=()=>showPhoto(preview+d);
}
swipe(shots,drawShots);swipe($('.picture'),d=>showPhoto(preview+d));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if(light.open&&['ArrowRight','ArrowLeft'].includes(e.key))showPhoto(preview+(e.key==='ArrowRight'?1:-1));
});
for(const dialog of all('dialog')){
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right))dialog.close();
 };
}
const manuals=[
 [['鼠标 / W S A D','俯仰和转向'],['Shift / X','加力 / 减速'],['按住 E / R','追踪 / 换目标'],['左键或空格','机炮射击'],['右键或 F','锁定后发射导弹'],['Q / C','热焰弹 / 主动扫描'],['V / 按住 Z','切换视角 / 放大'],['G','查看或退出击毁回放'],['P / Esc','暂停或继续']],
 [['左侧摇杆','俯仰和转向'],['按住追踪','保持目标在前方'],['按住机炮','连续射击'],['点按导弹','目标框变橙后发射'],['干扰','释放热焰弹'],['扫描','搜索隐形目标'],['右上角视角','切换座舱与外部视角'],['暂停','调整声音和字幕']]
];
function choose(buttons,key,v){for(const b of all(buttons))b.setAttribute('aria-pressed',String(b.dataset[key]===String(v)))}
function list(rows){return rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')}
function inputMode(i){
 choose('[data-input]','input',i);
 $('#manual').innerHTML=list(manuals[i]);
}
for(const b of all('[data-input]'))b.onclick=()=>inputMode(b.dataset.input);
for(const b of all('[data-guide]'))b.onclick=()=>{stopRadio();inputMode(matchMedia('(pointer:coarse)').matches?1:0);guide.showModal()};
const jets={
 36:['重型截击','三发','适合连续拦截和母舰攻坚。更高的机体耐久和更大的弹舱，让你在多波敌机之间保留火力。',125,6,5,'0.81'],
 50:['敏捷制空','双发','适合近距缠斗和快速转向。导弹发射间隔更短，热焰弹恢复更快，交战时要留意剩余弹量。',95,4,4,'0.62']
};
const turn=$('.turn');
let frame=0,drag=null;
function spin(n){
 frame=((Math.round(n)%36)+36)%36;
 $('.jetImage').style.backgroundPosition=(frame%6)*20+'% '+Math.floor(frame/6)*20+'%';
 $('#angle').textContent=String(frame*10).padStart(3,'0')+'°';
 turn.setAttribute('aria-valuenow',frame*10);
 turn.setAttribute('aria-valuetext',frame*10+' 度');
}
function changeJet(j){
 const [kind,motor,description,hp,missiles,cooldown,interval]=jets[j];
 choose('[data-jet]','jet',j);
 $('.jetImage').style.backgroundImage='url(assets/j'+j+'.webp)';
 $('#specType').textContent='J-'+j+'   /   '+kind+' · '+motor;
 $('#specName').textContent='歼-'+j;
 $('#specBio').textContent=description;
 $('#stats').innerHTML=list([['机体耐久',hp],['常规载弹',missiles+' 枚'],['热焰弹冷却',cooldown+' 秒'],['导弹发射间隔',interval+' 秒']]);
 spin(0);
}
for(const b of all('[data-jet]'))b.onclick=()=>changeJet(b.dataset.jet);
$('.tag').onclick=()=>changeJet(36);
changeJet(36);
turn.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;drag={x:e.clientX,n:frame};turn.setPointerCapture(e.pointerId)};
turn.onpointermove=e=>{if(drag&&e.isPrimary)spin(drag.n+36*(e.clientX-drag.x)/turn.clientWidth)};
turn.onlostpointercapture=()=>{drag=null};
turn.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
 e.preventDefault();
 spin(e.key==='Home'?0:e.key==='End'?35:frame+(e.key==='ArrowRight'?1:-1));
};
const briefings=[
 [
  "东海初战",
  "破晓",
  "拦截三批侦察机。按住 E 追踪，目标框变橙后按 F 发射导弹。",
  "天穹幺号，这里是东海塔台。前方发现不明编队，准许拦截。",
  "东海塔台，天穹幺号收到，正在接敌。",
  5.01,
  8.02
 ],
 [
  "掠海突防",
  "晴空",
  "保持在 900 米以下，依次穿过三个青色航标，再消灭两批追兵。",
  "天穹幺号，沿海面穿越三处航标，注意高度。",
  "收到，保持低空，跟随航标。",
  3.7,
  5.93
 ],
 [
  "白鹭航线",
  "晴空",
  "保护白鹭 65 秒。优先击落标有「袭击」的轰炸机，运输机坠毁即失败。",
  "白鹭运输机正在撤离，掩护它飞出交战区。",
  "白鹭，我在你上方，保持航向。",
  3.35,
  5.82
 ],
 [
  "静默电波",
  "暮色",
  "干扰源会压制远程锁定。先靠近至 1.4 千米内，优先摧毁紫色干扰机。",
  "雷达出现大片噪声。找到干扰源，把它打掉。",
  "收到，切换近距搜索。",
  3.54,
  5.56
 ],
 [
  "最后防线",
  "破晓",
  "在限定时间内连续拦截四支机群。高速猎手会从侧后方切入。",
  "目标正在向海岸突进。必须在倒计时结束前截住它们。",
  "明白，全速拦截。",
  4.06,
  5.8
 ],
 [
  "长夜守望",
  "夜航",
  "坚守 90 秒并击毁至少 6 架敌机。援军会持续进入战场。",
  "天穹幺号，通信窗口还有九十秒。坚守到数据传输完成。",
  "明白，我们守住这片空域。",
  4.59,
  6.67
 ],
 [
  "近距缠斗",
  "晴空",
  "导弹链路失效。瞄准目标前方的提前量标记，用机炮短点射清场。",
  "强电磁活动，导弹链路离线。改用机炮，注意温度。",
  "天穹幺号收到，机炮已就绪。",
  4.22,
  6.74
 ],
 [
  "幽灵信号",
  "夜航",
  "按 C 主动扫描，使隐形猎手显形 6 秒。每次扫描后需要冷却。",
  "发现隐形猎手。启动主动扫描，抓住它们现身的机会。",
  "收到，准备主动扫描。",
  4.31,
  6.05
 ],
 [
  "风暴护送",
  "雷暴",
  "雷暴中掩护白鹭 95 秒。留意运输机方位和轰炸机的弹道。",
  "白鹭二号进入雷暴区。优先拦住攻击运输机的目标。",
  "白鹭，我在你上方，保持航向。",
  3.96,
  6.44
 ],
 [
  "海雾走廊",
  "雷暴",
  "在 700 米以下通过四个航标。突入阵地后摧毁干扰机和护卫机。",
  "天穹幺号，低空突防。避开高空警戒网，摧毁干扰阵列。",
  "收到，保持低空，跟随航标。",
  4.63,
  6.86
 ],
 [
  "破盾行动",
  "暮色",
  "先清除两道防线，再击破环绕战舰的护盾节点。收到蓄能警告后立即转向。",
  "敌方重型战舰正在集结。先清掉护盾节点，再攻击舰体。",
  "收到，先打护盾节点。",
  4.45,
  6.23
 ],
 [
  "终焉之门",
  "雷暴",
  "击溃先遣队，击碎三个节点，摧毁母舰。半血时母舰将再次展开护盾。",
  "全频广播，敌方母舰已进入近海。天穹中队，执行最终拦截。",
  "塔台，天穹幺号收到。开始攻击。",
  4.85,
  7.74
 ],
 [
  "无尽拦截",
  "夜航",
  "每五波遭遇一艘战舰。波次越高，敌人越强。挑战单局最高击毁数。",
  "天穹幺号，这里是东海塔台。前方发现不明编队，准许拦截。",
  "东海塔台，天穹幺号收到，正在接敌。",
  5.01,
  8.02
 ]
];
const levels=$('#levels'),radio=new Audio(),message=$('#onAir');
let mission=0,playing=false,radioRun=0,noticeTimer;
function stopRadio(){
 clearTimeout(noticeTimer);
 radioRun++;playing=false;radio.pause();message.hidden=true;
 for(const b of all('.listen'))b.setAttribute('aria-pressed','false');
 $('.channel .audioText').textContent='试听塔台通讯';
 $('.topAudio .audioText').textContent='塔台通讯';
 $('.topAudio').setAttribute('aria-label','试听东海塔台通讯');
}
function updateRadio(){
 const [, , ,call,reply,transition,duration]=briefings[mission];
 if(!playing)return;
 const answer=radio.currentTime>transition;
 if($('#words').textContent!==(answer?reply:call)){
  $('#speaker').textContent=answer?'天穹 01':'东海塔台';
  $('#words').textContent=answer?reply:call;
 }
 $('#onAir i').style.width=Math.min(100,100*radio.currentTime/duration)+'%';
}
function toggleRadio(){
 if(playing){stopRadio();return}
 clearTimeout(noticeTimer);
 const run=++radioRun;
 radio.src='assets/radio/'+pad(mission%12+1)+'.mp3';
 playing=true;
 message.hidden=false;
 for(const b of all('.listen'))b.setAttribute('aria-pressed','true');
 for(const t of all('.audioText'))t.textContent='停止通讯';
 $('.topAudio').setAttribute('aria-label','停止通讯');
 updateRadio();
 radio.play().catch(()=>{
  if(run!==radioRun)return;stopRadio();message.hidden=false;
  $('#speaker').textContent='通讯中断';$('#words').textContent='语音未能加载，请重试。';
  noticeTimer=setTimeout(stopRadio,3800);
 });
}
for(const b of all('.listen'))b.onclick=toggleRadio;
radio.ontimeupdate=updateRadio;
radio.onended=stopRadio;
$('#onAir button').onclick=stopRadio;
for(const link of all('.start'))link.addEventListener('click',stopRadio);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRadio()});
function selectMission(i){
 stopRadio();
 mission=i;
 choose('[data-level]','level',i);
 const [title,sky,text,,,,duration]=briefings[i];
 $('#missionId').textContent=(i===12?'ENDLESS':'MISSION '+pad(i+1))+' / '+sky;
 $('#missionTitle').textContent=title;
 $('#missionText').textContent=text;
 $('#length').textContent='00:'+pad(Math.round(duration));
}
briefings.forEach(([name],i)=>{
 const button=document.createElement('button');
 button.innerHTML='<span>'+(i===12?'∞':pad(i+1))+'</span>'+name;
 button.dataset.level=i;
 button.onclick=()=>selectMission(i);
 levels.append(button);
});
selectMission(0);
