import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { Workstation } from '../entities/Workstation.js';
import { OrderSystem } from '../systems/OrderSystem.js';
import { INGREDIENT } from '../systems/RecipeSystem.js';

const GAME_DURATION = 180000; // 3分

export class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  preload() {
    // プレイヤーをプログラムで生成（スプライトなし）
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x3498db);
    g.fillCircle(20, 20, 20);
    g.generateTexture('player', 40, 40);
    g.destroy();
  }

  create() {
    this.score = 0;
    this.timeLeft = GAME_DURATION;

    this._buildKitchen();
    this._createPlayer();
    this._setupOrderSystem();
    this._setupUI();
    this._setupInput();
  }

  _buildKitchen() {
    // 壁・床
    this.add.rectangle(480, 320, 960, 640, 0x8B7355); // 床
    this.add.rectangle(480, 4, 960, 8, 0x333333);      // 上壁
    this.add.rectangle(480, 636, 960, 8, 0x333333);    // 下壁
    this.add.rectangle(4, 320, 8, 640, 0x333333);      // 左壁
    this.add.rectangle(956, 320, 8, 640, 0x333333);    // 右壁

    const WS = Workstation;
    this.workstations = [
      // 食材棚（上段）
      new WS(this, 80,  80, 'source', { ingredient: INGREDIENT.BUN }),
      new WS(this, 160, 80, 'source', { ingredient: INGREDIENT.PATTY }),
      new WS(this, 240, 80, 'source', { ingredient: INGREDIENT.TOMATO }),
      new WS(this, 320, 80, 'source', { ingredient: INGREDIENT.LETTUCE }),
      new WS(this, 400, 80, 'source', { ingredient: INGREDIENT.ONION }),
      new WS(this, 480, 80, 'source', { ingredient: INGREDIENT.CHEESE }),

      // 調理台
      new WS(this, 200, 260, 'chop'),
      new WS(this, 320, 260, 'chop'),
      new WS(this, 500, 260, 'cook'),
      new WS(this, 620, 260, 'cook'),

      // 皿・提供・ゴミ箱
      new WS(this, 750, 260, 'plate'),
      new WS(this, 880, 260, 'serve'),
      new WS(this, 880, 420, 'trash'),
    ];
  }

  _createPlayer() {
    const cursors = this.input.keyboard.createCursorKeys();
    const wasd = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D', interact: 'F' });

    this.player = new Player(this, 480, 420, {
      up: cursors.up,
      down: cursors.down,
      left: cursors.left,
      right: cursors.right,
      interact: cursors.space,
    });

    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  _setupOrderSystem() {
    this.orderSystem = new OrderSystem(this);

    this.events.on('order-added',   (order) => this._redrawOrders());
    this.events.on('order-removed', ()       => this._redrawOrders());
    this.events.on('order-expired', (order)  => {
      this.score = Math.max(0, this.score - 50);
      this._updateScoreText();
      this._redrawOrders();
    });
    this.events.on('order-served', ({ score }) => {
      // addScore は _handleServe から呼ばれる
    });

    this.orderSystem.start();
  }

  _setupUI() {
    // スコア
    this.scoreBg = this.add.rectangle(80, 580, 160, 40, 0x000000, 0.6).setDepth(20);
    this.scoreText = this.add.text(80, 580, 'スコア: 0', {
      fontSize: '18px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(21);

    // タイマー
    this.timerBg = this.add.rectangle(480, 580, 160, 40, 0x000000, 0.6).setDepth(20);
    this.timerText = this.add.text(480, 580, '3:00', {
      fontSize: '18px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(21);

    // 操作説明
    this.add.text(850, 580, '矢印:移動  スペース:行動', {
      fontSize: '11px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(20);

    // オーダー表示エリア
    this.orderTexts = [];
    this._redrawOrders();
  }

  _setupInput() {
    // インタラクトキーの JustDown は update() 内で処理
  }

  addScore(amount) {
    this.score += amount;
    this._updateScoreText();
    // スコア加算エフェクト
    const txt = this.add.text(480, 300, `+${amount}`, {
      fontSize: '28px', color: '#ffff00', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(30);
    this.tweens.add({
      targets: txt, y: 220, alpha: 0, duration: 1000,
      onComplete: () => txt.destroy(),
    });
  }

  _updateScoreText() {
    this.scoreText.setText(`スコア: ${this.score}`);
  }

  _redrawOrders() {
    this.orderTexts.forEach((t) => t.destroy());
    this.orderTexts = [];
    const orders = this.orderSystem.orders;
    orders.forEach((order, i) => {
      const x = 660 + i * 100;
      const y = 80;
      const sec = Math.ceil(order.timeRemaining / 1000);
      const t = this.add.text(x, y,
        `${order.recipe.name}\n${sec}s\n+${order.recipe.score}pt`, {
          fontSize: '13px', color: '#ffffff',
          backgroundColor: '#0000008a',
          padding: { x: 6, y: 4 },
          align: 'center',
        }).setOrigin(0.5).setDepth(20);
      this.orderTexts.push(t);
    });
  }

  update(time, delta) {
    if (this.gameOver) return;

    this.player.update();

    // インタラクト
    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      const ws = this.player.getNearbyWorkstation(this.workstations);
      if (ws) ws.interact(this.player);
    }

    // タイマー
    this.timeLeft -= delta;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this._endGame();
    }
    const sec = Math.ceil(this.timeLeft / 1000);
    const mm = Math.floor(sec / 60);
    const ss = String(sec % 60).padStart(2, '0');
    this.timerText.setText(`${mm}:${ss}`);

    // オーダーのカウントダウン更新
    this.orderSystem.update(delta);
    this._redrawOrders();
  }

  _endGame() {
    this.gameOver = true;
    this.orderSystem.stop();
    this.time.delayedCall(1000, () => {
      this.scene.start('ResultScene', { score: this.score });
    });
  }
}
