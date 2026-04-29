let memoryBlocks = [];
let processes = [];
let allocatedCount = 0;
let modalVisible = false;
let nextFitPointer = 0;
let processCounter = 0;
let blockCounter = 0;

window.onload = function () {
    generateDefaultBlocks();
    updateProcessesList();
    updateMetrics();
    updateBlockList();
    logMessage("System ready.");
};

function logMessage(msg) {
    const log = document.getElementById("log");
    const line = document.createElement("div");
    line.className = "log-line";
    const time = new Date().toLocaleTimeString();
    line.textContent = `[${time}] ${msg}`;
    log.prepend(line);
}

function addMemoryBlock() {
    const size = parseInt(document.getElementById("block-size").value);
    if (!size || size <= 0) {
        alert("Enter valid block size");
        return;
    }

    memoryBlocks.push({
        id: blockCounter++,
        size: size,
        used: 0,
        processId: null
    });

    document.getElementById("block-size").value = "";
    renderMemory();
    updateBlockList();
    updateMetrics();
    logMessage(`Added memory block of ${size}KB.`);
}

function generateDefaultBlocks() {
    memoryBlocks = [
        { id: 0, size: 205, used: 0, processId: null },
        { id: 1, size: 205, used: 0, processId: null },
        { id: 2, size: 205, used: 0, processId: null },
        { id: 3, size: 205, used: 0, processId: null },
        { id: 4, size: 205, used: 0, processId: null }
    ];
    blockCounter = 5;
    renderMemory();
    updateBlockList();
    updateMetrics();
    logMessage("Loaded default memory blocks.");
}

function updateBlockList() {
    const list = document.getElementById("block-list");
    if (!list) return;

    list.innerHTML = memoryBlocks.map(block => `
        <div class="block-item ${block.used > 0 ? 'used' : 'free'}">
            <span>B${block.id}: ${block.size}KB</span>
            <span>${block.used > 0 ? `P${block.processId}` : 'Free'}</span>
        </div>
    `).join("");
}

function renderMemory() {
    const container = document.getElementById("memory-container");
    container.innerHTML = "";

    memoryBlocks.forEach(block => {
        const row = document.createElement("div");
        row.className = "memory-row";

        const div = document.createElement("div");
        div.className = `memory-block ${block.used > 0 ? "allocated" : "free"}`;
        div.style.width = "100%";

        if (block.used > 0) {
            div.innerHTML = `P${block.processId}: ${block.used}/${block.size}KB`;
        } else {
            div.textContent = `${block.size}KB Free`;
        }

        row.appendChild(div);
        container.appendChild(row);
    });
}

function addProcess() {
    document.getElementById("modal").style.display = "block";
    modalVisible = true;
}

function closeModal() {
    document.getElementById("modal").style.display = "none";
    modalVisible = false;
}

function saveProcess() {
    const size = parseInt(document.getElementById("process-size").value);
    if (!size || size <= 0) {
        alert("Enter valid process size");
        return;
    }

    processes.push({
        id: processCounter++,
        size: size,
        allocated: false
    });

    document.getElementById("process-size").value = "";
    closeModal();
    updateProcessesList();
    updateMetrics();
    logMessage(`Added process P${processCounter - 1} of ${size}KB.`);
}

function generateRandom() {
    for (let i = 0; i < 5; i++) {
        processes.push({
            id: processCounter++,
            size: Math.floor(Math.random() * 200) + 50,
            allocated: false
        });
    }
    updateProcessesList();
    updateMetrics();
    logMessage("Generated random processes.");
}

function updateProcessesList() {
    const list = document.getElementById("processes");
    list.innerHTML = processes.map(p => `
        <div class="process">
            <span>P${p.id}: ${p.size}KB</span>
            <span>${p.allocated ? "✅" : "⏳"}</span>
        </div>
    `).join("");
}

