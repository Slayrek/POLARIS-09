// --- ГЛОБАЛЬНИЙ СТАН ГРИ ---
let treasury = 10000000;
let repairCrews = 3;
let rovers = 1; // У нас є лише 1 всюдихід на всю гру
let isSystemOnline = true;

// Базовий клас для створення областей
class Region {
    constructor(name, type) {
        this.name = name;
        this.type = type; // "MAIN" (Alpha) або "SCIENTIFIC" (всі інші)
        this.status = "ONLINE";
        this.weather = "CLEAR";
        this.temperature = -30;
        this.activeEvent = "NONE";
        
        // Стан обладнання (у відсотках)
        this.equipment = {
            radio: 100,
            livingBlock: 100,
            generators: 100,
            meteo: type === "MAIN" ? null : 100 // На Альфі немає метеостанції
        };
        
        this.weatherResistance = 0;
        this.isImproved = false;
        this.currentTask = null;
    }
}

// Ініціалізація всіх 9 областей
const regions = {
    alpha: new Region("ALPHA", "MAIN"),
    bravo: new Region("BRAVO", "SCIENTIFIC"),
    charlie: new Region("CHARLIE", "SCIENTIFIC"),
    delta: new Region("DELTA", "SCIENTIFIC"),
    kilo: new Region("KILO", "SCIENTIFIC"),
    sierra: new Region("SIERRA", "SCIENTIFIC"),
    november: new Region("NOVEMBER", "SCIENTIFIC"),
    lima: new Region("LIMA", "SCIENTIFIC"),
    oscar: new Region("OSCAR", "SCIENTIFIC")
};

// --- ФУНКЦІЇ ІНТЕРФЕЙСУ ---

// --- ПОКРАЩЕНА СИСТЕМА ЛОГІВ ---
window.logMessage = function(text, colorClass = "text-green") {
    const logs = document.getElementById('terminal-logs');
    if (!logs) return;

    // Генеруємо поточний час (наприклад: 19:43:58)
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour12: false });

    // Створюємо новий рядок
    const entry = document.createElement('div');
    entry.className = `log-entry ${colorClass}`;
    entry.innerHTML = `<span class="log-time">[${timeStr}]</span> ${text}`;
    
    logs.appendChild(entry);
    
    // Автоматичний скролл в самий низ
    logs.scrollTop = logs.scrollHeight;
    
    // Очищення пам'яті: тримаємо максимум 60 повідомлень, старі видаляємо
    if (logs.childNodes.length > 60) {
        logs.removeChild(logs.firstChild);
    }
}

// Функція для додавання лінії-розділювача в логи
window.logDivider = function() {
    const logs = document.getElementById('terminal-logs');
    if (!logs) return;
    
    const divider = document.createElement('div');
    divider.className = "log-divider";
    logs.appendChild(divider);
    logs.scrollTop = logs.scrollHeight;
}

// Функція оновлення UI (бюджету, бригад тощо)
function updateUI() {
    document.querySelector(".budget-amount").innerText = "$" + treasury.toLocaleString('en-US');
    document.querySelector(".crew-status p").innerText = `REPAIR CREWS: [ ${repairCrews} / 3 ]`;
    document.getElementById("rover-count").innerText = `ROVERS: [ ${rovers} / 1 ]`;

    // --- НОВЕ: ДИНАМІЧНІ КОЛЬОРИ НА МАПІ ---
    for (let key in regions) {
        let r = regions[key];
        let node = document.getElementById(key);
        
        if (node && r.type !== "MAIN") {
            // Очищаємо старі класи
            node.classList.remove('node-online', 'node-offline', 'node-warning');
            
            // Назначаємо новий залежно від статусу
            if (r.status === "OFFLINE") {
                node.classList.add('node-offline');
            } else if (r.activeEvent !== "NONE") {
                node.classList.add('node-warning'); // Жовтий, якщо є аномалія
            } else {
                node.classList.add('node-online');
            }
        }
    }
}

