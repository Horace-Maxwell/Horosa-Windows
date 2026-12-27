// 只有写死在句子里的这些字还是苹果的写法。Windows 版在打包时统一换掉(win-platform-wording-loader.js 接到 webpack 上),
'use strict';

const KEY = '[A-Za-z0-9\\[\\]/,.←→↑↓]';

// 整句不同的地方:四种语言说同一件事,一起换(繁体由简体转出)。
const SENTENCES = [
  {
    zh: ['第一次写「文稿」时，Mac 会问要不要允许。点了「不允许」就存不进去，可以到「系统设置」的「隐私与安全性」里改回来。',
      'Windows 安全中心开了「受控制的文件夹访问」时，「文档」里会存不进去，到那里把星阙加为允许的应用就好。'],
    en: ['The first time, your Mac asks whether to allow access to Documents. If you refused, nothing can be saved there; change it under “Privacy & Security” in System Settings.',
      'If “Controlled folder access” is on in Windows Security, nothing can be saved in Documents; add Horosa to the allowed apps there.'],
    ja: ['最初に「書類」へ書くとき、Mac が許可を求めます。「許可しない」を選ぶと保存できないので、「システム設定」の「プライバシーとセキュリティ」で変えてください。',
      'Windows セキュリティの「コントロールされたフォルダー アクセス」がオンだと「ドキュメント」に保存できないので、そこで星闕を許可するアプリに加えてください。'],
  },
  {
    zh: ['第一次写「文稿」时 macOS 可能弹出授权框，点了「不允许」之后自动备份就写不进，可到「系统设置 › 隐私与安全性 › 文件与文件夹」里允许星阙访问「文稿」；',
      'Windows 安全中心开了「受控制的文件夹访问」时，自动备份写不进「文档」，可到「病毒和威胁防护 › 勒索软件防护」里把星阙加为允许的应用；'],
    en: ['The first time the app writes to "Documents", macOS may show a permission prompt; if you click "Don\'t Allow", auto backups can\'t be written — you can allow Horosa to access "Documents" in "System Settings › Privacy & Security › Files and Folders";',
      'If "Controlled folder access" is on in Windows Security, auto backups can\'t be written to "Documents" — add Horosa to the allowed apps under "Virus & threat protection › Ransomware protection";'],
    ja: ['初めて「書類」に書き込む際、macOS のアクセス許可ダイアログが表示されることがあります。「許可しない」を選ぶと自動バックアップが書き込めなくなるため、「システム設定 › プライバシーとセキュリティ › ファイルとフォルダ」で星闕に「書類」へのアクセスを許可してください。',
      'Windows セキュリティの「コントロールされたフォルダー アクセス」がオンだと自動バックアップを「ドキュメント」に書き込めないため、「ウイルスと脅威の防止 › ランサムウェアの防止」で星闕を許可するアプリに加えてください。'],
  },
  {
    zh: ['请到「系统设置 › 隐私与安全性 › 文件与文件夹」里允许星阙访问「文稿」文件夹',
      '请到 Windows 安全中心的「病毒和威胁防护 › 勒索软件防护」里把星阙加为允许的应用'],
    en: ['go to “System Settings › Privacy & Security › Files and Folders” and allow Horosa to access the “Documents” folder',
      'in Windows Security, under “Virus & threat protection › Ransomware protection”, add Horosa to the allowed apps'],
    ja: ['「システム設定 › プライバシーとセキュリティ › ファイルとフォルダ」で星闕に「書類」フォルダへのアクセスを許可してください',
      'Windows セキュリティの「ウイルスと脅威の防止 › ランサムウェアの防止」で星闕を許可するアプリに加えてください'],
  },
];

const GLYPH_RULES = [
  ...SENTENCES.map((s) => s.zh),
  [/⌘\s*(?:\/|或|か|or)\s*Ctrl/g, 'Ctrl'],
  [/⇧⌘\s?(?:↩|Enter)/g, 'Ctrl+Shift+Enter'],
  [/⌘\s?(?:↩|Enter)/g, 'Ctrl+Enter'],
  [new RegExp(`⌥⇧⌘\\s?(${KEY})`, 'g'), 'Ctrl+Alt+Shift+$1'],
  [new RegExp(`⇧⌘\\s?(${KEY})`, 'g'), 'Ctrl+Shift+$1'],
  [new RegExp(`⌥⌘\\s?(${KEY})`, 'g'), 'Ctrl+Alt+$1'],
  [new RegExp(`⌘\\s?(${KEY})`, 'g'), 'Ctrl+$1'],
  [/⌘/g, 'Ctrl'],
  [/⇧/g, 'Shift'],
  [/⌥/g, 'Alt'],
  [/⌃/g, 'Ctrl'],
  [/「文稿/g, '「文档'],
  [/系统钥匙串/g, '系统的数据保护'],
  [/钥匙串主密钥/g, '系统主密钥'],
  [/这台 Mac/g, '这台电脑'],
];

