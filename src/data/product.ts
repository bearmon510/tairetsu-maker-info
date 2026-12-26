export const product = {
  name: '隊列メーカー',
  version: 'v2.0.0',
  build: 97,
  store: 'https://apps.apple.com/jp/app/id6797357395',
  support: 'https://tairetsu-maker.vercel.app/support.html',
  description:
    '少人数のダンスから200人規模の大人数のステージ・パレードまで対応。隊列表の作成、動線の最適化、客席視点の3D確認、閲覧リンク共有まで1つのアプリで完結します。',
  batchLimit: 60,
  editors: 8,
  trial: 3,
  pro: { name: 'Tairetsu Pro', monthly: '¥980', yearly: '¥9,800', generations: 30, credits: 30, price: '¥500' },
} as const;

export const devices = [
  ['おすすめの使い方', '大画面での制作・編集', '閲覧・軽い編集'],
  ['指での隊列編集', '対応', '対応'],
  ['3Dでの確認・編集', '対応', '対応'],
  ['Apple Pencil', '対応機種で直接描画', '非対応'],
] as const;

export const commonFeatures = [
  ['隊列づくり', 'ステージ・パレード、範囲選択・まとめて移動、一括配置、ミラー配置、入れ替え'],
  ['振付と演出', '比較テイク、3D表示・編集、無地の幕・旗、和傘シミュレーター'],
  ['音楽と出力', '端末内AI拍解析、A4ベクターPDF・画像・Excel名簿'],
  ['共有と同期', '閲覧リンク、最大8人の共同編集、iCloud同期'],
] as const;

export const plans = [
  ['AIによる道具作成', `初回${product.trial}回`, `毎月${product.pro.generations}回`],
  ['幕や旗への写真貼り付け', '無地のみ', '無制限'],
] as const;

export const categories = [
  { id: 'stage', name: 'ステージと基本操作', detail: '舞台の広さ・メンバー・立ち位置' },
  { id: 'batch', name: '一括配置と動線', detail: 'グループ・曲線・3つの割当モード' },
  { id: 'mirror', name: 'ミラー配置と入れ替え', detail: '左右対称の隊形・連続2タップ' },
  { id: 'select', name: '範囲選択とまとめて操作', detail: '囲んで選択・まとめて移動・回転・整列' },
  { id: 'takes', name: '振付アシスト', detail: 'シーンづくり・比較テイク' },
  { id: 'parade', name: 'パレード', detail: '進行方向・列の間隔・距離' },
  { id: 'music', name: '音楽とAI拍解析', detail: '波形・拍の確認・音源の管理' },
  { id: 'pencil', name: 'Apple Pencil', detail: 'iPad での直接描画' },
  { id: 'depth', name: '3D 表示と編集', detail: '客席からの見え方・位置調整' },
  { id: 'props', name: '道具工房（背景幕作成・道具作成）', detail: '写真幕・四隅補正・立体道具・マイ道具' },
  { id: 'umbrella', name: '和傘シミュレーター', detail: '開閉・連鎖・ソロ演出' },
  { id: 'share', name: '共有・共同編集・同期', detail: '閲覧リンク・iPhone・iCloud' },
  { id: 'export', name: '書き出しと利用環境', detail: '印刷・画像・Excel 名簿・端末と料金' },
] as const;
export type Category = (typeof categories)[number]['id'];

