'use strict';
// Conteúdo e telas de Dúvidas, Alimentação, Treinos e Meu plano.
const guides=[
 ['How does the challenge work?','Fill in the calculator to get your target. Under Nutrition, you get 6 daily menus that match your calories. Under Training, tell us your days, focus, and experience to get your workout plan. Both are summed up in My Plan.'],
 ['What do BMR, daily burn, and target mean?','BMR (basal metabolic rate) is what your body burns at rest. Daily burn is your BMR plus your activity level. Your fat-loss target is your daily burn minus 700 calories, with a minimum of 1,300 for men and 1,100 for women.'],
 ['Do I weigh my food raw or cooked?','Follow what each item says. “Lean beef, raw” is weighed before cooking, and “Rice, cooked” is weighed after. When you see both units and grams, they describe the same portion.'],
 ['How does the Anytime Snack work?','It’s one snack a day, whenever you want it. Pick one line from the whole list, fruit or otherwise. In “yogurt + 1 banana,” the two items together count as one snack.'],
 ['Do I have to train all 15 days?','No. Follow the number of days in your workout plan and use the others to rest.'],
 ['How do I download or send my plan?','Your meals and shopping list are under Nutrition, and your workout plan is under Training. In My Plan, you can send everything in one WhatsApp message. It’s all free.'],
 ['Is it safe to start on my own?','Treat the plan as a suggestion and check it with a dietitian and a certified trainer. If you are pregnant, have an eating disorder or a medical condition, or take medication, see a doctor first.']
];
const groups=['Lower body (legs and glutes)','Upper body','Full body','Chest','Back','Shoulders','Arms','Hamstrings','Quads','Glutes'];
// nome, dias por semana, minutos, divisão, por que funciona
const routines=[null,
 ['Push / Pull / Legs',6,'60–75',['Push','Pull','Legs','Push','Pull','Legs'],'You train every muscle group twice a week, with separate days for push, pull, and legs.'],
 ['Upper / Lower',4,'60',['Upper A','Lower A','Upper B','Lower B'],'Upper and lower days alternate. Each half works twice a week and rests while the other one trains.'],
 ['Bro Split',5,'70–80',['Chest','Back','Legs','Shoulders','Arms'],'Each day is dedicated to one muscle group, which gets more volume and several days to recover.'],
 ['Full Body',3,'55–65',['Full Body A','Full Body B','Full Body C'],'Your whole body works three times a week. It’s the most direct way to train everything when time is short.'],
 ['PPL + Upper / Lower Hybrid',5,'65–75',['Push','Pull','Legs','Upper','Lower'],'Combines two splits so every part of your body gets trained twice in five days.'],
 ['Glutes',4,'60',['Glutes, hamstrings, and chest','Back, biceps, and core','Glutes, quads, and shoulders','Glutes, hamstrings, and triceps'],'Your glutes get work in three of the four sessions, and the rest of your body still gets trained.'],
 ['Quads',4,'60–70',['Quads, chest, and core','Back, glutes, and hamstrings','Quads, shoulders, and calves','Light quads, arms, and core'],'Your quads get work in three of the four sessions, and one of them is lighter to help you recover.'],
 ['Hamstrings',4,'60',['Hamstrings and quads','Upper body','Hamstrings, core, and calves','Upper body and arms'],'Your hamstrings get work in two sessions, with an upper-body day in between.'],
 ['Chest',4,'60–70',['Chest, light back and triceps','Lower body and shoulders','Chest and core','Back and arms'],'Your chest gets work in two sessions a week, with a lower-body day in between.'],
 ['Back',4,'65',['Back and light biceps','Chest and shoulders','Back, core, and calves','Hamstrings and arms'],'Your back gets work in two sessions a week, with a chest and shoulder day in between.'],
 ['Arms',4,'60',['Arms, light back and chest','Lower body and shoulders','Arms and core','Light back and chest'],'Your arms get focused work in two sessions, and the rest of your body stays in the plan.'],
 ['Shoulders',4,'60',['Shoulders, light chest and triceps','Lower body and back','Shoulders and core','Arms and hamstrings'],'Your shoulders get focused work in two sessions, and the rest of your body stays in the plan.']
];
const preparation=[
 ['Boil or scramble the eggs until firm. Slice the roll and fill it with the eggs.','Weigh the beef raw and cook it all the way through. Serve with your portions of cooked rice, beans, and zucchini.','Cook the potatoes and grill the chicken until the center is fully cooked. Serve with washed salad greens.'],
 ['Use precooked cornmeal flakes (flocão). Hydrate them as directed on the package and steam. Serve with fully cooked eggs.','Cook the potatoes in chunks and cook the beef all the way through. Finish with salad and vegetables.','Dip the chicken in the egg, then in the panko. Air fry until the center is fully cooked. Throw out any leftover egg and breadcrumbs that touched the raw chicken. Make the potatoes and salad on the side.'],
 ['Cook the oats in water until thick. Take off the heat, stir in the whey, and top with banana and cinnamon.','Cook and shred the chicken. Add the cooked rice and the corn or carrot, then finish with the ricotta spread. Serve with salad.','Cook the chicken all the way through, mix with the rice and zucchini, and stir in the ricotta spread at the end. Serve with salad.'],
 ['Heat the oats with the milk, stirring until thick. Off the heat, add the whey, banana, and cinnamon.','Choose one of the pork cuts listed. Cook it thoroughly, mix with the pasta and ricotta spread, and serve with the vegetables on the list.','Cook the pork all the way through and slice it into strips. Serve with the cooked pasta, ricotta spread, carrot, and salad.'],
 ['Mix the cooked, shredded chicken with the ricotta spread and grated carrot. Fill the roll.','Cook the potatoes and eggs. Cook the liver all the way through and serve with the salad and vegetables.','Cook and shred the chicken. Add it to the cooked rice and zucchini and mix in the ricotta spread. Serve with salad.'],
 ['Build the sandwich with the ricotta spread and cheese. Mix the whey with water on the side, as directed on the package.','Cook the oats in water, stirring until thick. Off the heat, mix in the whey, cocoa, and cinnamon.','Cook the oat bran in water until creamy. Take off the heat and mix in the whey, cinnamon, and cocoa.']
];
const mealNames=['Breakfast','Lunch','Dinner'];
const pad=n=>String(n).padStart(2,'0');
const bands=Object.keys(menus).map(Number).sort((a,b)=>a-b);
const topBand=bands.at(-1);

