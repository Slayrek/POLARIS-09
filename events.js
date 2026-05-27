// ==========================================
// МОДУЛЬ ІВЕНТІВ ТА ОБСЛУГОВУВАННЯ (EVENTS & MAINTENANCE)
// ==========================================

const weatherEvents = ["Wind I", "Wind II", "Wind III", "Whiteout", "Katabatic Wind"];
const anomalyEvents = ["Aurora Black", "Dead Relay", "Low Orbit", "Noise"];
const roflEvents = ["LAN Tournament", "Lost Keys", "Meme Printer", "Rotten Eggs"];

// --- ГЕНЕРАТОР ІВЕНТІВ ---
function triggerRandomEvent() {
    if (!isSystemOnline) return;

    // Фільтруємо області: беремо ТІЛЬКИ ті, що мають тип "SCIENTIFIC" (виключаємо Альфу)
    const scientificKeys = Object.keys(regions).filter(key => regions[key].type === "SCIENTIFIC");
    
    // Вибираємо випадкову станцію з відфільтрованого списку
    const randomKey = scientificKeys[Math.floor(Math.random() * scientificKeys.length)];
    const targetStation = regions[randomKey];

    // Визначаємо тип івенту (50% погода, 20% аномалія, 30% рофл)
    const rand = Math.random();
    
    if (rand < 0.50) {
        triggerWeatherEvent(targetStation);
    } else if (rand < 0.70) {
        triggerAnomalyEvent(targetStation);
    } else {
        triggerRoflEvent(targetStation);
    }
}

// 1. Погодні івенти (Завдають шкоди з урахуванням резистів)
function triggerWeatherEvent(station) {
    const event = weatherEvents[Math.floor(Math.random() * weatherEvents.length)];
    station.weather = event;
    
    // Розрахунок шкоди. Чим вищий резист, тим менша шкода
    const resistanceMultiplier = (100 - station.weatherResistance) / 100;
    
    if (event === "Wind II" || event === "Wind III") {
        let damage = Math.floor(15 * resistanceMultiplier);
        station.equipment.radio -= damage;
        logMessage(`[!] ${station.name}: ${event} Warning! Radio damaged by ${damage}%`, "text-yellow");
    } else if (event === "Whiteout" || event === "Katabatic Wind") {
        let damage = Math.floor(30 * resistanceMultiplier);
        station.equipment.generators -= damage;
        station.status = "OFFLINE"; // Катабатичний вітер кладе станцію повністю
        logMessage(`<b>[!] ${station.name}: CRITICAL WEATHER (${event}). STATION OFFLINE!</b>`, "text-red");
    } else {
        logMessage(`[!] ${station.name}: Minor weather changes (${event}).`, "text-black");
    }
    
    checkStationFailure(station);
}

// 2. Аномалії
function triggerAnomalyEvent(station) {
    const event = anomalyEvents[Math.floor(Math.random() * anomalyEvents.length)];
    station.activeEvent = event;

    if (event === "Dead Relay") {
        logMessage(`<b>[!] ANOMALY: DEAD RELAY AWAKENED</b>`, "text-red");
        let spamCount = Math.floor(Math.random() * 30) + 5; // Від 5 до 35 репортів
        
        // Спамимо пустими файлами з невеликою затримкою для ефекту
        for(let i = 0; i < spamCount; i++) {
            setTimeout(() => {
                let file = ["report000.txt", "report000.0", "r3p0r7.7x7", "PROCESS REQUEST?"][Math.floor(Math.random() * 4)];
                logMessage(`UNKNOWN_SOURCE: ${file}`, "text-red");
            }, i * 150);
        }
    } else if (event === "Aurora Black") {
        logMessage(`<b>[!] ${station.name}: Aurora Black Warning! The sky is torn apart, we see the stars at day!</b>`, "text-red");
        // Aurora Black дуже сильно б'є по радіовишках
        station.equipment.radio -= Math.floor(40 * ((100 - station.weatherResistance) / 100));
        checkStationFailure(station);
    } else {
        logMessage(`[!] ${station.name}: Anomaly detected - ${event}.`, "text-red");
    }
}

// 3. Рофл-івенти
function triggerRoflEvent(station) {
    const event = roflEvents[Math.floor(Math.random() * roflEvents.length)];
    
    if (event === "LAN Tournament" && station.currentTask) {
        // Зрізаємо час виконання таски наполовину
        station.currentTask.timeRemaining = Math.max(1, Math.floor(station.currentTask.timeRemaining * 0.5));
        logMessage(`[+] ${station.name}: Персонал влаштував LAN-турнір! Швидкість обробки завдання зросла на 50%!`, "text-green");
    } else if (event === "Meme Printer") {
        logMessage(`[!] ${station.name}: Принтер в дата-центрі напечатав мем-картинку замість звіту…`, "text-black");
    } else if (event === "Rotten Eggs") {
        logMessage(`[!] ${station.name}: Невідомі підкинули лоток з протухшими яйцями!`, "text-yellow");
    } else if (event === "Lost Keys") {
        logMessage(`[!] ${station.name}: Персонал загубив ключі від кабінету. Роботу призупинено на пару хвилин.`, "text-yellow");
    }
}

// --- СИСТЕМА ПОЛОМОК ТА РЕМОНТУ ---

// Перевірка, чи не впало обладнання нижче нуля
function checkStationFailure(station) {
    if (station.type === "SCIENTIFIC") {
        if (station.equipment.radio <= 0) station.equipment.radio = 0;
        if (station.equipment.generators <= 0) station.equipment.generators = 0;
        
        if (station.equipment.radio < 30 || station.equipment.generators < 30) {
            station.status = "OFFLINE";
            logMessage(`<b>[!] ${station.name}: EQUIPMENT CRITICAL. STATION FORCED OFFLINE.</b>`, "text-red");
        }
    }
}

