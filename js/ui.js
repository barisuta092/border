// ui.js - Handles DOM manipulation, interaction, drag&drop, comparison mechanics
import { gameInstance } from './game.js';

let draggedElement = null;
let offsetX = 0, offsetY = 0;
let highestZ = 100;
let compareElements = [];

// Initialize UI events
export function initUI() {
    // Desk Drag handling
    const desk = document.getElementById('workspace');
    desk.addEventListener('mousemove', onDrag);
    desk.addEventListener('mouseup', stopDrag);
    desk.addEventListener('mouseleave', stopDrag);

    // Call Next Button
    document.getElementById('call-next-btn').addEventListener('click', () => {
        gameInstance.callNext();
    });

    // Toggle Compare Mode / Terminal
    document.getElementById('rulebook-btn').addEventListener('click', () => toggleTerminal("rulebook"));
    document.getElementById('wanted-db-btn').addEventListener('click', () => toggleTerminal("wanted"));
    document.getElementById('scanner-btn').addEventListener('click', toggleScanner);
    document.getElementById('close-terminal-btn').addEventListener('click', () => toggleTerminal(null));

    // Deselect compare elements if clicking desk background
    document.getElementById('desk-surface').addEventListener('click', (e) => {
        if (e.target.id === 'desk-surface') {
            clearCompareSelection();
        }
    });

    // Stamp Buttons
    document.getElementById('stamp-pass').addEventListener('click', () => gameInstance.processVerdict('pass'));
    document.getElementById('stamp-reject').addEventListener('click', () => gameInstance.processVerdict('reject'));
    document.getElementById('arrest-btn').addEventListener('click', () => gameInstance.processVerdict('arrest'));

    // Start Screen
    document.getElementById('start-game-btn').addEventListener('click', () => {
        document.getElementById('start-screen').classList.add('hidden');
        gameInstance.startDay();
    });
    document.getElementById('reset-save-btn').addEventListener('click', () => {
        gameInstance.resetSave();
        alert("Save Data Cleared.");
    });

    // End Day Screen
    document.getElementById('next-day-btn').addEventListener('click', () => {
        document.getElementById('end-day-screen').classList.add('hidden');
        gameInstance.startDay();
    });

    // Interrogate Button
    document.getElementById('interrogate-btn').addEventListener('click', () => {
        if (!gameInstance.currentEntrant) return;
        let c = gameInstance.currentEntrant;
        if (c.isForged) {
            setDialogue(`Wait, I can explain...`);
        } else {
            setDialogue(`What is the problem? Everything is fine.`);
        }
    });
}

export function showWorkspace() {
    document.getElementById('desk-view').classList.remove('hidden');
    document.getElementById('entrant-view').classList.remove('hidden');
}

export function updateStatusBar(game) {
    document.getElementById('date-display').innerText = game.currentDateStr;
    document.getElementById('score-display').innerText = `Credits: ${game.credits}`;
    document.getElementById('strikes-display').innerText = `Strikes: ${game.strikes}/${game.maxStrikes}`;
}

export function updateClock(time) {
    document.getElementById('clock-display').innerText =
        `${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}`;
}

export function showEntrant(entrant) {
    document.getElementById('shutter').classList.add('shutter-open');
    document.getElementById('call-next-btn').disabled = true;
    document.getElementById('action-stamps').classList.remove('hidden');

    // Setup sprite visually
    const sprite = document.getElementById('entrant-sprite');
    sprite.classList.remove('hidden');

    const head = sprite.querySelector('.entrant-head');
    head.style.backgroundColor = entrant.trueFace.skinTone;

    // Add compare capability to the person's face
    head.classList.add('compare-target', 'entrant-target');
    head.dataset.type = 'face';
    head.dataset.value = entrant.trueFace.id;
    head.onclick = handleCompareClick;

    setDialogue(`"Papers, please."`);
}

