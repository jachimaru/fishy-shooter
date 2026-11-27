import { input } from './input.js';
import { state } from './state.js';
import { roundedRectPath } from './canvasUtils.js';
export let abilityIcon; //for ability icon class and initialize function
export let shootIcon;
export let dashImage = 'assets/graphics/dash.png';
export let flipTurnImage = 'assets/graphics/flipturn.png';
export let rollImage = 'assets/graphics/roll.png';
export let bulletImage = 'assets/graphics/bullet.png'
export let laserImage = 'assets/graphics/laser.png'
export let biteImage = 'assets/graphics/bite.png'
export let moveAbilityX = 75;
export let moveAbilityY = 725;
export let shootAbilityX = 25;
export let shootAbilityY = 725;
export let mouthSelect;
export let moveSelect;
export let countdownNumber = 3;

let _canvas;
let _ctx;
export let upgradeSelect;

export class SelectionScreen{
    constructor(options, title){
        this.options = options;
        this.y = _canvas.height/2;
        this.size = 100;
        this.title = title;
        this.lastMouseX = input.mouseX;
        this.lastMouseY = input.mouseY;
        this.resetSelection();
    }
    update(){
        if (input.mouseX === this.lastMouseX && input.mouseY === this.lastMouseY) return;
        this.lastMouseX = input.mouseX;
        this.lastMouseY = input.mouseY;

        for (let i = 0; i < this.options.length; i++) {
            if (input.mouseX >= this.options[i].x
                && input.mouseX <= this.options[i].x + this.size
                && input.mouseY >= this.y
                && input.mouseY <= this.y + this.size) {
                this.hoveredOption = i;
                return;
            }
        }
    }
    navigate(direction){
        this.hoveredOption = (this.hoveredOption + direction + this.options.length) % this.options.length;
    }
    resetSelection(){
        this.hoveredOption = 0;
        this.selectedOption = null;
        this.lastMouseX = input.mouseX;
        this.lastMouseY = input.mouseY;
    }
    draw(){
        _ctx.clearRect(0, 0, _canvas.width, _canvas.height);
        this.drawBackground();
        this.drawOptions();
        this.drawTooltip();
    }
    drawBackground(){
        //just a fill background and text.
        _ctx.fillStyle = '#260d83'
        _ctx.fillRect(0, 0, _canvas.width, _canvas.height);
        _ctx.font = '48px Bagel Fat One';
        _ctx.fillStyle = 'white';
        _ctx.textAlign = 'center';
        _ctx.fillText(this.title, _canvas.width/2, 300);
        _ctx.font = '20px Bagel Fat One';
        _ctx.fillText('D-pad or mouse: select | Enter / bottom button: confirm', _canvas.width/2, 350);
    }
    drawOptions(){
        this.options.forEach((option, index) => {
            const image = new Image();
            image.src = option.image;
            _ctx.drawImage(image, option.x, this.y);
            if (index === this.hoveredOption) {
                _ctx.save();
                _ctx.shadowColor = 'rgba(126, 255, 242, 0.75)';
                _ctx.shadowBlur = 18;
                _ctx.strokeStyle = 'rgba(190, 255, 249, 0.72)';
                _ctx.lineWidth = 6;
                _ctx.beginPath();
                _ctx.arc(option.x + this.size / 2, this.y + this.size / 2, this.size / 2 + 4, 0, Math.PI * 2);
                _ctx.stroke();
                _ctx.restore();
            }
            _ctx.font = '24px Bagel Fat One';
            _ctx.fillStyle = 'white';
            _ctx.textAlign = 'center';
            _ctx.fillText(option.name, option.x + this.size/2, this.y - 10);
        })
    }
    drawTooltip(){
        //draw tooltip directly under the option clicked. X value should be this.options[n].x. Y should be this.y + 120. (20 pixels below the image)
        if (this.hoveredOption === null || this.hoveredOption === undefined || !this.options[this.hoveredOption]) {
        return; 
        }
        const option = this.options[this.hoveredOption];
        _ctx.fillStyle = '#ffffff65'
        _ctx.fillRect(option.x - 75, this.y + 120, this.size * 2.5, this.size * 1.5)
        _ctx.font = '18px Bagel Fat One';
        _ctx.fillStyle = 'white';
        _ctx.textAlign = 'center';
        _ctx.fillText(option.abilityName, option.x + this.size / 2, this.y + 140);
        _ctx.fillText(`Speed: ${option.speed}`, option.x + this.size / 2, this.y + 164);
        if (!state.mouthChosen) {
            _ctx.fillText(`Damage: ${option.damage}`, option.x + this.size / 2, this.y + 188);
        } else if (!state.movementChosen){
            _ctx.fillText(`Turning: ${option.maneuverability}`, option.x + this.size / 2, this.y + 188);
        }
        _ctx.fillText(`Distance: ${option.distance}`, option.x + this.size / 2, this.y + 212);
        _ctx.fillText(`Notes`, option.x + this.size / 2, this.y + 236);
        _ctx.fillText(option.abilityDescription, option.x + this.size / 2, this.y + 260);
    }
};

