
// ===== PARTICLES =====
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
function resizeCanvas(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;}
resizeCanvas();
window.addEventListener('resize',resizeCanvas);
for(let i=0;i<60;i++){particles.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:Math.random()*2+0.5,dx:(Math.random()-0.5)*0.3,dy:(Math.random()-0.5)*0.3,o:Math.random()*0.5+0.1});}
function drawParticles(){ctx.clearRect(0,0,canvas.width,canvas.height);particles.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(0,180,216,${p.o})`;ctx.fill();p.x+=p.dx;p.y+=p.dy;if(p.x<0||p.x>canvas.width)p.dx*=-1;if(p.y<0||p.y>canvas.height)p.dy*=-1;});requestAnimationFrame(drawParticles);}
drawParticles();

// ===== STATE =====
let currentBlock = 'all';
let starred = JSON.parse(localStorage.getItem('kz-starred')||'[]');
let studied = JSON.parse(localStorage.getItem('kz-studied')||'[]');
let searchQuery = '';

// ===== RENDER =====
const container = document.getElementById('cards-container');

function getFilteredData(){
  let d = window.ALL_QUESTIONS || [];
  if(currentBlock==='starred') d=d.filter(q=>starred.includes(q.id));
  else if(currentBlock!=='all') d=d.filter(q=>String(q.block)===currentBlock);
  if(searchQuery){
    const sq=searchQuery.toLowerCase();
    d=d.filter(q=>(q.title+' '+q.answer+' '+q.explanation+' '+q.association).toLowerCase().includes(sq));
  }
  return d;
}

function renderCards(){
  const data=getFilteredData();
  container.innerHTML='';
  if(!data.length){
    container.innerHTML=`<div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-text">Ничего не найдено</div><div class="empty-state-sub">Попробуйте другой запрос</div></div>`;
    return;
  }
  data.forEach((q,i)=>{
    const isStarred=starred.includes(q.id);
    const isStudied=studied.includes(q.id);
    const card=document.createElement('div');
    card.className=`question-card${isStudied?' studied':''}`;
    card.dataset.block=q.block;
    card.dataset.id=q.id;
    card.style.animationDelay=`${i*0.04}s`;
    card.innerHTML=`
      <div class="timeline-dot"></div>
      <div class="card-accent-line"></div>
      <div class="card-header" onclick="toggleCard(this)">
        <div class="card-number">${q.block}.${q.num}</div>
        <div class="card-header-content">
          <div class="card-block-label">Блок ${q.block} • Вопрос ${q.num}</div>
          <div class="card-title">${hl(q.title)}</div>
          <div class="card-direct-answer">${hl(q.answer)}</div>
        </div>
        <div class="card-header-actions">
          <button class="btn-icon${isStarred?' starred':''}" onclick="event.stopPropagation();toggleStar('${q.id}',this)" title="В избранное">⭐</button>
          <button class="btn-icon studied-btn${isStudied?' active':''}" onclick="event.stopPropagation();toggleStudied('${q.id}',this)" title="Изучено">✅</button>
        </div>
        <svg class="card-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>
      </div>
      <div class="card-body"><div class="card-body-inner">
        <div class="content-section section-answer">
          <div class="section-header"><span class="section-icon">🎯</span><span class="section-title">Прямой ответ</span></div>
          <div class="section-text">${hl(q.answer)}</div>
        </div>
        <div class="content-section section-explanation">
          <div class="section-header"><span class="section-icon">📖</span><span class="section-title">Глубокое объяснение</span></div>
          <div class="section-text">${hl(q.explanation)}</div>
        </div>
        <div class="content-section section-association">
          <div class="section-header"><span class="section-icon">💡</span><span class="section-title">Ассоциация для запоминания</span></div>
          <div class="section-text">${hl(q.association)}</div>
        </div>
      </div></div>`;
    container.appendChild(card);
  });
}

