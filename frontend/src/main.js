import { Game } from './engine/Game.js';
import AuthManager from './auth/AuthManager.js';
import './index.css';

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}

function initGame() {
    const startScreen = document.getElementById('start-screen');
    const playBtn = document.getElementById('play-btn');
    const gameHud = document.getElementById('game-hud');
    const uiLayer = document.getElementById('ui-layer');

    if (!playBtn || !startScreen || !uiLayer) {
        console.error('Required DOM elements not found');
        return;
    }

    const game = new Game();
    let authManager = null;

    playBtn.addEventListener('click', async () => {
        startScreen.classList.add('hidden');
        
        authManager = new AuthManager(uiLayer);
        authManager.onAuthComplete = (user) => {
            gameHud.classList.remove('hidden');
            game.init(user);
            const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
            if (!isCoarse && document.body.requestPointerLock) document.body.requestPointerLock();
        };
    });

    document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement !== document.body) {
        }
    });
}
