'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString('en-US');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const minorText='This challenge is for adults only. Talk to a parent or guardian and a pediatrician about your nutrition and physical activity.';

/* Estado: vive na aba do navegador e some quando ela é fechada. */
const storeKey='seca-geral.sessao';
const clean=()=>({cal:0,daily:0,tmb:0,raw:0,floor:0,menu:0,snack:-1,days:0,group:0,level:0,minor:false});
let state=clean();
try{
 const old=JSON.parse(sessionStorage.getItem(storeKey));
 const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 if(old&&int(old.cal,0,20000)&&int(old.menu,0,5)&&int(old.snack,-1,9)&&(old.days===0||int(old.days,3,6))&&int(old.group,0,9)&&int(old.level,old.days?1:0,3)&&['daily','tmb','raw','floor'].every(k=>Number.isFinite(old[k])))state={...state,...old};
}catch{ /* Sem armazenamento, o plano vale até recarregar a página. */ }
function save(){try{sessionStorage.setItem(storeKey,JSON.stringify(state))}catch{ /* idem */ }}
function renderAll(){renderNumbers();renderFood();renderTraining();renderPlan()}

/* Calculadora: o mesmo formulário em Início e em Alimentação, sempre com os mesmos valores. */
const calcForms=[];
const calcHtml=button=>`<form autocomplete="off">
 <fieldset><legend>Sex</legend><div class="grid two"><label class="choice"><input type="radio" name="gender" value="male" required><i aria-hidden="true">&#xf222;</i> Male</label><label class="choice"><input type="radio" name="gender" value="female" required><i aria-hidden="true">&#xf221;</i> Female</label></div></fieldset>
 <div class="grid measures">
  <label>Age <span class="field"><input type="number" name="age" min="10" max="120" inputmode="numeric" placeholder="28" required><span>yrs</span></span></label>
  <label>Weight <span class="field"><input type="number" name="weight" min="44" max="660" step="0.1" inputmode="decimal" placeholder="165" required><span>lb</span></span></label>
  <label>Height <span class="field"><input type="number" name="feet" min="3" max="8" inputmode="numeric" placeholder="5" required><span>ft</span></span></label>
  <label>Inches <span class="field"><input type="number" name="inches" min="0" max="11.5" step="0.5" inputmode="decimal" placeholder="9" required><span>in</span></span></label>
 </div>
 <label>Activity level<select name="activity" required><option value="">Select</option>
  <option value="1.2">Sedentary (little or no exercise)</option><option value="1.375">Lightly active (1 to 3 days a week)</option><option value="1.55">Moderately active (3 to 5 days a week)</option><option value="1.725">Very active (6 to 7 days a week)</option><option value="1.9">Extremely active (hard training and a physical job)</option></select><span class="hint">Go by what you already do today.</span></label>
 <button class="btn">${button} <i aria-hidden="true">&#xf061;</i></button></form><p class="calc-warning" role="alert"></p>`;