export class UpgradeSelectionScreen extends SelectionScreen {
    constructor(options, title){
        super(options, title);
        this.size = 220;
    }
    drawOptions(){
        this.options.forEach((option, index) => {
            _ctx.save();
            _ctx.fillStyle = '#ffffff20';
            roundedRectPath(_ctx, option.x, this.y, this.size, this.size, 16);
            _ctx.fill();
            _ctx.strokeStyle = index === this.hoveredOption ? 'rgba(190, 255, 249, 0.72)' : '#ffffff65';
            _ctx.lineWidth = index === this.hoveredOption ? 3 : 2;
            if (index === this.hoveredOption) {
                _ctx.shadowColor = 'rgba(126, 255, 242, 0.75)';
                _ctx.shadowBlur = 20;
            }
            roundedRectPath(_ctx, option.x, this.y, this.size, this.size, 16);
            _ctx.stroke();
            _ctx.restore();
            _ctx.font = '24px Bagel Fat One';
            _ctx.fillStyle = 'white';
            _ctx.textAlign = 'center';
            _ctx.fillText(option.name, option.x + this.size / 2, this.y + 48, this.size - 16);
            _ctx.font = '18px Bagel Fat One';
            option.description.split('\n').forEach((line, lineIndex) => {
                _ctx.fillText(line, option.x + this.size / 2, this.y + 96 + lineIndex * 30, this.size - 20);
            });
        });
    }
    drawTooltip(){}
}

export class AbilityIcon {
    constructor(x, y, image, progressFunction){
        this.x = x;
        this.y = y;
        this.image = new Image();
        this.image.src = image;
        this.width = 50;
        this.height = 50;
        this.getProgress = progressFunction;
        this.centerX = this.x + 25;
        this.centerY = this.y + 25;
        this.startAngle = -Math.PI / 2;
        this.radius = this.width / 2;
    }
    update(){

    }
    draw(){
        let progress = Math.max(0, Math.min(1, this.getProgress()));
        let endAngle = -Math.PI / 2 + (2 * Math.PI * progress)
        _ctx.drawImage(this.image, this.x, this.y, this.width, this.height)
        _ctx.globalAlpha = progress;
        _ctx.fillStyle = 'black';
        _ctx.beginPath()
        _ctx.moveTo(this.centerX, this.centerY)
        _ctx.arc(this.centerX, this.centerY, this.radius, this.startAngle, endAngle)
        _ctx.globalAlpha = 0.6;
        _ctx.fill();
        _ctx.globalAlpha = 1;
    }
};

export function setAbilityIcon(icon) {
    abilityIcon = icon;
}

export function setShootIcon(icon) {
    shootIcon = icon;
}

export function setCountdown(countdown) {
    countdownNumber = countdown;
}

