// ==========================================
// МОДУЛЬ ЗАВДАНЬ (TASKS)
// Відповідає за генерацію, прийняття та виконання запитів
// ==========================================

const continents = ["North America", "South America", "Eurasia", "Africa", "Australia"];
const taskTypes = ["Weather Request", "Ice Core Data", "Seismic Report", "Atmospheric Scan", "Magnetic Field Sync"];

// Функція генерації нового запиту
function generateTask() {
    if (!isSystemOnline) return;

    const continent = continents[Math.floor(Math.random() * continents.length)];
    const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
    const reward = Math.floor(Math.random() * 1500000) + 1000000; 
    const taskId = Math.random().toString(36).substring(2, 8).toUpperCase(); 
    const logId = `task-log-${taskId}`;

    const taskHTML = `
        <div id="${logId}" style="margin-bottom: 10px; border: 1px solid var(--border-light); padding: 5px; background: rgba(0, 255, 65, 0.05);">
            <b class="text-yellow">INCOMING COMM:</b><br>
            ${continent}: ${taskType}<br>
            <small>Reward: $${reward.toLocaleString()}</small><br>
            <div style="display: flex; gap: 5px; margin-top: 5px;">
                <button class="os-btn" style="padding: 2px 10px;" onclick="acceptTask('${taskId}', ${reward}, '${logId}')">[ ACCEPT ]</button>
                <button class="os-btn" style="padding: 2px 10px; border-color: red;" onclick="denyTask('${logId}')">[ DENY ]</button>
            </div>
        </div>
    `;
    
    // ДОДАЄМО таску в початок блоку ACTION CONSOLE
    document.getElementById('action-console').insertAdjacentHTML('afterbegin', taskHTML);
    
    // А в нижні логи пускаємо тільки короткий текстовий запис для історії
    logMessage(`[!] SYSTEM RECEIVED NEW COMM REQUEST FROM ${continent}`, "text-yellow");
}

// Глобальна функція для обробки натискання [ACCEPT]
// Глобальна функція для обробки натискання [ACCEPT]
window.acceptTask = function(taskId, reward, logId) {
    let freeStation = null;
    
    // Шукаємо вільну наукову станцію в об'єкті regions (який живе в engine.js)
    for (let key in regions) {
        let station = regions[key];
        if (station.type === "SCIENTIFIC" && station.currentTask === null && station.status === "ONLINE") {
            freeStation = station;
            break; // Беремо першу-ліпшу вільну
        }
    }

    const taskElement = document.getElementById(logId);

    if (freeStation) {
        // Генеруємо час від 60 до 180 секунд (1-3 хвилини)
        let duration = Math.floor(Math.random() * 121) + 60; 
        
        // Зберігаємо і залишок часу, і початковий час для обчислення відсотків
        freeStation.currentTask = { id: taskId, timeRemaining: duration, totalTime: duration, reward: reward };
        
        // Оновлюємо візуал блоку з таскою
        taskElement.innerHTML = `<b>[+] Accepted task: ID ${taskId}</b>`;
        taskElement.className = "text-green";
        taskElement.style.border = "none";
        
        logMessage(`[!] ${freeStation.name} trying to accept task... OK`, "text-black");
        logMessage(`[+] ${freeStation.name}: Task ID ${taskId} started. Duration: ${duration}s`, "text-yellow");
    } else {
        // Якщо всі станції зайняті або зламані
        taskElement.innerHTML = `<b>[-] Failed: No free stations for Task ${taskId}</b>`;
        taskElement.className = "text-red";
        taskElement.style.border = "none";
        
        logMessage(`[!] ALL STATIONS BUSY OR OFFLINE. TASK REJECTED.`, "text-red");
    }
}

// Глобальна функція для обробки натискання [DENY]
window.denyTask = function(logId) {
    const taskElement = document.getElementById(logId);
    taskElement.innerHTML = `[-] Task denied by operator.`;
    taskElement.className = "text-black";
    taskElement.style.border = "none";
}

// --- ВЛАСНИЙ ІГРОВИЙ ЦИКЛ МОДУЛЯ ЗАВДАНЬ ---
function tasksTick() {
    if (!isSystemOnline) return;

    // Шанс 8% щосекунди, що прилетить нова таска
    if (Math.random() < 0.05) {
        generateTask();
    }

    // Перевіряємо всі станції на виконання тасок
    for (let key in regions) {
        let r = regions[key];
        if (r.currentTask !== null) {
            r.currentTask.timeRemaining -= 1; // Віднімаємо 1 секунду

            if (r.currentTask.timeRemaining <= 0) {
                // Таска виконана! Збільшуємо глобальний бюджет
                treasury += r.currentTask.reward;
                
                logMessage(`[+] ${r.name}: Finished task ID ${r.currentTask.id}. Earned: $${r.currentTask.reward.toLocaleString()}`, "text-green");
                
                // Звільняємо станцію
                r.currentTask = null; 
                
                // Оновлюємо UI (функція з engine.js)
                updateUI(); 
            }
        }
    }
}

// Запускаємо паралельний таймер для модуля завдань (раз на секунду)
setInterval(tasksTick, 1000);