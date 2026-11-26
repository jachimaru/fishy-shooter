function createProjectile(originX, originY, angle, options) {
    return {
        x: originX,
        y: originY,
        angle,
        moveX: Math.cos(angle),
        moveY: Math.sin(angle),
        damage: options.damage === undefined ? 1 : options.damage,
        speed: options.speed === undefined ? 2.5 : options.speed,
        image: options.image || 'assets/graphics/needle.png',
        size: options.size === undefined ? 20 : options.size,
        radius: options.radius === undefined ? 12 : options.radius,
        travel: options.travel === undefined ? 900 : options.travel,
    };
}

export function createFanPattern(originX, originY, targetX, targetY, options = {}) {
    let count = Math.max(1, Math.floor(options.count || 7));
    let spread = options.spread === undefined ? Math.PI / 2 : options.spread;
    let angleOffset = options.angleOffset || 0;
    let targetAngle = Math.atan2(targetY - originY, targetX - originX) + angleOffset;
    let shots = [];

    for (let i = 0; i < count; i++) {
        let progress = count === 1 ? 0.5 : i / (count - 1);
        let angle = targetAngle + (progress - 0.5) * spread;
        shots.push(createProjectile(originX, originY, angle, options));
    }

    return shots;
}

export function createRadialPattern(originX, originY, options = {}) {
    let count = Math.max(1, Math.floor(options.count || 8));
    let startAngle = options.startAngle || 0;
    let shots = [];

    for (let i = 0; i < count; i++) {
        let angle = startAngle + ((Math.PI * 2 * i) / count);
        shots.push(createProjectile(originX, originY, angle, options));
    }

    return shots;
}

export function createSpiralPattern(originX, originY, startAngle, options = {}) {
    let count = Math.max(1, Math.floor(options.count || 2));
    let separation = options.separation === undefined ? Math.PI : options.separation;
    let shots = [];

    for (let i = 0; i < count; i++) {
        let angle = startAngle + (separation * i);
        shots.push(createProjectile(originX, originY, angle, options));
    }

    return shots;
}
