class Player {
    constructor() {
        this.width = 60;  // 40 -> 60으로 확대
        this.height = 60; // 40 -> 60으로 확대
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

        if (this.x < 30) this.x = 30; // 충돌 범위 조정
        if (this.x > canvas.width - 30) this.x = canvas.width - 30;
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
        const horizontalSpacing = 35; // 간격 확대 (비행기가 커졌으므로)
        const verticalSpacing = 30;   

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

        ctx.translate(x, y);
        ctx.scale(1.5, 1.5);
        
        const drawX = 0;
        const drawY = 0;

        if (this.type === 'fighter') {
            // --- Stellar Blade (전투기) ---
            // 날개 엔진 발광
            const engineGlow = ctx.createRadialGradient(0, 15, 2, 0, 20, 10);
            engineGlow.addColorStop(0, '#60a5fa');
            engineGlow.addColorStop(1, 'transparent');
            ctx.fillStyle = engineGlow;
            ctx.fillRect(-25, 10, 50, 20);

            // 메인 바디 (날카로운 V자)
            const bodyGrad = ctx.createLinearGradient(0, -20, 0, 15);
            bodyGrad.addColorStop(0, '#3b82f6');
            bodyGrad.addColorStop(1, '#1e40af');
            ctx.fillStyle = bodyGrad;
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.moveTo(0, -25); // 코
            ctx.lineTo(-18, 15); // 왼쪽 날개 끝
            ctx.lineTo(-8, 8);   // 안쪽 꺾임
            ctx.lineTo(0, 12);   // 중앙 뒤쪽
            ctx.lineTo(8, 8);    // 안쪽 꺾임
            ctx.lineTo(18, 15);  // 오른쪽 날개 끝
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 조종석 (심플하고 세련된 느낌)
            ctx.fillStyle = '#93c5fd';
            ctx.beginPath();
            ctx.ellipse(0, -5, 4, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 하이라이트 라인
            ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-12, 10);
            ctx.lineTo(0, -15);
            ctx.lineTo(12, 10);
            ctx.stroke();

        } else if (this.type === 'rocket') {
            // --- Nova Breaker (로켓) ---
            // 중앙 에너지 코어 발광
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#f87171';
            
            // 바디 (유선형 중장갑 느낌)
            const bodyGrad = ctx.createLinearGradient(-12, 0, 12, 0);
            bodyGrad.addColorStop(0, '#991b1b');
            bodyGrad.addColorStop(0.5, '#ef4444');
            bodyGrad.addColorStop(1, '#991b1b');
            ctx.fillStyle = bodyGrad;
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.moveTo(0, -28);
            ctx.bezierCurveTo(-12, -15, -12, 10, -8, 18);
            ctx.lineTo(8, 18);
            ctx.bezierCurveTo(12, 10, 12, -15, 0, -28);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;

            // 에너지 코어 (원형)
            const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 6);
            coreGrad.addColorStop(0, '#fff');
            coreGrad.addColorStop(0.5, '#facc15');
            coreGrad.addColorStop(1, '#ea580c');
            ctx.fillStyle = coreGrad;
            ctx.beginPath();
            ctx.arc(0, 0, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 보조 날개
            ctx.fillStyle = '#450a0a';
            ctx.beginPath();
            ctx.moveTo(-10, 5); ctx.lineTo(-18, 18); ctx.lineTo(-10, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(10, 5); ctx.lineTo(18, 18); ctx.lineTo(10, 15); ctx.closePath(); ctx.fill(); ctx.stroke();

        } else if (this.type === 'drone') {
            // --- Void Seeker (드론) ---
            // 회전하는 링 효과
            const angle = Date.now() / 200;
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(0, 0, 22, 8, angle, 0, Math.PI * 2);
            ctx.stroke();

            // 코어 바디 (육각형 기계적 디자인)
            ctx.fillStyle = '#064e3b';
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for(let i=0; i<6; i++) {
                const a = (i/6) * Math.PI * 2;
                const px = Math.cos(a) * 12;
                const py = Math.sin(a) * 12;
                if(i===0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 4개의 부유 엔진 (X자 배치)
            const enginePositions = [[-15, -15], [15, -15], [-15, 15], [15, 15]];
            ctx.fillStyle = '#22c55e';
            enginePositions.forEach(([ex, ey]) => {
                ctx.beginPath();
                ctx.arc(ex, ey, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                // 작은 불빛
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(ex, ey, 1.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#22c55e';
            });

            // 중앙 '눈' (Glowing Eye)
            ctx.shadowBlur = 5;
            ctx.shadowColor = '#fff';
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // 엔진 불꽃 (플라즈마 스타일)
        if (this.type !== 'drone') {
            const flameLen = 10 + Math.random() * 10;
            const grad = ctx.createLinearGradient(0, 15, 0, 15 + flameLen);
            grad.addColorStop(0, '#fff');
            grad.addColorStop(0.4, '#60a5fa');
            grad.addColorStop(1, 'transparent');
            
            ctx.fillStyle = (this.type === 'rocket') ? '#f87171' : grad;
            if (this.type === 'rocket') {
                const rGrad = ctx.createLinearGradient(0, 18, 0, 18 + flameLen);
                rGrad.addColorStop(0, '#fff');
                rGrad.addColorStop(0.4, '#fb923c');
                rGrad.addColorStop(1, 'transparent');
                ctx.fillStyle = rGrad;
            }

            ctx.beginPath();
            ctx.moveTo(-5, 15);
            ctx.lineTo(0, 15 + flameLen);
            ctx.lineTo(5, 15);
            ctx.fill();
        }

        // 파워업 무기 (세련된 캐논)
        if (this.damage > 1) {
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            // 왼쪽 캐논
            ctx.fillRect(-22, -5, 4, 12);
            ctx.strokeRect(-22, -5, 4, 12);
            // 오른쪽 캐논
            ctx.fillRect(18, -5, 4, 12);
            ctx.strokeRect(18, -5, 4, 12);
            
            // 캐논 팁 발광
            ctx.fillStyle = '#fff';
            ctx.fillRect(-22, -5, 4, 2);
            ctx.fillRect(18, -5, 4, 2);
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
        this.radius = isPowered ? 12 : 6; // 투사체 크기도 약간 확대
        this.damage = damage;
        this.markedForDeletion = false;
        this.isPowered = isPowered;
    }
    update(dt) {
        this.y -= this.speed * dt;
        if (this.y < 0) this.markedForDeletion = true;
    }
    draw(ctx) {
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

class EnemyProjectile {
    constructor(x, y, targetX, targetY) {
        this.x = x;
        this.y = y;
        const stageSpeedMultiplier = 1 + (currentStage - 1) * 0.2;
        this.speed = 300 * stageSpeedMultiplier;
        this.radius = 6;
        this.markedForDeletion = false;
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
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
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
        if (rand < 0.05) {
            this.type = 'power';
            this.value = 0;
            this.color = '#ef4444';
        } else {
            this.type = 'clone';
            if (rand < 0.5) this.value = 1;
            else if (rand < 0.8) this.value = 1;
            else if (rand < 0.95) this.value = 2;
            else this.value = 5;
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
        const rotation = (Date.now() / 1000) % (Math.PI * 2);
        ctx.translate(this.x, this.y);
        ctx.rotate(rotation);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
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
        this.stage = stage;
        this.isBoss = tier > 0;
        this.width = this.isBoss ? (tier >= 3 ? 150 : 120) : 40;
        this.height = this.isBoss ? (tier >= 3 ? 150 : 120) : 40;
        this.x = Math.random() * (canvas.width - this.width) + this.width/2;
        this.y = -150;
        const stageSpeedMultiplier = 1 + (stage - 1) * 0.3;
        this.speed = this.isBoss ? (80 * stageSpeedMultiplier) : (200 * stageSpeedMultiplier);
        this.markedForDeletion = false;
        this.shootTimer = 0;
        this.moveDir = Math.random() > 0.5 ? 1 : -1;
        const stageMultiplier = stage;
        if (tier === 0) this.hp = 1;
        else if (tier === 1) this.hp = 120 * stageMultiplier;
        else if (tier === 2) this.hp = 100 * stageMultiplier;
        else if (tier >= 3) this.hp = 500 * stageMultiplier;
        else this.hp = 10;
        this.maxHp = this.hp;
        if (tier === 0) {
            this.emoji = ['👾', '🪨', '🦠'][Math.floor(Math.random()*3)];
        } else if (tier === 1) {
            const t1Emojis = ['👽', '🛸', '🤖'];
            this.emoji = t1Emojis[Math.floor(Math.random() * t1Emojis.length)];
        } else if (tier === 2) {
            const t2Emojis = ['👺', '👹', '👻'];
            this.emoji = t2Emojis[Math.floor(Math.random() * t2Emojis.length)];
        } else if (tier >= 3) {
            if (stage === 1) this.emoji = '🐉';
            else if (stage === 2) this.emoji = '🦖';
            else if (stage === 3) this.emoji = '👾';
            else this.emoji = '🐲';
        } else this.emoji = '💀';
    }
    update(dt) {
        const stopY = this.tier >= 3 ? 170 : 130;
        if (this.isBoss && this.y > stopY) {
            this.y = stopY;
            if (!bossActive) triggerBossBattle(this);
            if (this.isBoss) {
                 const moveSpeed = this.tier >= 3 ? 120 : 60;
                 this.x += moveSpeed * this.moveDir * dt;
                 if (this.x < 50) {
                     this.x = 50;
                     this.moveDir = 1;
                 } else if (this.x > canvas.width - 50) {
                     this.x = canvas.width - 50;
                     this.moveDir = -1;
                 }
            }
            if (bossActive && gameState === STATE.PLAYING) {
                this.shootTimer += dt;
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
        if (this.isBoss) {
            const time = Date.now() / 1000;
            let themeColor, secondaryColor, sparkColor, circleSides;
            if (this.tier === 1) {
                themeColor = 'rgba(34, 197, 94, 0.4)';
                secondaryColor = '#4ade80';
                sparkColor = '#86efac';
                circleSides = 0;
            } else if (this.tier === 2) {
                themeColor = 'rgba(249, 115, 22, 0.4)';
                secondaryColor = '#fb923c';
                sparkColor = '#fdba74';
                circleSides = 4;
            } else {
                themeColor = 'rgba(239, 68, 68, 0.5)';
                secondaryColor = '#f87171';
                sparkColor = '#fca5a5';
                circleSides = 6;
            }
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(time * 0.5);
            ctx.strokeStyle = themeColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            if (circleSides === 0) {
                ctx.arc(0, 0, this.width * 0.7, 0, Math.PI * 2);
            } else {
                for (let i = 0; i < circleSides; i++) {
                    const angle = (i / circleSides) * Math.PI * 2;
                    const r = this.width * 0.7;
                    const px = Math.cos(angle) * r;
                    const py = Math.sin(angle) * r;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
            }
            ctx.stroke();
            ctx.beginPath();
            ctx.rotate(-time * 1.0);
            const innerR = this.width * 0.5;
            for (let i = 0; i < 3; i++) {
                const angle = (i / 3) * Math.PI;
                ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
                ctx.lineTo(Math.cos(angle + Math.PI) * innerR, Math.sin(angle + Math.PI) * innerR);
            }
            ctx.stroke();
            ctx.restore();
            if (Math.random() > 0.7) {
                ctx.strokeStyle = sparkColor;
                ctx.lineWidth = 2;
                ctx.beginPath();
                let sx = this.x + (Math.random() - 0.5) * this.width * 1.5;
                let sy = this.y + (Math.random() - 0.5) * this.height * 1.5;
                ctx.moveTo(sx, sy);
                for (let i = 0; i < 3; i++) {
                    sx += (Math.random() - 0.5) * 30;
                    sy += (Math.random() - 0.5) * 30;
                    ctx.lineTo(sx, sy);
                }
                ctx.stroke();
            }
            const glowSize = this.tier >= 3 ? 180 : (this.tier === 2 ? 120 : 90);
            const gradient = ctx.createRadialGradient(this.x, this.y, 10, this.x, this.y, glowSize);
            if (this.tier >= 3) {
                gradient.addColorStop(0, 'rgba(255, 0, 0, 0.5)');
                gradient.addColorStop(0.4, 'rgba(120, 0, 255, 0.3)');
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            } else if (this.tier === 2) {
                gradient.addColorStop(0, 'rgba(255, 100, 0, 0.4)');
                gradient.addColorStop(0.6, 'rgba(255, 50, 0, 0.1)');
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            } else {
                gradient.addColorStop(0, 'rgba(34, 197, 94, 0.3)');
                gradient.addColorStop(0.6, 'rgba(0, 255, 150, 0.1)');
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            }
            ctx.fillStyle = gradient;
            ctx.fillRect(this.x - glowSize, this.y - glowSize, glowSize * 2, glowSize * 2);
            const symbols = ['+', '-', '×', '÷', '∑', 'π', '√'];
            const orbitRadius = this.width * 0.85;
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            for (let i = 0; i < 4; i++) {
                const angle = time * 2 + (i / 4) * Math.PI * 2;
                const ox = this.x + Math.cos(angle) * orbitRadius;
                const oy = this.y + Math.sin(angle) * orbitRadius;
                const symbol = symbols[(Math.floor(time) + i) % symbols.length];
                ctx.fillStyle = 'black';
                ctx.fillText(symbol, ox + 1, oy + 1);
                ctx.fillStyle = secondaryColor;
                ctx.fillText(symbol, ox, oy);
            }
        }
        if (this.isBoss) {
            if (this.tier >= 3 && window.isBossLoaded) {
                const size = this.width * 1.5;
                const pulse = Math.sin(Date.now() / 300) * 0.05 + 1;
                const finalSize = size * pulse;
                ctx.save();
                ctx.translate(this.x, this.y);
                const vx = (Math.random() - 0.5) * 3;
                const vy = (Math.random() - 0.5) * 3;
                ctx.drawImage(window.bossCanvas, -finalSize / 2 + vx, -finalSize / 2 + vy, finalSize, finalSize);
                ctx.restore();
            } else {
                let emoji = this.emoji;
                let fontSize = this.tier >= 3 ? 100 : 70;
                const pulse = Math.sin(Date.now() / 300) * 0.1 + 1;
                fontSize *= pulse;
                ctx.shadowColor = this.tier >= 3 ? 'red' : 'orange';
                ctx.shadowBlur = 20;
                ctx.font = `${fontSize}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const vx = (Math.random() - 0.5) * 3;
                const vy = (Math.random() - 0.5) * 3;
                ctx.fillText(emoji, this.x + vx, this.y + vy);
                ctx.shadowBlur = 0;
            }
        } else {
            const enemyTypes = ['👾', '🛸', '☄️'];
            const enemyIndex = Math.floor(this.x * 123.456) % 3;
            const emoji = enemyTypes[enemyIndex];
            ctx.font = '32px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(emoji, this.x, this.y);
        }
        ctx.restore();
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