export function closeShutter() {
    document.getElementById('shutter').classList.remove('shutter-open');
    setTimeout(() => {
        document.getElementById('entrant-sprite').classList.add('hidden');
        document.getElementById('call-next-btn').disabled = false;
        document.getElementById('action-stamps').classList.add('hidden');
        document.getElementById('arrest-btn').classList.add('hidden');
        setDialogue(`...`);
    }, 500); // Wait for shutter animation
}

export function isShutterClosed() {
    return !document.getElementById('shutter').classList.contains('shutter-open');
}

export function setDialogue(text) {
    document.getElementById('dialogue-text').innerText = text;
}

export function clearDesk() {
    document.getElementById('desk-surface').innerHTML = '<div id="comparison-feedback" class="hidden"></div>';
    clearCompareSelection();
}

// Spawns physical documents on desk
export function spawnDocuments(docs) {
    const desk = document.getElementById('desk-surface');
    let offsetX = 50;

    docs.forEach(doc => {
        let el = document.createElement('div');
        el.className = 'document';
        el.style.left = `${offsetX}px`;
        el.style.top = `50px`;

        // Drag logic
        el.addEventListener('mousedown', startDrag);

        let header = document.createElement('div');
        header.className = 'doc-header';
        header.innerText = doc.type;
        el.appendChild(header);

        if (doc.type === "Passport") {
            el.classList.add('doc-passport');

            let photo = document.createElement('div');
            photo.className = 'passport-photo compare-target';
            photo.dataset.type = 'face';
            photo.dataset.value = doc.photo;
            photo.onclick = handleCompareClick;

            let phead = document.createElement('div');
            phead.className = 'passport-photo-head';
            phead.style.backgroundColor = (doc.photo === gameInstance.currentEntrant.trueFace.id)
                ? gameInstance.currentEntrant.trueFace.skinTone
                : "#a9a9a9"; // Fake face color 

            photo.appendChild(phead);
            el.appendChild(photo);
        } else {
            el.classList.add('doc-permit');
        }

        // Add fields
        for (let [key, val] of Object.entries(doc)) {
            if (key === 'type' || key === 'photo') continue; // Skip rendering internal/custom parts as text

            let row = document.createElement('div');
            row.className = 'doc-row';

            let label = document.createElement('span');
            label.className = 'doc-label';
            label.innerText = key.toUpperCase();

            let value = document.createElement('span');
            value.className = 'doc-value compare-target';
            value.innerText = val;
            value.dataset.type = key;
            value.dataset.value = val;
            value.onclick = handleCompareClick;

            row.appendChild(label);
            row.appendChild(value);
            el.appendChild(row);
        }

        desk.appendChild(el);
        offsetX += 40;
    });

    // Add compare cursor style to desk
    document.getElementById('desk-view').classList.add('compare-mode');
}

// Drag & Drop logic
function startDrag(e) {
    // Only drag if not clicking a compare target (unless we want to drag by target, but let's avoid it)
    if (e.target.classList.contains('compare-target')) return;

    draggedElement = e.currentTarget;
    offsetX = e.clientX - draggedElement.getBoundingClientRect().left;
    offsetY = e.clientY - draggedElement.getBoundingClientRect().top;

    highestZ++;
    draggedElement.style.zIndex = highestZ;
}

function onDrag(e) {
    if (!draggedElement) return;

    let x = e.clientX - offsetX;
    let y = e.clientY - offsetY;

    // Bounds checking based on #desk-view
    const deskRect = document.getElementById('desk-view').getBoundingClientRect();

    // Ensure relative to desk
    x = x - deskRect.left;
    y = y - deskRect.top;

    draggedElement.style.left = `${x}px`;
    draggedElement.style.top = `${y}px`;
}

function stopDrag() {
    draggedElement = null;
}

// Comparison Logic
function handleCompareClick(e) {
    if (!document.getElementById('desk-view').classList.contains('compare-mode')) return;

    e.stopPropagation(); // Prevent desk click
    const target = e.currentTarget;

    // Toggle selection off
    if (compareElements.includes(target)) {
        target.classList.remove('compare-selected');
        compareElements = compareElements.filter(el => el !== target);
        return;
    }

    // Toggle selection on
    if (compareElements.length < 2) {
        target.classList.add('compare-selected');
        compareElements.push(target);

        if (compareElements.length === 2) {
            checkDiscrepancy();
        }
    }
}