// --- ГОЛОВНИЙ ІГРОВИЙ ЦИКЛ (GAME LOOP) ---
function gameTick() {
    if (!isSystemOnline) return;

    // Тут пізніше буде логіка зменшення часу тасок, перевірка поломок тощо
    
    updateUI();
}

function initMapClicks() {
    document.querySelectorAll('.region-node').forEach(box => {
        box.addEventListener('click', function() {
            const regionId = this.id; 
            const r = regions[regionId];
            
            // Генеруємо HTML для панелі дій
            let html = `<div style="background: rgba(0, 255, 65, 0.1); padding: 5px; margin-bottom: 5px; border-bottom: 1px dashed var(--border-light);">`;
            html += `<b class="text-green">=== ${r.name} TERMINAL ===</b><br>`;
            html += `Weather: ${r.weather} | Event: <span class="text-red">${r.activeEvent}</span><br>`;
            html += `Resistances: ${r.weatherResistance}% | Improved: ${r.isImproved}</div>`;
            
            if (r.type === "SCIENTIFIC") {
                html += `Radio: ${r.equipment.radio}% | Gen: ${r.equipment.generators}%<br>`;
                html += `Status: <span class="${r.status === 'ONLINE' ? 'text-green' : 'text-red'}">${r.status}</span><br>`;
                
                // Кнопки дій
                html += `
                    <div style="display: flex; flex-direction: column; gap: 5px; margin-top: 10px;">
                        <button class="os-btn" style="border-color: yellow; padding: 5px;" onclick="repairStation('${regionId}')">[ SEND CREW ($1M) ]</button>
                        <button class="os-btn" style="border-color: lightblue; padding: 5px;" onclick="upgradeStation('${regionId}')">[ REINFORCE ($125M) ]</button>
                        <button class="os-btn" style="border-color: red; color: red; padding: 5px;" onclick="dispatchRover('${regionId}')">[ DISPATCH ROVER ($5M) ]</button>
                    </div>
                `;
            } else {
                html += `<br><span class="text-green">MAIN RELAY: ONLINE</span><br>`;
                html += `<span class="text-yellow">SECURE CONNECTION ESTABLISHED.</span>`;
            }
            
            // Вставляємо цей HTML в ACTION CONSOLE, перезаписуючи попередній екран
            document.getElementById('action-console').innerHTML = html;
        });
    });
}

// --- DASHBOARD УСІХ СТАНЦІЙ ---
window.showAllStationsStatus = function() {
    if (!isSystemOnline) return;
    
    const modal = document.getElementById('status-modal');
    const content = document.getElementById('modal-status-list');
    
    modal.classList.remove('hidden');
    
    let html = `<div class="status-grid">`;
    
    for (let key in regions) {
        let r = regions[key];
        let isMain = r.type === "MAIN";
        let statusColor = r.status === "ONLINE" ? "text-green" : "text-red";
        
        html += `<div class="status-card">`;
        
        // Заголовок картки
        html += `<b class="${statusColor}" style="font-size: 16px; border-bottom: 1px dashed var(--border-dark); padding-bottom: 5px; margin-bottom: 8px; display: block;">[ ${r.name} ] - ${r.status}</b>`;
        
        // Характеристики
        html += `<div style="font-size: 12px; margin-bottom: 12px; line-height: 1.5; font-family: 'Courier New', monospace;">`;
        html += `Temp: <b>${r.temperature}°C</b><br>`;
        html += `Weather: <span class="text-blue">${r.weather}</span><br>`;
        html += `Event: <span class="text-purple">${r.activeEvent}</span><br>`;
        
        if (!isMain) {
            html += `<br>Radio: ${r.equipment.radio}% | Gen: ${r.equipment.generators}%<br>`;
            html += `Living: ${r.equipment.livingBlock}% | Meteo: ${r.equipment.meteo}%<br>`;
        } else {
            html += `<br><br><span class="text-green">CENTRAL COMMAND HUB</span><br>`;
        }
        html += `</div>`;
        
        // Кнопки
        if (!isMain) {
            html += `<div style="display: flex; flex-direction: column; gap: 5px;">
                <button class="os-btn" style="border-color: yellow; padding: 5px; font-size: 11px;" onclick="repairStation('${key}'); showAllStationsStatus();">[ SEND CREW ($250k) ]</button>
                <button class="os-btn" style="border-color: red; color: red; padding: 5px; font-size: 11px;" onclick="dispatchRover('${key}'); showAllStationsStatus();">[ DISPATCH ROVER ($1M) ]</button>
            </div>`;
        }
        
        html += `</div>`; // Кінець картки
    }
    
    html += `</div>`; // Кінець сітки
    content.innerHTML = html;
    
    // Більше не спамимо весь список в логи, тільки один запис
    logMessage(`[SYS] OPENED GLOBAL STATIONS DASHBOARD`, "text-yellow");
}

