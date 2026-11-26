export const moveRight = ['ArrowRight', 'KeyD'];
export const moveLeft = ['ArrowLeft', 'KeyA'];
export const moveUp = ['ArrowUp', 'KeyW'];
export const moveDown = ['ArrowDown', 'KeyS'];
export const shootButton = 0; //main mouse button
export const dashButton = [1, 'Space']; //middle mouse button
export const pauseButton = 'KeyP';
export const gameReset = 'Enter';

export let input = {
    rightPressed: false,
    leftPressed: false,
    upPressed: false,
    downPressed: false,
    tankForwardPressed: false,
    tankBackwardPressed: false,
    tankTurnLeftPressed: false,
    tankTurnRightPressed: false,
    shootPressed: false,
    dashPressed: false,
    isPaused: false,
    pauseStartTime: 0,
    mouseX: 0,
    mouseY: 0,
    gamepadConnected: false,
    leftStickX: 0,
    leftStickY: 0,
    rightStickX: 0,
    rightStickY: 0,
    gamepadShootPressed: false,
    gamepadConfirmPressed: false,
    gamepadLeftBumperPressed: false,
    gamepadRightBumperPressed: false,
    gamepadDpadLeftPressed: false,
    gamepadDpadRightPressed: false,
  }

function getStickAxes(gamepad, xAxis, yAxis = xAxis + 1) {
    let x = gamepad.axes[xAxis] || 0;
    let y = gamepad.axes[yAxis] || 0;
    let magnitude = Math.sqrt(x * x + y * y);
    let deadzone = 0.18;
    if (magnitude <= deadzone) {
        return {x: 0, y: 0};
    }
    let adjustedMagnitude = Math.min((magnitude - deadzone) / (1 - deadzone), 1);
    return {
        x: (x / magnitude) * adjustedMagnitude,
        y: (y / magnitude) * adjustedMagnitude,
    };
}

function getRightStickAxes(gamepad) {
    let yAxis = 3;
    if (isAfterglowController(gamepad)) {
        yAxis = 5;
    }
    return getStickAxes(gamepad, 2, yAxis);
}

function isAfterglowController(gamepad) {
    return !gamepad.mapping && gamepad.id.includes('0e6f Product: 0214');
}

function isGamepadButtonPressed(button) {
    return Boolean(button && (button.pressed || button.value > 0.5));
}

export function updateGamepad() {
    let gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gamepad = Array.from(gamepads || []).find(gamepad => gamepad && gamepad.connected);
    input.gamepadConnected = Boolean(gamepad);
    input.leftStickX = 0;
    input.leftStickY = 0;
    input.rightStickX = 0;
    input.rightStickY = 0;
    input.gamepadShootPressed = false;
    input.gamepadConfirmPressed = false;
    input.gamepadLeftBumperPressed = false;
    input.gamepadRightBumperPressed = false;
    input.gamepadDpadLeftPressed = false;
    input.gamepadDpadRightPressed = false;
    if (!gamepad) return;

    let leftStick = getStickAxes(gamepad, 0);
    let rightStick = getRightStickAxes(gamepad);
    input.leftStickX = leftStick.x;
    input.leftStickY = leftStick.y;
    input.rightStickX = rightStick.x;
    input.rightStickY = rightStick.y;
    input.gamepadShootPressed = isGamepadButtonPressed(gamepad.buttons[7]);
    input.gamepadConfirmPressed = isGamepadButtonPressed(gamepad.buttons[0]);
    input.gamepadLeftBumperPressed = isGamepadButtonPressed(gamepad.buttons[4]);
    input.gamepadRightBumperPressed = isGamepadButtonPressed(gamepad.buttons[5]);
    input.gamepadDpadLeftPressed = isGamepadButtonPressed(gamepad.buttons[14]);
    input.gamepadDpadRightPressed = isGamepadButtonPressed(gamepad.buttons[15]);
    if (isAfterglowController(gamepad)) {
        let dpadAxis = gamepad.axes[9];
        input.gamepadDpadLeftPressed = input.gamepadDpadLeftPressed || (dpadAxis > 0 && dpadAxis < 1.5);
        input.gamepadDpadRightPressed = input.gamepadDpadRightPressed || dpadAxis < 0;
    }
}

export function initInput(canvas) {
    function mouseMoveHandler(event) {
        input.mouseX = event.offsetX;
        input.mouseY = event.offsetY;
    }
    function keyUpHandler(event) {
        if (event.code === 'KeyW') input.tankForwardPressed = false;
        if (event.code === 'KeyS') input.tankBackwardPressed = false;
        if (event.code === 'KeyA') input.tankTurnLeftPressed = false;
        if (event.code === 'KeyD') input.tankTurnRightPressed = false;
        if (moveRight.includes(event.code)) {
            input.rightPressed = false;
        } else if (moveLeft.includes(event.code)) {
            input.leftPressed = false;
        }
        if (moveDown.includes(event.code)) {
            input.downPressed = false;
        } else if (moveUp.includes(event.code)) {
            input.upPressed = false;
        }
    }
    // document.addEventListener("keydown", keyDownHandler);
    document.addEventListener("keyup", keyUpHandler);
    // document.addEventListener('mousedown', mouseDownHandler);
    // document.addEventListener('mouseup', mouseUpHandler);
    // document.addEventListener('auxclick', mouseAuxHandler);
    canvas.addEventListener('mousemove', mouseMoveHandler);
    // document.addEventListener('click', mouseClickHandler);

    
}