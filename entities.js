class Player {
    constructor() {
        this.width = 40;
        this.height = 40;
        this.x = canvas.width / 2;
        this.y = canvas.height - 80;
        this.hp = 3;
        this.shootTimer = 0;

        // 플레이어 타입에 따라 색상 설정
        this.type = playerType;
        if (this.type === 'fighter') {
            this.color = '#3b82f6'; // 파란색
            this.accentColor = '#1e40af';
        } else if (this.type === 'rocket') {
            this.color = '#ef4444'; // 빨간색
            this.accentColor = '#991b1b';
        } else if (this.type === 'drone') {
            this.color = '#22c55e'; // 초록색
            this.accentColor = '#15803d';
        }

        // Items
        this.clones = 0;
        this.cloneTimer = 0;

        this.damage = 1;
        this.powerTimer = 0;

        // 폭탄 시스템
        this.bombs = 3; // 기본 폭탄 3개
    }

    update(dt) {
        if (input.mode === 'mouse') {
            this.x += (input.x - this.x) * 10 * dt;
            this.y += (input.y - this.y) * 10 * dt;
        } else {
            const moveSpeed = 400;
            this.x += input.dir * moveSpeed * dt;
            this.y += input.dirY * moveSpeed * dt;
        }

        if (this.x < 20) this.x = 20;
        if (this.x > canvas.width - 20) this.x = canvas.width - 20;
        if (this.y < 40) this.y = 40;
        if (this.y > canvas.height - 40) this.y = canvas.height - 40;

        // Clone Timer
        if (this.clones > 0) {
            this.cloneTimer -= dt;
            if (this.cloneTimer <= 0) {
                this.clones = 0;
                updatePowerUpUI();
            } else {
                updatePowerUpUI();
            }
        }

        // Power Timer
        if (this.powerTimer > 0) {
            this.powerTimer -= dt;
            if (this.powerTimer <= 0) {
                this.damage = 1;
                updatePowerUpUI();
            } else {
                updatePowerUpUI();
            }
        }

        this.shootTimer += dt;
        if (this.shootTimer > 0.25 && gameState === STATE.PLAYING) {
            this.shootTimer = 0;
            this.fire();
        }
    }

    fire() {
        // 본체 발사
        const isPowered = this.damage > 1;
        projectiles.push(new Projectile(this.x, this.y, this.damage, isPowered));

        // 분신 발사 - 삼각형 형태로 배치
        if (this.clones > 0) {
            const count = Math.min(this.clones, 10);
            const positions = this.getTrianglePositions(count);
            for(let i = 0; i < positions.length; i++) {
                projectiles.push(new Projectile(this.x + positions[i].x, this.y + positions[i].y, this.damage, isPowered));
            }
        }
        playSound('shoot');
    }

    // 삼각형 형태로 클론 위치 계산 (꽉 찬 삼각형 편대)
    getTrianglePositions(count) {
        const positions = [];
        const horizontalSpacing = 25; // 좌우 간격
        const verticalSpacing = 20;   // 상하 간격

        // 각 줄에 배치할 순서를 미리 정의 (양 끝부터 가운데로)
        const getRowOrder = (rowSize) => {
            const order = [];
            let left = 0;
            let right = rowSize - 1;

            // 양 끝부터 번갈아가며 채우기
            while (left <= right) {
                if (left === right) {
                    order.push(left); // 가운데 하나 남았을 때
                } else {
                    order.push(left);   // 왼쪽
                    order.push(right);  // 오른쪽
                }
                left++;
                right--;
            }
            return order;
        };

        // 플레이어가 1번째 줄이므로, 클론은 2줄부터 시작
        let currentRow = 2;
        let posInRow = 0;
        let rowOrder = getRowOrder(currentRow);

        for(let i = 0; i < count; i++) {
            const shipsInThisRow = currentRow;
            const rowWidth = (shipsInThisRow - 1) * horizontalSpacing;
            const startX = -rowWidth / 2;

            // 양 끝부터 채우는 순서대로 배치
            const actualPos = rowOrder[posInRow];
            positions.push({
                x: startX + actualPos * horizontalSpacing,
                y: currentRow * verticalSpacing
            });

            posInRow++;
            if(posInRow >= shipsInThisRow) {
                currentRow++;
                posInRow = 0;
                rowOrder = getRowOrder(currentRow);
            }
        }

        return positions;
    }

    draw(ctx) {
        // 클론들을 먼저 그림 (뒤에 있어야 함)
        if (this.clones > 0) {
            const count = Math.min(this.clones, 10); // 최대 10대
            const positions = this.getTrianglePositions(count);
            for(let i = 0; i < positions.length; i++) {
                this.drawShip(ctx, this.x + positions[i].x, this.y + positions[i].y, 0.7);
            }
        }
        // 메인 플레이어를 마지막에 그림 (앞에 보임)
        this.drawShip(ctx, this.x, this.y, 1);
    }

    drawShip(ctx, x, y, alpha) {
        ctx.globalAlpha = alpha;
        ctx.save();

        // 손그림 스타일 설정
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // 약간의 불규칙성 추가 (손그림 느낌)
        const wiggle = (offset) => offset + (Math.random() - 0.5) * 1;

        if (this.type === 'fighter') {
            // 전투기 스타일 (파란색, 날개가 넓음)
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(x, wiggle(y - 22));
            ctx.lineTo(wiggle(x - 16), wiggle(y + 10));
            ctx.lineTo(wiggle(x - 12), wiggle(y + 15));
            ctx.lineTo(wiggle(x + 12), wiggle(y + 15));
            ctx.lineTo(wiggle(x + 16), wiggle(y + 10));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 조종석 창문
            ctx.fillStyle = '#60a5fa';
            ctx.beginPath();
            ctx.arc(x, y - 8, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 날개 왼쪽
            ctx.fillStyle = this.accentColor;
            ctx.beginPath();
            ctx.moveTo(wiggle(x - 8), wiggle(y));
            ctx.lineTo(wiggle(x - 22), wiggle(y + 5));
            ctx.lineTo(wiggle(x - 20), wiggle(y + 12));
            ctx.lineTo(wiggle(x - 10), wiggle(y + 8));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 날개 오른쪽
            ctx.beginPath();
            ctx.moveTo(wiggle(x + 8), wiggle(y));
            ctx.lineTo(wiggle(x + 22), wiggle(y + 5));
            ctx.lineTo(wiggle(x + 20), wiggle(y + 12));
            ctx.lineTo(wiggle(x + 10), wiggle(y + 8));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

        } else if (this.type === 'rocket') {
            // 로켓 스타일 (빨간색, 뾰족함)
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(x, wiggle(y - 25));
            ctx.lineTo(wiggle(x - 10), wiggle(y));
            ctx.lineTo(wiggle(x - 8), wiggle(y + 15));
            ctx.lineTo(wiggle(x + 8), wiggle(y + 15));
            ctx.lineTo(wiggle(x + 10), wiggle(y));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 로켓 창문 (작은 원들)
            ctx.fillStyle = '#fca5a5';
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(x, y - 15 + i * 8, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }

            // 작은 날개
            ctx.fillStyle = this.accentColor;
            ctx.beginPath();
            ctx.moveTo(wiggle(x - 8), wiggle(y + 5));
            ctx.lineTo(wiggle(x - 15), wiggle(y + 10));
            ctx.lineTo(wiggle(x - 8), wiggle(y + 12));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(wiggle(x + 8), wiggle(y + 5));
            ctx.lineTo(wiggle(x + 15), wiggle(y + 10));
            ctx.lineTo(wiggle(x + 8), wiggle(y + 12));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

        } else if (this.type === 'drone') {
            // 드론 스타일 (초록색, 육각형)
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(x, wiggle(y - 18));
            ctx.lineTo(wiggle(x + 12), wiggle(y - 9));
            ctx.lineTo(wiggle(x + 12), wiggle(y + 9));
            ctx.lineTo(x, wiggle(y + 18));
            ctx.lineTo(wiggle(x - 12), wiggle(y + 9));
            ctx.lineTo(wiggle(x - 12), wiggle(y - 9));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 중앙 코어
            ctx.fillStyle = '#86efac';
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 드론 프로펠러 표시 (좌우)
            ctx.fillStyle = this.accentColor;
            ctx.beginPath();
            ctx.arc(wiggle(x - 18), wiggle(y), 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(wiggle(x + 18), wiggle(y), 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // 엔진 불꽃 - 모든 타입 공통
        const flameHeight = Math.random() * 8 + 8;
        const flameColors = ['#ff6b00', '#ff9500', '#ffd700'];

        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = flameColors[i];
            ctx.beginPath();
            ctx.moveTo(wiggle(x - 6 + i * 2), wiggle(y + 15));
            ctx.lineTo(wiggle(x - 4 + i * 2), wiggle(y + 15 + flameHeight - i * 2));
            ctx.lineTo(wiggle(x - 2 + i * 2), wiggle(y + 15));
            ctx.closePath();
            ctx.fill();
            if (i === 0) ctx.stroke();
        }

        // 파워업 표시
        if (this.damage > 1) {
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;

            // 왼쪽 무기
            ctx.beginPath();
            ctx.moveTo(wiggle(x - 18), wiggle(y + 2));
            ctx.lineTo(wiggle(x - 20), wiggle(y - 5));
            ctx.lineTo(wiggle(x - 16), wiggle(y - 5));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 오른쪽 무기
            ctx.beginPath();
            ctx.moveTo(wiggle(x + 18), wiggle(y + 2));
            ctx.lineTo(wiggle(x + 20), wiggle(y - 5));
            ctx.lineTo(wiggle(x + 16), wiggle(y - 5));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
        ctx.globalAlpha = 1.0;
    }

    addClones(amount) {
        this.clones += amount;
        this.cloneTimer = 10;
        updatePowerUpUI();
        this.showFloatText(`+${amount} CLONES!`, '#4ade80');
    }

    addPower() {
        this.damage = 3;
        this.powerTimer = 10;
        updatePowerUpUI();
        this.showFloatText(`⚔️ POWER UP!`, '#facc15');
    }

    showFloatText(text, color) {
        const div = document.createElement('div');
        div.className = 'power-up-text';
        div.innerText = text;
        div.style.color = color;
        div.style.left = (this.x + canvas.getBoundingClientRect().left) + 'px';
        div.style.top = (this.y + canvas.getBoundingClientRect().top - 50) + 'px';
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 1000);
    }
}

class Projectile {
    constructor(x, y, damage = 1, isPowered = false) {
        this.x = x;
        this.y = y;
        this.speed = 700;
        this.radius = isPowered ? 8 : 4;
        this.damage = damage;
        this.markedForDeletion = false;
        this.isPowered = isPowered;
    }
    update(dt) {
        this.y -= this.speed * dt;
        if (this.y < 0) this.markedForDeletion = true;
    }
    draw(ctx) {
        // 손그림 느낌: 두꺼운 테두리
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;

        ctx.fillStyle = this.isPowered ? '#fbbf24' : '#ef4444';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();

        if (this.isPowered) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.lineWidth = 1;
    }
}

// Enemy Projectile (New Class)
class EnemyProjectile {
    constructor(x, y, targetX, targetY) {
        this.x = x;
        this.y = y;

        // 스테이지별 속도 증가 (스테이지 1: 300, 스테이지 2: 360, 스테이지 3: 420)
        const stageSpeedMultiplier = 1 + (currentStage - 1) * 0.2;
        this.speed = 300 * stageSpeedMultiplier;

        this.radius = 6;
        this.markedForDeletion = false;

        // Calculate Direction towards player
        const angle = Math.atan2(targetY - y, targetX - x);
        this.dx = Math.cos(angle);
        this.dy = Math.sin(angle);
    }
    update(dt) {
        this.x += this.dx * this.speed * dt;
        this.y += this.dy * this.speed * dt;

        if (this.y > canvas.height || this.x < 0 || this.x > canvas.width) {
            this.markedForDeletion = true;
        }
    }
    draw(ctx) {
        // 손그림 느낌: 두꺼운 검은 테두리
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;

        ctx.fillStyle = '#a855f7'; // Purple enemy bullet
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();

        // 하이라이트
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.lineWidth = 1;
    }
}

class Item {
    constructor() {
        this.width = 40;
        this.height = 40;
        this.x = Math.random() * (canvas.width - this.width) + this.width/2;
        this.y = -50;
        this.speed = 150;
        this.markedForDeletion = false;

        const rand = Math.random();
        // 5% PowerUp, rest clones
        if (rand < 0.05) {
            this.type = 'power';
            this.value = 0;
            this.color = '#ef4444'; // Red for Power
        } else {
            this.type = 'clone';
            // 아이템 값 절반으로 감소
            if (rand < 0.5) this.value = 1;       // 1 유지
            else if (rand < 0.8) this.value = 1;  // 2 → 1
            else if (rand < 0.95) this.value = 2; // 5 → 2
            else this.value = 5;                  // 10 → 5

            if (this.value === 1) this.color = '#4ade80';
            else if (this.value === 2) this.color = '#3b82f6';
            else if (this.value === 5) this.color = '#a855f7';
            else this.color = '#facc15';
        }
    }

    update(dt) {
        this.y += this.speed * dt;
        if (this.y > canvas.height) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.save();

        // 회전 효과 (손그림 느낌)
        const rotation = (Date.now() / 1000) % (Math.PI * 2);
        ctx.translate(this.x, this.y);
        ctx.rotate(rotation);

        // 검은 테두리
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();

        // 하얀 내부 테두리
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();

        // 텍스트 (회전하지 않음)
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;

        if (this.type === 'power') {
            ctx.strokeText('⚔️', this.x, this.y + 1);
            ctx.fillText('⚔️', this.x, this.y + 1);
        } else {
            ctx.strokeText(`+${this.value}`, this.x, this.y + 1);
            ctx.fillText(`+${this.value}`, this.x, this.y + 1);
        }

        ctx.lineWidth = 1;
    }
}

class Enemy {
    constructor(tier = 0, stage = 1) {
        this.tier = tier;
        this.stage = stage; // 스테이지 정보 저장
        this.isBoss = tier > 0;

        this.width = this.isBoss ? (tier >= 3 ? 150 : 120) : 40;
        this.height = this.isBoss ? (tier >= 3 ? 150 : 120) : 40;

        this.x = Math.random() * (canvas.width - this.width) + this.width/2;
        this.y = -150;

        // 스테이지별 속도 증가
        const stageSpeedMultiplier = 1 + (stage - 1) * 0.3; // 스테이지 1: 1.0, 스테이지 2: 1.3, 스테이지 3: 1.6
        this.speed = this.isBoss ? (80 * stageSpeedMultiplier) : (200 * stageSpeedMultiplier);

        this.markedForDeletion = false;
        this.shootTimer = 0;

        // All bosses move state
        this.moveDir = Math.random() > 0.5 ? 1 : -1;

        // 스테이지별 보스 HP 증가 (스테이지가 높을수록 더 강함)
        const stageMultiplier = stage;
        if (tier === 0) this.hp = 1;
        else if (tier === 1) this.hp = 120 * stageMultiplier; // 미드보스 HP 2배 증가: 스테이지 1: 120, 스테이지 2: 240, 스테이지 3: 360
        else if (tier === 2) this.hp = 100 * stageMultiplier; // 스테이지 1: 100, 스테이지 2: 200, 스테이지 3: 300
        else if (tier >= 3) this.hp = 500 * stageMultiplier; // 스테이지 1: 500, 스테이지 2: 1000, 스테이지 3: 1500
        else this.hp = 10; // Fallback

        this.maxHp = this.hp;

        // Emoji & Tier safe handling - 스테이지별 최종 보스 모양 변경
        if (tier === 0) {
            this.emoji = ['👾', '🪨', '🦠'][Math.floor(Math.random()*3)];
        }
        else if (tier === 1) this.emoji = '👺';
        else if (tier === 2) this.emoji = '👹';
        // Tier 3 최종 보스: 스테이지별로 다른 모양
        else if (tier >= 3) {
            if (stage === 1) this.emoji = '🐉';      // 스테이지 1: 동양 드래곤
            else if (stage === 2) this.emoji = '🦖'; // 스테이지 2: 티라노사우르스
            else if (stage === 3) this.emoji = '👾'; // 스테이지 3: 우주 외계인
            else this.emoji = '🐲'; // 기본값
        }
        else this.emoji = '💀'; // Fallback
    }

    update(dt) {
        // 보스별 정지 위치 설정 (크기에 따라 다르게)
        const stopY = this.tier >= 3 ? 170 : 130; // 파이널 보스(크기 150)는 170, 미드보스(크기 120)는 130

        if (this.isBoss && this.y > stopY) {
            this.y = stopY;
            if (!bossActive) triggerBossBattle(this);

            // Boss Horizontal Movement (Applied to ALL bosses)
            if (this.isBoss) {
                 // Final boss moves faster (120), Mid bosses slower (60)
                 const moveSpeed = this.tier >= 3 ? 120 : 60;

                 this.x += moveSpeed * this.moveDir * dt;

                 // Bounce off walls (padding 50px)
                 if (this.x < 50) {
                     this.x = 50;
                     this.moveDir = 1;
                 } else if (this.x > canvas.width - 50) {
                     this.x = canvas.width - 50;
                     this.moveDir = -1;
                 }
            }

            // Boss Shooting Logic - 스테이지별 공격 속도 증가
            if (bossActive && gameState === STATE.PLAYING) {
                this.shootTimer += dt;
                // 스테이지가 높을수록 더 빠르게 공격 (스테이지 1: 1.5초, 스테이지 2: 1.2초, 스테이지 3: 1.0초)
                const shootInterval = 1.5 - (currentStage - 1) * 0.15;
                if (this.shootTimer > shootInterval) {
                    this.shootTimer = 0;
                    if(player) {
                        enemyProjectiles.push(new EnemyProjectile(this.x, this.y + 50, player.x, player.y));
                    }
                }
            }
        } else {
            this.y += this.speed * dt;
        }

        if (this.y > canvas.height) this.markedForDeletion = true;
    }

    draw(ctx) {
        ctx.save();

        // 보스 발광 효과
        if (this.isBoss) {
            if (this.tier >= 3) {
                const glowSize = 150;
                const gradient = ctx.createRadialGradient(this.x, this.y, 10, this.x, this.y, glowSize);
                gradient.addColorStop(0, 'rgba(255, 100, 100, 0.3)');
                gradient.addColorStop(0.5, 'rgba(255, 50, 50, 0.15)');
                gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(this.x - glowSize, this.y - glowSize, glowSize * 2, glowSize * 2);
            } else {
                const glowSize = 70;
                const gradient = ctx.createRadialGradient(this.x, this.y, 10, this.x, this.y, glowSize);
                gradient.addColorStop(0, 'rgba(255, 150, 0, 0.2)');
                gradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(this.x - glowSize, this.y - glowSize, glowSize * 2, glowSize * 2);
            }
        }

        // 이모지로 그리기
        if (this.isBoss) {
            // 보스는 이모지 사용
            let emoji = this.emoji;
            let fontSize = this.tier >= 3 ? 80 : 60; // 파이널 보스: 80, 미드 보스: 60

            // 펄스 애니메이션 (보스만)
            if (this.tier >= 3) {
                const pulse = Math.sin(Date.now() / 500) * 0.1 + 1;
                fontSize *= pulse;
            }

            ctx.font = `${fontSize}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(emoji, this.x, this.y);

        } else {
            // 일반 적 - 다양한 우주 적 이모지
            const enemyTypes = ['👾', '🛸', '☄️'];
            const enemyIndex = Math.floor(this.x * 123.456) % 3; // 위치에 따라 결정 (일관성 유지)
            const emoji = enemyTypes[enemyIndex];

            ctx.font = '32px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(emoji, this.x, this.y);
        }

        ctx.restore();

        // 보스는 상단 고정 HP바를 사용하므로 캐릭터 위의 HP바는 제거
    }

}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 100 + 50;
        this.life = 1.0;
        this.color = color;
    }
    update(dt) {
        this.x += Math.cos(this.angle) * this.speed * dt;
        this.y += Math.sin(this.angle) * this.speed * dt;
        this.life -= dt * 2;
    }
    draw(ctx) {
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI*2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}
