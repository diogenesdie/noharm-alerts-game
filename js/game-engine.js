import { scenarios } from './scenarios.js';
import { AlertLevel } from './alerts.js';

export class GameEngine {
    constructor() {
        this.score = 0;
        this.lives = 3;
        this.level = 1; // 1: Easy, 2: Medium, 3: Hard (based on rounds)
        this.round = 0;
        this.scenarios = [];
        this.currentScenario = null;
        this.correctAnswers = 0;
        this.mistakes = 0;
        this.history = []; // Track results for end game stats
    }

    start() {
        this.score = 0;
        this.lives = 3;
        this.round = 0;
        this.correctAnswers = 0;
        this.mistakes = 0;
        this.history = [];
        // Shuffle scenarios for replayability
        this.scenarios = this.shuffle([...scenarios]);
        this.nextTurn();
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    nextTurn() {
        if (this.lives <= 0) return null; // Game Over
        if (this.round >= this.scenarios.length) return 'VICTORY'; // Or loop/end

        this.currentScenario = this.scenarios[this.round];
        this.round++;
        this.updateLevel();
        return this.currentScenario;
    }

    updateLevel() {
        if (this.round <= 5) this.level = 1; // Easy
        else if (this.round <= 12) this.level = 2; // Medium
        else this.level = 3; // Hard
    }

    getTimeLimit() {
        if (this.level === 1) return 20;
        if (this.level === 2) return 15;
        return 12;
    }

    // Returns result object: { success: boolean, points: number, message: string, fatal: boolean }
    checkAnswer(playerDecision, selectedAlertId = null) {
        const scenario = this.currentScenario;
        const expectedAlert = scenario.expectedAlert;
        const isPrescriptionOK = expectedAlert === null;

        // 1. Player says OK
        if (playerDecision === 'OK') {
            if (isPrescriptionOK) {
                this._addScore(50);
                this.correctAnswers++;
                this._logHistory(true);
                return { success: true, points: 50, message: 'Prescrição correta!', fatal: false };
            } else {
                // FAILED: Missed an alert
                const penalty = this._applyPenalty(expectedAlert.level);
                this.mistakes++;
                this._logHistory(false);
                return {
                    success: false,
                    points: penalty.pointsLost,
                    livesLost: penalty.livesLost,
                    message: `ERRO! Paciente tinha ${expectedAlert.name}. ${expectedAlert.description}`,
                    fatal: true,
                    correctAlert: expectedAlert
                };
            }
        }

        // 2. Player says ALERT
        if (playerDecision === 'ALERT') {
            if (isPrescriptionOK) {
                // False positive (detected alert where there was none)
                // Rules say: "Se acertar: ... Se errar o tipo: ...". 
                // Doesn't explicitly say what happens if you say Alert on an OK prescription.
                // Let's assume it's a mistake similar to missing an alert, or a smaller penalty.
                // Let's implement as a small penalty without life loss logic for now, or treat as "Errou o tipo".
                // Let's treat it as a mistake.
                this.score -= 25;
                this.mistakes++;
                this._logHistory(false);
                return { success: false, points: -25, message: 'Prescrição estava OK!', fatal: false };
            } else {
                // There IS an alert
                if (selectedAlertId === expectedAlert.id) {
                    // Correct Alert Identification
                    this._addScore(100);
                    this.correctAnswers++;
                    this._logHistory(true);
                    return { success: true, points: 100, message: `Bem observado! ${expectedAlert.name}.`, fatal: false };
                } else {
                    // Correctly identified there was a problem, but wrong classification
                    this._addScore(25);
                    this.mistakes++; // Technically a partial success, but missed the specific diagnosis
                    this._logHistory(false); // Let's log as partial?
                    return {
                        success: false, // it's not a full success
                        partial: true,
                        points: 25,
                        message: `Era ${expectedAlert.name}, não ${selectedAlertId}.`,
                        fatal: false,
                        correctAlert: expectedAlert
                    };
                }
            }
        }
    }

    handleTimeout() {
        const scenario = this.currentScenario;
        if (scenario.expectedAlert) {
            const penalty = this._applyPenalty(scenario.expectedAlert.level);
            this.mistakes++;
            this._logHistory(false);
            return {
                success: false,
                points: penalty.pointsLost,
                livesLost: penalty.livesLost,
                message: `Tempo esgotado! Alert não identificado: ${scenario.expectedAlert.name}`,
                fatal: true,
                correctAlert: scenario.expectedAlert
            };
        } else {
            // Time out on an OK prescription
            // Treat as error
            this.lives -= 0.5; // Arbitrary penalty for sleeping on the job?
            this.mistakes++;
            this._logHistory(false);
            return { success: false, points: -25, livesLost: 0.5, message: 'Tempo esgotado! Prescrição estava OK.', fatal: true };
        }
    }

    _applyPenalty(alertLevel) {
        if (alertLevel === AlertLevel.HIGH) {
            this.lives -= 1;
            return { livesLost: 1, pointsLost: 0 };
        } else if (alertLevel === AlertLevel.MEDIUM) {
            this.lives -= 0.5;
            return { livesLost: 0.5, pointsLost: 0 };
        } else {
            // Low level
            this.score -= 25;
            return { livesLost: 0, pointsLost: -25 };
        }
    }

    _addScore(points) {
        this.score += points;
    }

    _logHistory(success) {
        this.history.push({
            scenarioId: this.currentScenario.id,
            success: success
        });
    }

    getStats() {
        const total = this.history.length;
        const accuracy = total === 0 ? 0 : Math.round((this.correctAnswers / total) * 100);
        let rank = "Precisa de mais NoHarm na vida 😅";
        if (accuracy >= 90) rank = "Farmacêutico Clínico Sênior 🏆";
        else if (accuracy >= 70) rank = "Residente Atento 💊";
        else if (accuracy >= 50) rank = "Estagiário Esforçado 📚";

        return {
            score: this.score,
            correct: this.correctAnswers,
            mistakes: this.mistakes,
            accuracy: accuracy,
            rank: rank
        };
    }
}
