// 日文 / 繁体界面的字形:界面与盘面写明了雅黑 / 宋体 / 楷体,同一个汉字会画成大陆字形(日文的直・骨・角・海,繁体的說・戶・別)。
// 切到那一档时给这些字体名各挂一组同名 @font-face,取 Windows 自带的当地字体;切走即撤。
// 每行 = 字重 + 依次尝试的字体。明体、宋体、楷体在有的电脑上没有装,末尾是一定有的字体;只有一种粗细的不写粗体行,由浏览器加粗。
const GOTHIC = [
	['100 300', 'YuGothicUI-Light', 'Yu Gothic UI Light'],
	['400 500', 'YuGothicUI-Regular', 'Yu Gothic UI Regular', 'MeiryoUI'],
	['600', 'YuGothicUI-Semibold', 'Yu Gothic UI Semibold'],
	['700 900', 'YuGothicUI-Bold', 'Yu Gothic UI Bold', 'MeiryoUI-Bold'],
];
const MINCHO = [
	['100 500', 'YuMincho-Regular', 'Yu Mincho Regular', 'BIZ-UDPMincho-Medium', 'YuGothicUI-Regular'],
	['600 900', 'YuMincho-Demibold', 'Yu Mincho Demibold', 'YuGothicUI-Bold'],
];
const KAI = [
	['100 500', 'UDDigiKyokashoNP', 'UDDigiKyokashoNP-R', 'YuMincho-Regular', 'YuGothicUI-Regular'],
	['600 900', 'UDDigiKyokashoNP-Bold', 'UDDigiKyokashoNP-B', 'YuMincho-Demibold', 'YuGothicUI-Bold'],
];
const HEI_TC = [
	['100 300', 'MicrosoftJhengHeiUILight', 'Microsoft JhengHei UI Light'],
	['400 500', 'MicrosoftJhengHeiUIRegular', 'Microsoft JhengHei UI'],
	['600 900', 'MicrosoftJhengHeiUIBold', 'Microsoft JhengHei UI Bold'],
];
const SONG_TC = [['400', 'PMingLiU', 'MingLiU', 'SimSun']];
const KAI_TC = [['400', 'DFKai-SB', 'DFKaiShu-SB-Estd-BF', 'KaiTi']];
const SANS_NAMES = ['PingFang SC', 'PingFang TC', 'Hiragino Sans GB', 'Heiti SC', 'STHeiti', 'Microsoft YaHei', 'Microsoft YaHei UI', 'Noto Sans SC', 'Noto Sans CJK SC'];
const SERIF_NAMES = ['Songti SC', 'STSong', 'SimSun', 'Noto Serif SC', 'Noto Serif CJK SC', 'Source Han Serif SC'];
const KAI_NAMES = ['Kaiti SC', 'STKaiti', 'KaiTi'];
export const JA_FONT_ALIASES = [
	[GOTHIC, SANS_NAMES],
	[MINCHO, [...SERIF_NAMES, 'STFangsong', 'FangSong']],
	[KAI, KAI_NAMES],
];
export const HANT_FONT_ALIASES = [
	[HEI_TC, SANS_NAMES],
	[SONG_TC, SERIF_NAMES],
	[KAI_TC, KAI_NAMES],
];
const STYLE_ID = 'horosa-script-font-faces';   // 与 scriptFontsLoader.js 的 FONT_STYLE_ID 同值(那边负责撤)

export function scriptFontCss(lang){
	const table = lang === 'ja' ? JA_FONT_ALIASES : (lang === 'hant' ? HANT_FONT_ALIASES : []);
	return table.map(([faces, names])=>names.map((name)=>faces.map(([weight, ...locals])=>
		`@font-face{font-family:"${name}";font-weight:${weight};src:${locals.map((l)=>`local("${l}")`).join(',')};}`).join('')).join('')).join('\n');
}

// lang:'ja' / 'hant';其余 = 撤
export function applyScriptFonts(lang){
	const d = typeof document === 'undefined' ? null : document;
	if(!d || !d.head){ return; }
	const css = scriptFontCss(lang);
	const old = d.getElementById(STYLE_ID);
	if(!css){ if(old){ old.parentNode.removeChild(old); } return; }
	const el = old || d.createElement('style');
	if(old && old.getAttribute('data-lang') === lang){ return; }
	el.id = STYLE_ID;
	el.setAttribute('data-lang', lang);
	el.textContent = css;
	if(!old){ d.head.appendChild(el); }
}
