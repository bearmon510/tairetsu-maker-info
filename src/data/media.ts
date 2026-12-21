import type { MediaSlot } from './product';

export const dimensions = {
  ipad: [1600, 1112],
  portrait: [1200, 1727],
  iphone: [780, 1688],
  comparison: [840, 1060],
} as const;

type Device = keyof typeof dimensions;
type Photo = { kind: 'image'; src: string; device: Device; label: string; alt: string };
type Video = { kind: 'video'; src: string; device: 'ipad' | 'comparison'; label: string; alt: string; poster: string };
export type Capture = Photo | Video;

function photo(file: string, label: string, alt: string, device: Device = 'ipad'): Photo {
  return { kind: 'image', src: 'media/' + file, device, label, alt };
}

function video(
  file: string,
  poster: Photo,
  label: string,
  alt: string,
  device: 'ipad' | 'comparison' = 'ipad',
): Video {
  return { kind: 'video', src: 'media/' + file, device, poster: poster.src, label, alt };
}

const audience = photo(
  'stage-100-3d.webp',
  '3D 客席視点',
  '金霞と紅蓮の幕、大旗、屏風、太鼓の台車と花道のお立ち台を配した大人数の3Dステージ',
);
const stage = photo(
  'stage-100-2d.webp',
  '2D 隊列表',
  '「夏祭り大演舞 2026」の複数グループと大道具の立ち位置を観客側から見た隊列表',
);
export const batchSlots = photo(
  'batch-placement.webp',
  '一括配置モード',
  '複数グループの配置枠と「自動配置」が表示された一括配置モード',
);
export const rangeSelectPoster = photo(
  'range-select-move.webp',
  '範囲選択（動画）',
  '選択モードで隊列表の外側から8人を囲み、移動・回転・整列を行う画面',
);
export const umbrellaCredit = '2026年度 おどりっつ（第28回 にっぽんど真ん中祭り）の演舞映像と比較（音声あり）';
export const propAiCredit = '2026年度 おどりっつ（第28回 にっぽんど真ん中祭り）の演舞映像から切り抜き・AI作成';
export const propAiDemoPoster = photo(
  'prop-ai-demo-poster.webp',
  'AI道具作成（動画）',
  '3D道具工房で参考写真から生成した朱塗りの行灯ポールと1.65mの基準人形',
);
export const umbrellaComparisonPoster = photo(
  'umbrella-comparison-poster.webp',
  '実演舞と比較（動画）',
  '2026年度 おどりっつ（第28回 にっぽんど真ん中祭り）の演舞映像と、横向きiPadの和傘シミュレーターを同期再生で上下比較',
  'comparison',
);

