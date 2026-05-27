import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  create() {
    this.add.rectangle(480, 320, 960, 640, 0x1a1a2e);

    this.add.text(480, 180, '料理バトル！', {
      fontSize: '52px', color: '#f39c12',
      stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(480, 260, 'オーバークック風クッキングゲーム', {
      fontSize: '20px', color: '#ecf0f1',
    }).setOrigin(0.5);

    // 操作説明
    const lines = [
      '【操作方法】',
      '矢印キー: 移動',
      'スペース: 食材を取る / 置く / 調理する / 提供する',
      '',
      '【ゲームの流れ】',
      '1. 食材棚から食材を取る',
      '2. まな板・コンロで下処理・調理する',
      '3. 皿に乗せる',
      '4. 提供台でサーブする',
      '3分間でできるだけ多くの注文をこなそう！',
    ];
    this.add.text(480, 380, lines.join('\n'), {
      fontSize: '15px', color: '#bdc3c7', align: 'center', lineSpacing: 6,
    }).setOrigin(0.5);

    // スタートボタン
    const btn = this.add.rectangle(480, 570, 200, 50, 0x27ae60)
      .setInteractive({ useHandCursor: true });
    this.add.text(480, 570, 'スタート', {
      fontSize: '24px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(1);

    btn.on('pointerover', () => btn.setFillStyle(0x2ecc71));
    btn.on('pointerout',  () => btn.setFillStyle(0x27ae60));
    btn.on('pointerdown', () => this.scene.start('GameScene'));

    // スペースキーでもスタート
    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('GameScene'));
  }
}
