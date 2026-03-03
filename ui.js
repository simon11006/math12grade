// 플레이어 선택 화면 미리보기 그리기
function drawPlayerPreviews() {
    const types = [
        { id: 'preview-fighter', type: 'fighter', color: '#3b82f6', accent: '#1e40af' },
        { id: 'preview-rocket', type: 'rocket', color: '#ef4444', accent: '#991b1b' },
        { id: 'preview-drone', type: 'drone', color: '#22c55e', accent: '#15803d' }
    ];

    types.forEach(({ id, type, color, accent }) => {
        const canvas = document.getElementById(id);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const centerX = 90;  // 중앙 유지
        const centerY = 110; // 약간 아래로
        const scale = 2.5;   // 2.5배 확대

        ctx.clearRect(0, 0, 180, 180);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;  // 2.5 * 1.6 (더 굵게)
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        if (type === 'fighter') {
            // 전투기 (2.5배)
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - 55);  // -22 * 2.5
            ctx.lineTo(centerX - 40, centerY + 25);  // -16, +10 * 2.5
            ctx.lineTo(centerX - 30, centerY + 37.5);
            ctx.lineTo(centerX + 30, centerY + 37.5);
            ctx.lineTo(centerX + 40, centerY + 25);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#60a5fa';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 20, 15, 0, Math.PI * 2);  // -8, 6 * 2.5
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.moveTo(centerX - 20, centerY);
            ctx.lineTo(centerX - 55, centerY + 12.5);
            ctx.lineTo(centerX - 50, centerY + 30);
            ctx.lineTo(centerX - 25, centerY + 20);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(centerX + 20, centerY);
            ctx.lineTo(centerX + 55, centerY + 12.5);
            ctx.lineTo(centerX + 50, centerY + 30);
            ctx.lineTo(centerX + 25, centerY + 20);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

        } else if (type === 'rocket') {
            // 로켓 (2.5배)
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - 62.5);  // -25 * 2.5
            ctx.lineTo(centerX - 25, centerY);  // -10 * 2.5
            ctx.lineTo(centerX - 20, centerY + 37.5);  // -8, +15 * 2.5
            ctx.lineTo(centerX + 20, centerY + 37.5);
            ctx.lineTo(centerX + 25, centerY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#fca5a5';
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(centerX, centerY - 37.5 + i * 20, 7.5, 0, Math.PI * 2);  // -15 + i*8, 3 * 2.5
                ctx.fill();
                ctx.stroke();
            }

            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.moveTo(centerX - 20, centerY + 12.5);
            ctx.lineTo(centerX - 37.5, centerY + 25);
            ctx.lineTo(centerX - 20, centerY + 30);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(centerX + 20, centerY + 12.5);
            ctx.lineTo(centerX + 37.5, centerY + 25);
            ctx.lineTo(centerX + 20, centerY + 30);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

        } else if (type === 'drone') {
            // 드론 (2.5배)
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - 45);  // -18 * 2.5
            ctx.lineTo(centerX + 30, centerY - 22.5);  // 12, -9 * 2.5
            ctx.lineTo(centerX + 30, centerY + 22.5);
            ctx.lineTo(centerX, centerY + 45);
            ctx.lineTo(centerX - 30, centerY + 22.5);
            ctx.lineTo(centerX - 30, centerY - 22.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#86efac';
            ctx.beginPath();
            ctx.arc(centerX, centerY, 15, 0, Math.PI * 2);  // 6 * 2.5
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(centerX - 45, centerY, 10, 0, Math.PI * 2);  // -18, 4 * 2.5
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(centerX + 45, centerY, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // 엔진 불꽃 (2.5배)
        const flameColors = ['#ff6b00', '#ff9500', '#ffd700'];
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = flameColors[i];
            ctx.beginPath();
            ctx.moveTo(centerX - 15 + i * 5, centerY + 37.5);  // -6+i*2, +15 * 2.5
            ctx.lineTo(centerX - 10 + i * 5, centerY + 62.5 - i * 5);  // -4+i*2, +25-i*2 * 2.5
            ctx.lineTo(centerX - 5 + i * 5, centerY + 37.5);
            ctx.closePath();
            ctx.fill();
            if (i === 0) ctx.stroke();
        }
    });
}