const calcFields=['gender','age','weight','feet','inches','activity'];
function fillForms(values){for(const f of calcForms)for(const k of calcFields)f.elements[k].value=values[k]}
// Mifflin-St Jeor. Só arredonda no final.
function estimate(v){
 const male=v.gender==='male';
 const tmb=10*v.weight+6.25*v.height-5*v.age+(male?5:-161), daily=tmb*v.activity;
 const raw=daily-700, floor=male?1300:1100;
 return {tmb,daily,raw,floor,cal:Math.round(Math.max(floor,raw))};
}
function blockReason(v,e){
 if(v.age<18)return minorText;
 if(v.weight/(v.height/100)**2<18.5)return 'Your measurements suggest you may be underweight. Check your details and talk to a professional. We don’t recommend losing weight.';
 if(e.cal>=e.daily)return 'Your estimated burn is already below the minimum calories we use. We don’t recommend cutting further. Talk to a dietitian.';
 return '';
}
const setWarning=text=>document.querySelectorAll('.calc-warning').forEach(p=>p.textContent=text);
function clearGates(){document.querySelectorAll('.gate-note').forEach(p=>p.textContent='')}
// Mudou um dado: o resultado anterior deixa de valer e sai da tela.
function onCalcInput(form){
 const values=Object.fromEntries(calcFields.map(k=>[k,form.elements[k].value]));
 calcForms.filter(f=>f!==form).forEach(f=>calcFields.forEach(k=>f.elements[k].value=values[k]));
 setWarning('');clearGates();
 if(state.cal||state.minor){Object.assign(state,{cal:0,minor:false});save();renderAll()}
}
function calculate(form,target){
 const v=Object.fromEntries(calcFields.map(k=>[k,k==='gender'?form.elements[k].value:+form.elements[k].value]));
 v.weight*=.45359237;v.height=(v.feet*12+v.inches)*2.54; // as fórmulas usam kg e cm
 const e=estimate(v), reason=blockReason(v,e);
 clearGates();setWarning(reason);
 if(reason){
  Object.assign(state,{cal:0,minor:v.age<18});
  if(state.minor)state.days=0;
  save();renderAll();return;
 }
 Object.assign(state,e,{minor:false,menu:0,snack:-1});
 save();renderAll();
 if(target==='inicio'){countUp();show($('resultado'))}
 else if(hasDiet())go('#cardapios');
 else setWarning(`Your target is ${fmt(state.cal)} calories, which is above our highest level of ${fmt(topBand)}. A dietitian can build a plan just for you.`);
}
function renderNumbers(){
 $('resultado').hidden=!state.cal;
 if(!state.cal)return;
 const note=state.raw<state.floor?`Your burn minus 700 calories would be ${fmt(state.raw)}. We applied the minimum of ${fmt(state.floor)} calories.`:'Your target is your daily burn minus 700 calories.';
 document.querySelector('[data-numbers]').innerHTML=`<div class="numbers"><div class="main"><b data-count="${Math.round(state.cal)}">${fmt(state.cal)}</b><span>calories a day</span></div><div><b>${fmt(state.tmb)}</b><span>calories your body burns at rest (BMR)</span></div><div><b>${fmt(state.daily)}</b><span>calories you burn with your routine</span></div><p>${note}${hasDiet()?'':` It’s above our highest menu level of ${fmt(topBand)} calories, but you can still build your workout.`}</p></div>`;
 $('goFood').hidden=!hasDiet();
}
function countUp(){
 const node=document.querySelector('[data-count]'), value=+node.dataset.count, start=performance.now();
 if(calm.matches)return;
 const step=now=>{
  const t=Math.min(1,Math.max(0,(now-start)/900));
  node.textContent=fmt(value*(1-(1-t)**3));
  if(t<1&&node.isConnected)requestAnimationFrame(step);
 };
 step(start);
 setTimeout(()=>{node.textContent=fmt(value)},1100); // garante o valor final se a aba pausar a animação
}

/* Navegação: cada área é uma página; dentro dela, rolagem suave. */
const pages=[...document.querySelectorAll('.page')];
function showPage(page){
 if(!page.hidden)return false;
 pages.forEach(p=>p.hidden=p!==page);
 markPage(page);
 return true;
}
function markPage(page){
 document.title=page.dataset.page+' • The Simple Shred Challenge';
 document.querySelectorAll('.drop').forEach(d=>{
  const a=d.firstElementChild, on=a.hash==='#'+page.id;
  d.classList.toggle('current',on);
  if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
}
function show(node){
 node.closest('.reveal')?.classList.remove('reveal','in'); // a entrada animada desloca o bloco e erraria a rolagem
 if(!node.hasAttribute('tabindex'))node.tabIndex=-1;
 node.focus({preventScroll:true});
 node.scrollIntoView({block:'start'});
}
function openTarget(hash){
 let el=$(hash.slice(1));
 const page=el?.closest('.page');
 if(!page)return false;
 // Conteúdo que depende de um passo anterior leva até esse passo.
 if(el!==page){
  if(el.classList.contains('tool'))openTool(el.id);
  else if(el.id==='enviar'&&el.hidden)el=$('resumo');
  else{
   const box=el.closest('[hidden]:not(.page)');
   if(box){
    el=$(page.dataset.gate);
    el.querySelector('.gate-note').textContent=page.id==='treinos'?'Answer the questions to unlock the workout plans.':'Enter your details to unlock the menus.';
   }
  }
 }
 if(showPage(page))scrollTo({top:0,behavior:'instant'});
 if(el===page){scrollTo({top:0});page.tabIndex=-1;page.focus({preventScroll:true})}
 else show(el);
 return true;
}
function go(hash){
 if(location.hash!==hash)history.pushState(null,'',hash);
 openTarget(hash);
}
addEventListener('popstate',()=>openTarget(location.hash||'#inicio'));

/* Menu */
const header=$('top'), drops=[...document.querySelectorAll('.drop')], wideMenu=matchMedia('(min-width:961px)');
function setDrop(drop,on){
 drop.classList.toggle('open',on);
 drop.querySelector('button')?.setAttribute('aria-expanded',String(on));
}
const closeDrops=()=>drops.forEach(d=>setDrop(d,false));
function closeMenu(){closeDrops();header.classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false')}
for(const d of drops){
 const button=d.querySelector('button');
 if(!button)continue;
 button.onclick=()=>{const on=!d.classList.contains('open')||(wideMenu.matches&&d.matches(':hover')&&!d.dataset.pinned);closeDrops();setDrop(d,on);if(on)d.dataset.pinned=1;else delete d.dataset.pinned};
 d.onpointerenter=e=>{if(e.pointerType==='mouse'&&wideMenu.matches){closeDrops();setDrop(d,true)}};
 d.onpointerleave=e=>{if(e.pointerType==='mouse'&&wideMenu.matches){setDrop(d,false);delete d.dataset.pinned}};
 d.addEventListener('focusout',e=>{if(wideMenu.matches&&e.relatedTarget&&!d.contains(e.relatedTarget))setDrop(d,false)});
}
$('menuToggle').onclick=()=>$('menuToggle').setAttribute('aria-expanded',String(header.classList.toggle('open')));
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const open=drops.find(d=>d.classList.contains('open'));
 if(open){setDrop(open,false);if(open.contains(document.activeElement))open.querySelector('button').focus()}
 else if(header.classList.contains('open')){closeMenu();$('menuToggle').focus()}
});
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]'), send=e.target.closest('[data-send]'), about=e.target.closest('[data-info]');
 if(send)openSend(send.dataset.send);
 if(about)openInfo(about.dataset.info);
 if(link){e.preventDefault();closeMenu();go(link.hash)}
 else if(!e.target.closest('#top'))closeMenu();
});

