/**
 * AUDIO SYSTEM (Web Audio API)
 */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'shoot') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'correct') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.setValueAtTime(800, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'powerup') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'explosion') {
        // 폭탄 폭발 사운드
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.5);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }
}

/**
 * PROBLEM GENERATION (problem_generator.js 사용)
 */
// generateProblem(unitId) 함수는 problem_generator.js에서 제공됩니다.

// 현재 표시 중인 문제
let currentProblem = null;

// 선택한 학년의 모든 단원 ID 목록 반환 (또는 특정 학기만)
function getAllUnitIds(gradeNum, semesterIdx = null) {
    if (semesterIdx !== null) {
        // 특정 학기의 단원만 반환
        return UNIT_MENU[gradeNum].semesters[semesterIdx].units.map(u => u.id);
    }
    // 학년 전체 단원 반환
    return UNIT_MENU[gradeNum].semesters.flatMap(s => s.units.map(u => u.id));
}

// 게임에서 사용할 문제 생성 (selectedUnit이 'all'이면 랜덤 단원 선택)
function generateGameProblem() {
    let unitId;
    if (selectedUnit === 'all') {
        const ids = getAllUnitIds(grade);
        unitId = ids[Math.floor(Math.random() * ids.length)];
    } else if (selectedUnit === 'sem-1-all') {
        const ids = getAllUnitIds(grade, 0); // 1학기 (인덱스 0)
        unitId = ids[Math.floor(Math.random() * ids.length)];
    } else if (selectedUnit === 'sem-2-all') {
        const ids = getAllUnitIds(grade, 1); // 2학기 (인덱스 1)
        unitId = ids[Math.floor(Math.random() * ids.length)];
    } else {
        unitId = selectedUnit;
    }
    return generateProblem(unitId);
}

/**
 * GAME ENGINE
 */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let lastTime = 0;

const STATE = { START: 0, PLAYING: 1, QUIZ: 2, GAMEOVER: 3, VICTORY: 4 };
let gameState = STATE.START;

// 모바일 기기 감지
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;

// 성능 최적화 설정
const PERFORMANCE_CONFIG = {
    maxParticles: isMobile ? 30 : 100,        // 모바일에서 파티클 수 제한
    particlesPerExplosion: isMobile ? 3 : 8,  // 폭발당 파티클 수
    maxEnemies: isMobile ? 12 : 30,           // 화면의 최대 적 수
    starCount: isMobile ? 25 : 80,            // 배경 별 수
    nebulaCount: isMobile ? 3 : 5,            // 성운 수
    bgSymbolCount: isMobile ? 8 : 15,         // 배경 기호 수
    domUpdateInterval: isMobile ? 100 : 16     // DOM 업데이트 간격 (ms)
};

let score = 0;
let distance = 0;
let grade = 1;
let selectedUnit = 'all'; // 선택된 영역 ('all' = 전체)
let playerType = 'fighter'; // 선택된 플레이어 타입
let speed = 250;
let bossActive = false;
let currentBoss = null;
let bossQuizTimer = 0;
const BOSS_QUIZ_INTERVAL = 5;

// DOM 업데이트 throttling을 위한 변수
let lastDomUpdate = 0;
let cachedScore = 0;

// 학습 통계 추적
let gameStats = {
    totalQuestions: 0,      // 총 문제 수
    correctAnswers: 0,      // 정답 수
    wrongAnswers: 0,        // 오답 수
    wrongProblems: [],      // 틀린 문제들
    combo: 0,               // 현재 연속 정답 콤보
    maxCombo: 0            // 최대 콤보
};

// 스테이지 시스템 (1, 2, 3)
let currentStage = 1;
let nextBossTier = 1;
let nextBossDistance = 1000; // 첫 보스 등장 거리 단축
let midBossCount = 0; // 미드 보스 처치 횟수

// Input State
const input = {
    x: 0,
    y: 0,
    dir: 0,
    dirY: 0,
    mode: 'mouse'
};

function resize() {
    canvas.width = document.getElementById('game-container').clientWidth;
    canvas.height = document.getElementById('game-container').clientHeight;
    if(player) player.x = canvas.width / 2;
}
window.addEventListener('resize', resize);

const gameContainer = document.getElementById('game-container');

function handlePointerMove(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    input.x = clientX - rect.left;
    input.y = clientY - rect.top;
    input.mode = 'mouse';
}

