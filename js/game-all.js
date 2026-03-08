// Border Inspector - All-in-one Game Script
// This file combines all modules to work around local file CORS restrictions for ES6 modules.

(function () {
    // --- Audio Synthesis Module ---
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    const Sound = {
        play(type) {
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            const now = audioCtx.currentTime;

            switch (type) {
                case 'stamp': // Thump
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
                    gain.gain.setValueAtTime(0.3, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                    osc.start();
                    osc.stop(now + 0.15);
                    break;
                case 'alert': // High buzz
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(880, now);
                    osc.frequency.linearRampToValueAtTime(440, now + 0.2);
                    gain.gain.setValueAtTime(0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
                    osc.start();
                    osc.stop(now + 0.2);
                    break;
                case 'shutter': // Noise-like slide
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(200, now);
                    osc.frequency.linearRampToValueAtTime(800, now + 0.5);
                    gain.gain.setValueAtTime(0.05, now);
                    gain.gain.linearRampToValueAtTime(0, now + 0.5);
                    osc.start();
                    osc.stop(now + 0.5);
                    break;
                case 'click': // Tiny pop
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(1000, now);
                    gain.gain.setValueAtTime(0.2, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
                    osc.start();
                    osc.stop(now + 0.05);
                    break;
                case 'talk': // Periodic pulse
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(120, now);
                    gain.gain.setValueAtTime(0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                    osc.start();
                    osc.stop(now + 0.1);
                    break;
            }
        }
    };

    // --- Generator Module ---
    const NATIONALITIES = [
        { name: "ベリヌ共和国", cities: ["ベリヌ", "イースト・ピア", "ハイ・ロック"] },
        { name: "キアスト連邦", cities: ["シンル", "キア・シティ", "ドール"] },
        { name: "ドルムク公国", cities: ["ムク", "ドルン", "オズ"] },
        { name: "サルバニア王国", cities: ["サルバ", "王都ルナ", "セントラル"] },
        { name: "ルギス連合", cities: ["ルギ", "スネーク", "ミスト"] },
        { name: "ゼノス帝国", cities: ["ゼノグラード", "鉄の街", "帝都ヴェガ"] }
    ];

    const FAKE_NATIONALITIES = ["ベリニア", "キアスタム", "ドムルク", "サルバニカ"];

    const NAMES = {
        first: ["イワン", "セルジュ", "イーゴリ", "マルタ", "エレナ", "ナタリア", "ボリス", "ヴラド", "オルガ", "マリーナ", "ユーリ", "カタリナ", "ドミトリ", "アンナ", "ピョートル", "ソフィア"],
        last: ["スミルノフ", "イワノフ", "クズネツォフ", "ポポフ", "ソコロフ", "レベデフ", "コズロフ", "ノヴィコフ", "モロゾフ", "ペトロフ", "ヴォルコフ", "ソロヴィヨフ", "ワシリエフ", "ザイツェフ", "パブロフ"]
    };

    const PURPOSES = ["通過", "就労", "移住", "訪問"];
    const DURATIONS = ["2日間", "14日間", "1ヶ月", "3ヶ月", "永住"];

    function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
    function randomElement(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    function generateDateString(baseYear, baseMonth, baseDay, offsetDays) {
        let d = new Date(baseYear, baseMonth - 1, baseDay);
        d.setDate(d.getDate() + offsetDays);
        let y = d.getFullYear();
        let m = String(d.getMonth() + 1).padStart(2, '0');
        let day = String(d.getDate()).padStart(2, '0');
        return `${y}.${m}.${day}`;
    }

    function generateFace() {
        return {
            id: randomInt(1, 10000),
            skinTone: randomElement(["#d2b48c", "#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#ffdbac"]),
            hairColor: randomElement(["#090806", "#2c222b", "#71635a", "#bfaf92", "#5e4b51", "#b55239", "#8d4a43"]),
            hairStyle: randomInt(0, 3),
            eyeStyle: randomInt(1, 3), // (Placeholder for more variety if needed)
            hasBeard: Math.random() < 0.3,
            accessory: randomElement(["none", "glasses", "hat", "mask"])
        };
    }

    function generateEntrant(currentDateStr, difficultyDay, wantedList) {
        let nat = randomElement(NATIONALITIES);
        let firstName = randomElement(NAMES.first);
        let lastName = randomElement(NAMES.last);
        let [cy, cm, cd] = currentDateStr.split('.').map(Number);

        let isForged = Math.random() < Math.min(0.2 + (difficultyDay * 0.05), 0.6);
        let isWanted = Math.random() < 0.05;

        let storyType = "none";
        if (difficultyDay >= 3 && Math.random() < 0.3) {
            const r = Math.random();
            if (r < 0.3) storyType = "refugee";
            else if (r < 0.6) storyType = "resistance";
            else storyType = "diplomat";
        }

        let entrant = {
            trueName: (storyType === "resistance") ? "イワン・ヴォルコフ" : (isWanted && wantedList ? wantedList.name : `${lastName} ${firstName}`),
            trueNationality: (storyType === "refugee") ? "コレチア" : (storyType === "diplomat" ? "ベリヌ共和国" : nat.name),
            trueFace: (isWanted && wantedList ? wantedList.face : generateFace()),
            isForged: (storyType !== "none") ? true : isForged,
            isWanted: isWanted,
            storyType: storyType,
            forgeries: [],
            documents: [],
            purpose: randomElement(PURPOSES),
            duration: randomElement(DURATIONS),
            contraband: (difficultyDay >= 3 && Math.random() < 0.3)
        };

        let passportData = {
            type: "パスポート",
            "氏名": entrant.trueName,
            "国籍": entrant.trueNationality,
            "発行都市": randomElement(nat.cities),
            "生年月日": generateDateString(cy - randomInt(18, 60), randomInt(1, 12), randomInt(1, 28), 0),
            "性別": randomElement(["M", "F"]),
            "有効期限": generateDateString(cy, cm, cd, randomInt(30, 3650)),
            photo: entrant.trueFace // Store the whole object
        };

        let visaData = {
            type: "入国ビザ",
            "氏名": entrant.trueName,
            "旅券番号": `${randomElement(["A", "B", "C", "D"])}${randomInt(1000, 9999)}`,
            "入国目的": entrant.purpose,
            "滞在期間": entrant.duration,
            "有効期限": generateDateString(cy, cm, cd, randomInt(10, 365))
        };

        passportData["旅券番号"] = visaData["旅券番号"];

        if (isForged) {
            let forgeType = randomInt(1, 7); // Added Passport Number Mismatch (7)
            if (difficultyDay < 2) forgeType = randomInt(1, 2);
            switch (forgeType) {
                case 1: passportData["有効期限"] = generateDateString(cy, cm, cd, -randomInt(1, 300)); break;
                case 2: passportData["氏名"] = `${randomElement(NAMES.last)} ${randomElement(NAMES.first)}`; break;
                case 3: passportData["国籍"] = randomElement(FAKE_NATIONALITIES); break;
                case 4: passportData["発行都市"] = "不明な都市"; break;
                case 5: passportData.photo = generateFace(); break; // Forged photo: different face object
                case 6: // Missing Visa (foreigners only)
                    if (entrant.trueNationality !== "ベリヌ共和国") {
                        isForged = true; // Still forged
                        // Don't push visaData below
                    } else {
                        forgeType = 1; // Fallback for Arstotzkans
                        passportData["有効期限"] = generateDateString(cy, cm, cd, -randomInt(1, 300));
                    }
                    break;
                case 7: // Passport Number Mismatch
                    if (entrant.trueNationality !== "ベリヌ共和国") {
                        passportData["旅券番号"] = `${randomElement(["X", "Y", "Z"])}${randomInt(1000, 9999)}`;
                    } else {
                        forgeType = 2; // Fallback for Arstotzkans (Name mismatch)
                        passportData["氏名"] = `${randomElement(NAMES.last)} ${randomElement(NAMES.first)}`;
                    }
                    break;
            }
            if (forgeType === 6) {
                entrant.documents.push(passportData);
                return entrant; // Exit early without adding visa
            }
        }
        entrant.documents.push(passportData);
        if (entrant.trueNationality !== "ベリヌ共和国") entrant.documents.push(visaData);
        return entrant;
    }

    function generateWantedList() {
        return { name: `${randomElement(NAMES.last)} ${randomElement(NAMES.first)}`, face: generateFace() };
    }

    // --- Game Logic Module ---
    class Game {
        constructor() {
            this.baseDate = "1982.11.23";
            this.currentDay = 1;
            this.time = { hours: 6, minutes: 0 };
            this.timer = null;
            this.credits = 0;
            this.strikes = 0;
            this.penaltiesToday = 0;
            this.quota = 20; // Added quota for v2.5
            this.currentEntrant = null;
            this.wantedList = null;

            // v2.0 Story & Faction Systems
            this.factionGov = 50;
            this.factionRes = 50;
            this.isNightShift = false;
            this.breachActive = false;
            this.upgrades = { deskLight: false, fastStamp: false, scannerV2: false };
            this.familyStatus = 100; // 0 = Game Over

            this.rulebook = [
                "1. 全ての入国者はパスポートを所持していなければならない。",
                "2. 全ての書類は有効期限内でなければならない。",
                "3. 自国民（ベリヌ共和国）以外は入国ビザが必要である。"
            ];
            this.loadGame();
        }

        startDay() {
            this.isNightShift = (this.currentDay % 3 === 0);
            this.time = this.isNightShift ? { hours: 18, minutes: 0 } : { hours: 6, minutes: 0 };
            this.processedToday = 0;
            this.correctToday = 0;
            this.penaltiesToday = 0;
            this.strikes = 0;
            this.breachActive = false;

            let [y, m, d] = this.baseDate.split('.').map(Number);
            let dateObj = new Date(y, m - 1, d);
            dateObj.setDate(dateObj.getDate() + (this.currentDay - 1));
            this.currentDateStr = `${dateObj.getFullYear()}.${String(dateObj.getMonth() + 1).padStart(2, '0')}.${String(dateObj.getDate()).padStart(2, '0')}`;

            if (this.currentDay >= 2) this.wantedList = generateWantedList();
            if (this.currentDay == 2) this.rulebook.push("4. 指名手配リストに載っている人物は拘束せよ。");

            UI.setNightMode(this.isNightShift);
            if (this.upgrades.deskLight && this.isNightShift) {
                document.getElementById('night-overlay').classList.add('desk-light');
            } else {
                document.getElementById('night-overlay').classList.remove('desk-light');
            }
            UI.updateHeader(this);
            UI.showMessage(`${this.currentDay}日目の勤務を開始します。目標: ${this.quota}名`);

            if (this.isNightShift) {
                UI.showDialogue("夜勤シフト開始。視界に注意せよ。");
            }

            this.callNextEntrant();
            UI.updateQueueCCTV();

            if (this.timer) clearInterval(this.timer);
            this.timer = setInterval(() => this.tickClock(), 2000);

            this.breachInterval = setTimeout(() => this.triggerBreach(), randomInt(30000, 60000));

            if (this.isNightShift) {
                setTimeout(() => UI.setDialogue("【夜勤シフト開始】 視界に注意して審査を行ってください。"), 1000);
            }
        }

        tickClock() {
            this.time.minutes += 10;
            if (this.time.minutes >= 60) { this.time.minutes = 0; this.time.hours++; }
            if (this.time.hours >= 24) this.time.hours = 0;
            UI.updateClock(this.time);
        }

        triggerBreach() {
            if (!this.timer) return;
            this.breachActive = true;
            UI.showFenceAlert(true);
            Sound.play('alert');
            this.breachTimeout = setTimeout(() => {
                if (this.breachActive) this.processBreachFailure();
            }, 10000);
        }

        resolveBreach() {
            if (!this.breachActive) return;
            this.breachActive = false;
            UI.showFenceAlert(false);
            UI.setDialogue("境界侵入者を拘束しました。警備を強化します。");
            this.factionGov += 5;
            UI.updateFactionDisplay(this);
            clearTimeout(this.breachTimeout);
            this.breachInterval = setTimeout(() => this.triggerBreach(), randomInt(60000, 120000));
        }

        processBreachFailure() {
            this.breachActive = false;
            UI.showFenceAlert(false);
            UI.setDialogue("境界が突破されました！ 重大な警備上の過失です。");
            this.factionGov -= 15;
            this.strikes += 2;
            UI.updateStatusBar(this);
            Sound.play('alert');
        }

        callNextEntrant() {
            if (this.processedToday >= this.quota) {
                this.endDay();
                return;
            }
            Sound.play('shutter');
            this.currentEntrant = generateEntrant(this.currentDateStr, this.currentDay, this.wantedList);
            UI.showEntrant(this.currentEntrant);
            UI.spawnDocuments(this.currentEntrant.documents);
        }

        processVerdict(verdict) {
            if (!this.currentEntrant) return;
            this.processedToday++;

            let c = this.currentEntrant;
            let shouldPass = !c.isForged && !c.isWanted;
            let shouldArrest = c.isWanted;

            let resImpact = 0;
            let govImpact = 0;

            if (c.trueNationality === "ベリヌ共和国" && c.isForged && c.trueName.includes("Ivan")) {
                if (verdict === 'pass') { resImpact = 15; govImpact = -10; }
                else { resImpact = -5; govImpact = 5; }
            } else if (c.isForged && c.trueNationality === "コレチア" && Math.random() < 0.3) {
                // Another moral trigger: refugee
                if (verdict === 'pass') { resImpact = 5; govImpact = -2; UI.setDialogue("「ありがとう...命の恩人だ。」"); }
            }

            let correct = false;
            if (verdict === 'pass' && shouldPass) correct = true;
            else if (verdict === 'reject' && !shouldPass && !shouldArrest) correct = true;
            else if (verdict === 'arrest' && shouldArrest) correct = true;

            if (correct) {
                this.correctToday++;
                this.factionGov += 2;
                Sound.play('stamp');
                // Immediate feedback removed for v2.5 Mystery Update
            } else {
                if (resImpact > 0 && verdict === 'pass') {
                    // Hidden impact
                } else {
                    this.penaltiesToday++;
                    this.strikes++;
                    this.factionGov -= 5;
                }
                Sound.play('stamp'); // Same sound even for failure
            }

            this.factionRes += resImpact;
            this.factionGov += govImpact;

            UI.updateHeader(this);
            this.currentEntrant = null;
            UI.clearDesk();
            UI.closeShutter();
            UI.updateQueueCCTV();

            if (this.processedToday >= 20) {
                UI.setDialogue("最低義務を果たしました。帰宅が可能です。");
                document.getElementById('end-duty-btn').classList.remove('hidden');
            }

            // Fast Stamp Upgrade: Auto-call next? No, just faster sound/ui.
            if (this.upgrades.fastStamp) {
                // Potential for auto-call or faster shutter
            }
        }

        buyUpgrade(id, price) {
            if (this.credits >= price) {
                this.credits -= price;
                this.upgrades[id] = true;
                UI.updateHeader(this);
                Sound.play('shutter');
                UI.toggleTerminal("shop"); // Refresh shop
                return true;
            }
            return false;
        }

        calculateDailyCredits() {
            let basePay = this.correctToday * 5;
            // Additional bonus for arrests? We could track arrests specifically, 
            // but for now let's just use correctToday.
            return basePay;
        }

        endDay() {
            clearInterval(this.timer);
            clearTimeout(this.breachInterval);
            clearTimeout(this.breachTimeout);
            UI.showFenceAlert(false);

            let rent = 20;
            let food = 15;
            let penaltyFee = this.penaltiesToday * 5; // 5 credits per mistake
            let dailyPay = this.calculateDailyCredits();
            let initialCredits = this.credits;

            this.credits += dailyPay;
            let totalCost = rent + food + penaltyFee;
            if (this.credits < totalCost) {
                this.familyStatus -= 25; // Family gets hungry/sick
            }
            this.credits -= totalCost;

            UI.showEndDayScreen(this.currentDay, this.processedToday, this.correctToday, penaltyFee, initialCredits, totalCost, this.credits, this.familyStatus);
            this.currentDay++;
            this.saveGame();
            if (this.familyStatus <= 0) {
                UI.setDialogue("家族を養いきれず、あなたは解任されました。ゲームオーバー。");
                setTimeout(() => location.reload(), 5000);
            }
        }

        saveGame() {
            try {
                localStorage.setItem('borderInspectorSave', JSON.stringify({
                    currentDay: this.currentDay,
                    credits: this.credits,
                    factionGov: this.factionGov,
                    factionRes: this.factionRes,
                    familyStatus: this.familyStatus,
                    upgrades: this.upgrades
                }));
            } catch (e) { }
        }

        loadGame() {
            try {
                const saved = localStorage.getItem('borderInspectorSave');
                if (saved) {
                    const state = JSON.parse(saved);
                    this.currentDay = state.currentDay || 1;
                    this.credits = state.credits || 0;
                    this.factionGov = state.factionGov || 50;
                    this.factionRes = state.factionRes || 50;
                    this.familyStatus = state.familyStatus !== undefined ? state.familyStatus : 100;
                    this.upgrades = state.upgrades || { deskLight: false, fastStamp: false, scannerV2: false };
                }
            } catch (e) { }
        }

        resetSave() {
            try { localStorage.removeItem('borderInspectorSave'); } catch (e) { }
            this.currentDay = 1; this.credits = 0;
            this.factionGov = 50; this.factionRes = 50;
            this.familyStatus = 100;
            this.upgrades = { deskLight: false, fastStamp: false, scannerV2: false };
        }
    }

    const gameInstance = new Game();

    // --- UI Module ---
    let draggedElement = null;
    let dragOffsetX = 0, dragOffsetY = 0;
    let highestZ = 100;
    let compareElements = [];

    const UI = {
        initUI() {
            const workspace = document.getElementById('workspace');
            workspace.addEventListener('mousemove', (e) => {
                if (!draggedElement) return;
                const deskRect = document.getElementById('desk-view').getBoundingClientRect();
                let x = e.clientX - dragOffsetX - deskRect.left;
                let y = e.clientY - dragOffsetY - deskRect.top;
                draggedElement.style.left = `${x}px`;
                draggedElement.style.top = `${y}px`;
            });
            window.addEventListener('mouseup', () => draggedElement = null);

            document.getElementById('call-next-btn').addEventListener('click', () => gameInstance.callNextEntrant());
            document.getElementById('rulebook-btn').addEventListener('click', () => UI.toggleTerminal("rulebook"));
            document.getElementById('wanted-db-btn').addEventListener('click', () => UI.toggleTerminal("wanted"));
            document.getElementById('scanner-btn').addEventListener('click', UI.toggleScanner);
            document.getElementById('shop-btn').addEventListener('click', () => UI.toggleTerminal("shop"));
            document.getElementById('close-terminal-btn').addEventListener('click', () => UI.toggleTerminal(null));
            document.getElementById('alert-guards-btn').addEventListener('click', () => gameInstance.resolveBreach());
            document.getElementById('desk-surface').addEventListener('click', (e) => {
                if (e.target.id === 'desk-surface') UI.clearCompareSelection();
            });
            document.getElementById('stamp-pass').addEventListener('click', () => gameInstance.processVerdict('pass'));
            document.getElementById('stamp-reject').addEventListener('click', () => gameInstance.processVerdict('reject'));
            document.getElementById('arrest-btn').addEventListener('click', () => gameInstance.processVerdict('arrest'));
            document.getElementById('start-game-btn').addEventListener('click', () => {
                document.getElementById('start-screen').classList.add('hidden');
                gameInstance.startDay();
            });
            document.getElementById('reset-save-btn').addEventListener('click', () => {
                gameInstance.resetSave();
                alert("データを初期化しました。");
                location.reload();
            });
            document.getElementById('next-day-btn').addEventListener('click', () => {
                document.getElementById('end-day-screen').classList.add('hidden');
                document.getElementById('end-duty-btn').classList.add('hidden');
                gameInstance.startDay();
            });

            const endDutyBtn = document.getElementById('end-duty-btn');
            endDutyBtn.addEventListener('click', () => gameInstance.endDay());

            document.getElementById('interrogate-btn').addEventListener('click', () => {
                if (!gameInstance.currentEntrant) return;
                Sound.play('talk');
                UI.setDialogue(gameInstance.currentEntrant.isForged ? "「ええと、それには理由が…」" : "「何か問題でも？ 全て揃っていますが。」");
            });
        },

        updateHeader(game) {
            document.getElementById('date-display').innerText = game.currentDateStr;
            document.getElementById('clock-display').innerText = `${String(game.time.hours).padStart(2, '0')}:${String(game.time.minutes).padStart(2, '0')}`;
            document.getElementById('score-display').innerText = `クレジット: ${game.credits}`;
            // Strikes hidden for v2.5 Mystery Update
            document.getElementById('strikes-display').innerText = `処理数: ${game.processedToday}/${game.quota}`;
            document.getElementById('favor-gov').innerText = `G: ${game.factionGov}`;
            document.getElementById('favor-res').innerText = `R: ${game.factionRes}`;
        },
        updateStatusBar(game) { this.updateHeader(game); },
        updateFactionDisplay(game) {
            this.updateHeader(game);
            if (game.factionGov < 10) UI.setDialogue("警告：政府からの信用が危険水域に達しています。即刻解任の恐れがあります。");
        },

        setNightMode(active) {
            const overlay = document.getElementById('night-overlay');
            if (active) {
                overlay.classList.remove('hidden');
                document.body.classList.add('night-theme');
            } else {
                overlay.classList.add('hidden');
                document.body.classList.remove('night-theme');
            }
        },

        showFenceAlert(active) {
            document.getElementById('fence-alert').classList.toggle('hidden', !active);
            document.getElementById('alert-guards-btn').classList.toggle('hidden', !active);
            if (active) {
                document.getElementById('game-container').classList.add('siren-active');
            } else {
                document.getElementById('game-container').classList.remove('siren-active');
            }
        },

        updateQueueCCTV() {
            const queue = document.getElementById('queue-shadows');
            queue.innerHTML = '';
            for (let i = 0; i < 5; i++) {
                let p = document.createElement('div');
                p.className = 'queue-person';
                p.style.opacity = 1 - (i * 0.2);
                queue.appendChild(p);
            }
        },

        updateClock(time) {
            document.getElementById('clock-display').innerText = `${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}`;
        },

        showWorkspace() {
            document.getElementById('desk-view').classList.remove('hidden');
            document.getElementById('entrant-view').classList.remove('hidden');
        },

        renderFace(container, face) {
            container.innerHTML = '';
            container.style.backgroundColor = face.skinTone;

            // Hair
            if (face.hairStyle > 0) {
                const hair = document.createElement('div');
                hair.className = `face-part hair hair-style-${face.hairStyle}`;
                hair.style.backgroundColor = face.hairColor;
                container.appendChild(hair);
            }

            // Eyebrows
            const eyebrows = document.createElement('div');
            eyebrows.className = 'face-part eyebrows';
            eyebrows.innerHTML = '<div class="eyebrow"></div><div class="eyebrow"></div>';
            eyebrows.querySelectorAll('.eyebrow').forEach(e => e.style.backgroundColor = face.hairColor);
            container.appendChild(eyebrows);

            // Eyes
            const eyes = document.createElement('div');
            eyes.className = 'face-part eyes';
            eyes.innerHTML = '<div class="eye"></div><div class="eye"></div>';
            container.appendChild(eyes);

            // Nose
            const nose = document.createElement('div');
            nose.className = 'face-part nose';
            container.appendChild(nose);

            // Mouth
            const mouth = document.createElement('div');
            mouth.className = 'face-part mouth';
            container.appendChild(mouth);

            // Beard
            if (face.hasBeard) {
                const beard = document.createElement('div');
                beard.className = 'face-part beard';
                beard.style.backgroundColor = face.hairColor;
                container.appendChild(beard);
            }
        },

        showEntrant(entrant) {
            document.getElementById('shutter').classList.add('shutter-open');
            document.getElementById('call-next-btn').disabled = true;
            document.getElementById('action-stamps').classList.remove('hidden');
            const sprite = document.getElementById('entrant-sprite');
            sprite.classList.remove('hidden');
            const head = sprite.querySelector('.entrant-head');

            UI.renderFace(head, entrant.trueFace);

            head.classList.add('compare-target');
            head.dataset.type = 'face';
            head.dataset.value = entrant.trueFace.id;
            head.onclick = UI.handleCompareClick;

            let greeting = "「お願いします。」";
            if (entrant.storyType === "refugee") greeting = "「家族が向こうで待っています。どうか、通してください...」";
            else if (entrant.storyType === "resistance") greeting = "「...同志よ。この国の未来のために、協力してくれないか？」";
            else if (entrant.storyType === "diplomat") greeting = "「 Ministry の監査官だ。私の書類に不備はないな？」";
            UI.setDialogue(greeting);
        },

        closeShutter() {
            document.getElementById('shutter').classList.remove('shutter-open');
            setTimeout(() => {
                document.getElementById('entrant-sprite').classList.add('hidden');
                document.getElementById('call-next-btn').disabled = false;
                document.getElementById('action-stamps').classList.add('hidden');
                document.getElementById('arrest-btn').classList.add('hidden');
                document.getElementById('interrogate-btn').disabled = true;
                UI.setDialogue("...");
            }, 500);
        },

        setDialogue(text) { document.getElementById('dialogue-text').innerText = text; },

        clearDesk() {
            document.getElementById('desk-surface').innerHTML = '<div id="comparison-feedback" class="hidden"></div>';
            UI.clearCompareSelection();
        },

        spawnDocuments(docs) {
            const desk = document.getElementById('desk-surface');
            let offsetX = 50;
            docs.forEach(doc => {
                let el = document.createElement('div');
                el.className = 'document';
                el.style.left = `${offsetX}px`;
                el.style.top = `50px`;
                el.onmousedown = (e) => {
                    if (e.target.classList.contains('compare-target')) return;
                    draggedElement = el;
                    dragOffsetX = e.clientX - el.getBoundingClientRect().left;
                    dragOffsetY = e.clientY - el.getBoundingClientRect().top;
                    highestZ++;
                    el.style.zIndex = highestZ;
                };
                let header = document.createElement('div');
                header.className = 'doc-header';
                header.innerText = doc.type;
                el.appendChild(header);

                if (doc.type === "パスポート") {
                    el.classList.add('doc-passport');
                    let photoContainer = document.createElement('div');
                    photoContainer.className = 'passport-photo compare-target';
                    photoContainer.dataset.type = 'face';
                    photoContainer.dataset.value = doc.photo.id; // Corrected to use .id for comparison
                    photoContainer.onclick = UI.handleCompareClick;

                    let phead = document.createElement('div');
                    phead.className = 'passport-photo-head';
                    UI.renderFace(phead, doc.photo);

                    photoContainer.appendChild(phead);
                    el.appendChild(photoContainer);
                } else {
                    el.classList.add('doc-permit');
                }

                for (let [key, val] of Object.entries(doc)) {
                    if (key === 'type' || key === 'photo') continue;
                    let row = document.createElement('div');
                    row.className = 'doc-row';
                    let label = document.createElement('span');
                    label.className = 'doc-label';
                    label.innerText = key;
                    let value = document.createElement('span');
                    value.className = 'doc-value compare-target';
                    value.innerText = val;
                    value.dataset.type = key;
                    value.dataset.value = val;
                    value.onclick = UI.handleCompareClick;
                    row.appendChild(label);
                    row.appendChild(value);
                    el.appendChild(row);
                }
                desk.appendChild(el);
                offsetX += 40;
            });
            document.getElementById('desk-view').classList.add('compare-mode');
        },

        handleCompareClick(e) {
            e.stopPropagation();
            const target = e.currentTarget;
            Sound.play('click');
            if (compareElements.includes(target)) {
                target.classList.remove('compare-selected');
                compareElements = compareElements.filter(el => el !== target);
                return;
            }
            if (compareElements.length < 2) {
                target.classList.add('compare-selected');
                compareElements.push(target);
                if (compareElements.length === 2) UI.checkDiscrepancy();
            }
        },

        checkDiscrepancy() {
            const [el1, el2] = compareElements;
            let val1 = el1.dataset.value, val2 = el2.dataset.value;
            const type1 = el1.dataset.type, type2 = el2.dataset.type;
            let isMatch = false;

            if (type1 === 'face' && type2 === 'face') isMatch = (val1 === val2);
            else if ((type1 === 'date' && type2 === '有効期限') || (type1 === '有効期限' && type2 === 'date')) {
                let curr = type1 === 'date' ? val1 : val2, exp = type1 === '有効期限' ? val1 : val2;
                isMatch = (exp >= curr);
            }
            else if ((type1 === 'rule' && val1 === 'No Contraband') || (type2 === 'rule' && val2 === 'No Contraband')) {
                let scanVal = (type1 === 'scan' ? val1 : (type2 === 'scan' ? val2 : null));
                isMatch = (scanVal !== 'true');
            }
            else if ((type1 === '発行都市' && type2 === '国籍') || (type1 === '国籍' && type2 === '発行都市')) {
                const city = type1 === '発行都市' ? val1 : val2;
                const nat = type1 === '国籍' ? val1 : val2;
                const country = NATIONALITIES.find(n => n.name === nat);
                isMatch = country && country.cities.includes(city);
            }
            else if (type1 === type2 || val1 === val2) isMatch = (val1 === val2);

            if (isMatch) {
                UI.showCompareFeedback("一致", "green");
                if (gameInstance.currentEntrant && gameInstance.currentEntrant.isWanted) {
                    document.getElementById('arrest-btn').classList.remove('hidden');
                }
            } else {
                UI.showCompareFeedback("不一致を検出", "red");
                document.getElementById('interrogate-btn').disabled = false;
                // If they are wanted but documents don't match, we might still want to allow arrest if we found a match elsewhere, 
                // but usually, a mismatch alone shouldn't trigger arrest unless isWanted is true and we know it.
                if (gameInstance.currentEntrant && gameInstance.currentEntrant.isWanted) document.getElementById('arrest-btn').classList.remove('hidden');
            }
            setTimeout(() => UI.clearCompareSelection(), 1000);
        },

        clearCompareSelection() {
            compareElements.forEach(el => el.classList.remove('compare-selected'));
            compareElements = [];
        },

        showCompareFeedback(msg, color) {
            const fb = document.getElementById('comparison-feedback');
            fb.innerText = msg; fb.style.borderColor = color; fb.style.color = color;
            fb.classList.remove('hidden');
            setTimeout(() => fb.classList.add('hidden'), 1500);
            document.querySelectorAll('.compare-target').forEach(el => el.onclick = UI.handleCompareClick);
        },

        toggleTerminal(mode = null) {
            const term = document.getElementById('terminal-screen');
            const content = document.getElementById('terminal-content');
            if (!mode) { term.classList.add('hidden'); return; }
            term.classList.remove('hidden');
            content.innerHTML = '';

            if (mode === "rulebook") {
                content.innerHTML = '<h2>ベリヌ共和国 規則書</h2>';
                gameInstance.rulebook.forEach(r => content.innerHTML += `<p>${r}</p>`);
                content.innerHTML += `<p>5. 密輸品の持ち込み禁止: <span class="doc-value compare-target" data-type="rule" data-value="No Contraband">[規則]</span></p>`;
                content.innerHTML += `<p>本日の日付: <span class="doc-value compare-target" data-type="date" data-value="${gameInstance.currentDateStr}">${gameInstance.currentDateStr}</span></p>`;

                content.innerHTML += '<h3>承認された発行都市</h3>';
                const NATIONALITIES = [
                    { name: "ベリヌ共和国", cities: ["ベリヌ", "イースト・ピア", "ハイ・ロック"] },
                    { name: "キアスト連邦", cities: ["シンル", "キア・シティ", "ドール"] },
                    { name: "ドルムク公国", cities: ["ムク", "ドルン", "オズ"] },
                    { name: "サルバニア王国", cities: ["サルバ", "王都ルナ", "セントラル"] },
                    { name: "ルギス連合", cities: ["ルギ", "スネーク", "ミスト"] },
                    { name: "ゼノス帝国", cities: ["ゼノグラード", "鉄の街", "帝都ヴェガ"] }
                ];
                NATIONALITIES.forEach(n => {
                    content.innerHTML += `<p><strong>${n.name}</strong>: ${n.cities.join(", ")}</p>`;
                });
            } else if (mode === "wanted") {
                content.innerHTML = '<h2>指名手配リスト</h2>';
                if (gameInstance.wantedList) {
                    let w = gameInstance.wantedList;
                    content.innerHTML = `
                        <div style="display:flex; gap:20px; align-items: center;">
                            <div id="wanted-face-container" class="compare-target" data-type="face" data-value="${w.face.id}" style="width: 80px; height: 100px; border: 2px solid #0f0; position: relative; overflow: hidden;"></div>
                            <div>
                                <p>氏名: <span class="doc-value compare-target" data-type="氏名" data-value="${w.name}">${w.name}</span></p>
                                <p>罪状: テロリズム / 文書偽造</p>
                            </div>
                        </div>`;
                    UI.renderFace(content.querySelector('#wanted-face-container'), w.face);
                } else { content.innerHTML += '<p>手配中の人物はいません。</p>'; }
            } else if (mode === "shop") {
                content.innerHTML = '<h2>アップグレード・ショップ</h2><div class="shop-list"></div>';
                const items = [
                    { id: 'deskLight', name: 'デスクライト', price: 50, desc: '夜間勤務時の視認性を向上させます。' },
                    { id: 'fastStamp', name: '高速スタンプ', price: 75, desc: 'スタンプのアニメーションを短縮します。' },
                    { id: 'scannerV2', name: '高性能スキャナー', price: 100, desc: '（準備中）高度な解析が可能になります。' }
                ];
                const list = content.querySelector('.shop-list');
                items.forEach(item => {
                    const bought = gameInstance.upgrades[item.id];
                    list.innerHTML += `
                        <div class="shop-item">
                            <div class="item-info">
                                <h4>${item.name}</h4>
                                <p>${item.desc}</p>
                                <p>価格: ${item.price}c</p>
                            </div>
                            <button class="buy-btn" onclick="gameInstance.buyUpgrade('${item.id}', ${item.price})" ${bought || gameInstance.credits < item.price ? 'disabled' : ''}>${bought ? '購入済' : '購入'}</button>
                        </div>`;
                });
            }
            setTimeout(() => content.querySelectorAll('.compare-target').forEach(el => el.onclick = UI.handleCompareClick), 50);
        },

        showEndDayScreen(day, proc, cor, pen, initC, expC, curC, fam) {
            document.getElementById('end-day-number').innerText = day;
            document.getElementById('summary-processed').innerText = proc;
            document.getElementById('summary-correct').innerText = cor;
            document.getElementById('summary-penalties').innerText = pen;
            document.getElementById('summary-savings').innerText = initC;
            document.getElementById('summary-rent').innerText = `-${expC}`;
            document.getElementById('summary-total').innerText = curC;

            // Re-label pen if needed, but keeping as pen fee is fine.
            // Add family status display if we find a place, or just reuse a field.
            UI.showMessage(`家族の健康状態: ${fam}%`);

            document.getElementById('end-day-screen').classList.remove('hidden');
        },

        showFeedback(msg, color) { UI.setDialogue(msg); },

        toggleScanner() {
            if (!gameInstance.currentEntrant) return;
            const sprite = document.getElementById('entrant-sprite');
            if (sprite.classList.contains('scanned')) {
                sprite.classList.remove('scanned');
                let overlay = document.getElementById('scanner-overlay');
                if (overlay) overlay.remove();
                UI.setDialogue("スキャナー停止。");
                return;
            }
            sprite.classList.add('scanned');
            UI.setDialogue("スキャナー作動中。荷物を解析...");
            let overlay = document.createElement('div');
            overlay.id = 'scanner-overlay';
            Object.assign(overlay.style, {
                position: 'absolute',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                border: '4px dashed #0f0',
                backgroundColor: 'rgba(0, 255, 0, 0.2)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: '#0f0',
                fontWeight: 'bold',
                zIndex: '20',
                textShadow: '2px 2px 2px #000'
            });
            overlay.innerHTML = gameInstance.currentEntrant.contraband ? `<span class="doc-value compare-target" data-type="scan" data-value="true" style="background:#000; color:#0f0; padding:5px; border:1px solid #0f0;">密輸品を検知</span>` : `<span class="doc-value compare-target" data-type="scan" data-value="false" style="background:#000; color:#0f0; padding:5px; border:1px solid #0f0;">異常なし</span>`;
            sprite.appendChild(overlay);
            setTimeout(() => { let tgt = overlay.querySelector('.compare-target'); if (tgt) tgt.onclick = UI.handleCompareClick; }, 50);
        }
    };

    // Entry Point
    document.addEventListener('DOMContentLoaded', () => UI.initUI());
})();
