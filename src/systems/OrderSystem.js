import Phaser from 'phaser';
import { RECIPES } from './RecipeSystem.js';

export class OrderSystem {
  constructor(scene) {
    this.scene = scene;
    this.orders = [];
    this.nextOrderId = 0;
    this.maxOrders = 3;
    this.spawnInterval = 15000; // ms
    this.timer = null;
  }

  start() {
    this.spawnOrder();
    this.timer = this.scene.time.addEvent({
      delay: this.spawnInterval,
      callback: this.spawnOrder,
      callbackScope: this,
      loop: true,
    });
  }

  stop() {
    if (this.timer) this.timer.remove();
  }

  spawnOrder() {
    if (this.orders.length >= this.maxOrders) return;
    const recipe = Phaser.Utils.Array.GetRandom(RECIPES);
    const order = {
      id: this.nextOrderId++,
      recipe,
      timeRemaining: recipe.timeLimit * 1000,
      expired: false,
    };
    this.orders.push(order);
    this.scene.events.emit('order-added', order);
  }

  update(delta) {
    for (const order of this.orders) {
      if (order.expired) continue;
      order.timeRemaining -= delta;
      if (order.timeRemaining <= 0) {
        order.expired = true;
        this.scene.events.emit('order-expired', order);
        this.removeOrder(order.id);
      }
    }
  }

  // 皿をサーブしたとき呼ぶ。マッチしたレシピのオーダーを検索して削除し得点返す
  serveOrder(ingredientList) {
    for (const order of this.orders) {
      if (order.expired) continue;
      const sorted = [...order.recipe.ingredients].sort();
      const input = [...ingredientList].sort();
      if (sorted.length === input.length && sorted.every((v, i) => v === input[i])) {
        const score = Math.ceil(order.recipe.score * (order.timeRemaining / (order.recipe.timeLimit * 1000)));
        this.removeOrder(order.id);
        this.scene.events.emit('order-served', { order, score });
        return score;
      }
    }
    // 一致なし
    this.scene.events.emit('order-wrong');
    return 0;
  }

  removeOrder(id) {
    this.orders = this.orders.filter((o) => o.id !== id);
    this.scene.events.emit('order-removed', id);
  }
}
