class HanoiGame {
    constructor() {
        this.towers = [[], [], []]; // 3本の棒
        this.selectedDisc = null;
        this.moveCount = 0;
        this.discCount = 3;
        this.solutions = [];
        this.isSolving = false;
        this.init();
    }

    init() {
        this.towers = [[], [], []];
        this.moveCount = 0;
        this.selectedDisc = null;
        this.solutions = [];
        this.isSolving = false;
        
        // 初期状態：棒1にすべてのリングを積み重ねる
        for (let i = this.discCount; i >= 1; i--) {
            this.towers[0].push(i);
        }
        
        this.updateDisplay();
        this.updateStats();
        this.clearMessage();
    }

    updateDisplay() {
        for (let i = 0; i < 3; i++) {
            const discsContainer = document.getElementById(`discs${i}`);
            discsContainer.innerHTML = '';
            
            this.towers[i].forEach((discSize, index) => {
                const disc = document.createElement('div');
                disc.className = `disc disc-${discSize}`;
                disc.textContent = discSize;
                disc.dataset.size = discSize;
                disc.dataset.tower = i;
                disc.style.bottom = `${index * 30}px`;
                
                disc.addEventListener('click', () => this.selectDisc(i, discSize));
                disc.addEventListener('dragstart', (e) => this.dragStart(e, i, discSize));
                
                discsContainer.appendChild(disc);
            });
        }
    }

    updateStats() {
        const minMoves = Math.pow(2, this.discCount) - 1;
        document.getElementById('moveCount').textContent = this.moveCount;
        document.getElementById('minMoves').textContent = minMoves;
    }

    selectDisc(towerIndex, discSize) {
        // 既に選択されているディスクの選択を解除
        document.querySelectorAll('.disc.selected').forEach(el => {
            el.classList.remove('selected');
        });

        // 棒の最上位のディスクのみ選択可能
        const topDisc = this.towers[towerIndex][this.towers[towerIndex].length - 1];
        if (topDisc !== discSize) {
            this.showError('一番上のリングだけ移動できます！');
            return;
        }

        this.selectedDisc = { tower: towerIndex, disc: discSize };
        
        // 選択状態を表示
        const disc = document.querySelector(`[data-tower="${towerIndex}"][data-size="${discSize}"]`);
        if (disc) {
            disc.classList.add('selected');
        }

        this.showMessage(`リング${discSize}を選択しました。移動先をクリックしてください。`);
    }

    moveDisc(targetTower) {
        if (!this.selectedDisc) {
            this.showError('まずリングを選択してください！');
            return;
        }

        const sourceT = this.selectedDisc.tower;
        const disc = this.selectedDisc.disc;

        // 同じ棒に移動しようとした場合
        if (sourceT === targetTower) {
            this.showError('同じ棒です。異なる棒に移動してください！');
            return;
        }

        // 移動先の棒の最上位のディスクを確認
        const targetTop = this.towers[targetTower][this.towers[targetTower].length - 1];
        if (targetTop && targetTop < disc) {
            this.showError('大きなリングは小さなリングの上に置けません！');
            return;
        }

        // ディスクを移動
        this.towers[sourceT].pop();
        this.towers[targetTower].push(disc);
        this.moveCount++;

        // 選択状態をクリア
        this.selectedDisc = null;
        document.querySelectorAll('.disc.selected').forEach(el => {
            el.classList.remove('selected');
        });

        this.updateDisplay();
        this.updateStats();
        this.clearMessage();

        // クリア判定
        if (this.checkClear()) {
            this.showSuccess();
        }
    }

    checkClear() {
        // 棒3にすべてのディスクがあるか確認
        return this.towers[2].length === this.discCount &&
               this.towers[0].length === 0 &&
               this.towers[1].length === 0;
    }

