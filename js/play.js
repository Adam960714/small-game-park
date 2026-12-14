const game = getSelectedGame();
document.querySelector("#playTitle").textContent = game.title;
document.querySelector("#commentsLink").href = `comments.html?id=${game.id}`;
const stage = document.querySelector("#gameStage");

function renderWhackAMole() {
  stage.innerHTML = `
    <div class="mini-game whack-game">
      <div class="mini-game-top"><p>點擊地鼠得分！</p><div class="game-stats"><span>時間 <b id="moleTime">30</b></span><span>分數 <b id="moleScore">0</b></span></div></div>
      <button class="game-start" id="moleStart">開始遊戲</button>
      <div class="mole-grid" id="moleGrid">${Array.from({length:9},(_,i)=>`<button class="mole-hole" data-hole="${i}" aria-label="洞 ${i+1}"><span>🕳️</span></button>`).join("")}</div>
      <p class="game-message" id="moleMessage">按下開始，看看你能抓到幾隻地鼠！</p>
    </div>`;
  let score=0, time=30, active=-1, timer=null, moleTimer=null, running=false;
  const holes=[...stage.querySelectorAll(".mole-hole")];
  const msg=stage.querySelector("#moleMessage");
  stage.querySelector("#moleStart").onclick=()=>{
    clearInterval(timer); clearInterval(moleTimer);
    score=0; time=30; active=-1; running=true;
    stage.querySelector("#moleScore").textContent=score;
    stage.querySelector("#moleTime").textContent=time;
    msg.textContent="開始！快點擊地鼠！";
    holes.forEach(h=>h.classList.remove("is-mole"));
    stage.querySelector("#moleStart").disabled=true;
    const pop=()=>{ holes.forEach(h=>{h.classList.remove("is-mole");h.innerHTML="<span>🕳️</span>";}); active=Math.floor(Math.random()*9); holes[active].classList.add("is-mole"); holes[active].innerHTML="<span>🐹</span>"; };
    pop(); moleTimer=setInterval(pop,750);
    timer=setInterval(()=>{time--;stage.querySelector("#moleTime").textContent=time;if(time<=0){clearInterval(timer);clearInterval(moleTimer);running=false;active=-1;holes.forEach(h=>{h.classList.remove("is-mole");h.innerHTML="<span>🕳️</span>";});msg.textContent=`時間到！你得到 ${score} 分！`;stage.querySelector("#moleStart").disabled=false;}},1000);
  };
  holes.forEach((h,i)=>h.onclick=()=>{if(running && i===active){score++;stage.querySelector("#moleScore").textContent=score;h.classList.remove("is-mole");h.innerHTML="<span>✨</span>";active=-1;}});
}

function renderMemory() {
  const symbols=["🍓","🍋","🍇","🍉","🍒","🍍","🍓","🍋","🍇","🍉","🍒","🍍"];
  const deck=symbols.sort(()=>Math.random()-.5);
  stage.innerHTML=`<div class="mini-game memory-game"><div class="mini-game-top"><p>找出 6 組相同圖案</p><span>翻牌次數：<b id="moves">0</b></span></div><div class="memory-grid">${deck.map((v,i)=>`<button class="memory-card" data-value="${v}" aria-label="翻開第 ${i+1} 張卡片">?</button>`).join("")}</div><p class="game-message" id="memoryMessage">點擊卡片開始配對！</p><button class="game-start" id="memoryAgain">重新洗牌</button></div>`;
  const cards=[...stage.querySelectorAll(".memory-card")]; let first=null, lock=false, moves=0, matched=0;
  cards.forEach(card=>card.onclick=()=>{
    if(lock||card.classList.contains("flipped")||card.classList.contains("matched"))return;
    card.textContent=card.dataset.value;card.classList.add("flipped");
    if(!first){first=card;return;}
    moves++;stage.querySelector("#moves").textContent=moves;
    if(first.dataset.value===card.dataset.value){first.classList.add("matched");card.classList.add("matched");first=null;matched++;if(matched===6)stage.querySelector("#memoryMessage").textContent=`太棒了！你用 ${moves} 次完成配對！`;}
    else{lock=true;const prev=first;first=null;setTimeout(()=>{prev.textContent="?";card.textContent="?";prev.classList.remove("flipped");card.classList.remove("flipped");lock=false;},750);}
  });
  stage.querySelector("#memoryAgain").onclick=renderMemory;
}