function updateHearts() {
    const hearts = '❤️'.repeat(Math.max(0, player.hp));
    document.getElementById('hp-display').innerText = hearts;
}

function updatePowerUpUI() {
    const cloneUI = document.getElementById('clone-timer-ui');
    const powerUI = document.getElementById('power-timer-ui');

    if (player && player.clones > 0) {
        cloneUI.classList.remove('opacity-0');
        document.getElementById('clone-count').innerText = player.clones;
        document.getElementById('clone-time').innerText = Math.ceil(player.cloneTimer);
    } else {
        cloneUI.classList.add('opacity-0');
    }

    if (player && player.damage > 1) {
        powerUI.classList.remove('opacity-0');
        document.getElementById('power-time').innerText = Math.ceil(player.powerTimer);
    } else {
        powerUI.classList.add('opacity-0');
    }

    // 폭탄 UI 업데이트
    if (player) {
        document.getElementById('bomb-count').innerText = player.bombs;
    }
}

function updateBossHpBar() {
    // 보스가 없거나 죽었으면 업데이트하지 않음
    if (!bossActive || !currentBoss || currentBoss.hp <= 0) {
        document.getElementById('boss-hud').classList.add('hidden');
        return;
    }
    // Ensure numbers are safe integers
    const current = Math.max(0, Math.ceil(currentBoss.hp));
    const max = Math.ceil(currentBoss.maxHp);
    const pct = (current / max) * 100;

    document.getElementById('boss-hp-bar').style.width = `${pct}%`;
    document.getElementById('boss-hp-text').innerText = `${current} / ${max}`;
}

// 콤보 표시 업데이트
function updateComboDisplay() {
    const comboDisplay = document.getElementById('combo-display');
    const comboCount = document.getElementById('combo-count');

    if (gameStats.combo >= 3) {
        comboDisplay.classList.remove('hidden');
        comboCount.innerText = gameStats.combo;
    } else {
        comboDisplay.classList.add('hidden');
    }
}

// 게임 종료 시 통계 표시
function displayGameStats(isVictory = false) {
    const prefix = isVictory ? 'vic-' : '';

    document.getElementById(prefix + 'stats-total').innerText = gameStats.totalQuestions;
    document.getElementById(prefix + 'stats-correct').innerText = gameStats.correctAnswers;
    document.getElementById(prefix + 'stats-wrong').innerText = gameStats.wrongAnswers;

    const accuracy = gameStats.totalQuestions > 0
        ? Math.round((gameStats.correctAnswers / gameStats.totalQuestions) * 100)
        : 0;
    document.getElementById(prefix + 'stats-accuracy').innerText = accuracy + '%';
    document.getElementById(prefix + 'stats-max-combo').innerText = gameStats.maxCombo;

    // 틀린 문제 표시
    if (gameStats.wrongProblems.length > 0) {
        const section = document.getElementById(prefix + 'wrong-problems-section');
        const list = document.getElementById(prefix + 'wrong-problems-list');

        section.classList.remove('hidden');
        list.innerHTML = gameStats.wrongProblems.map((problem, index) =>
            `<div class="text-white mb-2">
                ${index + 1}. ${problem.question} = ?
                <span class="text-red-400">(내 답: ${problem.userAnswer})</span>
                <span class="text-green-400">(정답: ${problem.answer})</span>
            </div>`
        ).join('');
    }
}

