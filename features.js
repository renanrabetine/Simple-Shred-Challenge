'use strict';
// Vídeos, mensagens de WhatsApp e PDF da lista.
const clips=[
 // nome, grupo, vídeo, termos de busca, observação sobre a variante
 ["Barbell Back Squat", "Legs", "zgk71dUUt0Y", "barbell squat", "Uses a free barbell. It doesn’t show the Smith machine or hack squat."],
 ["Barbell Bench Press", "Chest", "tFJ3GZTV5TE", "flat bench", "Short animation. It doesn’t show the dumbbell version."],
 ["Incline Dumbbell Press", "Chest", "8rtiqrfs9yI", "bench"],
 ["Dumbbell Fly", "Chest", "L_tzzkGTMVM", "flye"],
 ["Lat Pulldown", "Back", "ilwNCir3aCQ", "pull-down cable", "Pulled down in front of the body. If your plan calls for a neutral grip, check the attachment with your trainer."],
 ["Barbell Bent-Over Row", "Back", "6lvGb4mSjKg", "overhand", "Straight bar, overhand grip (palms facing down)."],
 ["Seated Cable Row", "Back", "zNPcKFqLFd4", "neutral v-bar", "Seated, with a V-bar and a neutral grip."],
 ["Pull-Up", "Back", "CQOqIa1oW3Q", "pullup chin-up", "Short animation, unassisted."],
 ["Deadlift", "Legs", "ASO89bLkLqU", "barbell"],
 ["Barbell Stiff-Leg Deadlift", "Legs", "YPI6TBiV-9U", "romanian hamstrings", "It doesn’t show the dumbbell version."],
 ["Leg Press", "Legs", "5sQ0HrXwrjU", "quads"],
 ["Leg Extension", "Legs", "_MMk7gbuSDA", "quads"],
 ["Lying Leg Curl", "Legs", "2-ULaRrQa7c", "hamstrings"],
 ["Bodyweight Glute Bridge", "Legs", "T2i-N2kkz3E", "hip glutes floor", "On the floor, with both legs. This isn’t the barbell hip thrust or the single-leg version."],
 ["Bulgarian Split Squat", "Legs", "IGf9fR4Y7Iw", "lunge"],
 ["Dumbbell Shoulder Press", "Shoulders", "iYLzUgSvlPg", "overhead press"],
 ["Dumbbell Lateral Raise", "Shoulders", "rkVV5U7Q4r8", "side raise"],
 ["Lateral and Front Raise", "Shoulders", "3ytWWwhn6uU", ""],
 ["Cable Face Pull and Reverse Fly", "Shoulders", "752CtwjnGm4", "facepull rear delt"],
 ["Dumbbell Curl", "Arms", "BZJZTi6WvlU", "biceps"],
 ["Hammer Curl", "Arms", "RejYUX31uVo", "biceps"],
 ["Triceps Rope Pushdown", "Arms", "0C6tpFgUKC4", "cable"],
 ["Dumbbell Skull Crusher", "Arms", "xBI00OwuL3M", "triceps", "Uses one dumbbell. It doesn’t show the EZ bar."],
 ["Seated Overhead Triceps Extension", "Arms", "osZmauwdWqk", "french press"],
 ["Front Plank", "Core", "YBOXaSVswP0", "abs"]
];
const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
let allVideos=false;
function showVideos(){
 const search=normalize($('exerciseSearch').value).trim().split(/\s+/), group=$('exerciseGroup').value;
 const matches=clips.map((v,i)=>[v,i]).filter(([[name,g,,tags]])=>(!group||group===g)&&search.every(t=>normalize(`${name} ${tags}`).includes(t)));
 const query=$('exerciseSearch').value.trim(), cut=!allVideos&&!group&&!query;
 const shown=cut?matches.slice(0,8):matches;
 $('moreVideos').hidden=!cut;
 $('videoCount').textContent=`${shown.length} of ${clips.length} videos`;
 $('videoCards').innerHTML=shown.length?shown.map(([[name,g,id,,note],i])=>`<article class="video-card"><button type="button" class="video-play" data-video="${i}" aria-label="Watch: ${name}"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" width="320" height="180" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"><i aria-hidden="true">&#xf04b;</i></button><small>${g}</small><h3>${name}</h3>${note?`<p class="variant-note">${note}</p>`:''}<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a></article>`).join(''):'<p>No videos found. Try another name or muscle group.</p>';
 $('videoSearchLink').hidden=!query;
 $('videoSearchLink').href=`https://www.youtube.com/results?search_query=${encodeURIComponent(query+' exercise form')}`;
}
function playVideo(i){
 const [name,,id]=clips[i];
 $('playerTitle').textContent=name;
 $('playerLink').href=`https://www.youtube.com/watch?v=${id}`;
 // O YouTube recusa a incorporação em páginas abertas direto do arquivo (erro 153).
 const local=!/^https?:$/.test(location.protocol);
 $('playerNote').textContent=local?'You opened the site straight from a file, and YouTube doesn’t allow videos to play inside the page that way. Use the button below to watch.':'If the video doesn’t load here, use the direct link.';
 if(!local){
  const frame=document.createElement('iframe');
  frame.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
  frame.title=name;frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';
  $('playerFrame').replaceChildren(frame);
 }
 $('player').showModal();
}
// Devolve o número no formato do wa.me, '' quando vazio ou null quando inválido.
function phoneNumber(raw){
 raw=raw.trim();
 if(!raw)return '';
 if(!/^\+?[\d\s().\-]+$/.test(raw))return null;
 const number=raw.replace(/\D/g,''), us=/^1?([2-9]\d{2}[2-9]\d{6})$/;
 if(!raw.startsWith('+')||number.startsWith('1'))return us.test(number)?'1'+number.match(us)[1]:null;
 return /^[2-9]\d{7,14}$/.test(number)?number:null;
}
// Endereço público do site ou '' quando o destinatário não conseguiria abrir.
function publicBase(address=location.href){
 const url=new URL(address), host=url.hostname;
 if(url.protocol!=='https:'||!host.includes('.')||/^[\d.]+$/.test(host)||host.startsWith('[')||/\.(local|localhost|test|internal|lan|home)$/.test(host))return '';
 return new URL('.',url.origin+url.pathname).href;
}