function runSimulation() {
    resetAllocationState();

    const algorithm = document.getElementById("algorithm").value;

    processes.forEach(process => {
        let allocated = false;

        if (algorithm === "first") {
            allocated = firstFit(process);
        } else if (algorithm === "best") {
            allocated = bestFit(process);
        } else if (algorithm === "worst") {
            allocated = worstFit(process);
        } else if (algorithm === "next") {
            allocated = nextFit(process);
        }

        process.allocated = allocated;
        if (allocated) allocatedCount++;
        logMessage(
            allocated
                ? `Allocated P${process.id} (${process.size}KB)`
                : `Failed to allocate P${process.id} (${process.size}KB)`
        );
    });

    renderMemory();
    updateProcessesList();
    updateBlockList();
    updateMetrics();
}

function resetAllocationState() {
    memoryBlocks.forEach(block => {
        block.used = 0;
        block.processId = null;
    });

    processes.forEach(p => {
        p.allocated = false;
    });

    allocatedCount = 0;
    nextFitPointer = 0;
}

function firstFit(process) {
    for (let block of memoryBlocks) {
        if (block.used === 0 && block.size >= process.size) {
            allocateBlock(block, process);
            return true;
        }
    }
    return false;
}

function bestFit(process) {
    let bestBlock = null;
    let minWaste = Infinity;

    for (let block of memoryBlocks) {
        if (block.used === 0 && block.size >= process.size) {
            const waste = block.size - process.size;
            if (waste < minWaste) {
                minWaste = waste;
                bestBlock = block;
            }
        }
    }

    if (bestBlock) {
        allocateBlock(bestBlock, process);
        return true;
    }
    return false;
}

function worstFit(process) {
    let worstBlock = null;
    let maxSize = -1;

    for (let block of memoryBlocks) {
        if (block.used === 0 && block.size >= process.size && block.size > maxSize) {
            maxSize = block.size;
            worstBlock = block;
        }
    }

    if (worstBlock) {
        allocateBlock(worstBlock, process);
        return true;
    }
    return false;
}

function nextFit(process) {
    if (memoryBlocks.length === 0) return false;

    let n = memoryBlocks.length;
    let start = nextFitPointer;

    for (let i = 0; i < n; i++) {
        let index = (start + i) % n;
        let block = memoryBlocks[index];

        if (block.used === 0 && block.size >= process.size) {
            allocateBlock(block, process);
            nextFitPointer = (index + 1) % n;
            return true;
        }
    }

    return false;
}

function allocateBlock(block, process) {
    block.used = process.size;
    block.processId = process.id;
}

function compactMemory() {
    const used = memoryBlocks.filter(b => b.used > 0);
    const freeTotal = memoryBlocks
        .filter(b => b.used === 0)
        .reduce((sum, b) => sum + b.size, 0);

    memoryBlocks = used.concat(
        freeTotal > 0 ? [{ id: blockCounter++, size: freeTotal, used: 0, processId: null }] : []
    );

    renderMemory();
    updateBlockList();
    updateMetrics();
    logMessage("Memory compacted.");
}

function updateMetrics() {
    const totalMemory = memoryBlocks.reduce((sum, b) => sum + b.size, 0);
    const usedMemory = memoryBlocks.reduce((sum, b) => sum + b.used, 0);
    const freeMemory = totalMemory - usedMemory;

    const internalFrag = totalMemory > 0 ? ((freeMemory / totalMemory) * 100).toFixed(1) : 0;
    const successRate = processes.length > 0 ? ((allocatedCount / processes.length) * 100).toFixed(1) : 0;

    document.getElementById("internal-frag").textContent = internalFrag + "%";
    document.getElementById("success-rate").textContent = successRate + "%";
    document.getElementById("allocated-count").textContent = `${allocatedCount}/${processes.length}`;
    document.getElementById("total-memory").textContent = totalMemory + "KB";
}

function resetMemory() {
    memoryBlocks.forEach(block => {
        block.used = 0;
        block.processId = null;
    });

    processes.forEach(p => {
        p.allocated = false;
    });

    allocatedCount = 0;
    nextFitPointer = 0;
    renderMemory();
    updateProcessesList();
    updateBlockList();
    updateMetrics();
    logMessage("Reset completed.");
}

window.onclick = function (event) {
    const modal = document.getElementById("modal");
    if (event.target === modal) closeModal();
};