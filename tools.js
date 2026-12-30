'use strict';
// Valores por 100 g, da Tabela Brasileira de Composição de Alimentos (TACO, NEPA/Unicamp).
// nome, kcal, proteína, carboidrato, grupo
const foods=[
 ['White rice, cooked',128,2.5,28.1,'c'],['Brown rice, cooked',124,2.6,25.8,'c'],['White potato, boiled',52,1.2,11.9,'c'],['Sweet potato, boiled',77,.6,18.4,'c'],
 ['Cassava, boiled',125,.6,30.1,'c'],['Cornmeal couscous, cooked',113,2.2,25.3,'c'],['French bread roll',300,8,58.6,'c'],['Rolled oats, dry',394,13.9,66.6,'c'],['Banana',98,1.3,26,'c'],
 ['Chicken breast, grilled',159,32,0,'p'],['Lean beef, grilled',219,35.9,0,'p'],['Pork loin, roasted',210,35.7,0,'p'],['Hake, baked',122,26.6,0,'p'],['Tuna in oil, canned',166,26.2,0,'p'],['Boiled egg',146,13.3,.6,'p']
];
const one=n=>n.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1});
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
// Os campos usam medidas americanas; conv leva cada valor para a unidade métrica das fórmulas.
const LB=.45359237, IN=2.54;
const kcalField={id:'kcal',label:'Calories per day',unit:'cal',value:2200,min:1100,max:6000};
const kgField={id:'kg',label:'Weight',unit:'lb',value:165,min:77,max:550,step:.1,conv:LB};
const heightField={id:'h',label:'Height',unit:'in',value:69,min:47,max:90,step:.5,conv:IN};
const sexField={id:'sexo',label:'Sex',options:[['m','Male'],['f','Female']]};
const macros=(kcal,kg,p,g)=>{const prot=kg*p,fat=kg*g;return {prot,fat,carb:(kcal-prot*4-fat*9)/4}};
const tooLow=['Those calories don’t cover that much protein and fat. Raise the calories or lower the amounts per pound.'];
const tools=[
 {id:'flexivel',icon:'\uf2e7',title:'Easy Flexible Dieting',text:'Splits your calories into protein, carbs, and fat.',fields:[kcalField,kgField],
  run(v){const m=macros(v.kcal,v.kg,2,.8);return m.carb<0?tooLow:[['Protein',fmt(m.prot)+' g'],['Carbs',fmt(m.carb)+' g'],['Fat',fmt(m.fat)+' g']]},note:'Uses about 0.9 g of protein and 0.36 g of fat per pound of body weight. The rest goes to carbs.'},
 {id:'avancada',icon:'\uf1de',title:'Advanced Macros',text:'You set your macros per pound and the number of meals.',fields:[kcalField,kgField,{id:'p',label:'Protein',unit:'g/lb',value:.8,min:.35,max:1.4,step:.05,conv:1/LB},{id:'g',label:'Fat',unit:'g/lb',value:.4,min:.2,max:.9,step:.05,conv:1/LB},{id:'n',label:'Meals per day',unit:'',value:4,min:1,max:8}],
  run(v){const m=macros(v.kcal,v.kg,v.p,v.g),row=(name,x)=>[name,`${fmt(x)} g · ${fmt(x/v.n)} g per meal`];return m.carb<0?tooLow:[row('Protein',m.prot),row('Carbs',m.carb),row('Fat',m.fat)]},note:'Protein and carbs have 4 calories per gram. Fat has 9.'},
 {id:'substituicao',icon:'\uf362',title:'Food Swaps',text:'Finds the equivalent portion within the same food group.',fields:[{id:'de',label:'Swap',options:foods.map((f,i)=>[i,f[0]])},{id:'q',label:'Amount',unit:'g',value:100,min:1,max:2000},{id:'para',label:'For',options:foods.map((f,i)=>[i,f[0]]),value:2}],
  sync(get){const group=foods[get('de').value][4],to=get('para');[...to.options].forEach(o=>o.hidden=o.disabled=foods[o.value][4]!==group);if(to.selectedOptions[0].disabled)to.value=[...to.options].find(o=>!o.disabled&&o.value!==get('de').value).value},
  run(v){const a=foods[v.de],b=foods[v.para],k=a[4]==='c'?3:2,q=v.q*a[k]/b[k];return [['Equivalent portion',`${fmt(q)} g`],[k===3?'Matched carbs':'Matched protein',one(v.q*a[k]/100)+' g'],['Calories',`${fmt(v.q*a[1]/100)} → ${fmt(q*b[1]/100)}`]]},note:'Values from the Brazilian Food Composition Table (TACO). It matches one nutrient, not the whole meal.'},
 {id:'whey',icon:'\uf02b',title:'Whey Protein Value',text:'Compares products by the price of the protein, not the tub.',fields:[{id:'preco',label:'Price',unit:'$',value:40,min:1,max:5000,step:.01},{id:'pote',label:'Tub weight',unit:'lb',value:2,min:.1,max:22,step:.01,conv:LB*1000},{id:'dose',label:'Serving size',unit:'g',value:30,min:5,max:200,step:.1},{id:'prot',label:'Protein per serving',unit:'g',value:24,min:1,max:200,step:.1}],
  run(v){if(v.prot>v.dose)return ['Protein can’t be higher than the serving size.'];return [['100 g of protein',money(v.preco/(v.pote*v.prot/v.dose)*100)],['Cost per serving',money(v.preco*v.dose/v.pote)],['Protein content',one(v.prot/v.dose*100)+'%']]},note:'Use the numbers on the Nutrition Facts label.'},
 {id:'ciclo',icon:'\uf021',title:'Carb Cycling',text:'Alternates high and low days without changing your weekly average.',fields:[kcalField,kgField,{id:'altos',label:'High days per week',unit:'',value:2,min:1,max:4},{id:'var',label:'High-day increase',unit:'%',value:25,min:5,max:50}],
  run(v){const m=macros(v.kcal,v.kg,2,.8);if(m.carb<0)return tooLow;const high=m.carb*(1+v.var/100),low=(7*m.carb-v.altos*high)/(7-v.altos);return [[`${v.altos} high ${v.altos===1?'day':'days'}`,`${fmt(high)} g · ${fmt(v.kcal+(high-m.carb)*4)} cal`],[`${7-v.altos} low days`,`${fmt(low)} g · ${fmt(v.kcal+(low-m.carb)*4)} cal`],['Weekly average',`${fmt(m.carb)} g · ${fmt(v.kcal)} cal`]]},note:'Protein (about 0.9 g/lb) and fat (about 0.36 g/lb) stay the same every day.'},
 {id:'gordura',icon:'\uf295',title:'Body Fat Percentage',text:'An estimate based on tape measurements.',fields:[sexField,heightField,{id:'pescoco',label:'Neck',unit:'in',value:15,min:8,max:27,step:.1,conv:IN},{id:'cintura',label:'Waist',unit:'in',value:33.5,min:16,max:79,step:.1,conv:IN},{id:'quadril',label:'Hips',unit:'in',value:39,min:20,max:87,step:.1,conv:IN}],
  sync(get){const off=get('sexo').value==='m';get('quadril').disabled=off;get('quadril').closest('label').hidden=off},
  run(v){const f=v.sexo==='f',d=v.cintura+(f?v.quadril:0)-v.pescoco;if(d<=0)return ['Check your measurements: your waist should be larger than your neck.'];
   const x=f?1.29579-.35004*Math.log10(d)+.221*Math.log10(v.h):1.0324-.19077*Math.log10(d)+.15456*Math.log10(v.h),bf=495/x-450;
   return bf<3||bf>60?['That result is outside the range of this method. Check your measurements.']:[['Body fat',one(bf)+'%'],['Fat-free mass',one(100-bf)+'%']]},note:'U.S. Navy method. Men measure the waist at the navel. Women measure at the narrowest point. This is an estimate, not a medical test.'},
 {id:'potencial',icon:'\uf091',title:'Genetic Potential',text:'Compares your lean mass with a well-known benchmark.',fields:[sexField,kgField,heightField,{id:'bf',label:'Body fat',unit:'%',value:15,min:4,max:50,step:.1}],
  run(v){const m=v.h/100,lean=v.kg*(1-v.bf/100),out=[['Current lean mass',one(lean/LB)+' lb'],['FFMI',one(lean/m**2)]];if(v.sexo==='m')out.push(['Lean mass at an FFMI of 25',one(25*m**2/LB)+' lb']);return out},note:'The FFMI of 25 comes from a study of men (Kouri et al., 1995). It’s a benchmark, not a limit. There is no well-established equivalent for women.'}
];
// Uma calculadora aberta por vez.
function openTool(id){
 for(const t of tools){
  const card='calc-'+t.id, on=card===id;
  $(card).hidden=!on;
  $('toolGrid').querySelector(`[aria-controls=${card}]`).setAttribute('aria-expanded',String(on));
 }
}
function setupTools(){
 $('toolGrid').innerHTML=tools.map(t=>`<button type="button" aria-expanded="false" aria-controls="calc-${t.id}"><i aria-hidden="true">${t.icon}</i>${t.title}</button>`).join('');
 $('toolGrid').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const id=button.getAttribute('aria-controls'), close=button.getAttribute('aria-expanded')==='true';
  openTool(close?'':id);
  if(!close)$(id).scrollIntoView({block:'nearest'});
 };
 $('tools').innerHTML=tools.map(t=>`<article class="tool" id="calc-${t.id}" tabindex="-1" hidden><h3>${t.title}</h3><p>${t.text}</p><form novalidate>${t.fields.map(f=>{const id=`${t.id}-${f.id}`;return `<label for="${id}">${f.label}${f.options
   ?`<select id="${id}" name="${f.id}">${f.options.map(([v,n])=>`<option value="${v}" ${String(f.value)===String(v)?'selected':''}>${n}</option>`).join('')}</select>`
   :`<span class="field"><input id="${id}" name="${f.id}" type="number" inputmode="decimal" required value="${f.value}" min="${f.min}" max="${f.max}" step="${f.step||1}"><span>${f.unit}</span></span>`}</label>`}).join('')}</form><dl class="tool-out" role="status"></dl><p class="fine">${t.note}</p></article>`).join('');
 for(const t of tools){
  const card=$('calc-'+t.id),form=card.querySelector('form'),out=card.querySelector('dl'),get=n=>form.elements[n];
  const update=()=>{
   t.sync?.(get);
   const wrong=t.fields.find(f=>!f.options&&!get(f.id).disabled&&!get(f.id).validity.valid);
   form.querySelectorAll('input').forEach(i=>i.setAttribute('aria-invalid',String(!i.disabled&&!i.validity.valid)));
   const result=wrong?[`Check the ${wrong.label.toLowerCase()} field: enter a value from ${wrong.min.toLocaleString('en-US')} to ${wrong.max.toLocaleString('en-US')}${wrong.unit&&' '+wrong.unit}.`]
    :t.run(Object.fromEntries(t.fields.map(f=>[f.id,f.id==='sexo'?get(f.id).value:Number(get(f.id).value)*(f.conv||1)])));
   out.innerHTML=typeof result[0]==='string'?`<div class="tool-error">${result[0]}</div>`:result.map(([n,x])=>`<div><dt>${n}</dt><dd>${x}</dd></div>`).join('');
  };
  form.oninput=update;form.onsubmit=e=>e.preventDefault();update();
 }
}
