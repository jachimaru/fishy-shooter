import { hitSFX } from './audio.js';
import { createFanPattern, createRadialPattern, createSpiralPattern } from './bossPatterns.js';

const bossImagePath = 'assets/graphics/don-puffioso.png';
const pufferImagePath = 'assets/graphics/puffer.png';
const needleImagePath = 'assets/graphics/needle.png';
const bossIntroDuration = 3400;

class BossProjectile {
    constructor(projectile, canvasWidth, canvasHeight) {
        this.x = projectile.x;
        this.y = projectile.y;
        this.width = projectile.size;
        this.height = projectile.size;
        this.centerX = this.x;
        this.centerY = this.y;
        this.angle = projectile.angle;
        this.moveX = projectile.moveX;
        this.moveY = projectile.moveY;
        this.moveSpeed = projectile.speed;
        this.damage = projectile.damage;
        this.radius = projectile.radius;
        this.travel = projectile.travel;
        this.distance = 0;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.markedForDeletion = false;
        this.image = new Image();
        this.image.src = projectile.image;
    }
    update() {
        this.x += this.moveX * this.moveSpeed;
        this.y += this.moveY * this.moveSpeed;
        this.centerX = this.x;
        this.centerY = this.y;
        this.distance += this.moveSpeed;
        if (this.distance >= this.travel
            || this.x < -this.width || this.x > this.canvasWidth + this.width
            || this.y < -this.height || this.y > this.canvasHeight + this.height) {
            this.markedForDeletion = true;
        }
    }
    draw(ctx) {
        if (!this.image.complete || this.image.naturalWidth === 0) return;
        ctx.save();
        ctx.translate(this.centerX, this.centerY);
        ctx.rotate(this.angle);
        ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
    }
}

class SummonedPuffer {
    constructor(canvasWidth, canvasHeight, mode, now, options = {}) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.mode = mode;
        this.width = 50;
        this.height = 50;
        this.health = 4;
        this.contactDamage = 1;
        this.isAlive = true;
        this.isDamaged = false;
        this.alpha = 1;
        this.angle = 0;
        this.image = new Image();
        this.image.src = pufferImagePath;

        if (mode === 'lane') {
            this.orientation = options.orientation;
            this.direction = options.direction;
            if (this.orientation === 'horizontal') {
                this.x = this.direction > 0 ? -this.width : canvasWidth;
                this.y = options.lane;
                this.moveX = this.direction * 0.8;
                this.moveY = 0;
            } else {
                this.x = options.lane;
                this.y = this.direction > 0 ? -this.height : canvasHeight;
                this.moveX = 0;
                this.moveY = this.direction * 0.8;
            }
            this.nextShotTime = now + 800;
            this.wavesFired = 0;
        } else {
            this.x = 40 + Math.random() * (canvasWidth - this.width - 80);
            this.y = 70 + Math.random() * (canvasHeight - this.height - 110);
            this.pattern = options.pattern || 'fan';
            this.startTime = now;
            this.nextPatternTime = now + 650;
            this.patternStep = 0;
            this.spiralAngle = 0;
            this.patternComplete = false;
        }