function renderReaction() {
  stage.innerHTML=`<div class="mini-game reaction-game"><p>當背景變成綠色時，盡快點擊！</p><button id="reactionPad" class="reaction-pad">按下開始</button><p class="game-message" id="reactionMessage">準備好測試反應力了嗎？</p></div>`;
  const pad=stage.querySelector("#reactionPad"), msg=stage.querySelector("#reactionMessage");
  let state="ready", start=0, timeout=null;
  pad.onclick=()=>{
    if(state==="ready"){state="waiting";pad.textContent="等待綠色…";pad.classList.remove("go");msg.textContent="不要太早按！";timeout=setTimeout(()=>{state="go";start=performance.now();pad.classList.add("go");pad.textContent="現在點擊！"},1200+Math.random()*3000);}
    else if(state==="waiting"){clearTimeout(timeout);state="ready";pad.textContent="太早了！再試一次";msg.textContent="請等到變綠色再點擊。";}
    else{const ms=Math.round(performance.now()-start);state="ready";pad.classList.remove("go");pad.textContent="再測一次";msg.textContent=`你的反應時間是 ${ms} 毫秒！`;}
  };
}

function renderBrickBreaker() {
  stage.innerHTML = `
    <div class="mini-game arcade-game">
      <div class="mini-game-top"><p>左右移動擋板，讓球撞碎所有磚塊。</p><div class="game-stats"><span>分數 <b id="brickScore">0</b></span><span>生命 <b id="brickLives">3</b></span></div></div>
      <canvas id="brickCanvas" class="arcade-canvas" width="720" height="440" aria-label="打磚塊遊戲畫面"></canvas>
      <div class="arcade-controls"><button class="game-start" id="brickStart">開始遊戲</button><span>操作：方向鍵／A、D，或移動滑鼠</span></div>
      <p class="game-message" id="brickMessage">準備好就開始吧！</p>
    </div>`;
  const canvas=stage.querySelector("#brickCanvas"), ctx=canvas.getContext("2d");
  const scoreEl=stage.querySelector("#brickScore"), livesEl=stage.querySelector("#brickLives"), message=stage.querySelector("#brickMessage"), startBtn=stage.querySelector("#brickStart");
  const W=canvas.width,H=canvas.height, paddle={w:112,h:13,x:304,y:410,speed:8}, ball={x:360,y:385,r:9,vx:4,vy:-4};
  const rows=5,cols=10,brickW=62,brickH=20,gap=8,offsetX=19,offsetY=48;
  let bricks=[],score=0,lives=3,running=false,raf=0,keys={};
  function reset(){score=0;lives=3;paddle.x=(W-paddle.w)/2;ball.x=W/2;ball.y=H-55;ball.vx=4;ball.vy=-4;bricks=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)bricks.push({x:offsetX+c*(brickW+gap),y:offsetY+r*(brickH+gap),alive:true,hue:(r*35+c*7)%360});scoreEl.textContent=score;livesEl.textContent=lives;}
  function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle="#f7fbff";ctx.fillRect(0,0,W,H);bricks.forEach(b=>{if(!b.alive)return;ctx.fillStyle=`hsl(${b.hue} 78% 62%)`;ctx.fillRect(b.x,b.y,brickW,brickH);ctx.strokeStyle="#173b68";ctx.lineWidth=2;ctx.strokeRect(b.x,b.y,brickW,brickH);});ctx.fillStyle="#173b68";ctx.fillRect(paddle.x,paddle.y,paddle.w,paddle.h);ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fillStyle="#f0784e";ctx.fill();}
  function finish(text){running=false;cancelAnimationFrame(raf);message.textContent=text;startBtn.disabled=false;}
  function frame(){if(!running)return;if(keys.ArrowLeft||keys.a)paddle.x-=paddle.speed;if(keys.ArrowRight||keys.d)paddle.x+=paddle.speed;paddle.x=Math.max(0,Math.min(W-paddle.w,paddle.x));ball.x+=ball.vx;ball.y+=ball.vy;
    if(ball.x<ball.r||ball.x>W-ball.r)ball.vx*=-1;if(ball.y<ball.r)ball.vy=Math.abs(ball.vy);
    if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x&&ball.x<=paddle.x+paddle.w){ball.vy=-Math.abs(ball.vy);ball.vx=((ball.x-(paddle.x+paddle.w/2))/(paddle.w/2))*5;}
    for(const b of bricks){if(!b.alive)continue;if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+brickW&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+brickH){b.alive=false;ball.vy*=-1;score+=10;scoreEl.textContent=score;break;}}
    if(ball.y>H){lives--;livesEl.textContent=lives;if(lives<=0){draw();finish(`遊戲結束！你得到 ${score} 分。`);return;}ball.x=W/2;ball.y=H-55;ball.vx=4*(Math.random()>.5?1:-1);ball.vy=-4;}
    if(bricks.every(b=>!b.alive)){draw();finish(`恭喜通關！總共得到 ${score} 分！`);return;}draw();raf=requestAnimationFrame(frame);
  }
  startBtn.onclick=()=>{cancelAnimationFrame(raf);reset();running=true;startBtn.disabled=true;message.textContent="遊戲進行中！";draw();raf=requestAnimationFrame(frame);};
  window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"].includes(e.key))e.preventDefault();keys[e.key]=true;});window.addEventListener("keyup",e=>{keys[e.key]=false;});
  canvas.addEventListener("pointermove",e=>{const rect=canvas.getBoundingClientRect();paddle.x=((e.clientX-rect.left)/rect.width)*W-paddle.w/2;paddle.x=Math.max(0,Math.min(W-paddle.w,paddle.x));if(!running)draw();});
  reset();draw();
}