// Закрити модальне вікно статусів
window.closeStatusModal = function() {
    document.getElementById('status-modal').classList.add('hidden');
}

// Функція для кнопки TASKS [EARTH]
window.showActiveTasks = function() {
    if (!isSystemOnline) return;
    
    logMessage(`<br><b>[SYS] FETCHING ACTIVE EARTH TASKS...</b>`, "text-black");
    
    let activeCount = 0;
    for (let key in regions) {
        let r = regions[key];
        if (r.currentTask) {
            logMessage(`[${r.name}] Executing ID: ${r.currentTask.id} | Time left: ${r.currentTask.timeRemaining}s | Reward: $${r.currentTask.reward.toLocaleString()}`, "text-yellow");
            activeCount++;
        }
    }
    
    if (activeCount === 0) {
        logMessage(`[-] No active tasks currently executing.`, "text-black");
    }
    
    logMessage(`<b>[SYS] TASK FETCH COMPLETE.</b><br>`, "text-black");
}

// Функція масового пінгу всіх станцій
window.pingAllRegions = function() {
    if (!isSystemOnline) return;
    
    logMessage(`<br><b>[SYS] BROADCAST PING INITIATED...</b>`, "text-yellow");
    
    // Перебираємо всі станції і пінгуємо їх з випадковою затримкою для реалізму
    let delay = 300;
    
    for (let key in regions) {
        let r = regions[key];
        
        setTimeout(() => {
            let statusText = r.status === "ONLINE" ? "OK" : "OFFLINE";
            let color = r.status === "ONLINE" ? "text-green" : "text-red";
            let pingTime = Math.floor(Math.random() * 80) + 12; // Пінг від 12 до 92 мс
            
            // Якщо є аномалія, пінг може скакати або видавати помилку
            if (r.activeEvent === "Aurora Black" || r.activeEvent === "Low Orbit") {
                pingTime = "ERR_TIMEOUT";
                color = "text-yellow";
            }
            
            logMessage(`PING [${r.name}] ... ${statusText} (Time: ${pingTime})`, color);
        }, delay);
        
        delay += 250; // Кожна наступна станція пінгується на чверть секунди пізніше
    }
    
    // Завершальне повідомлення
    setTimeout(() => {
        logMessage(`<b>[SYS] BROADCAST PING COMPLETE.</b><br>`, "text-yellow");
    }, delay + 200);
}

// Запуск системи при завантаженні сторінки
window.onload = () => {
    logMessage("SYSTEM KERNEL LOADED...", "text-green");
    logMessage("INITIALIZING REGIONAL STATUS... OK.", "text-green");

    // Оновлюємо прогрес-бари кожну секунду (якщо функція існує)
    if (typeof renderProgressBars === "function") {
        renderProgressBars();
    }
    
    // АКТИВУЄМО КЛІКИ ПО МАПІ
    initMapClicks(); 
    
    // Запускаємо ігровий цикл (кожні 1000 мілісекунд = 1 секунда)
    setInterval(gameTick, 1000);
    
    // Одразу оновлюємо UI при старті
    updateUI();
};