canvas.addEventListener('mousemove', e => handlePointerMove(e.clientX, e.clientY));
canvas.addEventListener('touchmove', e => {
    handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    e.preventDefault();
}, {passive: false});

window.addEventListener('keydown', e => {
    if (gameState !== STATE.PLAYING) return;

    if (e.code === 'ArrowLeft') {
        input.dir = -1;
        input.mode = 'keyboard';
    } else if (e.code === 'ArrowRight') {
        input.dir = 1;
        input.mode = 'keyboard';
    } else if (e.code === 'ArrowUp') {
        input.dirY = -1;
        input.mode = 'keyboard';
        e.preventDefault();
    } else if (e.code === 'ArrowDown') {
        input.dirY = 1;
        input.mode = 'keyboard';
        e.preventDefault();
    } else if (e.code === 'KeyB' || e.code === 'Space') {
        // B키 또는 스페이스바로 폭탄 사용
        e.preventDefault();
        useBomb();
    }
});

window.addEventListener('keyup', e => {
    if (e.code === 'ArrowLeft' && input.dir === -1) input.dir = 0;
    if (e.code === 'ArrowRight' && input.dir === 1) input.dir = 0;
    if (e.code === 'ArrowUp' && input.dirY === -1) input.dirY = 0;
    if (e.code === 'ArrowDown' && input.dirY === 1) input.dirY = 0;
});

let player;
let projectiles = [];
let enemyProjectiles = []; // Added for enemy bullets
let enemies = [];
let items = [];
let stars = []; // Background stars
let nebulas = []; // Nebulas
let bgSymbols = []; // Background symbols
let particles = [];
let roadOffset = 0;

function initGame() {
    player = new Player();
    projectiles = [];
    enemyProjectiles = [];
    enemies = [];
    items = [];
    particles = [];
    stars = [];
    nebulas = [];
    bgSymbols = [];
    score = 0;
    distance = 0;
    bossActive = false;
    currentBoss = null;
    bossQuizTimer = BOSS_QUIZ_INTERVAL;
    lastDomUpdate = 0;
    cachedScore = 0;

    input.x = canvas.width / 2;
    input.y = canvas.height - 80;
    input.mode = 'mouse';
    input.dir = 0;
    input.dirY = 0;

    // 스테이지 초기화
    currentStage = 1;
    nextBossTier = 1;
    nextBossDistance = 1000; // 첫 보스 등장 거리 단축
    midBossCount = 0; // 미드 보스 카운트 초기화

    // 학습 통계 초기화
    gameStats = {
        totalQuestions: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        wrongProblems: [],
        combo: 0,
        maxCombo: 0
    };
    updateComboDisplay();

    document.getElementById('score').innerText = 0;
    document.getElementById('stage-display').innerText = `Stage ${currentStage}`;
    updateHearts();
    updatePowerUpUI();

    // 스테이지 1 시작 알림
    showStageAnnouncement(1);

    // Init Stars (모바일에서 수 감소)
    for(let i = 0; i < PERFORMANCE_CONFIG.starCount; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            speedFactor: Math.random() * 0.8 + 0.1,
            alpha: Math.random() * 0.5 + 0.5
        });
    }

    // Init Nebulas (모바일에서 수 감소)
    for(let i=0; i<PERFORMANCE_CONFIG.nebulaCount; i++) {
        nebulas.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 300 + 200,
            color: Math.random() > 0.5 ? 'rgba(76, 29, 149, 0.15)' : 'rgba(30, 64, 175, 0.15)', // Faint Purple/Blue
            vx: (Math.random() - 0.5) * 10,
            vy: Math.random() * 20 + 10
        });
    }

    // Init Background Math Symbols (모바일에서 수 감소)
    const symbols = ['+', '-', '×', '÷', '∑', 'π', '√'];
    for(let i=0; i<PERFORMANCE_CONFIG.bgSymbolCount; i++) {
        bgSymbols.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            text: symbols[Math.floor(Math.random()*symbols.length)],
            size: Math.random() * 30 + 20,
            speedFactor: Math.random() * 0.4 + 0.2,
            alpha: Math.random() * 0.2 + 0.05
        });
    }
}

