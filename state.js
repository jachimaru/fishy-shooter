export let state = {
    gameState: 'starting',
    currentLevel: 1,
    levelModifier: 1,
    waveModifier: 1.25,
    levelComplete: false,
    controlScheme: 'twinStick',
    mouthChosen: false,
    movementChosen: false,
    initializeGame: false,
    currentWave: 1,
    wavesThisLevel: 6,
    enemiesDefeated: 0,
    enemiesThisWave: 5,
    enemiesNextWave: Math.floor(5 * 1.2),
  }

  export let spawningState = {
    spawnStarted: false,
    spawnTimer: 1500,
    enemyMax: 3,
    enemiesSpawned: 0,
  }