export function initUI(canvas, ctx) {
    _ctx = ctx;
    _canvas = canvas;
    const attackOptions = [
        {
            name: 'Filter Feeder',
            image: bulletImage,
            speed: 2,
            damage: 2,
            distance: 2,
            x: 100,
            abilityName: 'Acid Bubbles',
            abilityDescription: 'Can shoot while moving.'
        },
        {
            name: 'Proboscus',
            image: laserImage,
            speed: 1,
            damage: 1,
            distance: 3,
            x: canvas.width/2 - 50,
            abilityName: 'Pressure Stream',
            abilityDescription: 'Cannot mve while shooting.'
        },
        {
            name: 'Mandibles',
            image: biteImage,
            speed: 3,
            damage: 3,
            distance: 1,
            x: canvas.width - 200,
            abilityName: 'Bite',
            abilityDescription: 'Restores health on kill.'
        }
    ];
    const moveOptions = [
        {
            name: 'Tentacles',
            image: flipTurnImage,
            speed: 2,
            maneuverability: 2,
            distance: 2,
            x: 100,
            abilityName: 'Flip Turn',
            abilityDescription: 'Turn 180 degrees.'
        },
        {
            name: 'Jet Propulsion',
            image: dashImage,
            speed: 3,
            maneuverability: 1,
            distance: 3,
            x: canvas.width/2 -50,
            abilityName: 'Jet Dash',
            abilityDescription: 'Dash forward at high speed.'
        },
        {
            name: 'Fins',
            image: rollImage,
            speed: 1,
            maneuverability: 3,
            distance: 1,
            x: canvas.width - 200,
            abilityName: 'Side Roll',
            abilityDescription: 'Rotate to the side.'
        }
    ];
    mouthSelect = new SelectionScreen(attackOptions, 'Choose an Attack Ability.');
    moveSelect = new SelectionScreen(moveOptions, 'Choose a Movement Ability.');
    upgradeSelect = new UpgradeSelectionScreen([], 'Choose an Upgrade');

}

export function drawUI(playerHealth){
    if (!input.isPaused) {
        shootIcon.draw();
        abilityIcon.draw();
        _ctx.font = '24px Bagel Fat One';
        _ctx.fillStyle = 'white';
        _ctx.textAlign = 'center';
        _ctx.fillText(`Health: ${playerHealth}`, 70, 25);
        if (state.gameState === 'bossFight') {
            _ctx.fillText(' ', _canvas.width / 2, 25);
        } else {
            _ctx.fillText(`Wave: ${state.currentWave} / ${Math.floor(state.wavesThisLevel)}`, _canvas.width - 75, 25)
            _ctx.fillText(`Enemies Defeated: ${state.enemiesDefeated} / ${state.enemiesThisWave}`, _canvas.width / 2, 25);
        }
        _ctx.fillText(`Level: ${state.currentLevel}`, _canvas.width - 60, _canvas.height - 25);
    } else if (input.isPaused) {
        drawPause();
    } 
    if (state.gameState === 'gameOver') {
        _ctx.clearRect(0, 0, _canvas.width, _canvas.height)
        _ctx.font = '48px Bagel Fat One';
        _ctx.fillStyle = 'white';
        _ctx.textAlign = 'center';
        _ctx.fillText(`Game Over!`, _canvas.width / 2, _canvas.height / 2);
        _ctx.font = '24px Bagel Fat One';
        _ctx.fillText(`press Enter or the bottom face button to reset`, _canvas.width / 2, _canvas.height / 2 + 48)
    }
    if (state.gameState === 'waveComplete') {
        _ctx.clearRect(0, 0, _canvas.width, _canvas.height)
        _ctx.font = '48px Bagel Fat One';
        _ctx.fillStyle = 'white';
        _ctx.textAlign = 'center';
        _ctx.fillText(countdownNumber, _canvas.width / 2,  _canvas.height / 2)
    }
    if (state.gameState === 'levelComplete') {
        _ctx.clearRect(0, 0, _canvas.width, _canvas.height);
        _ctx.font = '48px Bagel Fat One';
        _ctx.fillStyle = 'white';
        _ctx.textAlign = 'center';
        _ctx.fillText('Level Complete!', _canvas.width / 2, _canvas.height / 2);
        _ctx.font = '24px Bagel Fat One';
        _ctx.fillText(`press Enter or the bottom face button to proceed.`, _canvas.width / 2, _canvas.height / 2 + 48);
    }
}

export function drawPause() {
    if (state.gameState === 'playing' || state.gameState === 'bossFight')
        {_ctx.clearRect(0, 0, _canvas.width, _canvas.height);
        _ctx.font = '48px Bagel Fat One';
        _ctx.fillStyle = 'white';
        _ctx.textAlign = 'center';
        _ctx.fillText('Game Paused', _canvas.width / 2, _canvas.height / 2);
        _ctx.font = '24px Bagel Fat One';
        _ctx.fillText(`press 'P' to unpause.`, _canvas.width / 2, _canvas.height / 2 + 48);
    }
}