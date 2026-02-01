// --- Game State ---
const gameState = {
    bells: 100000,
    turnips: 0,
    avgBuyPrice: 0,
    currentBasePrice: 100,
    currentPattern: -1,
    lastPattern: -1,
    prices: [],
    dayIndex: 0,
    weekCount: 1
};

// --- Constants & Config ---
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const TIMES = ["오전", "오후"];

const TRANSITIONS = {
    0: [0.20, 0.30, 0.15, 0.35],
    1: [0.50, 0.05, 0.20, 0.25],
    2: [0.25, 0.45, 0.05, 0.25],
    3: [0.45, 0.15, 0.20, 0.20]
};

// Loan Stages
const LOAN_STAGES = [
    { cost: 98000, name: "마이 홈 대출금 상환 (9.8만)" },
    { cost: 198000, name: "지붕 색 교체 및 증축 (19.8만)" },
    { cost: 348000, name: "방 추가 증축 (34.8만)" },
    { cost: 548000, name: "왼쪽 방 증축 (54.8만)" },
    { cost: 758000, name: "오른쪽 방 증축 (75.8만)" },
    { cost: 1248000, name: "2층 증축 (124.8만)" },
    { cost: 2498000, name: "지하실 증축 (249.8만)" }
];

// --- Utility Functions ---
const randRange = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function generateNextWeek() {
    const basePrice = randInt(90, 110);
    gameState.currentBasePrice = basePrice;

    let nextPattern = 0;
    const rand = Math.random();
    let probArray = TRANSITIONS[gameState.lastPattern] || [0.25, 0.25, 0.25, 0.25];
    
    if (gameState.lastPattern === -1) {
        const startRand = Math.random();
        if(startRand < 0.25) nextPattern = 0;
        else if(startRand < 0.5) nextPattern = 1;
        else if(startRand < 0.75) nextPattern = 2;
        else nextPattern = 3;
    } else {
        let cumulative = 0;
        for (let i = 0; i < 4; i++) {
            cumulative += probArray[i];
            if (rand < cumulative) {
                nextPattern = i;
                break;
            }
        }
    }
    
    gameState.lastPattern = gameState.currentPattern === -1 ? nextPattern : gameState.currentPattern;
    gameState.currentPattern = nextPattern;
    gameState.prices = new Array(14).fill(0);

    gameState.prices[0] = basePrice;
    gameState.prices[1] = basePrice;

    generatePrices(nextPattern, basePrice);
}

function generatePrices(pattern, basePrice) {
    const prices = gameState.prices;
    const setPrice = (idx, r) => { prices[idx] = Math.ceil(basePrice * r); };

    if (pattern === 0) {
        let currentIdx = 2;
        while(currentIdx < 14) {
            let phaseType = Math.random() > 0.5 ? 1 : 0;
            let length = randInt(1, 4);
            for(let i=0; i<length && currentIdx < 14; i++) {
                if(phaseType === 0) setPrice(currentIdx, randRange(0.6, 0.8));
                else setPrice(currentIdx, randRange(0.9, 1.4));
                currentIdx++;
            }
        }
    } 
    else if (pattern === 1) {
        let peakStart = randInt(3, 9);
        let rate = randRange(0.85, 0.9);
        for (let i = 2; i < peakStart; i++) {
            setPrice(i, rate); rate -= 0.03; if(rate < 0.3) rate = 0.3;
        }
        setPrice(peakStart, randRange(0.9, 1.4));
        if(peakStart+1 < 14) setPrice(peakStart+1, randRange(1.4, 2.0));
        if(peakStart+2 < 14) setPrice(peakStart+2, randRange(2.0, 6.0));
        if(peakStart+3 < 14) setPrice(peakStart+3, randRange(1.4, 2.0));
        if(peakStart+4 < 14) setPrice(peakStart+4, randRange(0.9, 1.4));
        for (let i = peakStart + 5; i < 14; i++) { setPrice(i, randRange(0.4, 0.9)); }
    } 
    else if (pattern === 2) {
        let rate = randRange(0.85, 0.9);
        for (let i = 2; i < 14; i++) {
            setPrice(i, rate); rate -= randRange(0.03, 0.05); if (rate < 0.3) rate = 0.3;
        }
    } 
    else if (pattern === 3) {
        let peakStart = randInt(2, 9);
        let rate = randRange(0.85, 0.9);
        for (let i = 2; i < peakStart; i++) {
            setPrice(i, rate); rate -= 0.03; if(rate < 0.3) rate = 0.3;
        }
        if(peakStart < 14) setPrice(peakStart, randRange(0.9, 1.4));
        if(peakStart+1 < 14) setPrice(peakStart+1, randRange(0.9, 1.4));
        if(peakStart+2 < 14) setPrice(peakStart+2, randRange(1.4, 2.0));
        if(peakStart+3 < 14) setPrice(peakStart+3, randRange(1.4, 2.0));
        if(peakStart+4 < 14) setPrice(peakStart+4, randRange(1.4, 2.0));
        for (let i = peakStart + 5; i < 14; i++) { setPrice(i, randRange(0.4, 0.9)); }
    }
}

