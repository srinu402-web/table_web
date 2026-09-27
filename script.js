/* ---------- TABS ---------- */
const tabs=document.querySelectorAll('.tab');
const panels=document.querySelectorAll('.panel');
tabs.forEach(t=>t.addEventListener('click',()=>{
  tabs.forEach(x=>x.classList.remove('active'));
  panels.forEach(p=>p.classList.remove('show'));
  t.classList.add('active');
  document.getElementById(t.dataset.panel).classList.add('show');
  if(t.dataset.panel==='quiz') startQuiz();
  if(t.dataset.panel==='typeit') startTypeIt();
  if(t.dataset.panel==='fill') startFill();
}));

/* ---------- LEARN ---------- */
const picker=document.getElementById('picker');
const rows=document.getElementById('rows');
let currentTable=7;
for(let n=1;n<=20;n++){
  const b=document.createElement('button');
  b.className='chip'+(n===7?' sel':'');
  b.textContent=n;
  b.onclick=()=>{currentTable=n;
    document.querySelectorAll('.chip').forEach(c=>c.classList.remove('sel'));
    b.classList.add('sel');renderRows();};
  picker.appendChild(b);
}
let randomMode=false;
const randToggle=document.getElementById('randToggle');
randToggle.onclick=()=>{
  randomMode=!randomMode;
  randToggle.textContent=randomMode?'🎲 Random order: ON':'🎲 Random order: OFF';
  randToggle.classList.toggle('active-rand',randomMode);
  renderRows();
};
function renderRows(){
  rows.innerHTML='';
  let order=Array.from({length:20},(_,k)=>k+1);
  if(randomMode) order=shuffle(order);
  order.forEach((i,idx)=>{
    const r=document.createElement('div');
    r.className='row';r.style.animationDelay=(idx*.03)+'s';
    r.innerHTML=`<span class="eq">${currentTable} × ${i}</span><span class="ans">${currentTable*i}</span>`;
    rows.appendChild(r);
  });
}
renderRows();

/* ---------- FLASHCARDS ---------- */
function buildDeck(){
  let d=[];
  for(let a=1;a<=20;a++)for(let b=1;b<=20;b++)d.push([a,b]);
  return d;
}
let deck=shuffle(buildDeck()).slice(0,12);
let cardIdx=0;
const card=document.getElementById('card');
const cardQ=document.getElementById('cardQ');
const cardA=document.getElementById('cardA');
const cardProg=document.getElementById('cardProg');
function showCard(){
  card.classList.remove('flipped');
  const [a,b]=deck[cardIdx];
  cardQ.textContent=`${a} × ${b}`;
  cardA.textContent=a*b;
  cardProg.textContent=`Card ${cardIdx+1} of ${deck.length}`;
}
card.onclick=()=>card.classList.toggle('flipped');
document.getElementById('nextCard').onclick=()=>{cardIdx=(cardIdx+1)%deck.length;showCard();};
document.getElementById('prevCard').onclick=()=>{cardIdx=(cardIdx-1+deck.length)%deck.length;showCard();};
document.getElementById('shuffleCard').onclick=()=>{deck=shuffle(buildDeck()).slice(0,12);cardIdx=0;showCard();};
showCard();

/* ---------- QUIZ ---------- */
const quizArea=document.getElementById('quizArea');
const quizTablePicker=document.getElementById('quizTablePicker');
let qList,qPos,score,streak,bestStreak;
let quizMode='mixed';
let quizTable=11;

/* Build the 11–20 table-picker chips (used by the "Table Wise" mode) */
for(let n=11;n<=20;n++){
  const b=document.createElement('button');
  b.className='chip'+(n===11?' sel':'');
  b.textContent=n;
  b.onclick=()=>{
    quizTable=n;
    document.querySelectorAll('#quizTablePicker .chip').forEach(c=>c.classList.remove('sel'));
    b.classList.add('sel');
    startQuiz();
  };
  quizTablePicker.appendChild(b);
}