// The first capture is the initial view. Paired devices are shown together.
export const media = {
  'stage-100': [
    audience,
    stage,
    video('hero-stage-3d.mp4', audience, '3D 動画', '3Dステージを自由に回転・拡大縮小しながら、隊形が移動する様子を再生'),
  ],
  'batch-paths': [
    video(
      'batch-placement.mp4',
      batchSlots,
      '一括配置の動画',
      'グループごとに点線の配置枠を置き、自動配置でまとめてメンバーを移動',
    ),
    photo('batch-placement-done.webp', '配置完了', 'グループごとに整列した一括配置の結果'),
  ],
  'mirror-five': [
    photo('mirror-placement.webp', 'ミラー配置', '選択した左の5人と左右対称の位置に、1〜5の点線枠を生成した画面'),
  ],
  'swap-pairs': [
    photo(
      'swap-mode.webp',
      '連続2タップ入れ替え',
      'あかりにオレンジのリングが付き「入れ替え先をタップ」と表示された画面',
    ),
  ],
  'range-select': [
    video(
      'range-select-move.mp4',
      rangeSelectPoster,
      '範囲選択の動画',
      '選択モードで隊列表の外側から8人を囲み、まとめて移動・回転・整列を行う60fps収録',
    ),
    photo(
      'range-select-transform.webp',
      '回転・変形ツール',
      '配置・変形ツールの回転・変形タブ。角度・間隔倍率・枠内反転をまとめて適用できる画面',
    ),
  ],
  'compare-takes': [
    photo('compare-takes.webp', '3D 左右比較', '本案と案Bの中央円陣をスライダーの左右に並べた3D表示'),
    photo('compare-takes-2d.webp', '2D 前シーン薄表示', '案Bの隊列表に前のシーンの立ち位置を薄く重ねた画面'),
  ],
  'parade-60': [
    photo('parade-60-3d.webp', '3D パレード', '横断幕と大旗を配置したパレード隊列を斜めから見た3D画面'),
    photo('parade-60-2d.webp', '2D 縦スクロール', '先頭の距離と左右の目盛りを見ながら列の間隔を確認する画面'),
  ],
  'music-beats': [photo('music-beats.webp', '曲・ビート', '曲の波形、シーンマーカー、拍の目盛り、再生ボタンと隊列表')],
  'pencil-draw': [
    photo('pencil-draw.webp', '手書き描画', '弧を描く2列の隊形にペンとマーカーで手書きのメモを加えた画面'),
  ],
  'audience-edit': [
    photo(
      'stage-3d-edit.webp',
      '3D編集・重なり確認',
      '重なり確認を有効にした3D編集画面と乗れる台・マイ道具・複数選択の編集バー',
    ),
    photo('stage-3d-4cam.webp', '4画面マルチカム', '中央の円陣を客席1F、真上、下手、上手から同時に確認する4画面表示'),
  ],
  'prop-studio': [
    video(
      'prop-ai-demo.mp4',
      propAiDemoPoster,
      'AI道具作成（動画）',
      '演舞映像から朱塗りの行灯ポールを切り抜き、AIで3D道具を作成して回転確認・隊列表へ配置する流れ',
    ),
    photo('prop-studio.webp', '道具作成', '3D道具工房の道具作成タブ。参考写真の追加欄と高さ1.65mの基準人形'),
    photo(
      'prop-studio-backdrop.webp',
      '背景幕作成',
      '背景幕作成タブで2分割の幕を表示し、幅や高さ、表と裏の柄を調整する画面',
    ),
  ],
  'umbrella-36': [
    video(
      'umbrella-comparison.mp4',
      umbrellaComparisonPoster,
      '実演舞と比較（動画）',
      '2026年度 おどりっつ（第28回 にっぽんど真ん中祭り）の演舞映像と、横向きiPadの和傘シミュレーターを同期再生で上下比較',
      'comparison',
    ),
    photo(
      'umbrella-36.webp',
      'iPad 編集画面',
      '中央のソロ枠を囲む赤と金の和傘と拍のタイムラインを表示した和傘シミュレーター',
      'portrait',
    ),
  ],
  'viewer-phone': [
    photo(
      'viewer-iphone-2d.webp',
      'ブラウザの2D',
      'パレードの閲覧リンクで1人を選び、左1.1・20.60mの座標と十字ガイドを表示',
      'iphone',
    ),
    photo('viewer-iphone-3d.webp', 'アプリの3D', 'iPhoneアプリで開いた3Dステージと視点切替バー', 'iphone'),
  ],
  collaboration: [
    photo(
      'collaboration.webp',
      'みんなで編集',
      'この端末への控えの自動保存と音源の取り扱いを案内する「みんなで編集」画面',
    ),
  ],
  'print-roster': [
    photo(
      'export-pdf-preview.webp',
      'PDF・画像書き出し',
      '踊る人側と観客側をプレビューし、PDFまたは画像を選ぶ書き出し画面',
    ),
    photo(
      'roster-board.webp',
      'メンバー・道具管理',
      'グループ別のメンバー名簿と道具の管理画面。検索・まとめて追加・書き出しに対応',
    ),
    photo(
      'export-share-sheet.webp',
      '共有と書き出し一覧',
      '閲覧リンク、共同編集、印刷と配布、再編集用のZIPを選べる共有と書き出し画面',
    ),
  ],
  'device-plans': [
    { ...stage, label: 'iPad' },
    photo(
      'editor-iphone-2d.webp',
      'iPhone',
      'iPhoneの隊列表編集画面。下部に人・道具・整列・一括配置・曲とビート・舞台のドック',
      'iphone',
    ),
  ],
} as const satisfies Record<MediaSlot, readonly [Capture, ...Capture[]]>;