// --- Logic: Loan Status ---
function updateLoanStatus() {
    const bells = gameState.bells;
    const el = document.getElementById('loan-status');
    
    let targetLoan = null;
    
    for (let stage of LOAN_STAGES) {

        if (bells >= stage.cost) {
            targetLoan = stage;
        } else {
            if (!targetLoan) {
                    el.textContent = `${stage.name} 모으는 중...`;
                    return;
            }
            break;
        }
    }

    const maxLoan = LOAN_STAGES[LOAN_STAGES.length - 1].cost;
    if (bells >= maxLoan) {
        const royalCrownPrice = 1200000;
        const crowns = Math.floor(bells / royalCrownPrice);
        
        if (crowns > 0) {
            el.textContent = `왕관 ${crowns.toLocaleString()}개 구매 가능!`;
        } else {
            el.textContent = "모든 대출금 상환 완료!";
        }
    } else {
        if (targetLoan) {
            el.textContent = `${targetLoan.name} 가능!`;
        }
    }
}

// --- UI Updates ---

function updateUI() {
    document.getElementById('display-bells').textContent = gameState.bells.toLocaleString();
    document.getElementById('display-turnips').textContent = gameState.turnips.toLocaleString();
    document.getElementById('display-avg-price').textContent = gameState.turnips > 0 ? Math.round(gameState.avgBuyPrice).toLocaleString() + '벨' : '-';
    
    updateLoanStatus();

    const easterEggBtn = document.getElementById('easter-egg-btn');
    if (gameState.bells <= 10000) {
        easterEggBtn.classList.remove('hidden');
    } else {
        easterEggBtn.classList.add('hidden');
    }

    const dayName = DAYS[Math.floor(gameState.dayIndex / 2)];
    const timeName = TIMES[gameState.dayIndex % 2];
    document.getElementById('display-day').textContent = `${dayName}요일 ${timeName}`;
    
    const currentPrice = gameState.prices[gameState.dayIndex];
    document.getElementById('display-price').textContent = currentPrice;

    const actionArea = document.getElementById('action-area');
    actionArea.innerHTML = '';

    if (gameState.dayIndex === 0) {
        createButton(actionArea, '10무 사기', 'bg-emerald-500 hover:bg-emerald-600', () => buyTurnips(10));
        createButton(actionArea, '100무 사기', 'bg-emerald-600 hover:bg-emerald-700', () => buyTurnips(100));
        createButton(actionArea, '최대로 사기', 'bg-emerald-800 hover:bg-emerald-900', () => buyMax());
    } else if (gameState.dayIndex === 1) {
            const msg = document.createElement('div');
            msg.className = "text-stone-400 text-sm py-4 italic";
            msg.textContent = "일요일 오후에는 무를 사고 팔 수 없습니다.";
            actionArea.appendChild(msg);
    } else {
        if (gameState.turnips > 0) {
            createButton(actionArea, '10무 팔기', 'bg-blue-500 hover:bg-blue-600', () => sellTurnips(10));
            createButton(actionArea, '100무 팔기', 'bg-blue-600 hover:bg-blue-700', () => sellTurnips(100));
            createButton(actionArea, '전부 팔기', 'bg-blue-800 hover:bg-blue-900', () => sellAll());
        } else {
                const msg = document.createElement('div');
                msg.className = "text-stone-400 text-sm py-4 italic";
                msg.textContent = "판매할 무가 없습니다.";
                actionArea.appendChild(msg);
        }
    }

    renderGrid();
}

function createButton(parent, text, colorClasses, onClick) {
    const btn = document.createElement('button');
    btn.className = `w-full text-white font-bold py-2 px-4 rounded-lg shadow transition-colors ${colorClasses} mb-1`;
    btn.textContent = `${text}`;
    btn.onclick = onClick;
    parent.appendChild(btn);
}