// 스테이지 알림 표시 함수
function showStageAnnouncement(stage) {
    const announcementDiv = document.getElementById('stage-announcement');
    const stageText = document.getElementById('stage-text');
    const stageSubtitle = document.getElementById('stage-subtitle');

    // 스테이지별 텍스트 설정
    let mainText = `STAGE ${stage}`;
    let subtitle = '시작!';

    if (stage === 1) {
        subtitle = '여행의 시작!';
    } else if (stage === 2) {
        subtitle = '더 강한 적들!';
    } else if (stage === 3) {
        subtitle = '최후의 결전!';
    }

    stageText.innerText = mainText;
    stageSubtitle.innerText = subtitle;

    // 애니메이션 클래스 초기화
    stageText.classList.remove('fade-out');
    stageSubtitle.classList.remove('fade-out');

    // 오버레이 표시
    announcementDiv.classList.remove('hidden');

    // 2초 후 페이드 아웃 시작
    setTimeout(() => {
        stageText.classList.add('fade-out');
        stageSubtitle.classList.add('fade-out');

        // 페이드 아웃 애니메이션 완료 후 숨김
        setTimeout(() => {
            announcementDiv.classList.add('hidden');
        }, 500);
    }, 2000);
}

function showQuiz() {
    // 보스가 없거나 죽었으면 퀴즈를 표시하지 않음
    if (!bossActive || !currentBoss || currentBoss.hp <= 0) {
        return;
    }

    gameState = STATE.QUIZ;

    // problem_generator.js로 문제 생성
    currentProblem = generateGameProblem();
    const quizOverlay = document.getElementById('quiz-overlay');
    const qText = document.getElementById('question-text');
    const answersContainer = document.getElementById('answers-container');
    const msg = document.getElementById('quiz-msg');

    msg.innerText = `수학 공격 방어! (성공시 큰 데미지)`;
    qText.innerText = currentProblem.question;

    // DocumentFragment 사용하여 버튼을 한 번에 추가 (리플로우 최소화)
    const fragment = document.createDocumentFragment();
    currentProblem.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.innerText = choice;
        btn.onclick = () => checkAnswer(choice, currentProblem.answer, btn);
        fragment.appendChild(btn);
    });

    // 한 번의 DOM 조작으로 모든 버튼 추가
    answersContainer.innerHTML = '';
    answersContainer.appendChild(fragment);

    // requestAnimationFrame으로 DOM 업데이트 지연 (모바일 최적화)
    requestAnimationFrame(() => {
        quizOverlay.classList.remove('hidden');
    });
}

function showBombQuiz() {
    gameState = STATE.QUIZ;

    // problem_generator.js로 문제 생성
    currentProblem = generateGameProblem();
    const questionDiv = document.getElementById('bomb-question');
    const answersDiv = document.getElementById('bomb-answers');

    questionDiv.innerText = currentProblem.question;

    // DocumentFragment 사용하여 버튼을 한 번에 추가 (리플로우 최소화)
    const fragment = document.createDocumentFragment();
    currentProblem.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn bg-yellow-400 hover:bg-yellow-300';
        btn.innerText = choice;
        btn.onclick = () => checkBombAnswer(choice, currentProblem.answer, btn);
        fragment.appendChild(btn);
    });

    // 한 번의 DOM 조작으로 모든 버튼 추가
    answersDiv.innerHTML = '';
    answersDiv.appendChild(fragment);

    // requestAnimationFrame으로 DOM 업데이트 지연 (모바일 최적화)
    requestAnimationFrame(() => {
        document.getElementById('bomb-quiz-overlay').classList.remove('hidden');
    });
}

