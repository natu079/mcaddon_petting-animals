# Petting Animals v1.0.0 公開手順（MCPEDL / CurseForge）

## 公開状況（2026-12-16）

- GitHub Releases: **公開済み** — https://github.com/natu079/mcaddon_petting-animals/releases/tag/v1.0.0
- GitHub リポジトリ: **公開** — https://github.com/natu079/mcaddon_petting-animals
- CurseForge: **投稿済み・審査中**
  - 管理画面: https://authors.curseforge.com/#/projects/1879496
  - プレビュー: https://www.curseforge.com/minecraft-bedrock/addons/petting-animals/preview
  - 公開 URL: https://www.curseforge.com/minecraft-bedrock/addons/petting-animals
  - slug: `petting-animals`
  - ファイル: `Petting Animals v1.0.0`（Release / 26.70）— 自動公開設定・Under Review
  - 画像: スクリーンショット4枚 + MCPEDL サムネイル（タイトル `MCPEDL`）
  - ライセンス: MIT / Allow distribution to 3rd party
  - Source: GitHub `https://github.com/natu079/mcaddon_petting-animals`
- MCPEDL: CurseForge 承認・同期待ち
  - 同期 URL 予定: https://mcpedl.com/petting-animals/

## 用意するファイル

| 用途 | ファイル |
| --- | --- |
| プロジェクト画像（アバター） | `art/pack_icon_512.png` |
| MCPEDL サムネイル 720×340 | `art/mcpedl_thumbnail_720x340.png` |
| アドオンファイル | `petting-animals_v1.0.0.mcaddon` |
| BP / RP 単体 | `petting-animals_v1.0.0_BP.mcpack` / `petting-animals_v1.0.0_RP.mcpack` |
| スクリーンショット 4枚 | `screenshots/01〜04` |
| 説明文 | `description-ja.txt` / `description-en.txt` |
| ライセンス | MIT（ルートの `LICENSE`） |

## スクリーンショット（この順で並べる）

1. `01-petting.jpg` — ねこ「ミケ」をなでてハートが上がる様子
2. `02-petting-menu.jpg` — なでなでメニュー（♥3 なかよし）
3. `03-rename.jpg` — 名前をつける画面
4. `04-recipe.jpg` — なでなで手袋のクラフトレシピ

MCPEDL 同期用に、ギャラリー内の1枚（`mcpedl_thumbnail_720x340.png`）はタイトルを **`MCPEDL`** にしてください（最初の20枚以内）。

## プロジェクト設定（コピペ用）

| 項目 | 値 |
| --- | --- |
| Project name | `Petting Animals` |
| Slug | `petting-animals` |
| Summary | 下の「短い説明」 |
| Game | `Minecraft Bedrock` |
| Project class | `Addons` |
| Categories | `Utility`（なければ `Mobs` / `Adventure`） |
| License | `MIT` |
| Project Distribution | **allow 3rd party distribution を有効** |
| Version | `1.0.0` |

### 短い説明（英語）

```
Pet animals with a Petting Glove, raise friendship through three heart levels, name them, and receive thank-you gifts.
```

### 短い説明（日本語）

```
なでなで手袋で動物をなでてなつき度を3段階に育てるアドオン。名前付け、お礼アイテム、体力回復に対応。
```

## 説明文（英語・HTML）

```html
<h2>Petting Animals</h2>
<p>Befriend Minecraft animals with a Petting Glove. Pet cats, wolves, pandas, and more to raise their friendship through three heart levels, give them names, and receive thank-you gifts.</p>

<h2>Features</h2>
<ul>
  <li>Petting Glove item that never breaks and never damages animals</li>
  <li>Pet animals by tapping, right-clicking, aiming, or tapping the screen</li>
  <li>Sneak + glove opens the Petting Menu: Pet, Rename, Close</li>
  <li>Three heart levels: Friend (rename up to 24 characters), Gift-Giver (gift every 10 minutes), Best Friend (gift every 5 minutes + nearby regeneration)</li>
  <li>Friendship increases once per Minecraft day; unpetted days decay one heart down to 0</li>
  <li>Each species has its own thank-you gifts</li>
  <li>24 supported animals: cat, wolf, cow, sheep, pig, chicken, rabbit, fox, horse, donkey, mule, llama, goat, parrot, panda, polar bear, bee, turtle, camel, armadillo, frog, axolotl, ocelot, sniffer</li>
  <li>Displays automatically in Japanese or English based on the player's client language</li>
  <li>Hearts, names, gift cooldowns, and last petted day are saved per animal</li>
</ul>

<h2>How to use</h2>
<ol>
  <li>Craft the Petting Glove with 4 Leather and 1 Pink Dye, or take it from the creative inventory.</li>
  <li>Hold the glove and tap / right-click an animal, or tap the screen while aiming at it to pet it.</li>
  <li>Sneak while using the glove on an animal to open the Petting Menu and rename it.</li>
  <li>Keep petting once a day to reach ♥3 and unlock gifts and regeneration.</li>
</ol>

<h2>Recipe</h2>
<pre><code>    L
  L D L
    L</code></pre>
<p>L = Leather x4, D = Pink Dye x1</p>

<h2>Notes</h2>
<ul>
  <li>Requires Minecraft Bedrock 1.26.70 or newer. No experimental toggles required.</li>
  <li>To advance the day for testing, use <code>/time add 24000</code> with cheats enabled.</li>
  <li>No photos or images are saved.</li>
</ul>

<h2>License</h2>
<p>MIT</p>
```