/* Mensagens. Tipos: lista, dieta, treino e plano (dieta + treino). */
function trainLines(base){
 const id=myRoutine(), [name,freq,time,split]=routines[id];
 return ['',`*WORKOUT PLAN ${pad(id)}: ${name}*`,`${freq} days a week · ${time} min per session`,...split.map((s,i)=>`${i+1}. ${s}`),...(base?[`Full plan (PDF in Portuguese): ${base+trainFile(id)}`]:[])];
}
function dietLines(base){
 const band=bandFor(state.cal);
 return ['',`*${fmt(band)}-CALORIE MEAL PLAN*`,`My target: ${fmt(state.cal)} calories a day`,'Pick one menu a day:',...dietMenus().map((m,i)=>`${i+1}. ${m.meals.map(x=>x.title).join(' / ')}`),'Plus 1 snack a day.',...(base?[`Full portions (PDF in Portuguese): ${base+dietFile(band)}`]:[])];
}
const listLines=()=>['',`*SHOPPING LIST · MENU ${pad(state.menu+1)}*`,`${fmt(bandFor(state.cal))} calories, amounts for one week (7 days)`,...shopping().map(([n,q])=>`• ${n}: ${q}`)];
function message(kind,base=publicBase()){
 const lines=['*THE SIMPLE SHRED CHALLENGE*'];
 if(kind==='lista')lines.push(...listLines());
 if((kind==='dieta'||kind==='plano')&&hasDiet())lines.push(...dietLines(base));
 if(kind==='dieta')lines.push(...listLines());
 if((kind==='treino'||kind==='plano')&&hasTraining())lines.push(...trainLines(base));
 lines.push('','For educational purposes only. Check with a dietitian and a certified trainer before you start.');
 return lines.join('\n');
}
// Arquivos que acompanham cada tipo de envio. A lista é gerada aqui; os outros estão em assets.
function filesFor(kind){
 const out=[];
 if((kind==='dieta'||kind==='plano')&&hasDiet())out.push({label:'dieta',path:dietFile(bandFor(state.cal))});
 if((kind==='treino'||kind==='plano')&&hasTraining())out.push({label:'treino',path:trainFile(myRoutine())});
 if(kind==='lista'||kind==='dieta')out.push({label:'lista de compras'});
 return out;
}
async function pdfFile({path}){
 if(!path)return new File([listPdf()],listName(),{type:'application/pdf'});
 const r=await fetch(path);
 if(!r.ok)throw Error(path);
 return new File([await r.blob()],path.split('/').pop(),{type:'application/pdf'});
}
// No celular, os PDFs vão como arquivo, com a mensagem, pela folha de compartilhamento do sistema.
const canSharePdf=()=>matchMedia('(pointer:coarse)').matches&&!!navigator.canShare?.({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]});
let sharing=0, sendKind='';
async function prepareShare(kind){
 const turn=++sharing, text=message(kind);
 $('sharePdf').hidden=true;
 if(!canSharePdf())return;
 try{
  const files=await Promise.all(filesFor(kind).map(pdfFile));
  if(turn!==sharing||!navigator.canShare({files,text}))return;
  $('sharePdf').hidden=false;
  $('sharePdfButton').onclick=()=>navigator.share({files,text}).catch(()=>{});
 }catch{ /* Sem o arquivo, a mensagem de texto continua disponível. */ }
}
// O link do WhatsApp só leva texto: fora do celular, os PDFs são baixados para anexar na conversa.
const fromDisk=()=>location.protocol==='file:';
function downloadFiles(kind){
 for(const {path} of filesFor(kind)){
  if(!path)downloadList();
  else if(!fromDisk()){const a=document.createElement('a');a.href=path;a.download='';a.click()}
 }
}
function openSend(kind){
 $('sendTitle').textContent={lista:'Get My List on WhatsApp',dieta:'Send My Meals on WhatsApp',treino:'Send My Workout on WhatsApp',plano:'Send My Plan on WhatsApp'}[kind];
 $('preview').value=message(kind);
 $('sendError').hidden=true;
 $('number').removeAttribute('aria-invalid');
 sendKind=kind;
 const saves=filesFor(kind).filter(x=>x.path).map(x=>`<a class="btn" href="${x.path}" download ${fromDisk()?'target="_blank" rel="noopener"':''}>Save Your ${x.label==='dieta'?'Meal Plan':'Workout'} PDF (in Portuguese)</a>`).join('');
 $('attachNote').innerHTML=saves+(fromDisk()&&saves?'Save the PDF and attach it to the chat.':'When you open WhatsApp, the PDF downloads too. Attach it to the chat.');
 prepareShare(kind);
 $('sendDialog').showModal();
}
function openWhats(){
 const number=phoneNumber($('number').value), valid=number!==null;
 $('sendError').hidden=valid;
 $('number').setAttribute('aria-invalid',String(!valid));
 if(!valid){$('sendError').textContent='Check the number: area code plus 7 digits, like (555) 234-5678. Outside the U.S., start with + and the country code.';$('number').focus();return}
 window.open(`https://wa.me/${number}?text=${encodeURIComponent($('preview').value)}`,'_blank','noopener,noreferrer');
 if($('sharePdf').hidden)downloadFiles(sendKind);
}