function checkAnswer(selected, correct, btnElement) {
    const wrongFeedback = document.getElementById('wrong-feedback');
    const correctFeedback = document.getElementById('correct-feedback');
    const correctAnswerText = document.getElementById('correct-answer-text');
    const explanationText = document.getElementById('explanation-text');

    // 통계 업데이트
    gameStats.totalQuestions++;

    if (selected === correct) {
        // 정답 처리
        gameStats.correctAnswers++;
        gameStats.combo++;
        if (gameStats.combo > gameStats.maxCombo) {
            gameStats.maxCombo = gameStats.combo;
        }
        updateComboDisplay();

        btnElement.classList.add('correct');
        playSound('correct');

        // 정답 피드백 표시
        correctFeedback.classList.remove('hidden');

        // 콤보 보너스 (3콤보 이상부터)
        if (gameStats.combo >= 3) {
            score += gameStats.combo * 10; // 콤보당 10점 보너스
            document.getElementById('score').innerText = score;
            player.showFloatText(`+${gameStats.combo * 10} 콤보 보너스!`, '#fbbf24');
        }

        setTimeout(() => {
            // requestAnimationFrame으로 DOM 업데이트 지연 (모바일 최적화)
            requestAnimationFrame(() => {
                // Close Quiz
                document.getElementById('quiz-overlay').classList.add('hidden');
                wrongFeedback.classList.add('hidden'); // 피드백 숨김
                correctFeedback.classList.add('hidden'); // 정답 피드백 숨김

                // Damage Boss Massive Amount - 보스가 살아있을 때만 데미지
                if (bossActive && currentBoss && currentBoss.hp > 0) {
                    const quizDamage = 50; // Big Damage
                    currentBoss.hp -= quizDamage;
                    showDamageText(currentBoss.x, currentBoss.y, quizDamage); // Show big damage
                    createExplosion(currentBoss.x, currentBoss.y, '#8b5cf6');
                    updateBossHpBar();

                    if (currentBoss.hp <= 0) {
                        handleBossDeath(currentBoss);
                    } else {
                        // Resume Fight - 스테이지별 퀴즈 간격 (스테이지 1: 5초, 스테이지 2: 4초, 스테이지 3: 3초)
                        gameState = STATE.PLAYING;
                        const stageQuizInterval = BOSS_QUIZ_INTERVAL - (currentStage - 1) * 1;
                        bossQuizTimer = Math.max(stageQuizInterval, 2); // 최소 2초
                    }
                } else {
                    // 보스가 죽었으면 게임 상태만 복귀
                    gameState = STATE.PLAYING;
                }
            });
        }, 800); // 정답 피드백 표시 시간
    } else {
        // 오답 처리
        gameStats.wrongAnswers++;
        gameStats.combo = 0; // 콤보 리셋
        updateComboDisplay();

        // 틀린 문제 저장
        gameStats.wrongProblems.push({
            question: currentProblem.question,
            answer: currentProblem.answer,
            userAnswer: selected
        });

        btnElement.classList.add('wrong');
        playSound('wrong');

        // 정답과 풀이 표시
        correctAnswerText.innerText = `정답: ${correct}`;
        explanationText.innerText = currentProblem.explanation;
        explanationText.style.whiteSpace = 'pre-line';
        wrongFeedback.classList.remove('hidden');

        // 자동 닫기 제거 - 사용자가 "계속하기" 버튼을 눌러야 함
    }
}

function checkBombAnswer(selected, correct, btnElement) {
    const bombWrongFeedback = document.getElementById('bomb-wrong-feedback');
    const bombCorrectFeedback = document.getElementById('bomb-correct-feedback');
    const bombCorrectAnswer = document.getElementById('bomb-correct-answer');
    const bombExplanationText = document.getElementById('bomb-explanation-text');

    // 통계 업데이트
    gameStats.totalQuestions++;

    if (selected === correct) {
        // 정답 처리
        gameStats.correctAnswers++;
        gameStats.combo++;
        if (gameStats.combo > gameStats.maxCombo) {
            gameStats.maxCombo = gameStats.combo;
        }
        updateComboDisplay();

        btnElement.classList.add('correct');
        playSound('correct');

        // 정답 피드백 표시
        bombCorrectFeedback.classList.remove('hidden');

        // 폭탄 발동!
        player.bombs--;
        updatePowerUpUI();

        setTimeout(() => {
            // requestAnimationFrame으로 DOM 업데이트 지연 (모바일 최적화)
            requestAnimationFrame(() => {
                document.getElementById('bomb-quiz-overlay').classList.add('hidden');
                bombWrongFeedback.classList.add('hidden'); // 피드백 숨김
                bombCorrectFeedback.classList.add('hidden'); // 정답 피드백 숨김
                activateBomb();
                gameState = STATE.PLAYING;
            });
        }, 800); // 정답 피드백 표시 시간
    } else {
        // 오답 처리
        gameStats.wrongAnswers++;
        gameStats.combo = 0; // 콤보 리셋
        updateComboDisplay();

        // 틀린 문제 저장
        gameStats.wrongProblems.push({
            question: currentProblem.question,
            answer: currentProblem.answer,
            userAnswer: selected
        });

        btnElement.classList.add('wrong');
        playSound('wrong');

        // 정답과 풀이 표시
        bombCorrectAnswer.innerText = `정답: ${correct}`;
        bombExplanationText.innerText = currentProblem.explanation;
        bombExplanationText.style.whiteSpace = 'pre-line';
        bombWrongFeedback.classList.remove('hidden');

        // 자동 닫기 제거 - 사용자가 "계속하기" 버튼을 눌러야 함
    }
}

