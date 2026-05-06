import config from './config.js';

export function startGame() {
    if (!window.game) {
        window.game = new Phaser.Game(config);
    }
    return window.game;
}

window.addEventListener('load', () => {
    startGame();
});
