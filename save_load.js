// ==========================================
// МОДУЛЬ ЗБЕРЕЖЕННЯ ТА ЗАВАНТАЖЕННЯ (SAVE/LOAD)
// ==========================================

// --- ЕКСПОРТ СТАНУ (SAVE) ---
window.saveGame = function() {
    if (!isSystemOnline) return;

    logMessage(`<br><b>[SYS] PREPARING SYSTEM STATE EXPORT...</b>`, "text-black");

    // Збираємо всі ключові дані гри в один об'єкт
    const saveData = {
        treasury: treasury,
        repairCrews: repairCrews,
        rovers: rovers,
        regions: regions
    };

    // Перетворюємо об'єкт у форматований JSON-рядок
    const dataStr = JSON.stringify(saveData, null, 2); 
    
    // Створюємо Blob (бінарний великий об'єкт) типу JSON
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    // Створюємо "невидиме" посилання, клікаємо по ньому і видаляємо
    const a = document.createElement('a');
    a.href = url;
    a.download = "main_save.json"; // Назва файлу за замовчуванням
    document.body.appendChild(a);
    a.click();
    
    // Очищаємо пам'ять
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    logMessage(`<b>[+] [SYS] STATE EXPORTED SUCCESSFULLY: main_save.json</b><br>`, "text-green");
};

// --- ІМПОРТ СТАНУ (LOAD) ---
window.loadGame = function() {
    if (!isSystemOnline) return;

    // Створюємо "невидимий" інпут для вибору файлу
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json'; // Дозволяємо тільки JSON файли

    // Що робити, коли користувач вибрав файл
    input.onchange = e => {
        const file = e.target.files[0];
        if (!file) return;

        logMessage(`<br><b>[SYS] READING BACKUP FILE: ${file.name}...</b>`, "text-yellow");

        const reader = new FileReader();
        
        // Коли файл прочитано
        reader.onload = event => {
            try {
                // Парсимо JSON назад у JS-об'єкт
                const loadedData = JSON.parse(event.target.result);

                // Відновлюємо базові ресурси
                treasury = loadedData.treasury;
                repairCrews = loadedData.repairCrews;
                rovers = loadedData.rovers;

                // Відновлюємо стан регіонів (обережно копіюємо властивості)
                for (let key in loadedData.regions) {
                    if (regions[key]) {
                        // Object.assign переносить всі дані зі збереження в наш поточний об'єкт
                        Object.assign(regions[key], loadedData.regions[key]);
                    }
                }

                // Оновлюємо інтерфейс
                updateUI();
                if (typeof renderProgressBars === "function") {
                    renderProgressBars();
                }

                logMessage(`<b>[+] [SYS] BACKUP RESTORED SUCCESSFULLY. SYSTEM ONLINE.</b><br>`, "text-green");
            } catch (error) {
                logMessage(`<b>[-] [SYS] DATA CORRUPTION DETECTED. LOAD FAILED.</b><br>`, "text-red");
                console.error("Load error:", error);
            }
        };
        
        // Запускаємо читання файлу як тексту
        reader.readAsText(file);
    };

    // Симулюємо клік по нашому невидимому інпуту
    input.click(); 
};