// 계속하기 버튼 함수들
function continueGame() {
    // requestAnimationFrame으로 DOM 업데이트 지연 (모바일 최적화)
    requestAnimationFrame(() => {
        const wrongFeedback = document.getElementById('wrong-feedback');
        document.getElementById('quiz-overlay').classList.add('hidden');
        wrongFeedback.classList.add('hidden');
        gameState = STATE.PLAYING;
        if (bossActive && currentBoss && currentBoss.hp > 0) {
            const stageQuizInterval = BOSS_QUIZ_INTERVAL - (currentStage - 1) * 1;
            bossQuizTimer = Math.max(stageQuizInterval, 2);
        }
    });
}

function continueBombQuiz() {
    // requestAnimationFrame으로 DOM 업데이트 지연 (모바일 최적화)
    requestAnimationFrame(() => {
        const bombWrongFeedback = document.getElementById('bomb-wrong-feedback');
        bombWrongFeedback.classList.add('hidden');
        document.getElementById('bomb-quiz-overlay').classList.add('hidden');
        gameState = STATE.PLAYING;
    });
}

// 학년 선택 후 영역 선택 화면으로
function showUnitSelect(selectedGrade) {
    grade = selectedGrade;

    // 선택한 학년 표시
    document.getElementById('selected-grade-text').innerText = `${grade}학년`;

    // 영역 버튼 생성 (UNIT_MENU 기반)
    const container = document.getElementById('unit-buttons-container');
    container.innerHTML = '';

    const gradeData = UNIT_MENU[grade];

    // 전체 버튼
    const allBtn = document.createElement('button');
    allBtn.className = 'grade-btn text-lg py-3';
    allBtn.innerHTML = `🎯 ${grade}학년 전체`;
    allBtn.onclick = () => selectUnit('all');
    container.appendChild(allBtn);

    // 학기별 단원 버튼
    gradeData.semesters.forEach(semester => {
        const semLabel = document.createElement('p');
        semLabel.className = 'text-yellow-300 text-sm font-bold mt-3 mb-1 text-left';
        semLabel.textContent = `📅 ${semester.label}`;
        container.appendChild(semLabel);

        semester.units.forEach(unit => {
            const btn = document.createElement('button');
            btn.className = 'grade-btn text-base py-3';
            btn.innerHTML = unit.name;
            btn.onclick = () => selectUnit(unit.id);
            container.appendChild(btn);
        });
    });

    // 화면 전환
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('unit-select-screen').classList.remove('hidden');
}

// 영역 선택 후 플레이어 선택으로
function selectUnit(unitId) {
    selectedUnit = unitId;
    document.getElementById('unit-select-screen').classList.add('hidden');
    document.getElementById('player-select-screen').classList.remove('hidden');
}

