import BootScene from './BootScene.js';
import PreloadScene from './PreloadScene.js';
import CharacterSelectScene from './CharacterSelectScene.js';
import GameScene from './GameScene.js';

const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoRound: true,
    backgroundColor: '#1a1a2e',
    render: {
        antialias: true,
        pixelArt: false,
        roundPixels: true
    },
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [BootScene, PreloadScene, CharacterSelectScene, GameScene]
};

export default config;