function checkDiscrepancy() {
    const [el1, el2] = compareElements;

    // Case 1: Checking date vs current date
    // We haven't rendered the current date as clickable, let's just make it simple: 
    // Two strings are compared. If they represent the same concept but differ, discrepancy.
    // If we want date expiry, they need to select Date at top vs Date on passport.

    // Wait, the desk date isn't clickable. We should just evaluate the two clicked elements. 
    // Usually, comparing two fields of same type is a mismatch. 
    // e.g., name on passport vs name on visa.
    // What about face on passport vs person's face?

    let val1 = el1.dataset.value;
    let val2 = el2.dataset.value;
    const type1 = el1.dataset.type;
    const type2 = el2.dataset.type;

    let isMatch = false;

    if (type1 === 'face' && type2 === 'face') {
        isMatch = (val1 === val2);
    }
    else if ((type1 === 'date' && type2 === 'exp') || (type1 === 'exp' && type2 === 'date')) {
        let currDateStr = type1 === 'date' ? val1 : val2;
        let expDateStr = type1 === 'exp' ? val1 : val2;

        // Compare "YYYY.MM.DD" strings
        if (expDateStr < currDateStr) {
            isMatch = false; // Expired
        } else {
            isMatch = true; // Valid
        }
    }
    // If checking contraband vs scanner
    else if ((type1 === 'rule' && val1 === 'No Contraband') || (type2 === 'rule' && val2 === 'No Contraband')) {
        let scanType = type1 === 'scan' ? type1 : (type2 === 'scan' ? type2 : null);
        if (scanType && (val1 === 'true' || val2 === 'true')) {
            isMatch = false; // Contraband found violation
        } else {
            isMatch = true;
        }
    }
    else if (type1 === type2) {
        isMatch = (val1 === val2);
    }
    else if (val1 === val2) {
        isMatch = true;
    } else {
        isMatch = false;
    }

    if (isMatch) {
        showCompareFeedback("MATCHING DATA", "green");
    } else {
        showCompareFeedback("DISCREPANCY DETECTED", "red");
        document.getElementById('interrogate-btn').disabled = false;

        // If wanted check
        if (gameInstance.currentEntrant && gameInstance.currentEntrant.isWanted) {
            document.getElementById('arrest-btn').classList.remove('hidden');
        }
    }

    setTimeout(() => {
        clearCompareSelection();
    }, 1500);
}

function clearCompareSelection() {
    compareElements.forEach(el => el.classList.remove('compare-selected'));
    compareElements = [];
}

function showCompareFeedback(msg, color) {
    const fb = document.getElementById('comparison-feedback');
    fb.innerText = msg;
    fb.style.borderColor = color;
    fb.style.color = color;
    fb.classList.remove('hidden');
    setTimeout(() => {
        fb.classList.add('hidden');
    }, 1500);
}

