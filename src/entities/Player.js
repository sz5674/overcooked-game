import { COOKED } from '../systems/RecipeSystem.js';

const SPEED = 180;
const INTERACT_DIST = 56;

export class Player {
  constructor(scene, x, y, controls) {
    this.scene = scene;
    this.heldIngredient = null; // 今持っている食材名

    this.sprite = scene.physics.add.sprite(x, y, 'player');
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setDepth(10);

    // キーバインド: { up, down, left, right, interact }
    this.keys = controls;

    // 持ち物表示テキスト（頭上）
    this.label = scene.add.text(x, y - 28, '', {
      fontSize: '13px',
      backgroundColor: '#000000aa',
      padding: { x: 4, y: 2 },
    }).setDepth(11).setOrigin(0.5);
  }

  update() {
    const { up, down, left, right, interact } = this.keys;
    const body = this.sprite.body;

    let vx = 0;
    let vy = 0;
    if (left.isDown) vx = -SPEED;
    else if (right.isDown) vx = SPEED;
    if (up.isDown) vy = -SPEED;
    else if (down.isDown) vy = SPEED;

    // 斜め移動を正規化
    if (vx !== 0 && vy !== 0) {
      vx *= 0.707;
      vy *= 0.707;
    }
    body.setVelocity(vx, vy);

    // ラベル追従
    this.label.setPosition(this.sprite.x, this.sprite.y - 28);

    // インタラクトキーの押し下がり検出は GameScene 側で Phaser.Input.Keyboard.JustDown を使う
  }

  pickUp(ingredientName) {
    if (this.heldIngredient) return false;
    this.heldIngredient = ingredientName;
    this.label.setText(this._labelText(ingredientName));
    return true;
  }

  drop() {
    const item = this.heldIngredient;
    this.heldIngredient = null;
    this.label.setText('');
    return item;
  }

  _labelText(name) {
    const map = {
      tomato: 'トマト', lettuce: 'レタス', bun: 'パン',
      patty: 'パティ', onion: 'タマネギ', cheese: 'チーズ',
      cooked_patty: '焼きパティ', chopped_onion: 'みじんタマ',
      sliced_tomato: 'スライストマト', chopped_lettuce: '刻みレタス',
    };
    return map[name] ?? name;
  }

  getNearbyWorkstation(workstations) {
    const px = this.sprite.x;
    const py = this.sprite.y;
    let nearest = null;
    let minDist = INTERACT_DIST;
    for (const ws of workstations) {
      const d = Phaser.Math.Distance.Between(px, py, ws.x, ws.y);
      if (d < minDist) { minDist = d; nearest = ws; }
    }
    return nearest;
  }

  destroy() {
    this.sprite.destroy();
    this.label.destroy();
  }
}