/* 'mixed'     -> random a×b with both 1–20
   'hi'        -> tables 11–20 times a random 1–10 (all 100 combos, random order)
   'tablewise' -> pick one table (11–20) and quiz just that table × 1–10, shuffled
   'overall'   -> all tables 11–20 times 1–10 combined together, shuffled (100 questions) */
function buildQuizDeck(){
  if(quizMode==='hi'){
    let d=[];
    for(let a=11;a<=20;a++)for(let b=1;b<=10;b++)d.push({prompt:`${a} × ${b}`,correct:a*b});
    return shuffle(d);
  }
  if(quizMode==='tablewise'){
    let d=[];
    for(let b=1;b<=10;b++)d.push({prompt:`${quizTable} × ${b}`,correct:quizTable*b});
    return shuffle(d);
  }
  if(quizMode==='overall'){
    let d=[];
    for(let a=11;a<=20;a++)for(let b=1;b<=10;b++)d.push({prompt:`${a} × ${b}`,correct:a*b});
    return shuffle(d);
  }
  let d=[];
  for(let a=1;a<=20;a++)for(let b=1;b<=20;b++)d.push({prompt:`${a} × ${b}`,correct:a*b});
  return shuffle(d).slice(0,200);
}
document.querySelectorAll('#quizModes .mode').forEach(m=>m.onclick=()=>{
  quizMode=m.dataset.mode;
  document.querySelectorAll('#quizModes .mode').forEach(x=>x.classList.toggle('sel',x===m));
  quizTablePicker.style.display=quizMode==='tablewise'?'flex':'none';
  startQuiz();
});
function startQuiz(){
  qList=buildQuizDeck();
  qPos=0;score=0;streak=0;bestStreak=0;
  renderQuestion();
}
function renderQuestion(){
  if(qPos>=qList.length){renderResult();return;}
  const q=qList[qPos];
  const correct=q.correct;
  const opts=makeOptions(correct);
  quizArea.innerHTML=`
    <div class="scorebar">
      <span>Q <b>${qPos+1}</b>/${qList.length}</span>
      <span>Score <b>${score}</b></span>
      <span>Streak <b>${streak}🔥</b></span>
    </div>
    <div class="qbox">
      <div class="prompt">${q.prompt}</div>
      <div class="meta">Choose the answer</div>
    </div>
    <div class="opts" id="opts"></div>`;
  const box=document.getElementById('opts');
  opts.forEach(o=>{
    const btn=document.createElement('button');
    btn.className='opt';btn.textContent=o;
    btn.onclick=()=>answer(btn,o,correct,box);
    box.appendChild(btn);
  });
}
function answer(btn,chosen,correct,box){
  box.classList.add('locked');
  if(chosen===correct){
    btn.classList.add('right');score++;streak++;bestStreak=Math.max(bestStreak,streak);
  }else{
    btn.classList.add('wrong');streak=0;
    [...box.children].find(c=>+c.textContent===correct)?.classList.add('right');
  }
  setTimeout(()=>{qPos++;renderQuestion();},900);
}
function renderResult(){
  const pct=Math.round(score/qList.length*100);
  let msg=pct===100?'Flawless!':pct>=80?'Sharp work':pct>=50?'Getting there':'Keep practicing';
  quizArea.innerHTML=`
    <div class="result">
      <div class="big">${score}/${qList.length}</div>
      <div class="label">${msg} · ${pct}%</div>
      <div class="streak">Best streak: ${bestStreak} 🔥</div>
      <div style="margin-top:28px"><button class="btn" id="again">Play again</button></div>
    </div>`;
  document.getElementById('again').onclick=startQuiz;
}
function makeOptions(correct){
  const s=new Set([correct]);
  while(s.size<4){
    const d=correct+(Math.floor(Math.random()*9)-4)+(Math.random()<.3?Math.floor(Math.random()*12):0);
    if(d>0&&d!==correct)s.add(d);
  }
  return shuffle([...s]);
}

/* ---------- UTIL ---------- */
function shuffle(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}