        this.updateCenter();
    }
    updateCenter() {
        this.centerX = this.x + this.width / 2;
        this.centerY = this.y + this.height / 2;
    }
    update(now, player, projectileSink) {
        if (!this.isAlive) return;
        let dx = player.centerX - this.centerX;
        let dy = player.centerY - this.centerY;
        let aimAngle = Math.atan2(dy, dx);
        this.angle = aimAngle + Math.PI / 2;

        if (this.mode === 'lane') {
            this.x += this.moveX;
            this.y += this.moveY;
            this.updateCenter();
            if (this.x < -this.width - 10 || this.x > this.canvasWidth + 10
                || this.y < -this.height - 10 || this.y > this.canvasHeight + 10) {
                this.isAlive = false;
                return;
            }
            if (now >= this.nextShotTime) {
                if (this.wavesFired < 3) {
                    createRadialPattern(this.centerX, this.centerY, {
                        count: 8,
                        startAngle: aimAngle,
                        damage: 2,
                        speed: 1.5,
                        image: needleImagePath,
                        size: 20,
                        radius: 20,
                        travel: 300,
                    }).forEach(projectile => projectileSink.push(new BossProjectile(
                        projectile,
                        this.canvasWidth,
                        this.canvasHeight
                    )));
                    this.wavesFired += 1;
                    this.nextShotTime = now + 800;
                } else {
                    this.wavesFired = 0;
                    this.nextShotTime = now + 4000;
                }
            }
            return;
        }

        let elapsed = now - this.startTime;
        const fadeDuration = 450;
        const fadeOutStart = 1850;
        const lifetime = 2400;
        this.alpha = elapsed < fadeDuration
            ? elapsed / fadeDuration
            : elapsed < fadeOutStart
                ? 1
                : Math.max(0, 1 - ((elapsed - fadeOutStart) / (lifetime - fadeOutStart)));

        if (!this.patternComplete && now >= this.nextPatternTime) {
            let dx = player.centerX - this.centerX;
            let dy = player.centerY - this.centerY;
            let aimAngle = Math.atan2(dy, dx);
            let shots;
            const miniPattern = {
                damage: 1,
                speed: 2.2,
                image: needleImagePath,
                size: 16,
                radius: 12,
                travel: 700,
            };

            if (this.pattern === 'spiral') {
                shots = createSpiralPattern(this.centerX, this.centerY, this.spiralAngle, {
                    ...miniPattern,
                    count: 2,
                    separation: Math.PI,
                });
                this.spiralAngle += 0.5;
            } else if (this.pattern === 'sweep') {
                shots = createFanPattern(this.centerX, this.centerY, player.centerX, player.centerY, {
                    ...miniPattern,
                    count: 3,
                    spread: 0.4,
                    angleOffset: (this.patternStep - 1) * 0.28,
                });
            } else {
                shots = createFanPattern(this.centerX, this.centerY, player.centerX, player.centerY, {
                    ...miniPattern,
                    count: 4,
                    spread: 0.65,
                });
            }

            shots.forEach(projectile => projectileSink.push(new BossProjectile(
                projectile,
                this.canvasWidth,
                this.canvasHeight
            )));
            this.patternStep += 1;
            let patternSteps = this.pattern === 'spiral' ? 5 : this.pattern === 'sweep' ? 3 : 1;
            if (this.patternStep >= patternSteps) {
                this.patternComplete = true;
            } else {
                this.nextPatternTime = now + (this.pattern === 'spiral' ? 180 : 240);
            }
        }

        if (elapsed >= lifetime) this.isAlive = false;
    }
    draw(ctx) {
        if (!this.isAlive || this.alpha <= 0 || !this.image.complete || this.image.naturalWidth === 0) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.centerX, this.centerY);
        ctx.rotate(this.angle);
        ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
    }
    containsPoint(x, y, extraRadius = 0) {
        let dx = x - this.centerX;
        let dy = y - this.centerY;
        let radius = this.width / 2 + extraRadius;
        return (dx * dx) + (dy * dy) <= radius * radius;
    }
    takeDamage(x, y, damage, type) {
        if (!this.isAlive) return;
        if (type === 'laser' && this.isDamaged) return;
        this.health -= damage;
        hitSFX.play();
        if (type === 'laser') this.isDamaged = true;
        if (this.health <= 0) this.isAlive = false;
    }
}

