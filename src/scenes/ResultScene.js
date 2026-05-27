import Phaser from 'phaser';

export class ResultScene extends Phaser.Scene {
  constructor() { super({ key: 'ResultScene' }); }

  create(data) {
    const score = data?.score ?? 0;

    this.add.rectangle(480, 320, 960, 640, 0x1a1a2e);

    this.add.text(480, 160, 'タイムアップ！', {
      fontSize: '48px', color: '#e74c3c',
      stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(480, 260, `最終スコア`, {
      fontSize: '22px', color: '#bdc3c7',
    }).setOrigin(0.5);

    this.add.text(480, 330, `${score} pt`, {
      fontSize: '64px', color: '#f39c12',
      stroke: '#000', strokeThickness: 5,
    }).setOrigin(0.5);

    const rank = score >= 600 ? 'S' : score >= 400 ? 'A' : score >= 200 ? 'B' : 'C';
    const rankColor = { S: '#f1c40f', A: '#27ae60', B: '#3498db', C: '#95a5a6' }[rank];
    this.add.text(480, 420, `ランク: ${rank}`, {
      fontSize: '36px', color: rankColor,
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5);

    // リトライ
    const btn = this.add.rectangle(480, 530, 200, 50, 0x2980b9)
      .setInteractive({ useHandCursor: true });
    this.add.text(480, 530, 'もう一度', {
      fontSize: '24px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(1);

    btn.on('pointerover', () => btn.setFillStyle(0x3498db));
    btn.on('pointerout',  () => btn.setFillStyle(0x2980b9));
    btn.on('pointerdown', () => this.scene.start('GameScene'));

    // メニューへ
    const menuBtn = this.add.rectangle(480, 590, 200, 40, 0x555555)
      .setInteractive({ useHandCursor: true });
    this.add.text(480, 590, 'メニューへ', {
      fontSize: '18px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(1);

    menuBtn.on('pointerover', () => menuBtn.setFillStyle(0x777777));
    menuBtn.on('pointerout',  () => menuBtn.setFillStyle(0x555555));
    menuBtn.on('pointerdown', () => this.scene.start('MenuScene'));

    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('GameScene'));
  }
}
