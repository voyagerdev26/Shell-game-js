 //  
  //   GAME STATE — all important variables here
  //   

  let cash    = 500;   // player's current money
  let bet     = 20;    // current bet amount
  let level   = 'easy'; // 'easy' or 'hard'

  let ballUnder = 0;   // which cup (0, 1, 2) hides the ball RIGHT NOW
  let phase   = 'idle'; // idle → reveal → shuffle → pick → done

  let wins    = 0;
  let losses  = 0;

  // The three cups start at these LEFT positions (pixels inside cupsArea)
  // cups[0]=Cup1, cups[1]=Cup2, cups[2]=Cup3
  let cupLeft = [50, 185, 320]; // starting X positions


  // 
  //   SCREEN SWITCH
  //  
  function showGame() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display    = 'flex';
  }


  //  
  //   LEVEL & BET SELECTION
  //  

  function setLevel(lv) {
    level = lv;
    // Toggle active class on buttons
    document.getElementById('easyBtn').classList.toggle('active', lv === 'easy');
    document.getElementById('hardBtn').classList.toggle('active', lv === 'hard');
  }

  function setBet(amount) {
    bet = amount;
    // Toggle active class on bet buttons
    document.getElementById('b20').classList.toggle('active', amount === 20);
    document.getElementById('b40').classList.toggle('active', amount === 40);
    document.getElementById('b80').classList.toggle('active', amount === 80);
  }


   //   UPDATE DISPLAY
  //  

  function updateUI() {
    document.getElementById('cashAmt').textContent = '₹' + cash;
    document.getElementById('winsAmt').textContent = wins;
    document.getElementById('lossAmt').textContent = losses;
  }

  function setMsg(text) {
    document.getElementById('message').textContent = text;
  }


  //  
  //   MOVE CUPS — the core animation function
  //   We store position in cupLeft[] array
  //   and apply it to each cup-wrapper via CSS transform
  //  

  function applyPositions(animated) {
    for (let i = 0; i < 3; i++) {
      const el = document.getElementById('cw' + i);
      if (animated) {
        el.style.transition = 'left 0.4s ease';
      } else {
        el.style.transition = 'none';
      }
      el.style.left = cupLeft[i] + 'px';
    }
  }


  //  
  //   LIFT / LOWER A CUP (to reveal/hide ball)
  //  

  function liftCup(i) {
    const cup = document.getElementById('cw' + i);
    cup.style.transition = 'bottom 0.4s ease';
    cup.style.bottom = '120px'; // move up
  }

  function lowerCup(i) {
    const cup = document.getElementById('cw' + i);
    cup.style.transition = 'bottom 0.4s ease';
    cup.style.bottom = '30px'; // back to normal
  }

  function showBall(i, visible) {
    document.getElementById('ball' + i).style.display = visible ? 'block' : 'none';
  }


  
  //   START ROUND
  //   Flow: reset → pick random cup → reveal → shuffle → pick
  

  function startRound() {
    if (phase !== 'idle') return;
    if (cash < bet) {
      setMsg('Not enough cash! Lower your bet.');
      return;
    }

    phase = 'reveal';
    document.getElementById('startBtn').disabled = true;

    // 1. Reset cup positions
    cupLeft = [50, 185, 320];
    applyPositions(false);

    // 2. Pick a random cup to hide the ball under
    ballUnder = Math.floor(Math.random() * 3);

    // 3. Show the ball briefly, then hide and shuffle
    setMsg('👀 Watch carefully! The ball is here!');
    showBall(ballUnder, true);
    liftCup(ballUnder);

    setTimeout(() => {
      lowerCup(ballUnder);
      setTimeout(() => {
        showBall(ballUnder, false);
        startShuffle();
      }, 600);
    }, 1400);
  }


  // 
  //   SHUFFLE PHASE
  //   Easy = 10 swaps at 600ms gap
  //   Hard = 16 swaps at 320ms gap
  //  

  function startShuffle() {
    phase = 'shuffle';
    setMsg('🔀 Shuffling... keep your eyes on the ball!');

    const totalSwaps = level === 'easy' ? 10 : 16;
    const speed      = level === 'easy' ? 600 : 320;

    let swapsDone = 0;

    function doOneSwap() {
      if (swapsDone >= totalSwaps) {
        // Shuffling done → let player pick
        phase = 'pick';
        setMsg('👆 Now pick a cup!');
        makeCupsClickable(true);
        return;
      }

      // Pick two different cups randomly
      let a = Math.floor(Math.random() * 3);
      let b;
      do { b = Math.floor(Math.random() * 3); } while (b === a);

      // Swap their left positions
      let temp    = cupLeft[a];
      cupLeft[a]  = cupLeft[b];
      cupLeft[b]  = temp;

      // Also update ballUnder so we track which cup holds the ball
      // (ball moves with its cup)
      if (ballUnder === a) ballUnder = b;
      else if (ballUnder === b) ballUnder = a;

      applyPositions(true);

      swapsDone++;
      setTimeout(doOneSwap, speed);
    }

    doOneSwap();
  }


  //  
  //   MAKE CUPS CLICKABLE / NOT
  //  

  function makeCupsClickable(yes) {
    for (let i = 0; i < 3; i++) {
      document.getElementById('cup' + i).classList.toggle('clickable', yes);
    }
  }


  // 
  //   PLAYER PICKS A CUP
  //  
  function pickCup(i) {
    if (phase !== 'pick') return;
    phase = 'done';

    makeCupsClickable(false);

    // Lift all cups to reveal
    for (let c = 0; c < 3; c++) {
      liftCup(c);
    }
    showBall(ballUnder, true);

    const won = (i === ballUnder);

    setTimeout(() => {
      if (won) {
        const winAmt = Math.round(bet * 1.5);
        cash += winAmt;
        wins++;
        addHistoryDot(true);
        updateUI();
        showResult(true, winAmt);
      } else {
        cash -= bet;
        losses++;
        addHistoryDot(false);
        updateUI();
        showResult(false, bet);
      }
    }, 800);
  }


  //  
  //   SHOW RESULT POPUP
  //  

  function showResult(won, amount) {
    document.getElementById('resultEmoji').textContent  = won ? '🎉' : '😢';
    document.getElementById('resultTitle').textContent  = won ? 'You Win!' : 'You Lost!';
    document.getElementById('resultMsg').textContent    = won
      ? 'Great eyes! You found the ball!'
      : 'Wrong cup! Better luck next time!';

    const amtEl = document.getElementById('resultAmount');
    amtEl.textContent  = (won ? '+' : '-') + '₹' + amount;
    amtEl.className    = 'amount ' + (won ? 'green' : 'red');

    document.getElementById('resultPopup').classList.add('show');
  }

  function closeResult() {
    document.getElementById('resultPopup').classList.remove('show');

    // Lower all cups back
    for (let c = 0; c < 3; c++) lowerCup(c);
    showBall(0, false);
    showBall(1, false);
    showBall(2, false);

    // Check if player is broke
    if (cash <= 0) {
      setTimeout(() => document.getElementById('brokePopup').classList.add('show'), 400);
      return;
    }

    // Auto-lower bet if they can't afford it
    if (cash < bet) {
      if      (cash >= 80) setBet(80);
      else if (cash >= 40) setBet(40);
      else                 setBet(20);
    }

    phase = 'idle';
    document.getElementById('startBtn').disabled = false;
    setMsg('Press Start to play again!');
  }


  //  
  //   HISTORY DOTS (green = win, red = loss)
  //    

  function addHistoryDot(win) {
    const dot = document.createElement('div');
    dot.className = 'dot ' + (win ? 'win' : 'lose');
    dot.title = win ? 'Win' : 'Loss';
    document.getElementById('history').appendChild(dot);
  }


  //  
  //   RESET GAME (from broke screen)
  //  

  function resetGame() {
    cash    = 500;
    wins    = 0;
    losses  = 0;
    phase   = 'idle';

    document.getElementById('history').innerHTML = '';
    document.getElementById('brokePopup').classList.remove('show');
    document.getElementById('startBtn').disabled = false;

    cupLeft = [50, 185, 320];
    applyPositions(false);
    for (let c = 0; c < 3; c++) {
      lowerCup(c);
      showBall(c, false);
    }

    updateUI();
    setMsg('Fresh start! Press Start to play!');
  }
