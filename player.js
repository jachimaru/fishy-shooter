import { state } from './state.js';
import { input } from './input.js';
import { dashSFX, hitSFX, cooldownSFX } from './audio.js';
//player variables

export let playerStats = {
    moveSpeed: 3 * (state.currentLevel > 1 ? state.levelModifier : 1),
    killCount: 0,
    currentHealth: 10,
    healthUpgradeBonus: 0,
    healthModifier: 1.25,
    get maxHealth() {
        return Math.floor(10 * (state.currentLevel > 1 ? this.healthModifier : 1)) + this.healthUpgradeBonus;
    },
    knockbackForce: 25,
    invulnTimer: 1500,
    nextInvuln: 0,
    isInvuln: false,
    blinkRate: 20,
    degree: 0.5,
    get rotation() {
        return (this.degree * Math.PI) / 180
    },
    angle: 0,
    turnSpeed: 0.05,
    laserShot: false,
};

export let dash = {
    chosen: false,
    cooldown: 3000,
    modifier: 2,
    distance: 20,
    canDash: false, //turns true if player chooses jet propulsion
    turnSpeed: 0.03,
    moveSpeed: 4,
};

export let flipTurn = {
    chosen: false,
    canFlipTurn: false,
    modifier: 1.5,
    distance: 10,
    cooldown: 3000,
};

export let fins = {
    chosen: false,
    canRoll: false,
    degree: 0.1,
    turnSpeed: 0.07,
    moveSpeed: 2,
    pivotDistance: 200,
    angle: 50,
    get distance() {
        return this.angle * Math.PI / 180;
    },
    cooldown: 3000,
};

let _canvas;
let _ctx;
let _startingX;
let _startingY;
let _player;
let movementSkillParticles = [];
const movementEffectDuration = 220;
const skillParticleDuration = 320;

function addMovementSkillTrail(points, color) {
    for (let i = 1; i < points.length; i++) {
        let start = points[i - 1];
        let end = points[i];
        let dx = end.x - start.x;
        let dy = end.y - start.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let steps = Math.max(1, Math.ceil(distance / 12));
        for (let step = i === 1 ? 0 : 1; step <= steps; step++) {
            let progress = step / steps;
            movementSkillParticles.push({
                x: start.x + (dx * progress),
                y: start.y + (dy * progress),
                radius: 2 + (Math.random() * 2),
                velocityX: (Math.random() - 0.5) * 0.035,
                velocityY: (Math.random() - 0.5) * 0.035,
                startTime: performance.now(),
                color,
            });
        }
    }
}

function startMovementSkillEffect(player, type, points, color) {
    player.movementEffect = {
        type,
        startTime: performance.now(),
    };
    addMovementSkillTrail(points, color);
}

export class targetReticle{
    constructor(distance){
        this.width = 20;
        this.height = 20;
        this.distance = distance;
        this.x = (_player.centerX + (Math.sin(_player.angle) * this.distance)) - (this.width / 2)
        this.y = (_player.centerY - (Math.cos(_player.angle) * this.distance)) - (this.height / 2)
        this.angle = _player.angle;
        this.image = new Image();
        this.image.src = 'assets/graphics/target.png'
    }
    update(){
        this.x = (_player.centerX + (Math.sin(_player.angle) * this.distance)) - (this.width / 2)
        this.y = (_player.centerY - (Math.cos(_player.angle) * this.distance)) - (this.height / 2)
        this.angle = _player.angle;
    }
    draw(){
        _ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
    }
}

