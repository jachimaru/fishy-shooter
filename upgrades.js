import { playerStats, dash, flipTurn, fins } from './player.js';

export const waveUpgradeStats = {
    bubbleDamage: 2,
    bubbleRadius: 20,
    bubbleCooldown: 400,
    bubbleCount: 1,
    explosiveBubble: false,
    laserDamage: 1,
    laserWidth: 20,
    laserCooldown: 750,
    laserCount: 1,
    laserStopsOnHit: false,
    biteRadius: 20,
    biteDistance: 50,
    biteDamage: 3,
    biteCooldown: 600,
    biteHealing: 1,
};

export function createWaveUpgradeOptions(attackType, movementType) {
    let attackOptions;
    if (attackType === 'acid') {
        attackOptions = [
            {
                id: 'bubbleDamage',
                name: 'Bubble Damage +1',
                description: 'Acid bubbles deal\n1 more damage.',
            },
            {
                id: 'bubbleSize',
                name: 'Bubble Size +5%',
                description: 'Acid bubbles grow\n5% larger.',
            },
            {
                id: 'bubbleRate',
                name: 'Bubble Rate +5%',
                description: 'Fire acid bubbles\n5% faster.',
            },
        ];
    } else if (attackType === 'laser') {
        attackOptions = [
            {
                id: 'laserDamage',
                name: 'Laser Damage +1',
                description: 'The pressure stream deals\n1 more damage.',
            },
            {
                id: 'laserWidth',
                name: 'Laser Width +5%',
                description: 'The pressure stream\nbecomes 5% wider.',
            },
            {
                id: 'laserRate',
                name: 'Laser Rate +5%',
                description: 'Fire the pressure stream\n5% faster.',
            },
        ];
    } else if (attackType === 'bite') {
        attackOptions = [
            {
                id: 'biteDamage',
                name: 'Bite Damage +1',
                description: 'Bites deal\n1 more damage.',
            },
            {
                id: 'lungeDistance',
                name: 'Lunge Distance +5%',
                description: 'Bites lunge\n5% farther.',
            },
            {
                id: 'biteRate',
                name: 'Bite Rate +5%',
                description: 'Bite 5% more often.',
            },
        ];
    } else {
        throw new Error(`Unknown attack type for wave upgrades: ${attackType}`);
    }

    if (attackType === 'acid' && !waveUpgradeStats.explosiveBubble && waveUpgradeStats.bubbleCount === 1) {
        attackOptions.push(
            {
                id: 'twinBubbles',
                name: 'Twin Bubbles',
                description: 'Fire two acid bubbles\nside by side.',
            },
            {
                id: 'explodingBubble',
                name: 'Exploding Bubble',
                description: 'Waits at max range; 50px\nblast on enemy contact.',
            },
        );
    } else if (attackType === 'acid' && !waveUpgradeStats.explosiveBubble && waveUpgradeStats.bubbleCount === 2) {
        attackOptions.push({
            id: 'tripleBubbles',
            name: 'Triple Bubbles',
            description: 'Fire one straight bubble\nand two angled outward.',
        });
    } else if (attackType === 'laser' && waveUpgradeStats.laserCount < 2) {
        attackOptions.push({
            id: 'doubleLaser',
            name: 'Double Laser',
            description: 'Fire two laser beams\nside by side.',
        });
    }

    if (attackType === 'laser' && !waveUpgradeStats.laserStopsOnHit) {
        attackOptions.push({
            id: 'focusedLaser',
            name: 'Focused Laser',
            description: 'Deal twice the damage,\nbut stop at the first enemy.',
        });
    } else if (attackType === 'bite') {
        attackOptions.push({
            id: 'biteHealing',
            name: 'Bite Healing +1',
            description: 'Restore 1 extra health\nwhen a bite kills.',
        });
    }

    let movementOption;
    if (movementType === 'dash') {
        movementOption = {
            id: 'dashDistance',
            name: 'Dash Distance +5%',
            description: 'Dash 5% farther.',
        };
    } else if (movementType === 'flip') {
        movementOption = {
            id: 'flipDistance',
            name: 'Flip Distance +5%',
            description: 'Move 5% farther\nwhen flip turning.',
        };
    } else if (movementType === 'roll') {
        movementOption = {
            id: 'rollDistance',
            name: 'Roll Distance +5%',
            description: 'Roll through a 5%\nlarger turn.',
        };
    } else {
        throw new Error(`Unknown movement type for wave upgrades: ${movementType}`);
    }

    let options = [
        {
            id: 'health',
            name: 'Health +2',
            description: 'Maximum health +2.\nRestore up to 2 health.',
        },
        {
            id: 'movementSpeed',
            name: 'Movement Speed +5%',
            description: 'Move in every direction\n5% faster.',
        },
        ...attackOptions,
        movementOption,
    ];

    for (let i = options.length - 1; i > 0; i--) {
        let swapIndex = Math.floor(Math.random() * (i + 1));
        [options[i], options[swapIndex]] = [options[swapIndex], options[i]];
    }

    return options.slice(0, 3);
}