// Terminal Logic
export function toggleTerminal(mode) {
    const term = document.getElementById('terminal-screen');
    const content = document.getElementById('terminal-content');

    if (!mode) {
        term.classList.add('hidden');
        return;
    }

    term.classList.remove('hidden');
    content.innerHTML = '';

    if (mode === "rulebook") {
        let h2 = document.createElement('h2');
        h2.innerText = "RULEBOOK - CURRENT PROCEDURES";
        content.appendChild(h2);

        gameInstance.rulebook.forEach(rule => {
            let p = document.createElement('p');
            p.innerText = rule;
            content.appendChild(p);
        });

        let pContra = document.createElement('p');
        pContra.innerHTML = `5. No Contraband (Weapons/Drugs): <span class="doc-value compare-target" data-type="rule" data-value="No Contraband" onclick="arguments[0].stopPropagation();">[RULE]</span>`;
        content.appendChild(pContra);

        // Adding current date explicitly as a clickable item for discrepancy check
        let dateP = document.createElement('p');
        dateP.innerText = "TODAY'S DATE: ";
        let dateVal = document.createElement('span');
        dateVal.innerText = gameInstance.currentDateStr;
        dateVal.dataset.type = 'date';
        dateVal.dataset.value = gameInstance.currentDateStr;
        // The expiry comparison trick: anything less than today is discrepancy
        // But for exact string match this might fail. We need a special check.
        // Let's modify handleCompareClick to handle 'date' vs 'exp'
        dateVal.className = 'doc-value compare-target';
        dateVal.onclick = handleCompareClick;
        dateP.appendChild(dateVal);
        content.appendChild(dateP);
    }
    else if (mode === "wanted") {
        let h2 = document.createElement('h2');
        h2.innerText = "WANTED BULLETIN";
        content.appendChild(h2);

        if (gameInstance.wantedList) {
            let w = gameInstance.wantedList;
            content.innerHTML += `
                <div style="display:flex; gap: 20px; align-items:center;">
                    <div style="border:1px solid #0f0; padding:10px;">
                        <span class="doc-value compare-target" data-type="face" data-value="${w.face.id}" onclick="arguments[0].stopPropagation();">
                            [WANTED FACE #${w.face.id}]
                        </span>
                    </div>
                    <div>
                        <p>NAME: <span class="doc-value compare-target" data-type="name" data-value="${w.name}">${w.name}</span></p>
                        <p>CRIME: TERRORISM / FORGERY</p>
                    </div>
                </div>
            `;
            // Quick hack: attaching listeners after innerHTML
            setTimeout(() => {
                content.querySelectorAll('.compare-target').forEach(el => el.onclick = handleCompareClick);
            }, 50);
        } else {
            content.innerHTML += `<p>No known threats today.</p>`;
        }
    }
}

export function showEndDayScreen(day, proc, cor, pen, initC, expC, curC) {
    document.getElementById('end-day-number').innerText = day;
    document.getElementById('summary-processed').innerText = proc;
    document.getElementById('summary-correct').innerText = cor;
    document.getElementById('summary-penalties').innerText = pen;
    document.getElementById('summary-savings').innerText = initC;
    document.getElementById('summary-rent').innerText = `-${expC}`;
    document.getElementById('summary-total').innerText = curC;

    document.getElementById('end-day-screen').classList.remove('hidden');
}

export function showFeedback(msg, color) {
    setDialogue(msg);
    // Could add visual stamp on documents here before they clear
}

function toggleScanner() {
    if (!gameInstance.currentEntrant) return;

    const sprite = document.getElementById('entrant-sprite');
    if (sprite.classList.contains('scanned')) {
        sprite.classList.remove('scanned');
        let overlay = document.getElementById('scanner-overlay');
        if (overlay) overlay.remove();
        setDialogue("Scanner OFF.");
        return;
    }

    sprite.classList.add('scanned');
    setDialogue("Scanner ON. Analyzing luggage...");

    let hasContraband = gameInstance.currentEntrant.contraband;

    let overlay = document.createElement('div');
    overlay.id = 'scanner-overlay';
    overlay.style.position = 'absolute';
    overlay.style.top = '10%';
    overlay.style.left = '10%';
    overlay.style.width = '80%';
    overlay.style.height = '80%';
    overlay.style.border = '2px dashed #0f0';
    overlay.style.backgroundColor = 'rgba(0, 255, 0, 0.2)';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.color = '#0f0';
    overlay.style.fontWeight = 'bold';

    if (hasContraband) {
        overlay.innerHTML = `<span class="doc-value compare-target" data-type="scan" data-value="true" onclick="arguments[0].stopPropagation();">CONTRABAND DETECTED</span>`;
    } else {
        overlay.innerHTML = `<span class="doc-value compare-target" data-type="scan" data-value="false" onclick="arguments[0].stopPropagation();">ALL CLEAR</span>`;
    }

    sprite.appendChild(overlay);

    // Attach listeners
    setTimeout(() => {
        const tgt = overlay.querySelector('.compare-target');
        if (tgt) tgt.onclick = handleCompareClick;
    }, 50);
}
