import { audioSettings, setBgmMuted, setBgmVolume, setSfxMuted, setSfxVolume } from './audio.js';
import { input } from './input.js';
import { state } from './state.js';
import { roundedRectPath } from './canvasUtils.js';

export class OptionsScreen {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.items = [
            { id: 'twinStick', label: 'Twin-stick', x: 100, y: 185, width: 280, height: 70 },
            { id: 'tank', label: 'Tank Controls', x: 420, y: 185, width: 280, height: 70 },
            { id: 'bgmDown', label: '-', x: 100, y: 310, width: 64, height: 58 },
            { id: 'bgmUp', label: '+', x: 178, y: 310, width: 64, height: 58 },
            { id: 'bgmMute', label: 'Mute BGM', x: 620, y: 310, width: 150, height: 58 },
            { id: 'sfxDown', label: '-', x: 100, y: 455, width: 64, height: 58 },
            { id: 'sfxUp', label: '+', x: 178, y: 455, width: 64, height: 58 },
            { id: 'sfxMute', label: 'Mute SFX', x: 620, y: 455, width: 150, height: 58 },
            { id: 'back', label: 'Back to Title', x: 290, y: 625, width: 220, height: 62 },
        ];
        this.hoveredOption = 0;
        this.lastMouseX = input.mouseX;
        this.lastMouseY = input.mouseY;
    }
    resetSelection() {
        this.hoveredOption = 0;
        this.lastMouseX = input.mouseX;
        this.lastMouseY = input.mouseY;
    }
    navigate(direction) {
        this.hoveredOption = (this.hoveredOption + direction + this.items.length) % this.items.length;
    }
    update() {
        if (input.mouseX === this.lastMouseX && input.mouseY === this.lastMouseY) return;
        this.lastMouseX = input.mouseX;
        this.lastMouseY = input.mouseY;
        let hoveredOption = this.items.findIndex(item =>
            input.mouseX >= item.x
            && input.mouseX <= item.x + item.width
            && input.mouseY >= item.y
            && input.mouseY <= item.y + item.height
        );
        if (hoveredOption !== -1) this.hoveredOption = hoveredOption;
    }
    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.fillStyle = '#260d83';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = 'white';
        ctx.font = '48px Bagel Fat One';
        ctx.fillText('Options', this.canvas.width / 2, 72);
        ctx.font = '18px Bagel Fat One';
        ctx.fillText('Mouse or D-pad: select | Enter / bottom button: activate', this.canvas.width / 2, 112);
        ctx.font = '24px Bagel Fat One';
        ctx.fillText('Control Scheme', this.canvas.width / 2, 165);
        ctx.fillText('BGM Volume', this.canvas.width / 2, 295);
        ctx.fillText('SFX Volume', this.canvas.width / 2, 440);
        this.drawVolumeMeter('bgm', 320);
        this.drawVolumeMeter('sfx', 465);
        this.items.forEach((item, index) => this.drawButton(item, index));
    }
    drawVolumeMeter(channel, y) {
        const ctx = this.ctx;
        const volume = audioSettings[`${channel}Volume`];
        const isMuted = audioSettings[`${channel}Muted`];
        const x = 285;
        const width = 300;
        ctx.fillStyle = '#ffffff35';
        ctx.fillRect(x, y + 20, width, 16);
        ctx.fillStyle = isMuted ? '#777777' : '#38c4b5';
        ctx.fillRect(x, y + 20, width * volume, 16);
        ctx.font = '17px Bagel Fat One';
        ctx.fillStyle = 'white';
        ctx.fillText(isMuted ? 'Muted' : `${Math.round(volume * 100)}%`, x + width / 2, y + 55);
    }
    drawButton(item, index) {
        const ctx = this.ctx;
        const isControl = item.id === 'twinStick' || item.id === 'tank';
        const isCurrentControl = (item.id === 'twinStick' && state.controlScheme === 'twinStick')
            || (item.id === 'tank' && state.controlScheme === 'tank');
        let label = item.label;
        if (isControl && isCurrentControl) label += ' (Current)';
        if (item.id === 'bgmMute' && audioSettings.bgmMuted) label = 'Unmute BGM';
        if (item.id === 'sfxMute' && audioSettings.sfxMuted) label = 'Unmute SFX';
        ctx.save();
        ctx.fillStyle = isCurrentControl ? '#167f78' : '#ffffff20';
        roundedRectPath(ctx, item.x, item.y, item.width, item.height, 14);
        ctx.fill();
        ctx.strokeStyle = index === this.hoveredOption ? 'rgba(190, 255, 249, 0.72)' : '#ffffff65';
        ctx.lineWidth = index === this.hoveredOption ? 3 : 2;
        if (index === this.hoveredOption) {
            ctx.shadowColor = 'rgba(126, 255, 242, 0.75)';
            ctx.shadowBlur = 20;
        }
        roundedRectPath(ctx, item.x, item.y, item.width, item.height, 14);
        ctx.stroke();
        ctx.font = '22px Bagel Fat One';
        ctx.fillStyle = 'white';
        ctx.fillText(label, item.x + item.width / 2, item.y + item.height / 2 + 8, item.width - 12);
        ctx.restore();
    }
    activateHovered() {
        const item = this.items[this.hoveredOption];
        if (!item) return;
        switch (item.id) {
            case 'twinStick':
                state.controlScheme = 'twinStick';
                break;
            case 'tank':
                state.controlScheme = 'tank';
                break;
            case 'bgmDown':
                setBgmVolume(Math.round((audioSettings.bgmVolume - 0.1) * 10) / 10);
                break;
            case 'bgmUp':
                setBgmVolume(Math.round((audioSettings.bgmVolume + 0.1) * 10) / 10);
                break;
            case 'bgmMute':
                setBgmMuted(!audioSettings.bgmMuted);
                break;
            case 'sfxDown':
                setSfxVolume(Math.round((audioSettings.sfxVolume - 0.1) * 10) / 10);
                break;
            case 'sfxUp':
                setSfxVolume(Math.round((audioSettings.sfxVolume + 0.1) * 10) / 10);
                break;
            case 'sfxMute':
                setSfxMuted(!audioSettings.sfxMuted);
                break;
            case 'back':
                state.gameState = 'starting';
                break;
            default:
                return;
        }
    }
    activateAt(x, y) {
        let itemIndex = this.items.findIndex(item =>
            x >= item.x
            && x <= item.x + item.width
            && y >= item.y
            && y <= item.y + item.height
        );
        if (itemIndex === -1) return false;
        this.hoveredOption = itemIndex;
        this.activateHovered();
        return true;
    }
}
