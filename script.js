
let balance = 1000000000000;
let currentBet = 0;
let multiplier = 1.0;
let gameRunning = false;
let gameInterval = null;
let crashPoint = 0;
let hasCashedOut = false;
let totalBets = 0;
let wins = 0;
let bestWin = 0;
let gameHistory = [];


const plane = document.getElementById('plane');
const multiplierDisplay = document.getElementById('multiplier');
const crashIndicator = document.getElementById('crashIndicator');
const betAmountInput = document.getElementById('betAmount');
const balanceDisplay = document.getElementById('balance');
const placeBetBtn = document.getElementById('placeBetBtn');
const cashOutBtn = document.getElementById('cashOutBtn');
const gameStatus = document.getElementById('gameStatus');
const historyContainer = document.getElementById('history');
const totalBetsDisplay = document.getElementById('totalBets');
const winsDisplay = document.getElementById('wins');
const bestWinDisplay = document.getElementById('bestWin');


function init() {
    updateBalanceDisplay();
    updateStatsDisplay();
    
    placeBetBtn.addEventListener('click', placeBet);
    cashOutBtn.addEventListener('click', cashOut);
    
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            if (gameRunning && !hasCashedOut) {
                cashOut();
            } else if (!gameRunning) {
                placeBet();
            }
        }
    });
}


function updateBalanceDisplay() {
    balanceDisplay.textContent = balance;
}

function updateStatsDisplay() {
    totalBetsDisplay.textContent = totalBets;
    winsDisplay.textContent = wins;
    bestWinDisplay.textContent = '$' + bestWin;
}

function placeBet() {
    const betAmount = parseInt(betAmountInput.value);
    
    if (isNaN(betAmount) || betAmount <= 0) {
        showStatus('Please enter a valid bet amount!', 'error');
        return;
    }
    
    if (betAmount > balance) {
        showStatus('Insufficient balance!', 'error');
        return;
    }
    
    
    balance -= betAmount;
    currentBet = betAmount;
    totalBets++;
    updateBalanceDisplay();
    updateStatsDisplay();
    
    
    startGame();
}


function startGame() {
    gameRunning = true;
    hasCashedOut = false;
    multiplier = 1.0;
    

    crashPoint = generateCrashPoint();
    

    placeBetBtn.disabled = true;
    cashOutBtn.disabled = false;
    betAmountInput.disabled = true;
    
    showStatus('The plane is taking off! Cash out before it crashes!', '');
    

    plane.style.bottom = '50px';
    plane.style.transform = 'translateX(-50%)';
    

    crashIndicator.classList.remove('show');
    multiplierDisplay.classList.remove('high', 'critical');
    

    let growthRate = 0.01; 
    
    gameInterval = setInterval(() => {

        multiplier += growthRate;
        growthRate *= 1.005; 
        
    
        updateMultiplierDisplay();
        
    
        movePlane();
        
    
        if (multiplier >= crashPoint) {
            crash();
        }
    }, 100);
}


function generateCrashPoint() {
    const rand = Math.random();
    
   if (rand < 0.3) {
        return 1.0 + Math.random() * 0.5; 
    } else if (rand < 0.5) {
        return 1.5 + Math.random() * 0.5; 
    } else if (rand < 0.65) {
        return 2.0 + Math.random() * 1.0; 
    } else if (rand < 0.8) {
        return 3.0 + Math.random() * 2.0; 
    } else if (rand < 0.92) {
        return 5.0 + Math.random() * 5.0; 
    } else {
        return 10.0 + Math.random() * 15.0;
    }
}


function updateMultiplierDisplay() {
    multiplierDisplay.textContent = multiplier.toFixed(2) + 'x';
    
    
    if (multiplier >= 3.0) {
        multiplierDisplay.classList.add('critical');
        multiplierDisplay.classList.remove('high');
    } else if (multiplier >= 2.0) {
        multiplierDisplay.classList.add('high');
        multiplierDisplay.classList.remove('critical');
    }
}

function movePlane() {
       const basePosition = 50;
    const maxPosition = 250;
    const position = Math.min(basePosition + (multiplier - 1) * 30, maxPosition);
    
    plane.style.bottom = position + 'px';
    
    
    const horizontalOffset = Math.sin(multiplier * 2) * 20;
    plane.style.transform = `translateX(calc(-50% + ${horizontalOffset}px))`;
}


function cashOut() {
    if (!gameRunning || hasCashedOut) return;
    
    hasCashedOut = true;

    const winnings = Math.floor(currentBet * multiplier);
    balance += winnings;
 
    wins++;
    if (winnings > bestWin) {
        bestWin = winnings;
    }
    
    updateBalanceDisplay();
    updateStatsDisplay();
    
   
    showStatus(`You cashed out at ${multiplier.toFixed(2)}x! You won $${winnings}!`, 'success');
    
    
    cashOutBtn.disabled = true;
    
    
    addToHistory(multiplier, true);
    
    
    gameStatus.classList.add('success');
}


function crash() {
    clearInterval(gameInterval);
    gameRunning = false;
    
   
    crashIndicator.textContent = '💥 CRASHED @ ' + crashPoint.toFixed(2) + 'x';
    crashIndicator.classList.add('show');
    
    placeBetBtn.disabled = false;
    cashOutBtn.disabled = true;
    betAmountInput.disabled = false;
    
    if (!hasCashedOut) {
        showStatus(`Game crashed at ${crashPoint.toFixed(2)}x! You lost $${currentBet}!`, 'error');
        addToHistory(crashPoint, false);
    } else {
        
        setTimeout(() => {
            placeBetBtn.disabled = false;
            betAmountInput.disabled = false;
        }, 2000);
    }
    
    multiplierDisplay.classList.remove('high', 'critical');
}


function addToHistory(multiplier, won) {
    const historyItem = document.createElement('span');
    historyItem.className = 'history-item ' + (won ? 'win' : 'loss');
    historyItem.textContent = multiplier.toFixed(2) + 'x';
    
    
    if (gameHistory.length === 0) {
        historyContainer.innerHTML = '';
    }
    
    gameHistory.push({ multiplier, won });
    historyContainer.prepend(historyItem);
    
    
    if (gameHistory.length > 10) {
        historyContainer.removeChild(historyContainer.lastChild);
        gameHistory.pop();
    }
}


function showStatus(message, type) {
    gameStatus.textContent = message;
    gameStatus.className = 'game-status';
    if (type) {
        gameStatus.classList.add(type);
    }
}


init();