function hl(text){
  if(!searchQuery)return text;
  const re=new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`,'gi');
  return text.replace(re,'<mark class="search-highlight">$1</mark>');
}

function toggleCard(header){
  header.closest('.question-card').classList.toggle('expanded');
}

function toggleStar(id,btn){
  if(starred.includes(id)){starred=starred.filter(s=>s!==id);btn.classList.remove('starred');}
  else{starred.push(id);btn.classList.add('starred');}
  localStorage.setItem('kz-starred',JSON.stringify(starred));
  document.getElementById('starred-count').textContent=starred.length;
  if(currentBlock==='starred')renderCards();
}

function toggleStudied(id,btn){
  const card=btn.closest('.question-card');
  if(studied.includes(id)){studied=studied.filter(s=>s!==id);btn.classList.remove('active');card.classList.remove('studied');}
  else{studied.push(id);btn.classList.add('active');card.classList.add('studied');}
  localStorage.setItem('kz-studied',JSON.stringify(studied));
  updateProgress();
}

function updateProgress(){
  const total=(window.ALL_QUESTIONS||[]).length;
  const count=studied.length;
  document.getElementById('progress-count').textContent=count;
  document.getElementById('progress-total').textContent=total;
  const pct=total?Math.round(count/total*100):0;
  document.getElementById('progress-fill').style.width=pct+'%';
  document.getElementById('stat-progress').textContent=pct+'%';
}

// ===== NAV =====
document.querySelectorAll('.nav-tab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    currentBlock=tab.dataset.block;
    renderCards();
  });
});

// ===== SEARCH =====
const searchInput=document.getElementById('search-input');
let searchTimeout;
searchInput.addEventListener('input',()=>{
  clearTimeout(searchTimeout);
  searchTimeout=setTimeout(()=>{searchQuery=searchInput.value.trim();renderCards();},200);
});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();searchInput.focus();}});

// ===== SCROLL =====
const header=document.getElementById('main-header');
const backBtn=document.getElementById('back-to-top');
window.addEventListener('scroll',()=>{
  header.classList.toggle('scrolled',window.scrollY>30);
  backBtn.classList.toggle('visible',window.scrollY>400);
});
backBtn.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

// ===== INIT =====
function init(){
  document.getElementById('starred-count').textContent=starred.length;
  
  const allQ = window.ALL_QUESTIONS || [];
  const b1 = allQ.filter(q => String(q.block) === '1').length;
  const b2 = allQ.filter(q => String(q.block) === '2').length;
  const b3 = allQ.filter(q => String(q.block) === '3').length;

  document.getElementById('tab-count-all').textContent = allQ.length;
  document.getElementById('tab-count-1').textContent = b1;
  document.getElementById('tab-count-2').textContent = b2;
  document.getElementById('tab-count-3').textContent = b3;
  
  const statTotalQ = document.getElementById('stat-total-q');
  if(statTotalQ) statTotalQ.textContent = allQ.length;

  const quizBtnCountAll = document.getElementById('quiz-btn-count-all');
  if(quizBtnCountAll) quizBtnCountAll.textContent = allQ.length;
  const quizBtnCount1 = document.getElementById('quiz-btn-count-1');
  if(quizBtnCount1) quizBtnCount1.textContent = b1;
  const quizBtnCount2 = document.getElementById('quiz-btn-count-2');
  if(quizBtnCount2) quizBtnCount2.textContent = b2;
  const quizBtnCount3 = document.getElementById('quiz-btn-count-3');
  if(quizBtnCount3) quizBtnCount3.textContent = b3;

  updateProgress();
  renderCards();
}

if(window.ALL_QUESTIONS)init();
else window.addEventListener('load',init);

// ===== QUIZ ENGINE =====
(function(){
  const overlay = document.getElementById('quiz-overlay');
  const setupEl = document.getElementById('quiz-setup');
  const questionEl = document.getElementById('quiz-question-area');
  const resultsEl = document.getElementById('quiz-results');
  const letters = ['А','Б','В','Г'];

  let quizBlock = 'all';
  let quizMode = 'answer';
  let quizCount = 20;
  let quizQuestions = [];
  let quizIndex = 0;
  let quizCorrect = 0;
  let quizWrong = 0;
  let quizAnswered = false;

  // Open quiz
  document.getElementById('start-quiz-btn').addEventListener('click', ()=>{
    overlay.classList.remove('hidden');
    showSetup();
    document.body.style.overflow='hidden';
  });

  // Close quiz
  document.getElementById('quiz-close-btn').addEventListener('click', closeQuiz);
  function closeQuiz(){
    overlay.classList.add('hidden');
    document.body.style.overflow='';
  }

  // Block selection
  document.querySelectorAll('.quiz-block-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('.quiz-block-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      quizBlock = btn.dataset.quizBlock;
    });
  });

  // Start
  document.getElementById('quiz-start-btn').addEventListener('click', startQuiz);
  function showSetup(){
    setupEl.classList.remove('hidden');
    questionEl.classList.add('hidden');
    resultsEl.classList.add('hidden');
  }

  function startQuiz(){
    quizMode = document.getElementById('quiz-mode-select').value;
    quizCount = parseInt(document.getElementById('quiz-count-select').value);

    let pool = (window.ALL_QUESTIONS||[]).slice();
    if(quizBlock !== 'all') {
      pool = pool.filter(q => String(q.block) === String(quizBlock));
    }
    
    // Filter out items with empty answers (like chronological lists)
    pool = pool.filter(q => q.title && q.title.trim() !== '' && q.answer && q.answer.trim() !== '');

    // Shuffle
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    quizQuestions = pool.slice(0, Math.min(quizCount, pool.length));
    quizIndex = 0;
    quizCorrect = 0;
    quizWrong = 0;

    document.getElementById('quiz-total-num').textContent = quizQuestions.length;
    document.getElementById('quiz-final-total').textContent = quizQuestions.length;

    setupEl.classList.add('hidden');
    resultsEl.classList.add('hidden');
    questionEl.classList.remove('hidden');

    showQuestion();
  }

  function getPromptAndOptions(q){
    const allQ = (window.ALL_QUESTIONS||[]).slice();
    let prompt, correctText, fieldForOptions;

    if(quizMode==='answer'){
      prompt = q.title;
      correctText = q.answer;
      fieldForOptions = 'answer';
      document.getElementById('quiz-prompt-label').textContent = 'Вопрос:';
    } else if(quizMode==='title'){
      prompt = q.answer;
      correctText = q.title;
      fieldForOptions = 'title';
      document.getElementById('quiz-prompt-label').textContent = 'Ответ:';
    } else {
      prompt = q.title;
      correctText = q.association;
      fieldForOptions = 'association';
      document.getElementById('quiz-prompt-label').textContent = 'Вопрос:';
    }

    // Get 3 wrong options
    const others = allQ.filter(o => o.id !== q.id && o[fieldForOptions] && o[fieldForOptions].trim() !== "");
    for(let i=others.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[others[i],others[j]]=[others[j],others[i]];}
    const wrongOptions = others.slice(0,3).map(o=>o[fieldForOptions]);

    // Build and shuffle options
    const options = [correctText, ...wrongOptions];
    for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}

    return { prompt, correctText, options };
  }

  function showQuestion(){
    quizAnswered = false;
    const q = quizQuestions[quizIndex];
    const { prompt, correctText, options } = getPromptAndOptions(q);

    document.getElementById('quiz-current-num').textContent = quizIndex+1;
    document.getElementById('quiz-correct').textContent = quizCorrect;
    document.getElementById('quiz-wrong').textContent = quizWrong;
    document.getElementById('quiz-progress-fill').style.width = ((quizIndex)/quizQuestions.length*100)+'%';

    document.getElementById('quiz-prompt').textContent = prompt;

    const optsEl = document.getElementById('quiz-options');
    optsEl.innerHTML = '';
    options.forEach((opt,i)=>{
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.innerHTML = `<span class="quiz-opt-letter">${letters[i]}</span><span>${opt}</span>`;
      btn.addEventListener('click', ()=> handleAnswer(btn, opt, correctText, q));
      optsEl.appendChild(btn);
    });

    // Hide feedback and next
    const fb = document.getElementById('quiz-feedback');
    fb.classList.add('hidden');
    fb.classList.remove('correct-feedback','wrong-feedback');
    document.getElementById('quiz-next-btn').classList.add('hidden');
  }

  function handleAnswer(clickedBtn, selected, correctText, q){
    if(quizAnswered) return;
    quizAnswered = true;

    const isCorrect = selected === correctText;
    const allBtns = document.querySelectorAll('.quiz-opt-btn');

    allBtns.forEach(btn=>{
      btn.classList.add('answered');
      const btnText = btn.querySelector('span:last-child').textContent;
      if(btnText === correctText) btn.classList.add('correct');
      else btn.classList.add('dimmed');
    });

    if(isCorrect){
      quizCorrect++;
      clickedBtn.classList.remove('dimmed');
    } else {
      clickedBtn.classList.remove('dimmed');
      clickedBtn.classList.add('wrong');
      quizWrong++;
    }

    document.getElementById('quiz-correct').textContent = quizCorrect;
    document.getElementById('quiz-wrong').textContent = quizWrong;

    // Show feedback
    const fb = document.getElementById('quiz-feedback');
    fb.classList.remove('hidden','correct-feedback','wrong-feedback');
    fb.classList.add(isCorrect?'correct-feedback':'wrong-feedback');
    document.getElementById('quiz-feedback-icon').textContent = isCorrect?'✅':'❌';
    document.getElementById('quiz-feedback-text').textContent = isCorrect?'Правильно!':'Неправильно';

    let detail = '';
    if(!isCorrect) detail = `Правильный ответ: ${correctText}`;
    if(q.association && quizMode!=='association') detail += (detail?'\n':'') + `💡 ${q.association}`;
    document.getElementById('quiz-feedback-detail').textContent = detail;

    // Show next / finish button
    const nextBtn = document.getElementById('quiz-next-btn');
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = (quizIndex >= quizQuestions.length-1) ? '🏆 Результаты' : 'Следующий →';
  }

  // Next question
  document.getElementById('quiz-next-btn').addEventListener('click', ()=>{
    quizIndex++;
    if(quizIndex >= quizQuestions.length){
      showResults();
    } else {
      showQuestion();
    }
  });

  function showResults(){
    questionEl.classList.add('hidden');
    resultsEl.classList.remove('hidden');

    const total = quizQuestions.length;
    const pct = Math.round(quizCorrect/total*100);

    document.getElementById('quiz-final-score').textContent = quizCorrect;
    document.getElementById('quiz-results-pct').textContent = pct+'%';

    setTimeout(()=>{
      document.getElementById('quiz-results-fill').style.width = pct+'%';
    }, 100);

    let icon, title, msg;
    if(pct >= 90){ icon='🏆'; title='Блестяще!'; msg='Ты отлично знаешь историю Казахстана! Готов к экзамену.'; }
    else if(pct >= 70){ icon='🎉'; title='Хорошая работа!'; msg='Почти всё верно. Повтори ошибочные темы и будет идеально.'; }
    else if(pct >= 50){ icon='💪'; title='Неплохо!'; msg='Есть пробелы. Вернись к карточкам и повтори сложные темы.'; }
    else { icon='📚'; title='Нужно повторить'; msg='Открой карточки, изучи материал и попробуй тест снова!'; }

    document.getElementById('quiz-results-icon').textContent = icon;
    document.getElementById('quiz-results-title').textContent = title;
    document.getElementById('quiz-results-msg').textContent = msg;
  }

  // Retry
  document.getElementById('quiz-retry-btn').addEventListener('click', ()=>{
    resultsEl.classList.add('hidden');
    showSetup();
  });

  // Exit
  document.getElementById('quiz-exit-btn').addEventListener('click', closeQuiz);

  // Keyboard shortcuts in quiz
  document.addEventListener('keydown', e=>{
    if(overlay.classList.contains('hidden')) return;
    if(e.key==='Escape'){ closeQuiz(); return; }
    if(!quizAnswered){
      const keyMap = {'1':0,'2':1,'3':2,'4':3,'a':0,'b':1,'c':2,'d':3};
      const idx = keyMap[e.key.toLowerCase()];
      if(idx!==undefined){
        const btns = document.querySelectorAll('.quiz-opt-btn');
        if(btns[idx]) btns[idx].click();
      }
    } else {
      if(e.key==='Enter' || e.key===' '){
        e.preventDefault();
        document.getElementById('quiz-next-btn').click();
      }
    }
  });
})();