/* Alimentação */
const hasDiet=()=>!!state.cal&&state.cal<=topBand;
const bandFor=cal=>[...bands].sort((a,b)=>Math.abs(a-cal)-Math.abs(b-cal)||b-a)[0];
const dietMenus=()=>menus[bandFor(state.cal)];
const dietFile=band=>`assets/dieta_${band}.pdf`;
// "Lean beef, raw - 270 g" vira ['Lean beef, raw','270 g']
const ingredient=s=>s.split(' - ');
// Lista da semana: soma os ingredientes repetidos no dia e multiplica por 7.
const weekDays=7;
function weekly(amounts){
 let grams=0, ml=0, units=0, kind='';
 for(const a of amounts){
  const m=a.match(/^(½|\d+) (medium|small|rolls?|slices?) \((\d+) g\)$/), w=a.match(/^(\d+) (g|ml)$/);
  if(m){units+=m[1]==='½'?.5:+m[1];grams+=+m[3];kind=/^(roll|slice)$/.test(m[2])?m[2]+'s':m[2]}
  else if(w){if(w[2]==='g')grams+=+w[1];else ml+=+w[1]}
  else return a; // "as much as you like"
 }
 const big=(n,small,large)=>n>=1000?`${(n/1000).toLocaleString('en-US',{maximumFractionDigits:2})} ${large}`:`${n} ${small}`;
 if(ml)return big(ml*weekDays,'ml','L');
 const weight=big(grams*weekDays,'g','kg');
 return units?`${Math.ceil(units*weekDays)} ${kind} (${weight})`:weight;
}
function shopping(){
 const list=new Map;
 for(const [name,amount] of dietMenus()[state.menu].meals.flatMap(m=>m.items.map(ingredient)))list.set(name,[...(list.get(name)||[]),amount]);
 const snack=state.snack<0?'1 a day, your choice':`${dietMenus()[0].snacks[state.snack]} × ${weekDays} days`;
 return [...[...list].map(([name,amounts])=>[name,weekly(amounts)]),['Snack',snack]];
}
function renderList(){
 [...$('listChips').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.menu)));
 $('listTitle').textContent=`Menu ${pad(state.menu+1)} · ${fmt(bandFor(state.cal))} calories · 7 days`;
 $('listItems').innerHTML=shopping().map(([n,q])=>`<li><span>${n}</span><b>${q}</b></li>`).join('');
}
function renderFood(){
 const on=hasDiet();
 $('dieta').hidden=$('dietaLevar').hidden=!on;
 $('dietWhy').hidden=!on;
 if(!on)return;
 const band=bandFor(state.cal), all=dietMenus();
 $('dietTitle').textContent=`Your 6 menus at ${fmt(band)} calories`;
 $('dietText').innerHTML=`Your target is <b>${fmt(state.cal)} calories a day</b>, and this is the closest calorie level. Pick any of the six. They all follow the same level, so you can repeat one or switch it up every day.`;
 $('menus').innerHTML=all.map((m,i)=>`<li><button type="button" data-menu="${i}"><span class="n">${pad(i+1)}</span>${m.meals.map((x,j)=>`<span class="row"><small>${mealNames[j]}</small><b>${x.title}</b></span>`).join('')}<span class="more">See portions</span></button></li>`).join('');
 $('snacks').innerHTML=all[0].snacks.map((s,i)=>`<label><input type="radio" name="snack" value="${i}" ${i===state.snack?'checked':''}>${s}</label>`).join('');
 $('listChips').innerHTML=all.map((_,i)=>`<button type="button" data-list="${i}">Menu ${pad(i+1)}</button>`).join('');
 $('dietWhy').innerHTML=`Your body burns about ${fmt(state.daily)} calories a day. At a target of ${fmt(state.cal)}, that leaves a gap of <b>${fmt(state.daily-state.cal)} calories a day</b> for your body to pull from its own reserves.`;
 $('pdfText').textContent=`All 6 menus at ${fmt(band)} calories in one file, to keep on your phone or print. The PDF is in Portuguese.`;
 $('ownPdf').href=dietFile(band);
 $('otherPdfs').innerHTML=bands.filter(b=>b!==band).map(b=>`<li><a href="${dietFile(b)}" target="_blank" rel="noopener">${fmt(b)} calories ↗</a></li>`).join('');
 renderList();
}
function openMenu(i){
 const m=dietMenus()[i];
 $('menuTitle').textContent=`Menu ${pad(i+1)} · ${fmt(bandFor(state.cal))} calories`;
 $('menuBody').innerHTML=m.meals.map((x,j)=>`<div class="meal"><small>${mealNames[j]}</small><h3>${x.title}</h3><ul>${x.items.map(ingredient).map(([n,q])=>`<li><span>${n}</span><b>${q}</b></li>`).join('')}</ul><p>${preparation[i][j]}</p></div>`).join('')+`<button type="button" class="btn" data-diet="${i}">Get the full meal plan as a PDF</button>`;
 $('menuDialog').showModal();
}