const LANGUAGE_RULES = {
  en: [
    ...SENTENCES.map((s) => s.en),
    [/\bthis Mac(’s|'s)?\b/g, 'this PC$1'],
    [/\bThis Mac\b/g, 'This PC'],
    [/\bon a managed Mac\b/g, 'on a managed PC'],
    [/\bopen on this Mac\b/g, 'open on this PC'],
    [/\b(?:the|this machine's) system [Kk]eychain\b/g, 'Windows data protection'],
    [/\bKeychain master key\b/g, 'system master key'],
    [/\bsystem keychain\b/g, 'system data protection'],
    [/\bmacOS didn(’|')t confirm\b/g, 'Windows didn$1t confirm'],
    [/\bFinder buttons\b/g, 'File Explorer buttons'],
    [/\bin Finder\b/g, 'in File Explorer'],
  ],
  ja: [
    ...SENTENCES.map((s) => s.ja),
    [/この ?Mac ?/g, 'このコンピュータ'],
    [/(?:本機の)?システムの?キーチェーン/g, 'Windows のデータ保護機能'],
    [/キーチェーンのマスターキー/g, 'システムのマスターキー'],
    [/Finder で/g, 'エクスプローラーで'],
    [/Finder への/g, 'エクスプローラーへの'],
    [/「書類/g, '「ドキュメント'],
    [/書類( ?[/›] ?Horosa)/g, 'ドキュメント$1'],
  ],
};
// 回车键在 Windows 键盘上写作 Enter。只动说回车的那几句,「太阳返照」一类的 Return 不受影响。
const ENTER_KEY = /回车/;
const RETURN_KEY = /\b[Rr]eturn(?=\b|キー)/g;

const applyRules = (text, rules) => rules.reduce((out, [from, to]) => (typeof from === 'string' ? out.split(from).join(to) : out.replace(from, to)), text);

function toWindowsWording(source) {
  const src = String(source == null ? '' : source);
  return /[⌘⇧⌥⌃]|「文稿|Mac|钥匙串/.test(src) ? applyRules(src, GLYPH_RULES) : src;
}

// 译文表:键跟着界面源码换,译文再按各自语言换。
function tableToWindows(node, lang) {
  const text = (value, key) => {
    const out = applyRules(toWindowsWording(value), LANGUAGE_RULES[lang] || []);
    return ENTER_KEY.test(key || '') ? out.replace(RETURN_KEY, 'Enter') : out;
  };
  if (Array.isArray(node)) {
    const [zh, to, ...rest] = node;
    if (typeof zh !== 'string') return node.map((x) => tableToWindows(x, lang));
    return node.length < 2 ? node : [toWindowsWording(zh), typeof to === 'string' ? text(to, zh) : to, ...rest];
  }
  if (!node || typeof node !== 'object') return node;
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [
    toWindowsWording(key), typeof value === 'string' ? text(value, key) : tableToWindows(value, lang),
  ]));
}

const APPLE_FONT_STACK = /(-apple-system,\s*(?:BlinkMacSystemFont,\s*)?)([^;}\n]*)/g;
function withWindowsFonts(source) {
  const src = String(source == null ? '' : source);
  if (src.indexOf('-apple-system,') < 0) return src;
  return src.replace(APPLE_FONT_STACK, (all, head, rest) => (/Segoe UI/.test(rest) ? all : `${head}Segoe UI, ${rest}`));
}

// webpack 插件:产出的样式表(.css)在落盘前补字体栈。样式之间的 @import 由 less 自己展开,不经 webpack 的预处理,
class WinFontStacksPlugin {
  apply(compiler) {
    compiler.hooks.emit.tap('WinFontStacksPlugin', (compilation) => {
      Object.keys(compilation.assets).filter((name) => /\.css$/.test(name)).forEach((name) => {
        const before = compilation.assets[name].source().toString();
        const after = withWindowsFonts(before);
        if (after !== before) {
          compilation.assets[name] = { source: () => after, size: () => Buffer.byteLength(after) };
        }
      });
    });
  }
}

module.exports = { toWindowsWording, tableToWindows, withWindowsFonts, WinFontStacksPlugin, SENTENCES };