// Відправити ремонтну бригаду
window.repairStation = function(regionKey) {
    const cost = 1000000; 
    if (treasury >= cost && repairCrews > 0) {
        treasury -= cost;
        repairCrews -= 1;
        
        // Записуємо таймер ремонту прямо в станцію (5 секунд)
        regions[regionKey].activeRepair = 5; 
        
        updateUI();
        logMessage(`[+] Crew dispatched to ${regions[regionKey].name}. Repairing...`, "text-black");
    } else {
        logMessage(`[-] Cannot send crew: Insufficient funds or no available crews.`, "text-red");
    }
}

// Покращення станції (Лейт-гейм резисти)
window.upgradeStation = function(regionKey) {
    const cost = 125000000; // $125M 
    if (treasury >= cost && !regions[regionKey].isImproved) {
        treasury -= cost;
        regions[regionKey].isImproved = true;
        regions[regionKey].weatherResistance += 25; // Даємо +25% до резистів
        updateUI();
        
        logMessage(`<b>[+] ${regions[regionKey].name}: Station improved! Weather resistance +25%</b>`, "text-green");
    } else {
        logMessage(`[-] Upgrade failed: Insufficient funds or already upgraded.`, "text-red");
    }
}

// --- ТАЙМЕР ІВЕНТІВ ТА ПРОЦЕСІВ ---
function eventsTick() {
    if (!isSystemOnline) return;
    
    if (Math.random() < 0.05) {
        triggerRandomEvent();
    }

    // Перевіряємо кожну станцію на активні ремонти та експедиції
    for (let key in regions) {
        let r = regions[key];

        // 1. Обробка ремонту
        if (r.activeRepair > 0) {
            r.activeRepair -= 1;
            
            if (r.activeRepair <= 0) {
                // Ремонт завершено
                r.equipment.radio = 100;
                r.equipment.livingBlock = 100;
                r.equipment.generators = 100;
                if(r.type === "SCIENTIFIC") r.equipment.meteo = 100;
                
                r.status = "ONLINE";
                r.weather = "CLEAR";
                r.activeEvent = "NONE";
                
                repairCrews += 1;
                updateUI();
                logMessage(`[+] ${r.name}: Repairs complete. Station is ONLINE.`, "text-green");
            }
        }

        // 2. Обробка експедиції
        if (r.activeRover) {
            r.activeRover.timeRemaining -= 1;
            let t = r.activeRover.timeRemaining;

            // Сюжетні повідомлення залежно від залишку часу
            if (t === 30) {
                logMessage(`[ROVER-1] Перетнув крижаний шельф. Видимість мінімальна. Наближаюсь до ${r.name}.`, "text-black");
            } else if (t === 15) {
                logMessage(`[ROVER-1] Фіксую потужне випромінювання. Джерело аномалії дуже близько.`, "text-yellow");
            } else if (t === 3) {
                logMessage(`<b>[ROVER-1] ВІЗУАЛЬНИЙ КОНТАКТ. ТУТ... ВОНО НЕ СХОЖЕ НА... [ПЕРЕШКОДИ]</b>`, "text-red");
            } else if (t <= 0) {
                // Фінал експедиції
                let roll = Math.random();
                if (roll < 0.30) {
                    logMessage(`<b>[+] [SYS] CONNECTION RESTORED. UNIQUE DATA UPLOADED TO EARTH. REWARD: $15,000,000</b>`, "text-green");
                    treasury += 15000000;
                    rovers += 1;
                    r.activeEvent = "NONE"; 
                } else if (roll < 0.70) {
                    logMessage(`<b>[-] [SYS] CONNECTION LOST. ROVER-1 DESTROYED. LAST TELEMETRY: UNKNOWN INTERFERENCE.</b>`, "text-red");
                } else {
                    logMessage(`<b>[!] [SYS] ROVER-1 RETURNING... WARNING: SYSTEMS COMPROMISED. VIRUS DETECTED.</b>`, "text-red");
                    rovers += 1; 
                    r.equipment.radio -= 50;
                    logMessage(`<b>[!] ${r.name} COMPROMISED. LOCAL RADIO DAMAGED BY 50%!</b>`, "text-red");
                    if (typeof checkStationFailure === "function") checkStationFailure(r);
                }
                
                r.activeRover = null; // Звільняємо станцію від експедиції
                updateUI();
            }
        }
    }
    
    // Якщо модальне вікно тасок відкрите - змушуємо його оновлюватися кожну секунду!
    const modal = document.getElementById('task-modal');
    if (modal && !modal.classList.contains('hidden') && typeof showActiveTasks === "function") {
        showActiveTasks();
    }
}

// --- ЛОГІКА ЕКСПЕДИЦІЇ (ROVER) ---
window.dispatchRover = function(regionKey) {
    const cost = 5000000;
    
    if (treasury >= cost && rovers > 0) {
        treasury -= cost;
        rovers -= 1;
        
        // Записуємо таймер місії (45 секунд) в станцію
        regions[regionKey].activeRover = { timeRemaining: 45 };
        
        updateUI();
        logMessage(`<b>[SYS] ROVER-1 DISPATCHED TO ${regions[regionKey].name}. E.T.A: 45s.</b>`, "text-black");
    } else {
        logMessage(`[-] Cannot dispatch: Insufficient funds or no rovers available.`, "text-red");
    }
}

// Перезапускаємо таймер, щоб не було дублів (якщо збережеш і оновиш сторінку)
if (window.eventsInterval) clearInterval(window.eventsInterval);
window.eventsInterval = setInterval(eventsTick, 1000);

setInterval(eventsTick, 1000);