export const chapters = [
  {
    id: 'stage',
    mediaSlot: 'stage-100',
    category: 'stage',
    label: 'ステージ編集',
    title: '隊列表の作成・3D確認・チーム共有',
    body: '少人数のダンスから200人規模の大人数のステージ・パレードまで対応。立ち位置の編集、動線チェック、客席視点の3D確認、閲覧リンク共有まで1つのアプリで完結します。',
  },
  {
    id: 'demo-batch',
    mediaSlot: 'batch-paths',
    category: 'batch',
    label: '一括配置と動線の最適化',
    title: '複数グループをまとめて自動配置',
    body: 'グループごとに立ち位置の枠をまとめて置き、「自動配置」で一気にメンバーを割り当てられます。前のシーンからの移動距離や交差を減らす動線の最適化にも対応しています。',
  },
  {
    id: 'demo-mirror',
    mediaSlot: 'mirror-five',
    category: 'mirror',
    label: 'ミラー配置',
    title: '片側を反転して左右対称に配置',
    body: '片側のメンバーを選んで「ミラー配置」を押すと、中央線を基準に反対側へ同じ間隔・奥行きの配置枠を自動生成します。',
  },
  {
    id: 'demo-swap',
    mediaSlot: 'swap-pairs',
    category: 'mirror',
    label: '連続2タップ入れ替え',
    title: '2人をタップして立ち位置を連続入れ替え',
    body: '入れ替えたい2人を順にタップするだけで立ち位置を交換できます。全体の隊形や間隔を崩さず、何組でも続けて入れ替えられます。',
  },
  {
    id: 'range-select',
    mediaSlot: 'range-select',
    category: 'select',
    label: '範囲選択・まとめて移動',
    title: '囲んで選択、まとめて移動・回転・整列',
    body: '隊列表の外側からドラッグして複数人を選び、間隔を保ったまままとめて移動・回転・均等配置・反転ができます。設定をオンにすれば幕や台などの道具も一緒に囲んで動かせます。',
  },
  {
    id: 'takes',
    mediaSlot: 'compare-takes',
    category: 'takes',
    label: '振付アシスト・比較テイク',
    title: '別案（比較テイク）を並べて比較',
    body: '元の案を残したまま別パターンを作成できます。3Dではスライダーで左右に並べて見比べ、2Dでは前シーンを薄く重ねて移動の違いを確認できます。',
  },
  {
    id: 'parade',
    mediaSlot: 'parade-60',
    category: 'parade',
    label: 'パレード編集',
    title: 'パレード隊列の作成と沿道3D確認',
    body: '長い距離を進むパレード隊列の作成にも対応。進行方向へ縦スクロールしながら列の間隔や先頭距離を整え、横断幕や大旗を含めた沿道からの見え方を3Dで確認できます。',
  },
  {
    id: 'music',
    mediaSlot: 'music-beats',
    category: 'music',
    label: '音楽・AI 拍解析',
    title: '音源の波形と拍に合わせてシーンを管理',
    body: '端末内で曲の拍を解析し、波形とタイムラインを見ながらシーンの切り替え位置を決められます。音源ファイルは端末内のみに保存され、クラウドには送信されません。',
  },
  {
    id: 'pencil',
    mediaSlot: 'pencil-draw',
    category: 'pencil',
    label: 'Apple Pencil 直接描画',
    title: 'Apple Pencilで隊列表に直接手書きメモ',
    body: '対応するiPadでは、ペンやマーカーで移動方向や揃えたいラインを隊列表の上へ直接書き込めます。',
  },
  {
    id: 'depth',
    mediaSlot: 'audience-edit',
    category: 'depth',
    label: '3D 表示・直接編集',
    title: '客席視点の3D確認と直接編集',
    body: '「重なり確認」で前列に隠れるメンバーを見つけ、3D画面のまま立ち位置や台の高さを修正できます。客席1F・真上・下手・上手の4画面同時表示にも対応しています。',
  },
  {
    id: 'props',
    mediaSlot: 'prop-studio',
    category: 'props',
    label: '3D道具工房',
    title: '背景幕作成・道具作成',
    body: '参考写真（最大5枚）や説明からAIで立体道具を作成でき、1.65mの基準人形とサイズを見比べられます。背景幕や旗は0.1m刻みのサイズ調整、分割、上部張り、表裏別柄や写真貼り付けに対応しています。',
  },
  {
    id: 'umbrella',
    mediaSlot: 'umbrella-36',
    category: 'umbrella',
    label: '和傘シミュレーター',
    title: '拍ごとに設計できる和傘シミュレーター',
    body: '少人数から大人数の大陣形まで、赤・金の開閉、連鎖、ソロ演出を拍ごとのタイムラインで設計できます。',
  },
  {
    id: 'share',
    mediaSlot: 'viewer-phone',
    category: 'share',
    label: '閲覧リンク・iPhone',
    title: '閲覧リンク・iPhoneでの立ち位置確認',
    body: '共有リンクを開いて自分の名前をタップすると、ブラウザの2D画面に座標と十字ガイドが表示されます。iPhoneアプリから開けば3Dでも確認できます。',
  },
  {
    id: 'sync',
    mediaSlot: 'collaboration',
    category: 'share',
    label: '共同編集・iCloud',
    title: '最大8人の共同編集とiCloud同期',
    body: '「みんなで編集」で複数メンバーと同時に隊列表を編集でき、開始時には端末へ控えを自動保存します。自分のiPad・iPhone間はiCloudで同期できます（音源は同期対象外）。',
  },
  {
    id: 'export',
    mediaSlot: 'print-roster',
    category: 'export',
    label: 'A4 軽量 PDF・名簿',
    title: 'A4ベクターPDF・画像書き出しと名簿管理',
    body: '踊る人側／観客側の向きを選んで、拡大しても鮮明なA4ベクターPDFや画像に書き出せます。グループ別に整理したメンバー名簿はExcel形式で出力できます。',
  },
  {
    id: 'plans',
    mediaSlot: 'device-plans',
    category: 'export',
    label: '対応端末・料金',
    title: '対応端末（iPad推奨・iPhone対応）と料金プラン',
    body: '大画面での編集にはiPadがおすすめです。iPhoneでも閲覧・編集ができます。隊列作成から3D・共有・書き出しまで基本機能は無料で使えます。',
  },
] as const satisfies readonly {
  id: string;
  mediaSlot: string;
  category: Category;
  label: string;
  title: string;
  body: string;
}[];
export type Chapter = (typeof chapters)[number];
export type MediaSlot = Chapter['mediaSlot'];
export const numberOf = (chapter: Chapter) => String(chapters.indexOf(chapter) + 1).padStart(2, '0');