export class Player {
    constructor(x, y){
        this.height = 50;
        this.width = 50;
        this.x = _startingX;
        this.y = _startingY;
        this.angle = playerStats.angle;
        this.directionX = Math.cos(this.angle);
        this.directionY = Math.sin(this.angle);
        this.image = new Image();
        this.image.src = 'assets/graphics/fish.png'
        this.centerX = (this.x + this.width) - 25
        this.centerY = (this.y + this.height) - 25
        this.moveX = Math.cos(this.angle) * playerStats.moveSpeed;
        this.moveY = Math.sin(this.angle) * playerStats.moveSpeed;
        this.nextMoveTime = 0;
        this.movementEffect = null;
    }
    update(){
        let now = performance.now();
        movementSkillParticles = movementSkillParticles.filter(particle =>
            now - particle.startTime < skillParticleDuration
        );
        if (this.movementEffect && now - this.movementEffect.startTime >= movementEffectDuration) {
            this.movementEffect = null;
        }

        if (performance.now() >= playerStats.nextInvuln) playerStats.isInvuln = false;

        if (playerStats.currentHealth <= 0) {
            state.gameState = 'gameOver';
        }
        //movement logic
        if (!playerStats.laserShot) {
            if (state.controlScheme === 'tank') {
                let turnStickInput = 0;
                let turnStickMagnitude = Math.abs(input.leftStickX);
                let turnDeadzone = 0.35;
                if (turnStickMagnitude > turnDeadzone) {
                    turnStickInput = Math.sign(input.leftStickX)
                        * (turnStickMagnitude - turnDeadzone) / (1 - turnDeadzone);
                }
                let turnInput = (input.tankTurnRightPressed ? 1 : 0)
                    - (input.tankTurnLeftPressed ? 1 : 0)
                    + turnStickInput;
                turnInput = Math.max(-1, Math.min(1, turnInput));
                this.angle += turnInput * playerStats.turnSpeed;
            } else if (input.gamepadConnected) {
                if (input.rightStickX !== 0 || input.rightStickY !== 0) {
                    this.angle = Math.atan2(input.rightStickX, -input.rightStickY);
                }
            } else {
                let dx = input.mouseX - this.centerX;
                let dy = input.mouseY - this.centerY;
                if (dx !== 0 || dy !== 0) {
                    this.angle = Math.atan2(dx, -dy);
                }
            }
        }

        this.moveX = Math.sin(this.angle) * playerStats.moveSpeed;
        this.moveY = -Math.cos(this.angle) * playerStats.moveSpeed;

        this.directionX = Math.cos(this.angle);
        this.directionY = Math.sin(this.angle);

        let moveX;
        let moveY;
        let moveDistance;
        if (state.controlScheme === 'tank') {
            let forwardInput = (input.tankForwardPressed ? 1 : 0)
                - (input.tankBackwardPressed ? 1 : 0)
                - input.leftStickY;
            forwardInput = Math.max(-1, Math.min(1, forwardInput));
            moveX = Math.sin(this.angle) * forwardInput;
            moveY = -Math.cos(this.angle) * forwardInput;
            moveDistance = Math.abs(forwardInput);
        } else {
            moveX = (input.rightPressed ? 1 : 0) - (input.leftPressed ? 1 : 0)
                + input.leftStickX;
            moveY = (input.downPressed ? 1 : 0) - (input.upPressed ? 1 : 0)
                + input.leftStickY;
            moveDistance = Math.sqrt(moveX * moveX + moveY * moveY);
        }
        if (moveDistance > 0 && !playerStats.laserShot) {
            if (moveDistance > 1) {
                moveX /= moveDistance;
                moveY /= moveDistance;
            }
            moveX *= playerStats.moveSpeed;
            moveY *= playerStats.moveSpeed;
            this.x = Math.max(0, Math.min(_canvas.width - this.width, this.x + moveX));
            this.y = Math.max(0, Math.min(_canvas.height - this.height, this.y + moveY));
            this.centerX = this.x + this.width / 2;
            this.centerY = this.y + this.height / 2;
        }

        //movement skill timing logic
        if (dash.chosen && !playerStats.laserShot) {
            if (!dash.canDash) {
                if (performance.now() >= this.nextMoveTime){
                    dash.canDash = true;
                    cooldownSFX.play();
                }
            }
        }

        if (fins.chosen && !playerStats.laserShot) {
            if (!fins.canRoll) {
                if (performance.now() >= this.nextMoveTime){
                    fins.canRoll = true;
                    cooldownSFX.play();
                }
            }
        }

        if (flipTurn.chosen && !playerStats.laserShot) {
            if (!flipTurn.canFlipTurn) {
                if (performance.now() >= this.nextMoveTime){
                    flipTurn.canFlipTurn = true;
                    cooldownSFX.play();
                }
            }
        }


    }
    draw(){
        let now = performance.now();
        movementSkillParticles.forEach(particle => {
            let elapsed = now - particle.startTime;
            let progress = elapsed / skillParticleDuration;
            if (progress >= 1) return;
            let radius = particle.radius * (1 - progress);
            _ctx.save();
            _ctx.globalAlpha = 1 - progress;
            _ctx.fillStyle = particle.color;
            _ctx.beginPath();
            _ctx.arc(
                particle.x + (particle.velocityX * elapsed),
                particle.y + (particle.velocityY * elapsed),
                radius,
                0,
                Math.PI * 2
            );
            _ctx.fill();
            _ctx.restore();
        });

        let scaleX = 1;
        let scaleY = 1;
        if (this.movementEffect) {
            let progress = Math.min((now - this.movementEffect.startTime) / movementEffectDuration, 1);
            let squash = Math.sin(progress * Math.PI);
            if (this.movementEffect.type === 'roll') {
                scaleX += 0.2 * squash;
                scaleY -= 0.15 * squash;
            } else {
                scaleX -= 0.15 * squash;
                scaleY += 0.25 * squash;
            }
        }

        _ctx.save();
        _ctx.translate(this.centerX, this.centerY);
        _ctx.rotate(this.angle);
        _ctx.scale(scaleX, scaleY);
        _ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
        _ctx.restore();
    }
    takeDamage(x, y, damage) {
        if (playerStats.isInvuln) return;
        playerStats.currentHealth -= Math.floor(damage);
        hitSFX.play();
        let dx = x - this.centerX;
        let dy = y - this.centerY;
        let distance = Math.floor(Math.sqrt(dx * dx + dy * dy));
        if (distance === 0) return;
        let towardX = dx / distance;
        let towardY = dy / distance;

        if ((this.x - towardX * playerStats.knockbackForce) > 0 
            && (this.x - towardX * playerStats.knockbackForce) < _canvas.width - this.width 
            && (this.y - towardY * playerStats.knockbackForce) > 0 
            && (this.y - towardY * playerStats.knockbackForce) < _canvas.height - this.height) {
            this.x -= towardX * playerStats.knockbackForce
            this.y -= towardY * playerStats.knockbackForce
            this.centerX = (this.x + this.width) - 25;
            this.centerY = (this.y + this.height) - 25;
        }

        playerStats.isInvuln = true;
        playerStats.nextInvuln = performance.now() + playerStats.invulnTimer;
    }
}