## 説明文（日本語・HTML）

```html
<h2>Petting Animals — なでなで動物</h2>
<p>なでなで手袋で動物をなでて、なつき度を3段階に育てるアドオンです。名前を付けたり、お礼のアイテムをもらったり、そばにいると体力が回復したりします。</p>

<h2>特徴</h2>
<ul>
  <li>なでなで手袋: 動物をなでる。スニークしながら使うとメニュー（名前変更）を開く</li>
  <li>手袋は何度使っても壊れず、動物にダメージを与えません</li>
  <li>動物をタップ／右クリック／画面タップでなでる</li>
  <li>スニーク＋手袋で「なでなでメニュー」（なでる / 名前を変える / 閉じる）を表示</li>
  <li>なつき度は3段階: ♥1 ともだち（名前変更）、♥2 おれいずき（10分に1回お礼）、♥3 なかよし（5分に1回お礼＋そばにいると体力回復）</li>
  <li>なつき度アップはマイクラの1日（約20分）に1回まで。1日なでないとハートが1つ下がる（0まで）</li>
  <li>対応動物24種: ねこ / おおかみ / うし / ひつじ / ぶた / にわとり / うさぎ / きつね / うま / ろば / ラバ / ラマ / ヤギ / オウム / パンダ / ホッキョクグマ / ミツバチ / カメ / ラクダ / アルマジロ / カエル / ウーパールーパー / ヤマネコ / スニッファー</li>
  <li>動物ごとに決まったお礼アイテムをランダムで1つ落とす</li>
  <li>クライアント言語に合わせて日本語／英語を自動切替</li>
  <li>なつき度・名前・お礼のクールダウン・最後になでた日は動物ごとに保存</li>
</ul>

<h2>使い方</h2>
<ol>
  <li>なめし革×4と桃色の染料×1でなでなで手袋をクラフト、またはクリエイティブから入手</li>
  <li>手袋を持って動物をタップ／右クリック、または画面をタップしてなでる</li>
  <li>スニークしながら手袋でタップするとメニューが開き、名前を変えられる</li>
  <li>毎日なでて♥3を目指すと、お礼や体力回復が使える</li>
</ol>

<h2>レシピ</h2>
<pre><code>    L
  L D L
    L</code></pre>
<p>L = なめし革 ×4、D = 桃色の染料 ×1</p>

<h2>注意</h2>
<ul>
  <li>Minecraft 統合版 1.26.70 以降 / 実験的機能の有効化は不要</li>
  <li>日を進めてテストする場合はチートONで <code>/time add 24000</code></li>
  <li>画像の保存などは行いません</li>
</ul>

<h2>ライセンス</h2>
<p>MIT</p>
```

## 投稿手順

1. CurseForge で Minecraft Bedrock / Addons のプロジェクトを作成
2. 上記のタイトル・短い説明・説明文・タグ・ライセンスを設定
3. `petting-animals_v1.0.0.mcaddon` をアップロード（Release 26.70）
4. `pack_icon_512.png` をプロジェクト画像に、スクリーンショット4枚をギャラリーに追加
5. `mcpedl_thumbnail_720x340.png` をタイトル `MCPEDL` で追加
6. Project Distribution で 3rd party distribution を許可
7. Source に GitHub URL を登録
8. 承認後、MCPEDL 同期 URL と CurseForge URL を `site.json` に追加して公式サイトを更新