function renderFruitCatch() {
  stage.innerHTML = `
    <div class="mini-game fruit-game">
      <div class="mini-game-top"><p>移動籃子接住水果，漏接太多就結束！</p><div class="game-stats"><span>分數 <b id="fruitScore">0</b></span><span>漏接 <b id="fruitMiss">0 / 5</b></span></div></div>
      <div class="fruit-field" id="fruitField" tabindex="0" aria-label="水果接接樂遊戲區"><div class="fruit-basket" id="fruitBasket">🧺</div></div>
      <div class="arcade-controls"><button class="game-start" id="fruitStart">開始遊戲</button><span>操作：方向鍵／A、D，或移動滑鼠</span></div>
      <p class="game-message" id="fruitMessage">準備好接水果了嗎？</p>
    </div>`;
  const field=stage.querySelector("#fruitField"),basket=stage.querySelector("#fruitBasket"),scoreEl=stage.querySelector("#fruitScore"),missEl=stage.querySelector("#fruitMiss"),message=stage.querySelector("#fruitMessage"),startBtn=stage.querySelector("#fruitStart");
  const fruits=["🍎","🍊","🍋","🍇","🍓","🍐"];
  let score=0,miss=0,basketX=50,running=false,items=[],lastSpawn=0,lastTime=0,raf=0,keys={};
  function drawBasket(){basket.style.left=`${basketX}%`;}
  function end(){running=false;cancelAnimationFrame(raf);startBtn.disabled=false;message.textContent=`遊戲結束！你接到了 ${score} 個水果。`;}
  function spawn(){const el=document.createElement("span");el.className="falling-fruit";el.textContent=fruits[Math.floor(Math.random()*fruits.length)];const x=5+Math.random()*90;el.style.left=`${x}%`;field.appendChild(el);items.push({el,x,y:-8,speed:0.018+Math.random()*0.008});}
  function loop(time){if(!running)return;const dt=Math.min(32,time-lastTime||16);lastTime=time;if(keys.ArrowLeft||keys.a)basketX-=dt*.035;if(keys.ArrowRight||keys.d)basketX+=dt*.035;basketX=Math.max(7,Math.min(93,basketX));drawBasket();if(time-lastSpawn>780){spawn();lastSpawn=time;}
    const fieldRect=field.getBoundingClientRect(),basketRect=basket.getBoundingClientRect();items=items.filter(item=>{item.y+=item.speed*dt;item.el.style.top=`${item.y}%`;const fruitRect=item.el.getBoundingClientRect();const caught=fruitRect.bottom>=basketRect.top+8&&fruitRect.left<basketRect.right&&fruitRect.right>basketRect.left;if(caught){score++;scoreEl.textContent=score;item.el.remove();return false;}if(item.y>103){miss++;missEl.textContent=`${miss} / 5`;item.el.remove();if(miss>=5){end();return false;}return false;}return true;});if(running)raf=requestAnimationFrame(loop);}
  startBtn.onclick=()=>{cancelAnimationFrame(raf);items.forEach(i=>i.el.remove());items=[];score=0;miss=0;basketX=50;scoreEl.textContent="0";missEl.textContent="0 / 5";lastSpawn=0;lastTime=0;running=true;startBtn.disabled=true;message.textContent="開始！接住水果！";drawBasket();field.focus();raf=requestAnimationFrame(loop);};
  window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"].includes(e.key))e.preventDefault();keys[e.key]=true;});window.addEventListener("keyup",e=>{keys[e.key]=false;});
  field.addEventListener("pointermove",e=>{const rect=field.getBoundingClientRect();basketX=Math.max(7,Math.min(93,((e.clientX-rect.left)/rect.width)*100));drawBasket();});
  drawBasket();
}

