import { AlertType } from './alerts.js';

export class GameUI {
    constructor() {
        // Screens
        this.startScreen = document.getElementById('start-screen');
        this.gameScreen = document.getElementById('game-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');

        // HUD
        this.levelDisplay = document.getElementById('level-display');
        this.scoreDisplay = document.getElementById('score-display');
        this.livesDisplay = document.getElementById('lives-display');
        this.timerFill = document.getElementById('timer-fill');

        // Card
        this.patientData = document.getElementById('patient-data');
        this.patientTags = document.getElementById('patient-tags');
        this.medicationsList = document.getElementById('medications-list');
        this.prescriptionCard = document.getElementById('prescription-card');

        // Modals & Overlays
        this.alertModal = document.getElementById('alert-modal');
        this.alertOptions = document.getElementById('alert-options');
        this.feedbackOverlay = document.getElementById('feedback-overlay');
        this.feedbackTitle = document.getElementById('feedback-title');
        this.feedbackMessage = document.getElementById('feedback-message');
        this.feedbackContent = document.querySelector('.feedback-content');

        // Final Stats
        this.finalScore = document.getElementById('final-score');
        this.finalCorrect = document.getElementById('final-correct');
        this.finalMistakes = document.getElementById('final-mistakes');
        this.finalAccuracy = document.getElementById('final-accuracy');
        this.finalRank = document.getElementById('final-rank');

        // Bindings
        this.onAlertSelected = null; // Callback
    }

    showStartScreen() {
        this._showScreen(this.startScreen);
    }

    showGameScreen() {
        this._showScreen(this.gameScreen);
    }

    showGameOverScreen(stats) {
        this.finalScore.textContent = stats.score;
        this.finalCorrect.textContent = stats.correct;
        this.finalMistakes.textContent = stats.mistakes;
        this.finalAccuracy.textContent = `${stats.accuracy}%`;
        this.finalRank.textContent = stats.rank;
        this._showScreen(this.gameOverScreen);
    }

    _showScreen(screen) {
        [this.startScreen, this.gameScreen, this.gameOverScreen].forEach(s => {
            s.classList.add('hidden');
            s.classList.remove('active');
        });
        screen.classList.remove('hidden');
        screen.classList.add('active');
    }

    updateHUD(score, lives, level) {
        this.scoreDisplay.textContent = score;
        this.levelDisplay.textContent = level;

        let hearts = '';
        if (lives >= 1) hearts += '❤️'; else if (lives >= 0.5) hearts += '💔'; else hearts += '💀';
        if (lives >= 2) hearts += '❤️'; else if (lives >= 1.5) hearts += '💔'; else hearts += '💀';
        if (lives >= 3) hearts += '❤️'; else if (lives >= 2.5) hearts += '💔'; else hearts += '💀';

        // Fix for simpler display logic or just use repeat/trunc logic
        // Let's stick to full hearts for integers and broken for halfs if needed, 
        // but emojis are tricky with halfs.
        // Let's simplify: 
        const fullHearts = Math.floor(lives);
        const halfHeart = (lives % 1) !== 0;
        const emptyHearts = 3 - Math.ceil(lives);

        let heartStr = '❤️'.repeat(Math.max(0, fullHearts));
        if (halfHeart) heartStr += '💔';
        heartStr += '💀'.repeat(Math.max(0, emptyHearts));

        this.livesDisplay.textContent = heartStr;
    }

    updateTimer(percent) {
        this.timerFill.style.width = `${percent}%`;
        if (percent < 30) this.timerFill.style.backgroundColor = '#e63946';
        else if (percent < 60) this.timerFill.style.backgroundColor = '#ffbd00';
        else this.timerFill.style.backgroundColor = '#4cc9f0';
    }

    renderScenario(scenario) {
        // Patient
        const p = scenario.patient;
        this.patientData.innerHTML = `
            <p><strong>Nome:</strong> ${p.name}</p>
            <p><strong>Idade:</strong> ${p.age} anos</p>
            <p><strong>Peso:</strong> ${p.weight} kg</p>
        `;

        this.patientTags.innerHTML = '';
        p.tags.forEach(tag => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = tag;
            this.patientTags.appendChild(span);
        });

        // Meds
        this.medicationsList.innerHTML = '';
        scenario.prescriptions.forEach(med => {
            const li = document.createElement('li');
            li.className = 'med-item';
            li.innerHTML = `
                <span class="med-name">${med.name}</span>
                <span class="med-details">${med.dose} • ${med.frequency} • ${med.route}</span>
            `;
            this.medicationsList.appendChild(li);
        });

        // Reset Card State
        this.prescriptionCard.classList.remove('shake-anim', 'pulse-success');
    }

    openAlertModal(callback) {
        this.onAlertSelected = callback;
        this.alertOptions.innerHTML = '';

        Object.values(AlertType).forEach(type => {
            const btn = document.createElement('button');
            btn.className = 'btn-option';
            btn.textContent = type.name;
            btn.onclick = () => {
                this.closeAlertModal();
                if (this.onAlertSelected) this.onAlertSelected(type.id);
            };
            this.alertOptions.appendChild(btn);
        });

        this.alertModal.classList.remove('hidden');
    }

    closeAlertModal() {
        this.alertModal.classList.add('hidden');
    }

    showFeedback(result, onNext) {
        this.feedbackOverlay.classList.remove('hidden');

        // Reset classes
        this.feedbackContent.className = 'feedback-content';

        if (result.success) {
            this.feedbackTitle.textContent = "CORRETO!";
            this.feedbackContent.classList.add('feedback-success');
            // Sound effect placeholders?
        } else if (result.partial) {
            this.feedbackTitle.textContent = "QUASE!";
            this.feedbackContent.classList.add('feedback-warning');
        } else {
            this.feedbackTitle.textContent = "MITO ALTO!"; // Dramatic fail text or just ERRO
            if (result.fatal) this.feedbackTitle.textContent = "⚠️ ALERTA NÃO IDENTIFICADO!";
            else this.feedbackTitle.textContent = "ERROU!";

            this.feedbackContent.classList.add('feedback-error');

            // Shake effect on card behind overlay?
            this.prescriptionCard.classList.add('shake-anim');
        }

        this.feedbackMessage.textContent = result.message;

        const btnNext = document.getElementById('btn-next');
        btnNext.onclick = () => {
            this.feedbackOverlay.classList.add('hidden');
            onNext();
        };
    }
}