    dragStart(e, towerIndex, discSize) {
        const topDisc = this.towers[towerIndex][this.towers[towerIndex].length - 1];
        if (topDisc !== discSize) {
            e.preventDefault();
            return;
        }
        
        this.selectedDisc = { tower: towerIndex, disc: discSize };
        e.dataTransfer.effectAllowed = 'move';
    }

    showMessage(text) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = 'message';
    }

    showError(text) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = '❌ ' + text;
        messageEl.className = 'message error';
    }

    showSuccess() {
        const messageEl = document.getElementById('message');
        const minMoves = Math.pow(2, this.discCount) - 1;
        
        let message = `🎉 成功！${this.moveCount}手でクリアしました！`;
        
        if (this.moveCount === minMoves) {
            message += ' 完璧です！🏆';
        } else if (this.moveCount <= minMoves + 2) {
            message += ' 素晴らしい！⭐';
        }
        
        messageEl.textContent = message;
        messageEl.className = 'message success';
    }

    clearMessage() {
        const messageEl = document.getElementById('message');
        messageEl.textContent = '';
        messageEl.className = 'message';
    }

    changeDifficulty(count) {
        this.discCount = parseInt(count);
        this.init();
        this.updateDisplay();
    }

    // ハノイの塔の解法アルゴリズム
    generateSolution(n = this.discCount, source = 0, target = 2, auxiliary = 1) {
        if (n === 1) {
            this.solutions.push({ source, target });
            return;
        }

        this.generateSolution(n - 1, source, auxiliary, target);
        this.solutions.push({ source, target });
        this.generateSolution(n - 1, auxiliary, target, source);
    }

    async showSolution() {
        if (this.isSolving) return;

        // 現在のゲーム状態をリセット
        this.solutions = [];
        this.generateSolution();

        this.isSolving = true;
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => btn.disabled = true);

        this.showMessage('解法を表示中です...');

        for (const move of this.solutions) {
            await this.sleep(800);
            
            const disc = this.towers[move.source][this.towers[move.source].length - 1];
            this.towers[move.source].pop();
            this.towers[move.target].push(disc);
            this.moveCount++;
            
            this.updateDisplay();
            this.updateStats();
        }

        this.isSolving = false;
        buttons.forEach(btn => btn.disabled = false);
        this.showSuccess();
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// グローバルゲームインスタンス
let game;

// ゲーム初期化
function initGame() {
    game = new HanoiGame();
    
    // 棒のクリックイベントを設定
    for (let i = 0; i < 3; i++) {
        document.getElementById(`tower${i}`).addEventListener('click', (e) => {
            // ディスク上をクリックした場合は selectDisc が呼ばれるので、ここでは棒本体のクリックのみ処理
            if (e.target.classList.contains('tower') || 
                e.target.classList.contains('tower-label') ||
                e.target.classList.contains('tower-base') ||
                e.target.classList.contains('discs')) {
                game.moveDisc(i);
            }
        });

        // ドラッグアンドドロップの対応
        const discsContainer = document.getElementById(`discs${i}`);
        discsContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });
        discsContainer.addEventListener('drop', (e) => {
            e.preventDefault();
            game.moveDisc(i);
        });
    }
}

function resetGame() {
    if (game) {
        game.init();
        game.updateDisplay();
    }
}

function changeDifficulty(value) {
    if (game) {
        game.changeDifficulty(value);
    }
}

function showSolution() {
    if (game) {
        game.showSolution();
    }
}

function autoMode() {
    if (game && !game.isSolving) {
        game.init();
        game.showSolution();
    }
}

function toggleHelp() {
    const modal = document.getElementById('helpModal');
    modal.classList.toggle('hidden');
}

// ウィンドウクリックでモーダルを閉じる
window.onclick = function(event) {
    const modal = document.getElementById('helpModal');
    if (event.target == modal) {
        modal.classList.add('hidden');
    }
}

// ページロード時にゲーム開始
document.addEventListener('DOMContentLoaded', initGame);
