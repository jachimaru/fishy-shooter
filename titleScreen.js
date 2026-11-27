import { roundedRectPath } from './canvasUtils.js';

const titleButtons = [
    {
        id: 'start',
        label: 'Start Game',
        x: 70,
        y: 210,
        width: 210,
        height: 68,
        velocityX: 2.6,
        velocityY: 1.8,
    },
    {
        id: 'options',
        label: 'Options',
        x: 510,
        y: 500,
        width: 210,
        height: 68,
        velocityX: -2.2,
        velocityY: -1.7,
    },
];

function moveButton(button, canvas) {
    button.x += button.velocityX;
    button.y += button.velocityY;
    if (button.x <= 0 || button.x + button.width >= canvas.width) {
        button.x = Math.max(0, Math.min(canvas.width - button.width, button.x));
        button.velocityX *= -1;
    }
    if (button.y <= 150 || button.y + button.height >= canvas.height) {
        button.y = Math.max(150, Math.min(canvas.height - button.height, button.y));
        button.velocityY *= -1;
    }
}

function bulletHitsButton(bullet, button) {
    let closestX = Math.max(button.x, Math.min(bullet.centerX, button.x + button.width));
    let closestY = Math.max(button.y, Math.min(bullet.centerY, button.y + button.height));
    let dx = bullet.centerX - closestX;
    let dy = bullet.centerY - closestY;
    let radius = bullet.radius || bullet.width / 2;
    return (dx * dx) + (dy * dy) <= radius * radius;
}

function drawButton(ctx, button) {
    ctx.save();
    ctx.fillStyle = button.id === 'start' ? '#167f78' : '#51379b';
    roundedRectPath(ctx, button.x, button.y, button.width, button.height, 18);
    ctx.fill();
    ctx.shadowColor = 'rgba(126, 255, 242, 0.55)';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = 'rgba(190, 255, 249, 0.72)';
    ctx.lineWidth = 2;
    roundedRectPath(ctx, button.x, button.y, button.width, button.height, 18);
    ctx.stroke();
    ctx.font = '28px Bagel Fat One';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(button.label, button.x + button.width / 2, button.y + button.height / 2);
    ctx.restore();
}

export function drawTitleScreen(canvas, ctx, player, bullets) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '64px Bagel Fat One';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('FISHY SHOOTER', canvas.width / 2, 64);
    ctx.font = '24px Bagel Fat One';
    ctx.fillText('Shoot a button to choose. Left click / right trigger: fire.', canvas.width / 2, 112);
    player.draw(ctx);
    player.update();
    [...bullets].forEach(object => object.update());
    [...bullets].forEach(object => object.draw(ctx));

    titleButtons.forEach(button => moveButton(button, canvas));
    let selection = null;
    for (let bullet of bullets) {
        if (bullet.markedForDeletion) continue;
        let hitButton = titleButtons.find(button => bulletHitsButton(bullet, button));
        if (hitButton) {
            bullet.markedForDeletion = true;
            selection = hitButton.id;
            break;
        }
    }
    titleButtons.forEach(button => drawButton(ctx, button));

    for (let i = bullets.length - 1; i >= 0; i--) {
        if (bullets[i].markedForDeletion) bullets.splice(i, 1);
    }
    return selection;
}
