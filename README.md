# Fishy Shooter
Description - a top-down shooter with ability selection system, multiple enemy types with different behaviors, waves and levels, and a modular codebase.

Open index.html in a browser to run.

Made using vanilla JavaScript, HTML5 Canvas, Web Audio API, and ES Modules.

Made in one large script, then refactored into smaller pieces.

## Controls
Arrow Keys / WASD / controller left stick - move in any direction

Mouse or controller right stick - aim and turn

Left Click or controller right trigger - shoot

Controller D-pad left/right - cycle through ability options

Enter / bottom face button (PlayStation X / Nintendo B / Xbox A) - choose option, start, reset, or advance level

Middle Click / Space - movement skill

Controller right bumper - movement skill forward or rightward; left bumper - backward or leftward

## Wave upgrades
After each wave, choose one of three random upgrades before the next countdown or level-complete screen. Health upgrades add 2 maximum health and restore up to 2 health; attack damage upgrades add 1 damage. Other upgrades improve movement speed, attack effects, firing rate, or movement skill distance by 5%. Attack upgrades can also unlock Twin Bubbles, Triple Bubbles, an Exploding Bubble with a 50-pixel blast radius, Double Laser, Focused Laser, or extra health on bite kills. Exploding Bubble is exclusive with the Twin and Triple Bubbles upgrades.

## Don Puffioso
After the level 1 upgrade, Don Puffioso appears in a skippable intro before the fight. Defeat his 50-health boss encounter to begin level 2. He fires aimed fans, rotating spirals, and sweeping volleys, and summons moving puffer enemies. At half health he enters phase two, gains a red tint, and summons puffers that fade in, fire smaller boss patterns, then fade out.

## Planned features
Unique graphics per ability combination.

## Planned Fixes / Known Issues
Some movement skills can push the player past the border. (Add a check to stop this)

Make the canvas responsive for different screen ratios.