export function setPlayer(player) {
    _player = player;
    movementSkillParticles = [];
}

export function initPlayer(canvas, ctx) {
    _ctx = ctx;
    _canvas = canvas
    _startingX = canvas.width / 2;
    _startingY = canvas.height / 2;
}

export function triggerDash(direction) {
        if (playerStats.laserShot) return
        let facingX = Math.sin(_player.angle) * playerStats.moveSpeed;
        let facingY = -Math.cos(_player.angle) * playerStats.moveSpeed;
        if (dash.canDash && dash.chosen) {
            let dashDirection = direction;
            if (dashDirection === undefined) {
                dashDirection = input.downPressed && !input.upPressed ? -1 : 1;
            }
            let dashX = facingX * dashDirection * dash.modifier * dash.distance;
            let dashY = facingY * dashDirection * dash.modifier * dash.distance;
            if ((_player.x + dashX) > 0
                && (_player.x + dashX) < _canvas.width - _player.width
                && (_player.y + dashY) > 0
                && (_player.y + dashY) < _canvas.height - _player.height) {
                let startX = _player.centerX;
                let startY = _player.centerY;
                dashSFX.play();
                _player.x += dashX;
                _player.y += dashY;
                _player.centerX += dashX;
                _player.centerY += dashY;
                startMovementSkillEffect(_player, 'dash', [
                    { x: startX, y: startY },
                    { x: _player.centerX, y: _player.centerY },
                ], '#85F0EB');
            }
            dash.canDash = false;
            _player.nextMoveTime = performance.now() + dash.cooldown;
        }
        if (flipTurn.canFlipTurn && flipTurn.chosen) {
            let flipDirection = direction === undefined ? -1 : direction;
            let flipX = facingX * flipDirection * flipTurn.modifier * flipTurn.distance;
            let flipY = facingY * flipDirection * flipTurn.modifier * flipTurn.distance;
            if ((_player.x + flipX) > 0
                && (_player.x + flipX) < _canvas.width - _player.width
                && (_player.y + flipY) > 0
                && (_player.y + flipY) < _canvas.height - _player.height) {
                let startX = _player.centerX;
                let startY = _player.centerY;
                dashSFX.play();
                _player.x += flipX;
                _player.y += flipY;
                _player.centerX += flipX;
                _player.centerY += flipY;
                _player.angle += Math.PI;
                _player.moveX = Math.sin(_player.angle) * playerStats.moveSpeed;
                _player.moveY = -Math.cos(_player.angle) * playerStats.moveSpeed;
                startMovementSkillEffect(_player, 'flip', [
                    { x: startX, y: startY },
                    { x: _player.centerX, y: _player.centerY },
                ], '#C6FFF7');
            }
            flipTurn.canFlipTurn = false;
            _player.nextMoveTime = performance.now() + dash.cooldown;
        }
        if (fins.canRoll && fins.chosen) {
            let rollDirection = direction === undefined
                ? (input.downPressed && !input.upPressed ? 1 : -1)
                : -direction;
            if (direction === undefined) {
                let strafeDirection = (input.rightPressed ? 1 : 0) - (input.leftPressed ? 1 : 0) + input.leftStickX;
                if (strafeDirection < 0) {
                    rollDirection = 1;
                } else if (strafeDirection > 0) {
                    rollDirection = -1;
                }
            }

            let pivotX = _player.centerX + (Math.sin(_player.angle) * fins.pivotDistance);
            let pivotY = _player.centerY - (Math.cos(_player.angle) * fins.pivotDistance);
            let dx = _player.centerX - pivotX;
            let dy = _player.centerY - pivotY;
            let distance = Math.floor(Math.sqrt(dx * dx + dy * dy));
            if (distance === 0) return;
            let towardX = dx / distance;
            let towardY = dy / distance;
            let rotation = fins.distance * rollDirection;
            let newX = towardX * Math.cos(rotation) - towardY * Math.sin(rotation);
            let newY = towardX * Math.sin(rotation) + towardY * Math.cos(rotation);
            let playerX = pivotX + (newX * distance);
            let playerY = pivotY + (newY * distance);
            if (playerX > _player.width / 2
                && playerX < _canvas.width - _player.width / 2
                && playerY > _player.height / 2
                && playerY < _canvas.height - _player.height / 2) {
                let startAngle = Math.atan2(dy, dx);
                let pathPoints = [];
                for (let i = 0; i <= 8; i++) {
                    let pathAngle = startAngle + (rotation * i / 8);
                    pathPoints.push({
                        x: pivotX + (Math.cos(pathAngle) * distance),
                        y: pivotY + (Math.sin(pathAngle) * distance),
                    });
                }
                dashSFX.play();
                _player.angle += rotation;
                _player.centerX = playerX
                _player.centerY = playerY
                _player.x = playerX - _player.width / 2;
                _player.y = playerY - _player.height / 2;
                startMovementSkillEffect(_player, 'roll', pathPoints, '#72D6CF');
            }
            fins.canRoll = false;
            _player.nextMoveTime = performance.now() + dash.cooldown;
        }
    }