/* ---------- TABS ---------- */
const tabs=document.querySelectorAll('.tab');
const panels=document.querySelectorAll('.panel');
tabs.forEach(t=>t.addEventListener('click',()=>{
  tabs.forEach(x=>x.classList.remove('active'));
  panels.forEach(p=>p.classList.remove('show'));
  t.classList.add('active');
  document.getElementById(t.dataset.panel).classList.add('show');
  if(t.dataset.panel==='quiz') startQuiz();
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
let qList,qPos,score,streak,bestStreak;
function startQuiz(){
  qList=shuffle(buildDeck()).slice(0,200);
  qPos=0;score=0;streak=0;bestStreak=0;
  renderQuestion();
}
function renderQuestion(){
  if(qPos>=qList.length){renderResult();return;}
  const [a,b]=qList[qPos];
  const correct=a*b;
  const opts=makeOptions(correct);
  quizArea.innerHTML=`
    <div class="scorebar">
      <span>Q <b>${qPos+1}</b>/${qList.length}</span>
      <span>Score <b>${score}</b></span>
      <span>Streak <b>${streak}🔥</b></span>
    </div>
    <div class="qbox">
      <div class="prompt">${a} × ${b}</div>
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