/* Treinos */
const hasTraining=()=>!!state.days;
const trainFile=id=>`assets/treino_${pad(id)}.pdf`;
function chooseRoutine(days,group,level){
 if(days===3)return 4;
 if(level===1)return 2;
 if(days===4)return [6,2,2,9,10,12,11,8,7,6][group];
 if(days===6)return 1;
 if(level===2)return 2;
 return [1,3,4,5,6].includes(group)?3:5;
}
const myRoutine=()=>chooseRoutine(state.days,state.group,state.level);
const splitList=id=>`<ol class="split">${routines[id][3].map(s=>`<li>${s}</li>`).join('')}</ol>`;
function renderTraining(){
 const on=hasTraining();
 $('treinoPronto').hidden=$('fichasBox').hidden=$('trainWhy').hidden=!on;
 if(!on)return;
 const id=myRoutine(), [name,freq,time,,why]=routines[id];
 const note=freq!==state.days?'For your experience level, this plan uses fewer days. Don’t repeat sessions to fill the week.'
  :id<6&&state.group!==2?'It trains several muscle groups, including your focus.':'';
 $('suggested').innerHTML=`<div class="match"><div><h2>Your workout: ${name}</h2><p>Plan ${pad(id)}: ${freq} days a week, ${time} minutes per session. Focus: ${groups[state.group].toLowerCase()}. ${note}</p>
 <a class="btn compact" href="${trainFile(id)}" target="_blank" rel="noopener">Open the PDF (in Portuguese) ↗</a><button type="button" class="btn compact secondary" data-send="treino">Send on WhatsApp</button></div>${splitList(id)}</div>`;
 $('trainWhy').innerHTML=`<b>${name}:</b> ${why}`;
 library(0);
}
function library(filter){
 const mine=myRoutine();
 $('filters').innerHTML=[0,3,4,5,6].map(n=>`<button type="button" data-freq="${n}" aria-pressed="${n===filter}">${n?n+' days':'All'}</button>`).join('');
 const ids=routines.map((_,i)=>i).slice(1).filter(i=>!filter||routines[i][1]===filter).sort((a,b)=>(b===mine)-(a===mine)||a-b);
 $('library').innerHTML=ids.map(id=>{const [name,freq,time]=routines[id];return `<article ${id===mine?'class="mine"':''}><small>${id===mine?'Your workout · ':''}Plan ${pad(id)}</small><h3>${name}</h3><p>${freq} days a week · ${time} min</p>${splitList(id)}<a href="${trainFile(id)}" target="_blank" rel="noopener">Open PDF ↗</a></article>`}).join('');
}