// 학년 선택으로 돌아가기
function backToGradeSelect() {
    document.getElementById('unit-select-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
}

function selectPlayer(type) {
    playerType = type;
    document.getElementById('player-select-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('hud').classList.add('flex');

    resize();
    initGame();
    gameState = STATE.PLAYING;
    lastTime = performance.now();
    requestAnimationFrame(loop);
}

function backToUnitSelect() {
    document.getElementById('player-select-screen').classList.add('hidden');
    document.getElementById('unit-select-screen').classList.remove('hidden');
}

function startGame(selectedGrade) {
    grade = selectedGrade;
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('hud').classList.add('flex');

    resize();
    initGame();
    gameState = STATE.PLAYING;
    lastTime = performance.now();
    requestAnimationFrame(loop);
}

function gameOver() {
    gameState = STATE.GAMEOVER;
    document.getElementById('game-over-screen').classList.remove('hidden');
    document.getElementById('go-score').innerText = `최종 점수: ${score}`;
    document.getElementById('boss-hud').classList.add('hidden');
    document.getElementById('quiz-overlay').classList.add('hidden');

    // 통계 표시
    displayGameStats(false);
}

function victory() {
    gameState = STATE.VICTORY;
    document.getElementById('victory-screen').classList.remove('hidden');
    document.getElementById('vic-score').innerText = `Score: ${score}`;
    document.getElementById('boss-hud').classList.add('hidden');
    document.getElementById('quiz-overlay').classList.add('hidden');

    // 통계 표시
    displayGameStats(true);
}

function resetGame() {
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('victory-screen').classList.add('hidden');
    document.getElementById('player-select-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden'); // 학년 선택 화면으로
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('boss-hud').classList.add('hidden');
    document.getElementById('warning-layer').classList.add('hidden');
}

// Global functions for HTML access
window.submitMyScore = async (isVictory = false) => {
    const inputId = isVictory ? 'vic-player-name' : 'player-name';
    const name = document.getElementById(inputId).value;
    if (!name) {
        alert("이름을 입력해주세요!");
        return;
    }
    if(window.submitScoreToFirebase) {
        const result = await window.submitScoreToFirebase(name, score);
        if (result) {
            // 점수 등록 성공 후 랭킹 표시
            await window.showRanking(result.name, result.score);
        }
    } else {
        alert("랭킹 서버 연결 중입니다...");
    }
};

window.showRanking = async (myName = null, myScore = null) => {
    document.getElementById('ranking-overlay').classList.remove('hidden');
    const list = document.getElementById('ranking-list');
    const myRankSection = document.getElementById('my-rank-section');
    const myRankText = document.getElementById('my-rank-text');

    list.innerHTML = '<p class="text-center text-gray-400">로딩중...</p>';
    myRankSection.classList.add('hidden');

    if(window.fetchLeaderboardFromFirebase) {
        const ranks = await window.fetchLeaderboardFromFirebase();
        list.innerHTML = '';

        if(ranks.length === 0) {
            list.innerHTML = '<p class="text-center text-gray-400">등록된 랭킹이 없습니다.</p>';
            return;
        }

        // 상위 10위까지 표시
        const top10 = ranks.slice(0, 10);
        top10.forEach((r, idx) => {
            const div = document.createElement('div');
            div.className = 'rank-item';
            div.innerHTML = `<span>${idx+1}. ${r.name}</span> <span>${r.score}점</span>`;
            list.appendChild(div);
        });

        // 내 순위 계산 및 표시
        if (myName && myScore !== null) {
            const myRankIndex = ranks.findIndex(r => r.name === myName && r.score === myScore);
            if (myRankIndex !== -1) {
                const myRank = myRankIndex + 1;
                myRankText.innerText = `${myRank}위 (${myScore}점)`;
                myRankSection.classList.remove('hidden');
            }
        }
    } else {
        list.innerHTML = '<p class="text-center text-red-400">서버 연결 실패</p>';
    }
};

window.closeRanking = () => {
    document.getElementById('ranking-overlay').classList.add('hidden');
};