export function applyWaveUpgrade(option) {
    if (!option) throw new Error('Cannot apply an empty wave upgrade.');

    switch (option.id) {
        case 'movementSpeed':
            playerStats.moveSpeed *= 1.05;
            break;
        case 'health':
            playerStats.healthUpgradeBonus += 2;
            playerStats.currentHealth = Math.min(playerStats.currentHealth + 2, playerStats.maxHealth);
            break;
        case 'bubbleDamage':
            waveUpgradeStats.bubbleDamage += 1;
            break;
        case 'bubbleSize':
            waveUpgradeStats.bubbleRadius *= 1.05;
            break;
        case 'bubbleRate':
            waveUpgradeStats.bubbleCooldown *= 0.95;
            break;
        case 'twinBubbles':
            waveUpgradeStats.bubbleCount = 2;
            break;
        case 'tripleBubbles':
            waveUpgradeStats.bubbleCount = 3;
            break;
        case 'explodingBubble':
            waveUpgradeStats.explosiveBubble = true;
            break;
        case 'laserDamage':
            waveUpgradeStats.laserDamage += 1;
            break;
        case 'laserWidth':
            waveUpgradeStats.laserWidth *= 1.05;
            break;
        case 'laserRate':
            waveUpgradeStats.laserCooldown *= 0.95;
            break;
        case 'doubleLaser':
            waveUpgradeStats.laserCount = 2;
            break;
        case 'focusedLaser':
            waveUpgradeStats.laserDamage *= 2;
            waveUpgradeStats.laserStopsOnHit = true;
            break;
        case 'biteDamage':
            waveUpgradeStats.biteDamage += 1;
            break;
        case 'lungeDistance':
            waveUpgradeStats.biteDistance *= 1.05;
            break;
        case 'biteRate':
            waveUpgradeStats.biteCooldown *= 0.95;
            break;
        case 'biteHealing':
            waveUpgradeStats.biteHealing += 1;
            break;
        case 'dashDistance':
            dash.distance *= 1.05;
            break;
        case 'flipDistance':
            flipTurn.distance *= 1.05;
            break;
        case 'rollDistance':
            fins.angle *= 1.05;
            break;
        default:
            throw new Error(`Unknown wave upgrade: ${option.id}`);
    }
}

export function resetWaveUpgrades() {
    waveUpgradeStats.bubbleDamage = 1;
    waveUpgradeStats.bubbleRadius = 20;
    waveUpgradeStats.bubbleCooldown = 400;
    waveUpgradeStats.bubbleCount = 1;
    waveUpgradeStats.explosiveBubble = false;
    waveUpgradeStats.laserDamage = 1;
    waveUpgradeStats.laserWidth = 20;
    waveUpgradeStats.laserCooldown = 750;
    waveUpgradeStats.laserCount = 1;
    waveUpgradeStats.laserStopsOnHit = false;
    waveUpgradeStats.biteRadius = 20;
    waveUpgradeStats.biteDistance = 50;
    waveUpgradeStats.biteDamage = 3;
    waveUpgradeStats.biteCooldown = 600;
    waveUpgradeStats.biteHealing = 1;
}