/* Meu plano */
function renderPlan(){
 const diet=hasDiet(), train=hasTraining(), id=train&&myRoutine();
 const dietCard=diet?`<h3>Nutrition</h3><p class="big">${fmt(state.cal)} calories</p><p>a day, with menus at the ${fmt(bandFor(state.cal))}-calorie level</p><ul class="mini">${dietMenus().map((m,i)=>`<li><b>${pad(i+1)}</b>${m.meals[0].title}, ${m.meals[1].title}</li>`).join('')}</ul><div class="actions"><a class="btn compact" href="#cardapios">See my meals</a><a class="btn compact secondary" href="${dietFile(bandFor(state.cal))}" download>PDF (in Portuguese)</a></div>`
  :state.cal?`<h3>Nutrition</h3><p>Your target is ${fmt(state.cal)} calories, which is above our highest level of ${fmt(topBand)}. A dietitian can build a plan just for you.</p>`
  :`<h3>You don’t have a meal plan yet</h3><p>Enter your details and get 6 daily menus that match your calorie target.</p><div class="actions"><a class="btn compact" href="#descobrir">Get My Challenge Meals</a></div>`;
 const trainCard=train?`<h3>Training</h3><p class="big">${routines[id][1]} days</p><p>a week, with plan ${pad(id)}: ${routines[id][0]}</p>${splitList(id)}<div class="actions"><a class="btn compact" href="#meu-treino">See my workout</a><a class="btn compact secondary" href="${trainFile(id)}" download>PDF (in Portuguese)</a></div>`
  :`<h3>You don’t have a workout yet</h3><p>Answer three questions and get a plan that fits your week.</p><div class="actions"><a class="btn compact" href="#encontrar">Find My Workout</a></div>`;
 $('summary').innerHTML=`<article>${dietCard}</article><article>${trainCard}</article>`;
 $('enviar').hidden=!diet&&!train;
}

function initPortal(){
 $('guide').innerHTML=guides.map(([q,a])=>`<details name="duvidas"><summary>${q}</summary><p>${a}</p></details>`).join('');
 groups.forEach((g,i)=>$('focus').add(new Option(g,i)));
 $('days').innerHTML=[3,4,5,6].map(n=>`<label class="choice"><input type="radio" name="days" value="${n}" required>${n} days</label>`).join('');
 $('menus').onclick=e=>{const b=e.target.closest('[data-menu]');if(b)openMenu(+b.dataset.menu)};
 $('snacks').onchange=e=>{state.snack=+e.target.value;save();renderList()};
 $('listChips').onclick=e=>{const b=e.target.closest('[data-list]');if(b){state.menu=+b.dataset.list;save();renderList()}};
 $('menuBody').onclick=e=>{
  const b=e.target.closest('[data-diet]');
  if(!b)return;
  state.menu=+b.dataset.diet;save();renderList();
  $('menuDialog').close();openSend('dieta');
 };
 $('filters').onclick=e=>{const b=e.target.closest('[data-freq]');if(b){library(+b.dataset.freq);$('filters').querySelector('[aria-pressed=true]').focus()}};
 $('training').onsubmit=e=>{
  e.preventDefault();
  if(state.minor){$('encontrar').querySelector('.gate-note').textContent=minorText;return}
  Object.assign(state,{days:+$('training').elements.days.value,group:+$('focus').value,level:$('level').selectedIndex});
  save();renderAll();go('#meu-treino');
 };
}