function spawnEntities() {
    // 1. Check if ANY boss is currently alive or on screen (markedForDeletion이 아니고 HP가 있는 보스만)
    const isBossOnScreen = enemies.some(e => e.isBoss && !e.markedForDeletion && e.hp > 0);

    // 2. Spawn Boss Only if conditions met AND no boss exists
    if (!bossActive && !isBossOnScreen && distance >= nextBossDistance && currentBoss === null) {
        console.log(`🎯 보스 스폰! Stage: ${currentStage}, Tier: ${nextBossTier}, Distance: ${Math.floor(distance)}, NextBossDistance: ${Math.floor(nextBossDistance)}, MidBossCount: ${midBossCount}`);

        if (nextBossTier === 3) {
            const warning = document.getElementById('warning-layer');
            warning.classList.remove('hidden');
            setTimeout(() => warning.classList.add('hidden'), 3000);
        }
        // 스테이지 정보와 함께 보스 생성
        enemies.push(new Enemy(nextBossTier, currentStage));
        return;
    }

    // 디버깅: 거리는 충분한데 보스가 안 나오는 경우
    if (distance >= nextBossDistance - 100 && distance <= nextBossDistance + 100) {
        console.log(`📍 보스 스폰 대기 구간 (Distance: ${Math.floor(distance)}, Target: ${Math.floor(nextBossDistance)})`);
        console.log(`   - bossActive: ${bossActive}, isBossOnScreen: ${isBossOnScreen}, currentBoss: ${currentBoss}, nextBossTier: ${nextBossTier}`);
        if (isBossOnScreen) {
            const aliveBosses = enemies.filter(e => e.isBoss && !e.markedForDeletion && e.hp > 0);
            console.log(`   - 살아있는 보스: ${aliveBosses.length}개, 전체 보스: ${enemies.filter(e => e.isBoss).length}개`);
        }
    }


    // 스테이지별 적 스폰 속도 증가 (스테이지가 높을수록 더 많은 적)
    const baseSpawnRate = bossActive ? 0.015 : 0.03;
    const stageMultiplier = 1 + (currentStage - 1) * 0.5; // 스테이지 1: 1.0, 스테이지 2: 1.5, 스테이지 3: 2.0
    const spawnRate = baseSpawnRate * stageMultiplier;

    // 적 수 제한 (모바일 성능 최적화)
    const currentEnemyCount = enemies.filter(e => !e.isBoss).length;
    if (Math.random() < spawnRate && currentEnemyCount < PERFORMANCE_CONFIG.maxEnemies) {
        enemies.push(new Enemy(0));
    }

    // 아이템 스폰 (스테이지가 높을수록 약간 더 많이) - 확률 절반으로 감소
    const itemSpawnRate = 0.0025 * (1 + (currentStage - 1) * 0.2); // 0.005 → 0.0025로 절반 감소
    if (Math.random() < itemSpawnRate) {
        items.push(new Item());
    }
}

// Floating Text for Damage
function showDamageText(x, y, damage) {
    const div = document.createElement('div');
    div.innerText = `-${damage}`;
    div.className = 'damage-text';
    div.style.left = (x + canvas.getBoundingClientRect().left) + 'px';
    div.style.top = (y + canvas.getBoundingClientRect().top - 30) + 'px';
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 800);
}