/* ---------- TYPE IT QUIZ ---------- */
const typeItArea=document.getElementById('typeItArea');
let tiList,tiPos,tiScore,tiStreak,tiBest;
function buildTypeItDeck(){
  let d=[];
  for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)d.push([a,b]);
  return shuffle(d);
}
function startTypeIt(){
  tiList=buildTypeItDeck();
  tiPos=0;tiScore=0;tiStreak=0;tiBest=0;
  renderTypeItQ();
}
function renderTypeItQ(){
  if(tiPos>=tiList.length){renderTypeItResult();return;}
  const[a,b]=tiList[tiPos];
  typeItArea.innerHTML=`
    <div class="scorebar">
      <span>Q <b>${tiPos+1}</b>/${tiList.length}</span>
      <span>Score <b>${tiScore}</b></span>
      <span>Streak <b>${tiStreak}🔥</b></span>
    </div>
    <div class="qbox">
      <div class="prompt">${a} × ${b} = ?</div>
      <div class="meta">Type your answer</div>
    </div>
    <div class="type-input-wrap">
      <input class="type-input" id="typeAns" type="number" min="1" max="1000" placeholder="?" autocomplete="off" autofocus>
      <button class="btn" id="typeSubmit">Check ›</button>
    </div>
    <div class="type-feedback" id="typeFeedback"></div>`;
  const inp=document.getElementById('typeAns');
  const sub=document.getElementById('typeSubmit');
  inp.focus();
  function submit(){
    const val=parseInt(inp.value.trim(),10);
    if(isNaN(val))return;
    const correct=a*b;
    const fb=document.getElementById('typeFeedback');
    if(val===correct){
      tiScore++;tiStreak++;tiBest=Math.max(tiBest,tiStreak);
      inp.classList.add('ti-right');
      fb.innerHTML=`<span class="ti-ok">✓ Correct!</span>`;
    }else{
      tiStreak=0;
      inp.classList.add('ti-wrong');
      fb.innerHTML=`<span class="ti-bad">✗ Answer is <b>${correct}</b></span>`;
    }
    inp.disabled=true;sub.disabled=true;
    setTimeout(()=>{tiPos++;renderTypeItQ();},900);
  }
  sub.onclick=submit;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});
}
function renderTypeItResult(){
  const pct=Math.round(tiScore/tiList.length*100);
  let msg=pct===100?'Flawless!':pct>=80?'Sharp work':pct>=50?'Getting there':'Keep practicing';
  typeItArea.innerHTML=`
    <div class="result">
      <div class="big">${tiScore}/${tiList.length}</div>
      <div class="label">${msg} · ${pct}%</div>
      <div class="streak">Best streak: ${tiBest} 🔥</div>
      <div style="margin-top:28px"><button class="btn" id="tiAgain">Play again</button></div>
    </div>`;
  document.getElementById('tiAgain').onclick=startTypeIt;
}


/* ---------- SQUARES & CUBES ---------- */
const powGrid=document.getElementById('powGrid');
const POW_MAX={2:30,3:20};
let powExp=2;
function renderPowers(){
  powGrid.innerHTML='';
  for(let n=1;n<=POW_MAX[powExp];n++){
    const c=document.createElement('div');
    c.className='pow'+(powExp===3?' cube':'');
    c.style.animationDelay=(n*.02)+'s';
    const calc=Array(powExp).fill(n).join(' × ');
    c.innerHTML=`<span class="b">${n}<sup>${powExp}</sup></span><span class="v">${n**powExp}</span><span class="calc">${calc}</span>`;
    powGrid.appendChild(c);
  }
}
document.querySelectorAll('#powModes .mode').forEach(m=>m.onclick=()=>{
  powExp=+m.dataset.pow;
  document.querySelectorAll('#powModes .mode').forEach(x=>x.classList.toggle('sel',x===m));
  renderPowers();
});
renderPowers();

/* ---------- FILL IN THE BLANK ---------- */
const fillArea=document.getElementById('fillArea');
const FILL_LEN=15;
let fillKind='mix',fillList,fillPos,fillScore,fillStreak,fillBest;
const rnd=(lo,hi)=>Math.floor(Math.random()*(hi-lo+1))+lo;
const BLANK='<input class="blank-input" id="fillAns" type="number" min="1" max="10000" placeholder="?" autocomplete="off">';