/* PDF da lista, escrito à mão: uma página A4 com a fonte Helvetica, que todo leitor já tem. */
function listPdf(){
 const text=s=>s.replace(/[\\()]/g,'\\$&').replace(/[–—]/g,'-').replace(/[^\x20-\xff]/g,'');
 const at=(x,y,size,font,s)=>`BT /${font} ${size} Tf ${x} ${y} Td (${text(s)}) Tj ET\n`;
 let y=770, body=at(56,y,22,'B','Shopping list')+at(56,y-=24,12,'R',`The Simple Shred Challenge · Menu ${pad(state.menu+1)} · ${fmt(bandFor(state.cal))} calories · amounts for 7 days`);
 y-=36;
 for(const [name,amount] of shopping()){
  const rows=amount.match(/.{1,36}(?:\s|$)/g); // quebra textos longos, como alguns lanches
  body+=`56 ${y-2} 11 11 re S\n`+at(78,y,12,'R',name)+rows.map((r,i)=>at(300,y-i*15,12,'B',r.trim())).join('');
  y-=(rows.length-1)*15;
  body+=`0.85 G 56 ${y-11} m 539 ${y-11} l S 0 G\n`;
  y-=30;
 }
 body+=at(56,y-10,9,'R','For educational purposes only. Check with a dietitian before you start.');
 const font=n=>`<</Type/Font/Subtype/Type1/BaseFont/${n}/Encoding/WinAnsiEncoding>>`;
 const objects=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</R 4 0 R/B 5 0 R>>>>/Contents 6 0 R>>',font('Helvetica'),font('Helvetica-Bold'),`<</Length ${body.length}>>stream\n${body}\nendstream`];
 let out='%PDF-1.4\n';
 const offsets=objects.map((o,i)=>{const at=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return at});
 const xref=out.length;
 out+=`xref\n0 7\n0000000000 65535 f \n${offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size 7/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
 return Uint8Array.from(out,c=>c.charCodeAt(0));
}
const listName=()=>`weekly-shopping-list-menu-${pad(state.menu+1)}.pdf`;
function downloadList(){
 const url=URL.createObjectURL(new Blob([listPdf()],{type:'application/pdf'})), a=document.createElement('a');
 a.href=url;a.download=listName();a.click();
 setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function initFeatures(){
 $('exerciseGroup').add(new Option('All groups',''));
 [...new Set(clips.map(v=>v[1]))].sort((a,b)=>a.localeCompare(b,'en-US')).forEach(g=>$('exerciseGroup').add(new Option(g,g)));
 $('exerciseSearch').oninput=$('exerciseGroup').onchange=showVideos;
 $('moreVideos').onclick=()=>{allVideos=true;showVideos();$('videoCards').querySelectorAll('.video-play')[8].focus({preventScroll:true})};
 $('videoCards').onclick=e=>{const b=e.target.closest('[data-video]');if(b)playVideo(b.dataset.video)};
 $('player').onclose=()=>$('playerFrame').replaceChildren();
 $('openWhats').onclick=openWhats;
 $('listPdf').onclick=downloadList;
 showVideos();
}
