# 星絆物語・萌系卡牌對戰

獨立重製版（開發中）。本專案使用模組化 HTML、CSS、JavaScript 與 JSON 資料，可獨立部署與持續擴充。

## 目前完成
- 大廳與導覽入口
- 卡牌圖鑑（示範卡資料）
- 牌組編輯器：10～30 張牌組調整、瀏覽器本機保存與預設牌組還原
- 20 張測試用新手牌組
- 基礎戰鬥引擎：生命值、星能成長、抽牌、召喚、攻擊、守護優先判定、指定目標魔法、死亡清理、勝負判定與回合切換
- 基礎 AI：使用可用卡牌、攻擊可行目標並結束回合
- 戰鬥測試介面與 Node.js 自動化測試（GitHub Actions 自動執行測試及建置）

## 尚待重建
完整 v120 卡牌與系列資料、原有預組牌組、各卡專屬效果、完整 AI 策略、對戰統計與四象限排名、牌組編輯器、音樂設定及 PWA 離線功能。

> 重要：本專案是依目前可取得的設計資訊重新建構，並非舊版 v120 原始碼的完整匯出。示範卡牌不代表原遊戲完整卡表；勝率與排名會等實際模擬後才提供。

## 本機開發
需要 Node.js 18 或更新版本：

```bash
npm install
npm run dev
```

## 執行測試與正式建置

```bash
npm test
npm run build
```

## 圖片素材
卡牌圖片放在 `assets/cards/`，背景放在 `assets/backgrounds/`，音樂放在 `assets/music/`。卡牌資料的 `image` 欄位使用相對路徑；缺少圖片時可先顯示預設卡面。

## 專案結構

```
index.html
src/
  main.js
  game-engine.js
  card-effects.js
  ai.js
data/
  cards.json
  series.json
  decks.json
styles/
  main.css
tests/
  game-engine.test.js
assets/
  cards/
  backgrounds/
  music/
```
