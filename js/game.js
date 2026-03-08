// game.js - Core game loop and state management
import { generateEntrant, generateWantedList } from './generator.js';
import * as UI from './ui.js';

class Game {
    constructor() {
        this.baseDate = "1982.11.23";
        this.currentDay = 1;
        this.time = { hours: 6, minutes: 0 }; // 6:00 to 18:00
        this.timer = null;

        this.credits = 0;
        this.strikes = 0;
        this.maxStrikes = 3;

        // Daily stats
        this.processedToday = 0;
        this.correctToday = 0;
        this.penaltiesToday = 0;

        this.currentEntrant = null;
        this.wantedList = null;
        this.rulebook = [
            "1. Entrant must have a passport.",
            "2. All documents must be current (not expired).",
            "3. Foreigners require an Entry Visa."
        ];

        this.loadGame();
    }

    startDay() {
        this.time = { hours: 6, minutes: 0 };
        this.processedToday = 0;
        this.correctToday = 0;
        this.penaltiesToday = 0;

        // Setup new date string based on day offset
        let [y, m, d] = this.baseDate.split('.').map(Number);
        let dateObj = new Date(y, m - 1, d);
        dateObj.setDate(dateObj.getDate() + (this.currentDay - 1));
        this.currentDateStr = `${dateObj.getFullYear()}.${String(dateObj.getMonth() + 1).padStart(2, '0')}.${String(dateObj.getDate()).padStart(2, '0')}`;

        // Generate daily wanted criminal (starts day 2)
        if (this.currentDay >= 2) {
            this.wantedList = generateWantedList();
        } else {
            this.wantedList = null;
        }

        // Add new rules based on day
        if (this.currentDay == 2) {
            this.rulebook.push("4. Deny criminals on the Wanted List.");
        }

        UI.updateStatusBar(this);
        UI.showWorkspace();
        UI.clearDesk();
        UI.closeShutter();

        // Start Clock
        this.timer = setInterval(() => this.tickClock(), 1000); // 1 sec = 10 mins
    }

    tickClock() {
        if (!this.currentEntrant && Math.random() < 0.1 && UI.isShutterClosed()) {
            // Maybe auto-call or just wait for player
        }

        this.time.minutes += 10;
        if (this.time.minutes >= 60) {
            this.time.minutes = 0;
            this.time.hours++;
        }

        UI.updateClock(this.time);

        if (this.time.hours >= 18) {
            this.endDay();
        }
    }

    callNext() {
        if (this.currentEntrant) return; // Must process current first

        this.currentEntrant = generateEntrant(this.currentDateStr, this.currentDay);
        UI.showEntrant(this.currentEntrant);
        UI.spawnDocuments(this.currentEntrant.documents);
    }

    processVerdict(verdict) {
        // verdict = 'pass', 'reject', 'arrest'
        if (!this.currentEntrant) return;

        this.processedToday++;

        let shouldPass = !this.currentEntrant.isForged && !this.currentEntrant.isWanted;
        let shouldArrest = this.currentEntrant.isWanted;

        let correct = false;

        if (verdict === 'pass' && shouldPass) correct = true;
        else if (verdict === 'reject' && !shouldPass && !shouldArrest) correct = true;
        else if (verdict === 'arrest' && shouldArrest) correct = true;

        if (correct) {
            this.correctToday++;
            this.credits += 5; // 5 credits per correct
            if (verdict === 'arrest') this.credits += 10; // Bonus for arrest
            UI.showFeedback("APPROVED: Cleared", "green");
        } else {
            this.penaltiesToday++;
            this.strikes++;
            UI.showFeedback("CITATION: Protocol Violated", "red");
            if (this.strikes > 2) {
                this.credits -= 5 * (this.strikes - 2); // Fines start after 2 free strikes
            }
        }

        UI.updateStatusBar(this);
        this.currentEntrant = null;
        UI.clearDesk();
        UI.closeShutter();
    }

    endDay() {
        clearInterval(this.timer);
        this.timer = null;

        let rent = 20;
        let food = 10;
        let expenses = rent;

        this.credits -= expenses;

        UI.showEndDayScreen(this.currentDay, this.processedToday, this.correctToday, this.penaltiesToday, this.credits + expenses, expenses, this.credits);

        this.currentDay++;
        this.saveGame();
    }

    saveGame() {
        const state = {
            currentDay: this.currentDay,
            credits: this.credits
        };
        localStorage.setItem('borderInspectorSave', JSON.stringify(state));
    }

    loadGame() {
        const saved = localStorage.getItem('borderInspectorSave');
        if (saved) {
            const state = JSON.parse(saved);
            this.currentDay = state.currentDay;
            this.credits = state.credits;
        }
    }

    resetSave() {
        localStorage.removeItem('borderInspectorSave');
        this.currentDay = 1;
        this.credits = 0;
    }
}

export const gameInstance = new Game();