function renderSnake() {
  stage.innerHTML = `
    <div class="mini-game arcade-game snake-game">
      <div class="mini-game-top"><p>吃到紅色食物就會變長，別撞到自己！</p><span>分數 <b id="snakeScore">0</b></span></div>
      <canvas id="snakeCanvas" class="arcade-canvas snake-canvas" width="600" height="420" aria-label="貪食蛇遊戲畫面"></canvas>
      <div class="arcade-controls"><button class="game-start" id="snakeStart">開始遊戲</button><span>操作：方向鍵／W、A、S、D</span></div>
      <p class="game-message" id="snakeMessage">準備好就開始吧！</p>
    </div>`;
  const canvas=stage.querySelector("#snakeCanvas"),ctx=canvas.getContext("2d"),scoreEl=stage.querySelector("#snakeScore"),message=stage.querySelector("#snakeMessage"),startBtn=stage.querySelector("#snakeStart");
  const cell=20,cols=30,rows=21;let snake=[],food={x:15,y:10},direction={x:1,y:0},nextDirection={x:1,y:0},score=0,running=false,timer=null;
  function placeFood(){do{food={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)};}while(snake.some(p=>p.x===food.x&&p.y===food.y));}
  function draw(){ctx.fillStyle="#f7fbff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="#e2edf5";for(let x=0;x<=cols;x++){ctx.beginPath();ctx.moveTo(x*cell,0);ctx.lineTo(x*cell,canvas.height);ctx.stroke();}for(let y=0;y<=rows;y++){ctx.beginPath();ctx.moveTo(0,y*cell);ctx.lineTo(canvas.width,y*cell);ctx.stroke();}ctx.font="18px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("🍎",food.x*cell+cell/2,food.y*cell+cell/2);snake.forEach((p,i)=>{ctx.fillStyle=i===0?"#173b68":"#63b86b";ctx.fillRect(p.x*cell+1,p.y*cell+1,cell-2,cell-2);});}
  function finish(){running=false;clearInterval(timer);startBtn.disabled=false;message.textContent=`撞到了！你的分數是 ${score} 分。` ;}
  function step(){direction=nextDirection;const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};if(head.x<0||head.x>=cols||head.y<0||head.y>=rows||snake.some(p=>p.x===head.x&&p.y===head.y)){finish();return;}snake.unshift(head);if(head.x===food.x&&head.y===food.y){score+=10;scoreEl.textContent=score;placeFood();}else snake.pop();draw();}
  startBtn.onclick=()=>{clearInterval(timer);snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10}];direction={x:1,y:0};nextDirection={x:1,y:0};score=0;scoreEl.textContent="0";placeFood();running=true;startBtn.disabled=true;message.textContent="遊戲進行中！";draw();timer=setInterval(step,125);};
  window.addEventListener("keydown",e=>{const map={ArrowUp:{x:0,y:-1},w:{x:0,y:-1},ArrowDown:{x:0,y:1},s:{x:0,y:1},ArrowLeft:{x:-1,y:0},a:{x:-1,y:0},ArrowRight:{x:1,y:0},d:{x:1,y:0}};const next=map[e.key];if(!next)return;if(e.key.startsWith("Arrow"))e.preventDefault();if(next.x!==-direction.x||next.y!==-direction.y)nextDirection=next;});
  draw();
}

switch(game.id){
  case "game-01": renderWhackAMole(); break;
  case "game-02": renderMemory(); break;
  case "game-03": renderReaction(); break;
  case "game-04": renderBrickBreaker(); break;
  case "game-05": renderFruitCatch(); break;
  case "game-06": renderSnake(); break;
  case "game-07": stage.innerHTML = `<div class="pinball-frame"><iframe src="ball/index.html" title="彈珠檯遊戲" allow="fullscreen; autoplay; gamepad" allowfullscreen loading="eager"></iframe></div><p class="game-message">點擊遊戲畫面即可開始操作；若使用手機，請橫向遊玩以獲得較佳體驗。</p>`; break;
  default: renderWhackAMole();
}
