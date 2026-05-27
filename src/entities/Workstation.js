import { COOKED, ACTION } from '../systems/RecipeSystem.js';

const CHOP_TIME = 2000;  // ms
const COOK_TIME = 4000;

export class Workstation {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {'source'|'chop'|'cook'|'plate'|'serve'|'trash'} type
   * @param {object} [opts]  type='source' のとき { ingredient } を渡す
   */
  constructor(scene, x, y, type, opts = {}) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.type = type;
    this.sourceIngredient = opts.ingredient ?? null;

    // 台の上に置かれた食材
    this.placedIngredient = null;
    // 皿（食材リスト）
    this.plate = [];

    // 作業中タイマー
    this.progressTimer = null;
    this.progressBar = null;

    // 見た目
    const COLOR = {
      source: 0x8B6914,
      chop: 0xd4a843,
      cook: 0xc0392b,
      plate: 0xecf0f1,
      serve: 0x27ae60,
      trash: 0x555555,
    };
    this.bg = scene.add.rectangle(x, y, 52, 52, COLOR[type] ?? 0x888888)
      .setStrokeStyle(2, 0x000000).setDepth(1);

    this.typeLabel = scene.add.text(x, y + 30, this._typeText(), {
      fontSize: '11px', color: '#ffffff',
    }).setOrigin(0.5).setDepth(2);

    this.itemLabel = scene.add.text(x, y - 32, '', {
      fontSize: '12px', backgroundColor: '#000000bb', padding: { x: 3, y: 2 },
    }).setOrigin(0.5).setDepth(2);

    if (type === 'source') {
      scene.add.text(x, y, this._ingLabel(this.sourceIngredient), {
        fontSize: '12px', color: '#ffffff',
      }).setOrigin(0.5).setDepth(2);
    }
  }

  // プレイヤーがインタラクトしたときに呼ぶ
  interact(player) {
    switch (this.type) {
      case 'source': return this._handleSource(player);
      case 'chop':   return this._handleChop(player);
      case 'cook':   return this._handleCook(player);
      case 'plate':  return this._handlePlate(player);
      case 'serve':  return this._handleServe(player);
      case 'trash':  return this._handleTrash(player);
    }
  }

  _handleSource(player) {
    if (player.heldIngredient) return;
    player.pickUp(this.sourceIngredient);
  }

  _handleChop(player) {
    if (player.heldIngredient && !this.placedIngredient) {
      // 手の食材を置く
      this.placedIngredient = player.drop();
      this._updateItemLabel();
      this._startWork(CHOP_TIME, COOKED[this.placedIngredient]);
    } else if (!player.heldIngredient && this.placedIngredient && !this.progressTimer) {
      // 作業完了済みなら回収
      player.pickUp(this.placedIngredient);
      this.placedIngredient = null;
      this._updateItemLabel();
    }
  }

  _handleCook(player) {
    if (player.heldIngredient && !this.placedIngredient) {
      this.placedIngredient = player.drop();
      this._updateItemLabel();
      this._startWork(COOK_TIME, COOKED[this.placedIngredient]);
    } else if (!player.heldIngredient && this.placedIngredient && !this.progressTimer) {
      player.pickUp(this.placedIngredient);
      this.placedIngredient = null;
      this._updateItemLabel();
    }
  }

  _handlePlate(player) {
    if (player.heldIngredient) {
      // 皿に食材を追加
      this.plate.push(player.drop());
      this._updateItemLabel();
    } else if (this.plate.length > 0) {
      // 皿ごと持ち上げる（"plate:food1,food2" 形式）
      const plateStr = 'plate:' + this.plate.join(',');
      player.pickUp(plateStr);
      this.plate = [];
      this._updateItemLabel();
    }
  }

  _handleServe(player) {
    if (!player.heldIngredient) return;
    const item = player.heldIngredient;
    if (item.startsWith('plate:')) {
      const ingredients = item.replace('plate:', '').split(',');
      player.drop();
      const score = this.scene.orderSystem.serveOrder(ingredients);
      if (score > 0) {
        this.scene.addScore(score);
        this._flash(0x00ff00);
      } else {
        this._flash(0xff0000);
      }
    }
  }

  _handleTrash(player) {
    if (player.heldIngredient) {
      player.drop();
      this._flash(0xff6600);
    }
  }

  _startWork(duration, resultIngredient) {
    if (!resultIngredient) return; // 調理不要な食材
    this._createProgressBar();
    this.progressTimer = this.scene.time.delayedCall(duration, () => {
      this.placedIngredient = resultIngredient;
      this._updateItemLabel();
      this._destroyProgressBar();
      this.progressTimer = null;
    });

    // プログレスバーのアニメーション
    this.scene.tweens.add({
      targets: this._progressFill,
      scaleX: 1,
      duration,
      ease: 'Linear',
    });
  }

  _createProgressBar() {
    this._progressBg = this.scene.add.rectangle(this.x, this.y + 20, 48, 6, 0x333333).setDepth(5);
    this._progressFill = this.scene.add.rectangle(this.x - 24, this.y + 20, 48, 6, 0x00ff44)
      .setOrigin(0, 0.5).setDepth(6).setScaleX(0);
  }

  _destroyProgressBar() {
    this._progressBg?.destroy();
    this._progressFill?.destroy();
  }

  _flash(color) {
    const orig = this.bg.fillColor;
    this.bg.setFillStyle(color);
    this.scene.time.delayedCall(300, () => this.bg.setFillStyle(orig));
  }

  _updateItemLabel() {
    if (this.type === 'plate') {
      this.itemLabel.setText(this.plate.length > 0 ? '皿: ' + this.plate.map(this._ingLabel).join(',') : '');
    } else {
      this.itemLabel.setText(this.placedIngredient ? this._ingLabel(this.placedIngredient) : '');
    }
  }

  _ingLabel(name) {
    const map = {
      tomato: 'トマト', lettuce: 'レタス', bun: 'パン',
      patty: 'パティ', onion: 'タマネギ', cheese: 'チーズ',
      cooked_patty: '焼きパティ', chopped_onion: 'みじんタマ',
      sliced_tomato: 'スライストマト', chopped_lettuce: '刻みレタス',
    };
    return map[name] ?? name;
  }

  _typeText() {
    return { source: '食材', chop: 'まな板', cook: 'コンロ', plate: '皿', serve: '提供', trash: 'ゴミ箱' }[this.type] ?? '';
  }
}
