import { GameEngine } from './game-engine.js';
import { GameUI } from './ui.js';

const engine = new GameEngine();
const ui = new GameUI();

let timerInterval;
const REFRESH_RATE = 100; // ms

document.addEventListener('DOMContentLoaded', () => {
    ui.showStartScreen();

    // Event Listeners
    document.getElementById('btn-start').addEventListener('click', startGame);
    document.getElementById('btn-restart').addEventListener('click', startGame);

    document.getElementById('btn-ok').addEventListener('click', () => handleDecision('OK'));
    document.getElementById('btn-alert').addEventListener('click', () => {
        // Pause timer while selecting alert?
        // Rules say: "Avaliar documentos sob pressão de tempo". 
        // Usually opening a modal pauses the timer in casual games, else it's panic induction.
        // Let's PAUSE the timer for fairness when selecting the Specific Alert type, 
        // as looking for the button takes mechanical time not cognitive time.
        pauseTimer();
        ui.openAlertModal((selectedId) => {
            handleDecision('ALERT', selectedId);
        });
    });

    document.getElementById('btn-cancel-alert').addEventListener('click', () => {
        ui.closeAlertModal();
        resumeTimer();
    });
});

function startGame() {
    engine.start();
    ui.showGameScreen();
    ui.updateHUD(engine.score, engine.lives, engine.level);
    nextTurn();
}

function nextTurn() {
    const scenario = engine.nextTurn();

    if (scenario === 'VICTORY') {
        endGame();
        return;
    }

    if (!scenario) {
        endGame();
        return;
    }

    ui.renderScenario(scenario);
    ui.updateHUD(engine.score, engine.lives, engine.level);

    startTimer();
}

let timeLeft;
let timeLimit;

function startTimer() {
    clearInterval(timerInterval);
    timeLimit = engine.getTimeLimit();
    timeLeft = timeLimit;

    updateTimerUI();

    timerInterval = setInterval(() => {
        timeLeft -= 0.1;
        updateTimerUI();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            const result = engine.handleTimeout();
            handleResult(result);
        }
    }, REFRESH_RATE);
}

function pauseTimer() {
    clearInterval(timerInterval);
}

function resumeTimer() {
    // Only resume if not 0
    if (timeLeft > 0) {
        timerInterval = setInterval(() => {
            timeLeft -= 0.1;
            updateTimerUI();

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                const result = engine.handleTimeout();
                handleResult(result);
            }
        }, REFRESH_RATE);
    }
}

function updateTimerUI() {
    const percent = (timeLeft / timeLimit) * 100;
    ui.updateTimer(percent);
}

function handleDecision(decision, alertId = null) {
    clearInterval(timerInterval);
    const result = engine.checkAnswer(decision, alertId);
    handleResult(result);
}

function handleResult(result) {
    ui.updateHUD(engine.score, engine.lives, engine.level);

    // Show feedback then go next
    ui.showFeedback(result, () => {
        if (engine.lives <= 0) {
            endGame();
        } else {
            nextTurn();
        }
    });
}

function endGame() {
    clearInterval(timerInterval);
    const stats = engine.getStats();
    ui.showGameOverScreen(stats);
}
