export const audioSettings = {
    bgmVolume: 1,
    sfxVolume: 1,
    bgmMuted: false,
    sfxMuted: false,
};

let bgmDuckFactor = 1;
const transientSfx = new Set();

export const startBGM = new Audio('assets/bgm/Whale Waltz.ogg');
export const finishSFX = new Audio('assets/sfx/countdown finish.wav');
export const dashSFX = new Audio('assets/sfx/dodge.wav');
export const hitSFX = new Audio('assets/sfx/hit.wav');
export const selectSFX = new Audio('assets/sfx/select.wav');
export const cooldownSFX = new Audio('assets/sfx/cooldown.wav');
export const pauseSFX = new Audio('assets/sfx/pause.wav');
export const gameoverBGM = new Audio(`assets/bgm/Crab's Diner.ogg`);
export let levelBGM = new Audio('assets/bgm/level1.ogg');

const persistentSfx = [
    finishSFX,
    dashSFX,
    hitSFX,
    selectSFX,
    cooldownSFX,
    pauseSFX,
];

function clampVolume(volume) {
    return Math.max(0, Math.min(1, volume));
}

function applyBgmVolume() {
    let volume = audioSettings.bgmMuted ? 0 : audioSettings.bgmVolume * bgmDuckFactor;
    startBGM.volume = volume;
    gameoverBGM.volume = volume;
    levelBGM.volume = volume;
}

function applySfxVolume() {
    let volume = audioSettings.sfxMuted ? 0 : audioSettings.sfxVolume;
    [...persistentSfx, ...transientSfx].forEach(audio => {
        audio.volume = volume;
    });
}

export function createSfx(source) {
    let audio = new Audio(source);
    transientSfx.add(audio);
    audio.volume = audioSettings.sfxMuted ? 0 : audioSettings.sfxVolume;
    let removeAudio = () => transientSfx.delete(audio);
    audio.addEventListener('ended', removeAudio, { once: true });
    audio.addEventListener('error', removeAudio, { once: true });
    return audio;
}

export function setBgmVolume(volume) {
    audioSettings.bgmVolume = clampVolume(volume);
    applyBgmVolume();
}

export function setSfxVolume(volume) {
    audioSettings.sfxVolume = clampVolume(volume);
    applySfxVolume();
}

export function setBgmMuted(isMuted) {
    audioSettings.bgmMuted = isMuted;
    applyBgmVolume();
}

export function setSfxMuted(isMuted) {
    audioSettings.sfxMuted = isMuted;
    applySfxVolume();
}

export function setBgmDucked(isDucked) {
    bgmDuckFactor = isDucked ? 0.5 : 1;
    applyBgmVolume();
}

export function setLevelBGM(level) {
    levelBGM = new Audio(`assets/bgm/level${level}.ogg`);
    applyBgmVolume();
}