/* Textos legais */
const info={
 health:['Health and Safety','This content is educational, meant for adults, and doesn’t replace individual advice. Talk to a dietitian and a certified trainer before you start.','<b>About “up to 11 lb.”</b> This is the maximum change on the scale we use as a reference over 15 days. It isn’t a typical result or a guarantee. Much of the early drop is water. Cutting 700 calories a day adds up to about 3 lb of fat over that time.','<b>The math.</b> BMR uses the Mifflin-St Jeor equation. Daily burn multiplies your BMR by your activity level. Your target subtracts 700 calories, with a minimum of 1,300 for men and 1,100 for women. These minimums don’t guarantee safety, and anything below 1,500 calories calls for extra care.','<b>Menus.</b> The number on each set is the label of the source material. The nutrition totals haven’t been verified by a professional. Check portions, allergens, and labels.','<b>When not to do this without supervision.</b> Pregnancy, breastfeeding, eating disorders, frailty, medical conditions, or use of medication.','<b>Training.</b> Adjust technique, loads, and rest with your trainer. The videos come from outside channels and may show a different variation. Stop if you feel pain, dizziness, or unwell. Chest pain or severe shortness of breath needs immediate care: call 911.'],
 terms:['Terms of Use','Free to use, for people 18 and older. There are no sales, subscriptions, or charges.','The content is educational. It is not a diagnosis or a prescription, and it doesn’t guarantee results.','The videos belong to their respective YouTube channels. The Poppins, Inter, and Font Awesome fonts are used under their licenses.'],
 privacy:['Privacy Policy','All calculations happen in your browser. The site has no sign-up, ads, or analytics, and it doesn’t send your measurements to a server of its own. Once published, the hosting provider may log visits.','While the tab is open, your browser stores your calculated calories and the menu and workout you chose. That goes away when you close the tab. Your sex, age, weight, height, and phone number are not saved.','Fonts come from Google Fonts and video thumbnails come from YouTube. These services receive technical data, such as your IP address. Playing a video or opening WhatsApp also uses outside services with their own policies.']
};
function openInfo(id){
 const [title,...paragraphs]=info[id];
 $('title').textContent=title;
 $('text').innerHTML=paragraphs.map(p=>`<p>${p}</p>`).join('');
 $('infoDialog').showModal();
}
// Clicar fora do modal fecha.
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
 const r=d.getBoundingClientRect();
 if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
}));

/* Blocos entram ao rolar. Sem movimento para quem prefere assim. */
function initMotion(){
 if(calm.matches)return;
 const seen=new IntersectionObserver(list=>list.forEach(e=>{
  if(!e.isIntersecting)return;
  seen.unobserve(e.target);
  e.target.classList.add('in');
  setTimeout(()=>e.target.classList.remove('reveal','in'),700);
 }),{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('.page section:not(.hero):not(.page-head)>.wrap,.final>.wrap').forEach(b=>{b.classList.add('reveal');seen.observe(b)});
}

/* Início */
for(const box of document.querySelectorAll('[data-calc]')){
 box.innerHTML=calcHtml(box.dataset.button);
 const form=box.querySelector('form');
 calcForms.push(form);
 form.oninput=()=>onCalcInput(form);
 form.onsubmit=e=>{e.preventDefault();calculate(form,box.dataset.calc)};
}
$('demo').onclick=()=>{fillForms({gender:'male',age:30,weight:165,feet:5,inches:9,activity:'1.55'});calculate(calcForms[0],'inicio')};
document.querySelectorAll('i').forEach(i=>i.setAttribute('aria-hidden','true'));
initPortal();
initFeatures();
setupTools();
if(hasTraining()){$('training').elements.days.value=state.days;$('focus').value=state.group;$('level').selectedIndex=state.level;$('adult').checked=true}
renderAll();
markPage(pages[0]);
initMotion();
if(location.hash.length>1)openTarget(location.hash);