/* Builds one question. A random slot of the equation is hidden:
   tables  : a × b = p      -> hide a, b or p   (a, b in 1–20)
   squares : n² = s         -> hide n or s      (n in 1–30)
   cubes   : n³ = c         -> hide n or c      (n in 1–20) */
function makeFillQ(kind){
  if(kind==='mix') kind=['tables','squares','cubes'][rnd(0,2)];
  let vals,slot,build;
  if(kind==='tables'){
    const a=rnd(1,20),b=rnd(1,20);
    vals=[a,b,a*b];slot=rnd(0,2);
    build=S=>[`<span class="num">${S(0)}</span>`,'<span class="op">×</span>',`<span class="num">${S(1)}</span>`,'<span class="op">=</span>',`<span class="num">${S(2)}</span>`];
  }else{
    const exp=kind==='squares'?2:3;
    const n=kind==='squares'?rnd(1,30):rnd(1,20);
    vals=[n,n**exp];slot=rnd(0,1);
    build=S=>[`<span class="num">${S(0)}<sup>${exp}</sup></span>`,'<span class="op">=</span>',`<span class="num">${S(1)}</span>`];
  }
  return {answer:vals[slot],html:build(i=>i===slot?BLANK:vals[i]).join('')};
}
document.querySelectorAll('#fillModes .mode').forEach(m=>m.onclick=()=>{
  fillKind=m.dataset.kind;
  document.querySelectorAll('#fillModes .mode').forEach(x=>x.classList.toggle('sel',x===m));
  startFill();
});
function startFill(){
  fillList=Array.from({length:FILL_LEN},()=>makeFillQ(fillKind));
  fillPos=0;fillScore=0;fillStreak=0;fillBest=0;
  renderFillQ();
}
function renderFillQ(){
  if(fillPos>=fillList.length){renderFillResult();return;}
  const q=fillList[fillPos];
  fillArea.innerHTML=`
    <div class="scorebar">
      <span>Q <b>${fillPos+1}</b>/${fillList.length}</span>
      <span>Score <b>${fillScore}</b></span>
      <span>Streak <b>${fillStreak}🔥</b></span>
    </div>
    <div class="qbox">
      <div class="fill-eq">${q.html}</div>
      <div class="meta">Fill in the blank</div>
    </div>
    <div class="type-input-wrap"><button class="btn" id="fillSubmit">Check ›</button></div>
    <div class="type-feedback" id="fillFeedback"></div>`;
  const inp=document.getElementById('fillAns');
  const sub=document.getElementById('fillSubmit');
  inp.focus();
  function submit(){
    const val=parseInt(inp.value.trim(),10);
    if(isNaN(val))return;
    const fb=document.getElementById('fillFeedback');
    if(val===q.answer){
      fillScore++;fillStreak++;fillBest=Math.max(fillBest,fillStreak);
      inp.classList.add('ti-right');
      fb.innerHTML=`<span class="ti-ok">✓ Correct!</span>`;
    }else{
      fillStreak=0;
      inp.classList.add('ti-wrong');
      fb.innerHTML=`<span class="ti-bad">✗ The blank is <b>${q.answer}</b></span>`;
    }
    inp.disabled=true;sub.disabled=true;
    setTimeout(()=>{fillPos++;renderFillQ();},1000);
  }
  sub.onclick=submit;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')submit();});
}
function renderFillResult(){
  const pct=Math.round(fillScore/fillList.length*100);
  let msg=pct===100?'Flawless!':pct>=80?'Sharp work':pct>=50?'Getting there':'Keep practicing';
  fillArea.innerHTML=`
    <div class="result">
      <div class="big">${fillScore}/${fillList.length}</div>
      <div class="label">${msg} · ${pct}%</div>
      <div class="streak">Best streak: ${fillBest} 🔥</div>
      <div style="margin-top:28px"><button class="btn" id="fillAgain">Play again</button></div>
    </div>`;
  document.getElementById('fillAgain').onclick=startFill;
}