function renderGrid() {
    const grid = document.getElementById('price-grid');
    grid.innerHTML = '';

    const amLabel = document.createElement('div');
    amLabel.className = "flex items-center justify-center font-bold text-stone-500 bg-stone-100 rounded h-8";
    amLabel.textContent = "오전";
    grid.appendChild(amLabel);

    for (let i = 0; i < 7; i++) {
        const idx = i * 2;
        createGridCell(grid, idx);
    }

    const pmLabel = document.createElement('div');
    pmLabel.className = "flex items-center justify-center font-bold text-stone-500 bg-stone-100 rounded h-8";
    pmLabel.textContent = "오후";
    grid.appendChild(pmLabel);

    for (let i = 0; i < 7; i++) {
        const idx = i * 2 + 1;
        createGridCell(grid, idx);
    }
}

function createGridCell(parent, idx) {
    const cell = document.createElement('div');
    cell.className = `price-cell rounded p-1 flex items-center justify-center text-xs h-8 border border-stone-100`;
    
    if (idx === gameState.dayIndex) {
        cell.classList.add('current-time', 'text-emerald-900');
    } else if (idx < gameState.dayIndex) {
        cell.classList.add('bg-stone-200', 'text-stone-500');
    } else {
        cell.classList.add('bg-white', 'text-stone-300');
    }

    if (idx <= gameState.dayIndex) {
        if (idx === 1) {
            cell.textContent = '-';
        } else {
            cell.textContent = gameState.prices[idx];
        }
    } else {
        cell.textContent = '?';
    }
    parent.appendChild(cell);
}

function toggleInfoModal() {
    const modal = document.getElementById('info-modal');
    modal.classList.toggle('hidden');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    
    let bgClass = 'bg-stone-800';
    if(type === 'error') bgClass = 'bg-red-500';
    if(type === 'success') bgClass = 'bg-emerald-600';
    if(type === 'profit') bgClass = 'bg-yellow-500 text-yellow-900';

    toast.className = `toast-notification ${bgClass} text-white px-6 py-3 rounded-full shadow-lg text-sm font-bold text-center`;
    toast.textContent = message;
    
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// --- Actions ---

function buyTurnips(amount) {
    const price = gameState.prices[gameState.dayIndex];
    const cost = price * amount;

    if (gameState.bells < cost) {
        showToast(`돈이 부족합니다! (${cost.toLocaleString()}벨 필요)`, 'error');
        return;
    }

    const totalValue = (gameState.avgBuyPrice * gameState.turnips) + cost;
    const newTotal = gameState.turnips + amount;
    gameState.avgBuyPrice = totalValue / newTotal;

    gameState.bells -= cost;
    gameState.turnips += amount;
    
    showToast(`${amount}무 구매 완료!`, 'success');
    updateUI();
}

function buyMax() {
    const price = gameState.prices[gameState.dayIndex];
    const maxAffordable = Math.floor(gameState.bells / price);
    const unitsOf10 = Math.floor(maxAffordable / 10);
    const amount = unitsOf10 * 10;

    if (amount < 10) {
        showToast('최소 10무 이상 구매할 돈이 필요합니다.', 'error');
        return;
    }
    buyTurnips(amount);
}

function sellTurnips(amount) {
    if (gameState.turnips < amount) {
        showToast('무가 부족합니다.', 'error');
        return;
    }

    const price = gameState.prices[gameState.dayIndex];
    const profit = price * amount;
    const buyCost = gameState.avgBuyPrice * amount;
    const netGain = profit - buyCost;

    gameState.bells += profit;
    gameState.turnips -= amount;

    if (netGain > 0) {
        showToast(`${amount}무 판매! ${profit.toLocaleString()}벨 획득 (+${Math.round(netGain).toLocaleString()})`, 'profit');
    } else {
        showToast(`${amount}무 판매! ${profit.toLocaleString()}벨 획득`, 'info');
    }
    updateUI();
}

function sellAll() {
    if (gameState.turnips === 0) return;
    sellTurnips(gameState.turnips);
}

function nextTurn() {
    gameState.dayIndex++;
    if (gameState.dayIndex > 13) {
        if (gameState.turnips > 0) {
            showToast(`일요일이 되어 무 ${gameState.turnips.toLocaleString()}개가 모두 썩었습니다...`, 'error');
            gameState.turnips = 0;
            gameState.avgBuyPrice = 0;
        } else {
            showToast('새로운 한 주가 시작되었습니다!', 'info');
        }
        gameState.dayIndex = 0;
        generateNextWeek();
    }
    updateUI();
}

document.getElementById('easter-egg-btn').onclick = function() {
    const reward = randInt(100, 8000);
    gameState.bells += reward;
    showToast(`아르바이트비 ${reward.toLocaleString()}벨 획득!`, 'success');
    updateUI();
};

document.getElementById('btn-next-turn').onclick = nextTurn;

// Init
gameState.lastPattern = -1;
generateNextWeek();
updateUI();
