// Відкрити модальне вікно тасок (і активних процесів)
window.showActiveTasks = function() {
    if (!isSystemOnline) return;
    const modal = document.getElementById('task-modal');
    const content = document.getElementById('modal-task-list');
    
    modal.classList.remove('hidden');
    
    let html = "";
    let hasAnyActivity = false;

    for (let key in regions) {
        let r = regions[key];

        // 1. Земні Таски
        if (r.currentTask) {
            hasAnyActivity = true;
            html += `
                <div style="margin-bottom: 10px; border-bottom: 1px dashed gray; padding-bottom: 5px;">
                    <b class="text-green">[TASK] ${r.name} - ID: ${r.currentTask.id}</b><br>
                    Time remaining: ${r.currentTask.timeRemaining}s<br>
                    Expected Reward: $${r.currentTask.reward.toLocaleString()}
                </div>
            `;
        }

        // 2. Ремонтні бригади
        if (r.activeRepair > 0) {
            hasAnyActivity = true;
            html += `
                <div style="margin-bottom: 10px; border-bottom: 1px dashed gray; padding-bottom: 5px;">
                    <b class="text-yellow">[REPAIR CREW] Deployed to ${r.name}</b><br>
                    Status: Rebuilding modules...<br>
                    Time remaining: ${r.activeRepair}s
                </div>
            `;
        }

        // 3. Експедиції (Rovers)
        if (r.activeRover) {
            hasAnyActivity = true;
            
            // Визначаємо поточний етап залежно від часу
            let stage = "Leaving Alpha Base...";
            if (r.activeRover.timeRemaining <= 30) stage = "Crossing ice shelf...";
            if (r.activeRover.timeRemaining <= 15) stage = "Approaching Anomaly...";
            if (r.activeRover.timeRemaining <= 3) stage = "CRITICAL: VISUAL CONTACT";

            html += `
                <div style="margin-bottom: 10px; border-bottom: 1px dashed gray; padding-bottom: 5px;">
                    <b class="text-red">[ROVER EXPEDITION] Target: ${r.name}</b><br>
                    Stage: ${stage}<br>
                    Time to destination: ${r.activeRover.timeRemaining}s
                </div>
            `;
        }
    }

    // Якщо нічого не відбувається
    if (!hasAnyActivity) {
        html = `<p class="text-black">No active processes, repairs, or expeditions at this moment.</p>`;
    }

    // Оновлюємо контент вікна
    content.innerHTML = html;
}

// Закрити модальне вікно
window.closeTaskModal = function() {
    document.getElementById('task-modal').classList.add('hidden');
}