function createExplosion(x, y, color) {
    // 파티클 제한 확인
    if (particles.length >= PERFORMANCE_CONFIG.maxParticles) {
        return; // 파티클이 너무 많으면 생성 중단
    }

    const particleCount = Math.min(
        PERFORMANCE_CONFIG.particlesPerExplosion,
        PERFORMANCE_CONFIG.maxParticles - particles.length
    );

    for(let i = 0; i < particleCount; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function takeDamage() {
    player.hp--;
    updateHearts();
    playSound('wrong');
    canvas.style.transform = 'translate(5px, 5px)';
    setTimeout(() => canvas.style.transform = 'none', 100);

    if (player.hp <= 0) {
        gameOver();
    }
}

function checkCollisions() {
    // 1. Player Bullets vs Enemies
    projectiles.forEach(p => {
        enemies.forEach(e => {
            // Boss Hit Logic
            if (e.isBoss) {
                if (bossActive && gameState === STATE.PLAYING) {
                    const dist = Math.hypot(p.x - e.x, p.y - e.y);
                    if (dist < e.width/2 + p.radius) {
                        p.markedForDeletion = true;
                        e.hp -= p.damage; // Use projectile damage

                        // Show Damage Text
                        showDamageText(e.x, e.y, p.damage);

                        createExplosion(e.x, e.y + 50, '#fbbf24');
                        score += 1;
                        playSound('hit');

                        if (e.hp <= 0) {
                            handleBossDeath(e);
                        } else {
                            updateBossHpBar();
                        }
                    }
                }
                return;
            }

            // Normal Enemy Logic
            const dist = Math.hypot(p.x - e.x, p.y - e.y);
            if (dist < e.width/2 + p.radius) {
                p.markedForDeletion = true;
                e.markedForDeletion = true;
                createExplosion(e.x, e.y, '#fbbf24');
                score += 10;
                playSound('hit');
            }
        });
    });

    // 2. Normal Enemies vs Player (Collision)
    enemies.forEach(e => {
        if (e.markedForDeletion) return;
        const dist = Math.hypot(player.x - e.x, player.y - e.y);
        if (dist < player.width/2 + e.width/4) {
             if (!e.isBoss) {
                 e.markedForDeletion = true;
                 takeDamage();
                 createExplosion(player.x, player.y, '#ef4444');
             }
        }
    });

    // 3. Enemy Bullets vs Player
    enemyProjectiles.forEach(ep => {
        if (ep.markedForDeletion) return;
        const dist = Math.hypot(player.x - ep.x, player.y - ep.y);
        if (dist < player.width/2 + ep.radius) {
            ep.markedForDeletion = true;
            takeDamage();
            createExplosion(player.x, player.y, '#ef4444');
        }
    });

    // 4. Items vs Player
    items.forEach(item => {
        if (item.markedForDeletion) return;
        const dist = Math.hypot(player.x - item.x, player.y - item.y);
        if (dist < player.width/2 + 20) {
            item.markedForDeletion = true;
            if (item.type === 'power') {
                player.addPower();
                playSound('powerup');
            } else {
                player.addClones(item.value);
                playSound('powerup');
            }
            createExplosion(item.x, item.y, item.color);
        }
    });
}

function triggerBossBattle(bossEntity) {
    bossActive = true;
    currentBoss = bossEntity;

    let title = "MID BOSS";
    if (bossEntity.tier >= 3) title = "FINAL BOSS";

    document.getElementById('boss-title').innerText = title;
    document.getElementById('boss-hud').classList.remove('hidden');
    document.getElementById('quiz-countdown').classList.remove('hidden');
    updateBossHpBar();

    // 첫 번째 공격 시간도 스테이지별로 단축 (스테이지 1: 3초, 스테이지 2: 2.5초, 스테이지 3: 2초)
    const firstAttackDelay = 3 - (currentStage - 1) * 0.5;
    bossQuizTimer = Math.max(firstAttackDelay, 2);
}

function show3DBoss(stage) {
    // 3D 모델 제거됨 - 이모지로 대체
}

function hide3DBoss() {
    // 3D 모델 제거됨 - 이모지로 대체
}

function handleBossDeath(boss) {
    console.log(`💀 보스 처치! Stage: ${currentStage}, Tier: ${boss.tier}, MidBossCount: ${midBossCount}`);

    boss.markedForDeletion = true;

    // 보스를 즉시 enemies 배열에서 제거
    const bossIndex = enemies.indexOf(boss);
    if (bossIndex > -1) {
        enemies.splice(bossIndex, 1);
        console.log(`✅ 보스를 배열에서 즉시 제거함`);
    }

    bossActive = false;
    currentBoss = null;

    // 보스 HP UI 즉시 숨김
    document.getElementById('boss-hud').classList.add('hidden');
    document.getElementById('quiz-overlay').classList.add('hidden');
    bossQuizTimer = 9999; // 퀴즈 타이머 중지

    // Clear enemy projectiles when boss dies
    enemyProjectiles = [];

    score += (boss.tier >= 3 ? 5000 : 200 * boss.tier);

    if (boss.tier >= 3) {
        console.log(`🏆 최종 보스 처치! 다음 행동: ${currentStage >= 3 ? '승리!' : '다음 스테이지'}, 현재 midBossCount: ${midBossCount}`);
        // 최종 보스 처치 시 다음 스테이지로 진행 또는 승리
        if (currentStage >= 3) {
            // 스테이지 3 완료 시 승리
            victory();
        } else {
            // 다음 스테이지로 진행
            const prevStage = currentStage;
            const prevMidBossCount = midBossCount;

            currentStage++;
            midBossCount = 0; // 미드 보스 카운트 초기화
            nextBossTier = 1; // 다음 스테이지의 첫 번째 보스로 리셋
            nextBossDistance = distance + 1000; // 거리 단축

            console.log(`➡️ 스테이지 전환: ${prevStage} → ${currentStage}`);
            console.log(`   MidBossCount 초기화: ${prevMidBossCount} → ${midBossCount}`);
            console.log(`   NextTier: ${nextBossTier}, NextDistance: ${Math.floor(nextBossDistance)}`);

            document.getElementById('stage-display').innerText = `Stage ${currentStage}`;

            // 멋진 스테이지 알림 표시
            showStageAnnouncement(currentStage);

            gameState = STATE.PLAYING;
        }
    } else {
        // 미드 보스 처치
        const prevCount = midBossCount;
        midBossCount++;
        gameState = STATE.PLAYING;

        console.log(`📊 미드보스 카운트 업데이트: ${prevCount} → ${midBossCount} (현재 스테이지: ${currentStage})`);

        // 미드 보스 2번 처치 후 최종 보스
        if (midBossCount >= 2) {
            nextBossTier = 3; // 최종 보스
            nextBossDistance = distance + 1000; // 거리 단축
            console.log(`⚔️ 미드 보스 ${midBossCount}번 처치! 다음은 최종 보스 (Tier 3), NextDistance: ${Math.floor(nextBossDistance)}, CurrentDistance: ${Math.floor(distance)}`);
        } else {
            nextBossTier = 1; // 다음 미드 보스도 tier 1 (총 2번 등장)
            nextBossDistance = distance + 1000; // 거리 단축
            console.log(`⚔️ 미드 보스 ${midBossCount}번 처치! 다음은 미드 보스 (Tier 1), NextDistance: ${Math.floor(nextBossDistance)}, CurrentDistance: ${Math.floor(distance)}`);
        }
    }
}

// 폭탄 사용 (퀴즈 표시)
function useBomb() {
    if (!player || player.bombs <= 0) {
        player.showFloatText('폭탄이 없습니다!', '#ff0000');
        return;
    }

    // 퀴즈 표시
    showBombQuiz();
}

function activateBomb() {
    // 화면 내 모든 적 제거 (보스 제외)
    const enemiesBeforeBomb = enemies.length;

    enemies.forEach(e => {
        if (!e.isBoss) {
            e.markedForDeletion = true;
            // 폭발 이펙트
            for(let i = 0; i < 5; i++) {
                particles.push(new Particle(e.x, e.y, '#ff6600'));
            }
        }
    });

    // 적 발사체도 모두 제거
    enemyProjectiles.forEach(ep => ep.markedForDeletion = true);

    // 폭탄 이펙트 표시
    player.showFloatText('💥 BOOM! 💥', '#ff6600');
    playSound('explosion');

    console.log(`💣 폭탄 발동! ${enemiesBeforeBomb}개의 적 제거`);
}

function loop(timestamp) {
    let dt = (timestamp - lastTime) / 1000;

    // 모바일 최적화: 델타타임이 너무 크면 제한 (프레임 드롭 방지)
    dt = Math.min(dt, 0.1); // 최대 100ms (10 FPS)
    lastTime = timestamp;

    if (gameState === STATE.PLAYING || gameState === STATE.QUIZ) {

        // Draw Background - 스테이지별 배경색
        let bgColor = '#0f172a'; // Stage 1: 파란색 우주
        if (currentStage === 2) {
            bgColor = '#1a0a2e'; // Stage 2: 보라색 우주
        } else if (currentStage === 3) {
            bgColor = '#0a1628'; // Stage 3: 빨강-주황 우주
        }
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Nebulas (모바일 최적화: 그라디언트 대신 단순 색상 사용)
        if (isMobile) {
            // 모바일: 단순 원으로 그리기 (그라디언트는 무거움)
            nebulas.forEach(n => {
                ctx.fillStyle = n.color;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.radius, 0, Math.PI*2);
                ctx.fill();
            });
        } else {
            // 데스크톱: 그라디언트 사용
            nebulas.forEach(n => {
                const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
                g.addColorStop(0, n.color);
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.radius, 0, Math.PI*2);
                ctx.fill();
            });
        }

        // Draw Background Symbols
        ctx.fillStyle = '#ffffff';
        bgSymbols.forEach(s => {
            ctx.globalAlpha = s.alpha;
            ctx.font = `${s.size}px Arial`;
            ctx.textAlign = 'center';
            ctx.fillText(s.text, s.x, s.y);
        });

        // Draw Stars
        stars.forEach(star => {
            ctx.globalAlpha = star.alpha;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI*2);
            ctx.fill();
        });
        ctx.globalAlpha = 1.0;

        items.forEach(i => i.draw(ctx));
        enemyProjectiles.forEach(ep => ep.draw(ctx));
        player.draw(ctx);
        projectiles.forEach(p => p.draw(ctx));
        enemies.forEach(e => e.draw(ctx));
        particles.forEach(p => p.draw(ctx));
    }

    if (gameState === STATE.PLAYING) {
        // Update Background
        // Nebulas (Slowly drift)
        nebulas.forEach(n => {
            n.y += n.vy * dt;
            if(n.y - n.radius > canvas.height) {
                n.y = -n.radius;
                n.x = Math.random() * canvas.width;
            }
        });

        // Bg Symbols
        bgSymbols.forEach(s => {
            s.y += (speed * 0.3 * dt) * s.speedFactor;
            if(s.y > canvas.height + 50) {
                s.y = -50;
                s.x = Math.random() * canvas.width;
            }
        });

        // Stars
        stars.forEach(star => {
            star.y += (speed * 0.5 * dt) * star.speedFactor;
            if (star.y > canvas.height) {
                star.y = 0;
                star.x = Math.random() * canvas.width;
            }
        });

        player.update(dt);

        // 배열 필터링 최적화: 뒤에서부터 제거 (인덱스 유지)
        projectiles.forEach(p => p.update(dt));
        for (let i = projectiles.length - 1; i >= 0; i--) {
            if (projectiles[i].markedForDeletion) {
                projectiles.splice(i, 1);
            }
        }

        enemyProjectiles.forEach(ep => ep.update(dt));
        for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
            if (enemyProjectiles[i].markedForDeletion) {
                enemyProjectiles.splice(i, 1);
            }
        }

        enemies.forEach(e => e.update(dt));
        for (let i = enemies.length - 1; i >= 0; i--) {
            if (enemies[i].markedForDeletion) {
                enemies.splice(i, 1);
            }
        }

        items.forEach(i => i.update(dt));
        for (let i = items.length - 1; i >= 0; i--) {
            if (items[i].markedForDeletion) {
                items.splice(i, 1);
            }
        }

        particles.forEach(p => p.update(dt));
        for (let i = particles.length - 1; i >= 0; i--) {
            if (particles[i].life <= 0) {
                particles.splice(i, 1);
            }
        }

        spawnEntities();
        checkCollisions();

        distance += speed * dt;

        // DOM 업데이트 throttling (모바일 최적화)
        const now = performance.now();
        const shouldUpdateDom = (now - lastDomUpdate >= PERFORMANCE_CONFIG.domUpdateInterval);

        if (shouldUpdateDom) {
            if (cachedScore !== score) {
                document.getElementById('score').innerText = score;
                cachedScore = score;
            }
            lastDomUpdate = now;
        }

        // Boss Quiz Timer Logic - 보스가 살아있을 때만 업데이트
        if (bossActive && currentBoss && currentBoss.hp > 0) {
            bossQuizTimer -= dt;
            if (bossQuizTimer <= 0) {
                showQuiz();
            }
            // 타이머 DOM 업데이트도 throttling 적용
            if (shouldUpdateDom) {
                document.getElementById('next-quiz-time').innerText = Math.ceil(bossQuizTimer);
            }
        } else if (!bossActive || !currentBoss) {
            // 보스가 죽었으면 HP UI 숨김
            document.getElementById('boss-hud').classList.add('hidden');
        }

        // 게임 오버/승리 화면 점수는 즉시 업데이트 (사용자 경험)
        // (이 부분은 게임 종료 시에만 호출되므로 성능 영향 없음)
    }

    requestAnimationFrame(loop);
}

resize();
drawPlayerPreviews();