export class DonPuffioso {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.width = 500;
        this.height = 500;
        this.x = (canvasWidth - this.width) / 2;
        this.y = -(this.width / 5);
        this.centerX = this.x + this.width / 2;
        this.centerY = this.y + this.height / 2;
        this.maxHealth = 200;
        this.health = this.maxHealth;
        this.hitRadius = 215;
        this.contactDamage = 1;
        this.isDamaged = false;
        this.phaseTwo = false;
        this.phaseTwoStartTime = 0;
        this.introStartTime = performance.now();
        this.started = false;
        this.summons = [];
        this.patternNames = ['fan', 'spiral', 'sweep'];
        this.patternIndex = 0;
        this.patternState = null;
        this.currentPattern = 'fan';
        this.spiralAngle = 0;
        this.nextPatternTime = 0;
        this.nextLaneSummonTime = this.introStartTime + 2500;
        this.nextPhaseTwoSummonTime = 0;
        this.image = new Image();
        this.tintedImage = document.createElement('canvas');
        this.tintedImage.width = this.width;
        this.tintedImage.height = this.height;
        this.tintedContext = this.tintedImage.getContext('2d');
        this.tintedReady = false;
        this.image.onload = () => {
            this.tintedContext.clearRect(0, 0, this.width, this.height);
            this.tintedContext.drawImage(this.image, 0, 0, this.width, this.height);
            this.tintedContext.globalCompositeOperation = 'source-atop';
            this.tintedContext.fillStyle = 'rgba(255, 0, 0, 0.42)';
            this.tintedContext.fillRect(0, 0, this.width, this.height);
            this.tintedContext.globalCompositeOperation = 'source-over';
            this.tintedReady = true;
        };
        this.image.src = bossImagePath;
    }
    startFight() {
        this.started = true;
        let now = performance.now();
        this.nextPatternTime = now + 700;
        this.nextLaneSummonTime = now + 2500;
    }
    resumeAfterPause(duration) {
        this.introStartTime += duration;
        this.nextPatternTime += duration;
        this.nextLaneSummonTime += duration;
        this.nextPhaseTwoSummonTime += duration;
        if (this.patternState) this.patternState.nextShotTime += duration;
        this.summons.forEach(summon => {
            if (summon.mode === 'lane') {
                summon.nextShotTime += duration;
            } else {
                summon.startTime += duration;
                summon.nextPatternTime += duration;
            }
        });
    }
    drawIntro(ctx, now = performance.now()) {
        let elapsed = now - this.introStartTime;
        let progress = Math.min(elapsed / 850, 1);
        let ease = 1 - Math.pow(1 - progress, 3);
        let scale = 0.72 + (0.28 * ease);
        let introCenterX = this.canvasWidth / 2;
        let introCenterY = this.height / 2 + 5;

        ctx.fillStyle = '#071521';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

        ctx.save();
        ctx.translate(introCenterX, introCenterY);
        ctx.rotate((1 - ease) * -0.07);
        ctx.scale(scale, scale);
        if (this.image.complete && this.image.naturalWidth > 0) {
            ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
        }
        ctx.restore();

        ctx.save();
        ctx.translate(introCenterX, introCenterY);
        ctx.rotate((now / 1800) % (Math.PI * 2));
        ctx.strokeStyle = 'rgba(245, 177, 69, 0.5)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 16; i++) {
            let angle = (Math.PI * 2 * i) / 16;
            ctx.beginPath();
            ctx.moveTo(Math.cos(angle) * 270, Math.sin(angle) * 270);
            ctx.lineTo(Math.cos(angle) * 360, Math.sin(angle) * 360);
            ctx.stroke();
        }
        ctx.restore();

        let cutInProgress = Math.min(Math.max((elapsed - 650) / 500, 0), 1);
        let cutInY = this.canvasHeight * 0.68;
        ctx.fillStyle = 'rgba(5, 10, 18, 0.88)';
        ctx.fillRect(0, cutInY, this.canvasWidth, 94);
        ctx.fillStyle = '#f5b145';
        ctx.fillRect(0, cutInY, this.canvasWidth * cutInProgress, 5);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 54px sans-serif';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#32110c';
        ctx.fillStyle = '#fff2d6';
        ctx.strokeText('DON PUFFIOSO', introCenterX, cutInY + 48);
        ctx.fillText('DON PUFFIOSO', introCenterX, cutInY + 48);

        if (elapsed > 1800) {
            let promptAlpha = 0.65 + (Math.sin(now / 180) * 0.25);
            ctx.globalAlpha = promptAlpha;
            ctx.font = 'bold 20px sans-serif';
            ctx.fillStyle = 'white';
            ctx.fillText('PRESS ENTER OR CONFIRM TO FIGHT', introCenterX, this.canvasHeight - 38);
            ctx.globalAlpha = 1;
        }

        return elapsed >= bossIntroDuration;
    }
    update(player, projectileSink, now = performance.now()) {
        if (!this.started || this.health <= 0) return;
        if (!this.phaseTwo && this.health <= this.maxHealth / 2) {
            this.phaseTwo = true;
            this.phaseTwoStartTime = now;
            this.summons.forEach(summon => {
                if (summon.mode === 'lane') summon.isAlive = false;
            });
            this.nextPhaseTwoSummonTime = now + 1400;
        }

        if (this.phaseTwo) {
            if (now >= this.nextPhaseTwoSummonTime) {
                for (let i = 0; i < 2; i++) {
                    this.summons.push(new SummonedPuffer(
                        this.canvasWidth,
                        this.canvasHeight,
                        'phaseTwo',
                        now,
                        { pattern: this.currentPattern }
                    ));
                }
                this.nextPhaseTwoSummonTime = now + 6000;
            }
        } else if (now >= this.nextLaneSummonTime) {
            this.spawnLanePuffers(now);
            this.nextLaneSummonTime = now + 9000;
        }

        if (!this.patternState && now >= this.nextPatternTime) {
            let name = this.patternNames[this.patternIndex % this.patternNames.length];
            this.patternIndex += 1;
            this.currentPattern = name;
            this.patternState = {
                name,
                step: 0,
                nextShotTime: now,
            };
        }
        if (this.patternState && now >= this.patternState.nextShotTime) {
            this.firePatternStep(player, projectileSink, now);
        }

        this.summons.forEach(summon => summon.update(now, player, projectileSink));
        this.summons = this.summons.filter(summon => summon.isAlive);
    }
    spawnLanePuffers(now) {
        if (this.summons.filter(summon => summon.mode === 'lane').length >= 4) return;
        for (let i = 0; i < 2; i++) {
            let orientation = Math.random() < 0.5 ? 'horizontal' : 'vertical';
            let direction = Math.random() < 0.5 ? -1 : 1;
            let lane = orientation === 'horizontal'
                ? 50 + Math.random() * (this.canvasHeight - 100)
                : 50 + Math.random() * (this.canvasWidth - 100);
            this.summons.push(new SummonedPuffer(this.canvasWidth, this.canvasHeight, 'lane', now, {
                orientation,
                direction,
                lane,
            }));
        }
    }
    firePatternStep(player, projectileSink, now) {
        let attack = this.patternState;
        let targetX = player.centerX;
        let targetY = player.centerY;
        let phaseScale = this.phaseTwo ? 1.25 : 1;
        let baseOptions = {
            damage: 1,
            speed: this.phaseTwo ? 3 : 2.5,
            image: needleImagePath,
            size: 22,
            radius: 14,
            travel: 950,
        };
        let shots = [];

        if (attack.name === 'fan') {
            shots = createFanPattern(this.centerX, this.centerY, targetX, targetY, {
                ...baseOptions,
                count: Math.round(8 * phaseScale),
                spread: this.phaseTwo ? 1.35 : 1.05,
            });
        } else if (attack.name === 'spiral') {
            shots = createSpiralPattern(this.centerX, this.centerY, this.spiralAngle, {
                ...baseOptions,
                count: this.phaseTwo ? 3 : 2,
                separation: Math.PI,
            });
            this.spiralAngle += this.phaseTwo ? 0.36 : 0.28;
        } else {
            let totalSteps = this.phaseTwo ? 7 : 5;
            let sweepOffset = (attack.step - (totalSteps - 1) / 2) * (this.phaseTwo ? 0.22 : 0.25);
            shots = createFanPattern(this.centerX, this.centerY, targetX, targetY, {
                ...baseOptions,
                count: this.phaseTwo ? 9 : 7,
                spread: this.phaseTwo ? 0.9 : 0.75,
                angleOffset: sweepOffset,
            });
        }

        shots.forEach(projectile => projectileSink.push(new BossProjectile(
            projectile,
            this.canvasWidth,
            this.canvasHeight
        )));
        attack.step += 1;

        let steps = attack.name === 'fan' ? 1 : attack.name === 'spiral'
            ? (this.phaseTwo ? 14 : 10)
            : (this.phaseTwo ? 7 : 5);
        if (attack.step >= steps) {
            this.patternState = null;
            this.nextPatternTime = now + (this.phaseTwo ? 450 : 850);
        } else {
            let interval = attack.name === 'spiral'
                ? (this.phaseTwo ? 115 : 180)
                : (this.phaseTwo ? 155 : 250);
            attack.nextShotTime = now + interval;
        }
    }
    draw(ctx) {
        if (this.image.complete && this.image.naturalWidth > 0) {
            if (this.phaseTwo && this.tintedReady) {
                ctx.drawImage(this.tintedImage, this.x, this.y, this.width, this.height);
            } else {
                ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            }
        }
        this.summons.forEach(summon => summon.draw(ctx));

        if (this.phaseTwo && performance.now() - this.phaseTwoStartTime < 900) {
            let pulse = 0.5 + (Math.sin(performance.now() / 65) * 0.2);
            ctx.save();
            ctx.strokeStyle = `rgba(255, 45, 35, ${pulse})`;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.ellipse(this.centerX, this.centerY, this.hitRadius + 10, this.hitRadius + 10, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

    }
    drawHealthBar(ctx) {
        let barWidth = 460;
        let barHeight = 16;
        let x = (this.canvasWidth - barWidth) / 2;
        let y = barHeight * 2;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillStyle = 'white';
        ctx.fillText('DON PUFFIOSO', this.canvasWidth / 2, y - 10);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
        ctx.fillRect(x - 6, y, barWidth + 12, barHeight + 10);
        ctx.fillStyle = '#4d1720';
        ctx.fillRect(x, y + 5, barWidth, barHeight);
        ctx.fillStyle = this.phaseTwo ? '#ef3939' : '#f5b145';
        ctx.fillRect(x, y + 5, barWidth * Math.max(0, this.health / this.maxHealth), barHeight);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y + 5, barWidth, barHeight);
        ctx.restore();
    }
    takeDamage(x, y, damage, type) {
        if (this.health <= 0) return;
        if (type === 'laser' && this.isDamaged) return;
        this.health = Math.max(0, this.health - damage);
        hitSFX.play();
        if (type === 'laser') this.isDamaged = true;
    }
    resetLaserDamage() {
        this.isDamaged = false;
        this.summons.forEach(summon => {
            summon.isDamaged = false;
        });
    }
    containsPoint(x, y, extraRadius = 0) {
        let dx = x - this.centerX;
        let dy = y - this.centerY;
        let radius = this.hitRadius + extraRadius;
        return (dx * dx) + (dy * dy) <= radius * radius;
    }
    isPlayerTouching(player) {
        return this.containsPoint(player.centerX, player.centerY, player.width / 2);
    }
    getDamageTargets() {
        return [this, ...this.summons];
    }
}
