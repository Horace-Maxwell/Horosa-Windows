// 规则是 scripts/winPlatformWording.js 里的纯函数,接线在 .umirc.js(webpack 预处理)。
import fs from 'fs';
import path from 'path';

const { toWindowsWording, tableToWindows, withWindowsFonts, SENTENCES } = require('../../../scripts/winPlatformWording');
const loader = require('../../../scripts/win-platform-wording-loader');

const UI_ROOT = path.resolve(__dirname, '../../..');
const SRC = path.join(UI_ROOT, 'src');
const TABLE_DIR = path.join(SRC, 'utils', 'scriptConvert');
const LANGS = ['en', 'ja'];
const tableFiles = (lang)=>fs.readdirSync(path.join(TABLE_DIR, lang)).filter((n)=>/\.json$/.test(n)).map((n)=>path.join(TABLE_DIR, lang, n));
const GLYPH = /[⌘⇧⌥⌃]/;

function walk(dir, out){
	fs.readdirSync(dir, { withFileTypes: true }).forEach((e)=>{
		const p = path.join(dir, e.name);
		if(e.isDirectory()){ if(e.name !== '__tests__' && e.name !== 'node_modules'){ walk(p, out); } }
		else if(/\.(js|jsx|json)$/.test(e.name)){ out.push(p); }
	});
	return out;
}

describe('Windows 版界面文案:苹果键盘 / 苹果系统的写法换成 Windows 的', ()=>{
	it('① 逐条规则', ()=>{
		const t = toWindowsWording;
		const tr = (zh, to, lang)=>Object.values(tableToWindows({ [zh]: to }, lang))[0];
		expect(t('撤销(⌘Z)')).toBe('撤销(Ctrl+Z)');
		expect(t('可以放回(⇧⌘Z 重做)')).toBe('可以放回(Ctrl+Shift+Z 重做)');
		expect(t('⌘Z / ⇧⌘Z')).toBe('Ctrl+Z / Ctrl+Shift+Z');
		expect(t('按 / 或 ⌘F 聚焦')).toBe('按 / 或 Ctrl+F 聚焦');
		expect(t('返回(⌘[)')).toBe('返回(Ctrl+[)');
		expect(t('或按 ⌘↓ / ⌘O')).toBe('或按 Ctrl+↓ / Ctrl+O');
		expect(t('<kbd>⌘ K</kbd>')).toBe('<kbd>Ctrl+K</kbd>');
		expect(t('title="⌘↩"')).toBe('title="Ctrl+Enter"');
		expect(t("['⌘ Enter', '开始运行']")).toBe("['Ctrl+Enter', '开始运行']");
		expect(t('⌘/Ctrl+滚轮缩放')).toBe('Ctrl+滚轮缩放');
		expect(t('用 ⌘ / Ctrl + 滚轮以光标为锚点缩放')).toBe('用 Ctrl + 滚轮以光标为锚点缩放');
		expect(t("{keyCap('⌘')} {keyCap('F')}")).toBe("{keyCap('Ctrl')} {keyCap('F')}");
		expect(t('⌥⌘I')).toBe('Ctrl+Alt+I');
		expect(t('备份到「文稿/Horosa Backups」')).toBe('备份到「文档/Horosa Backups」');
		expect(t('一份文稿')).toBe('一份文稿');
		const plain = 'const a = 1; // 普通源码';
		expect(t(plain)).toBe(plain);
		expect(t('按住 ⌘ 或 Ctrl 再滚')).toBe('按住 Ctrl 再滚');
		expect(t('主密钥由系统钥匙串保管')).toBe('主密钥由系统的数据保护保管');
		expect(t('stored only on this Mac')).toBe('stored only on this Mac');
		expect(tr('存本机', 'stored only on this Mac', 'en')).toBe('stored only on this PC');
		expect(tr('字体', 'this Mac’s fonts', 'en')).toBe('this PC’s fonts');
		expect(tr('密钥', 'kept in the system Keychain', 'en')).toBe('kept in Windows data protection');
		expect(tr('诊断中心', 'Diagnostics Center and Finder buttons', 'en')).toBe('Diagnostics Center and File Explorer buttons');
		expect(tr('⌘ 回车发出，回车换行', '⌘ Return sends, Return starts a new line', 'en')).toBe('Ctrl+Enter sends, Enter starts a new line');
		expect(tr('太阳返照', 'Solar Return', 'en')).toBe('Solar Return');
		expect(tr('现在（本机时间）', '現在（この Mac の時刻）', 'ja')).toBe('現在（このコンピュータの時刻）');
		expect(tr('（⌘ + 回车保存）', '（⌘ + Return で保存）', 'ja')).toBe('（Ctrl + Enter で保存）');
		expect(tr('回车看飞化', 'Return キーで飛化を表示', 'ja')).toBe('Enter キーで飛化を表示');
		expect(tr('密钥', 'システムのキーチェーンが管理', 'ja')).toBe('Windows のデータ保護機能が管理');
		expect(tr('备份', '「書類 › Horosa Backups」', 'ja')).toBe('「ドキュメント › Horosa Backups」');
		expect(tr('父母动', '父母動なら書類が有利', 'ja')).toBe('父母動なら書類が有利');
		expect(tableToWindows([['{0}(⌘Z 可撤回)', '{0}（⌘Z で取り消し可）', ['book']], ['甲', null]], 'ja')).toEqual([['{0}(Ctrl+Z 可撤回)', '{0}（Ctrl+Z で取り消し可）', ['book']], ['甲', null]]);
	});

	it('② 全部界面源码与译文表换完之后不剩苹果键帽;判别力:换之前确实有', ()=>{
		const files = walk(SRC, []).filter((p)=>!/[\\/]utils[\\/]commands[\\/]shortcuts\.js$/.test(p));
		expect(files.length).toBeGreaterThan(1500);
		let before = 0;
		const left = [];
		files.forEach((p)=>{
			const src = fs.readFileSync(p, 'utf8');
			if(!GLYPH.test(src)){ return; }
			before += 1;
			const out = loader.call({ resourcePath: p, cacheable(){} }, src);
			if(GLYPH.test(out)){ left.push(path.relative(UI_ROOT, p)); }
		});
		expect(before).toBeGreaterThanOrEqual(25);
		expect(left).toEqual([]);
	});

	it('③ 译文表:条目不少,中文键与界面源码同步换,译文里不剩苹果的写法', ()=>{
		const entriesOf = (node, out)=>{
			if(Array.isArray(node)){
				if(typeof node[0] === 'string'){ out.push([node[0], node[1]]); }else{ node.forEach((x)=>entriesOf(x, out)); }
			}else if(node && typeof node === 'object'){
				Object.keys(node).forEach((k)=>{ if(node[k] && typeof node[k] === 'object'){ entriesOf(node[k], out); }else{ out.push([k, node[k]]); } });
			}
			return out;
		};
		const apple = /[⌘⇧⌥⌃]|\b[Tt]his Mac\b|この ?Mac|キーチェーン|system Keychain|Keychain master key|macOS|「書類|隐私与安全性|Privacy & Security|プライバシーとセキュリティ/;
		LANGS.forEach((lang)=>{
			const files = tableFiles(lang);
			expect(files.length).toBeGreaterThanOrEqual(4);
			let changedKeys = 0;
			files.forEach((p)=>{
				const raw = fs.readFileSync(p, 'utf8');
				const before = entriesOf(JSON.parse(raw), []);
				const after = entriesOf(JSON.parse(loader.call({ resourcePath: p, cacheable(){} }, raw)), []);
				expect(after.map(([k])=>k)).toEqual(before.map(([k])=>toWindowsWording(k)));
				changedKeys += after.filter(([k], i)=>k !== before[i][0]).length;
				expect(after.filter(([, v])=>v && apple.test(v)).map(([, v])=>v)).toEqual([]);
			});
			expect(changedKeys).toBeGreaterThanOrEqual(20);
		});
	});

	it('⑥ 整句替换:每一句在界面源码与两张译文表里都还找得到', ()=>{
		const source = walk(SRC, []).filter((p)=>/\.js$/.test(p)).map((p)=>fs.readFileSync(p, 'utf8')).join('\n');
		const tables = Object.fromEntries(LANGS.map((lang)=>[lang, tableFiles(lang).map((p)=>fs.readFileSync(p, 'utf8')).join('\n')]));
		expect(SENTENCES.length).toBeGreaterThanOrEqual(3);
		SENTENCES.forEach((s)=>{
			expect(source).toContain(s.zh[0]);
			LANGS.forEach((lang)=>{
				expect(tables[lang]).toContain(JSON.stringify(s.zh[0]).slice(1, -1));
				expect(tables[lang]).toContain(JSON.stringify(s[lang][0]).slice(1, -1));
			});
		});
	});

	it('⑤ 字体栈:只写了苹果系统字体的补上 Segoe UI;已有的不动;全部样式与脚本换完后不剩漏网的', ()=>{
		expect(withWindowsFonts('font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;')).toBe('font-family: -apple-system, BlinkMacSystemFont, Segoe UI, "PingFang SC", sans-serif;');
		expect(withWindowsFonts("const f = \"-apple-system, 'PingFang SC', sans-serif\";")).toBe("const f = \"-apple-system, Segoe UI, 'PingFang SC', sans-serif\";");
		const has = "font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto;";
		expect(withWindowsFonts(has)).toBe(has);
		expect(withWindowsFonts('a { color: red; }')).toBe('a { color: red; }');
		expect(withWindowsFonts('a{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto}b{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}c{font:12px -apple-system,"PingFang SC";color:red}'))
			.toBe('a{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto}b{font-family:-apple-system,BlinkMacSystemFont,Segoe UI, "PingFang SC",sans-serif}c{font:12px -apple-system,Segoe UI, "PingFang SC";color:red}');
		const { WinFontStacksPlugin } = require('../../../scripts/winPlatformWording');
		const asset = (text)=>({ source: ()=>text, size: ()=>text.length });
		const compilation = { assets: { 'a.css': asset('x{font-family:-apple-system,"PingFang SC"}'), 'b.css': asset('x{color:red}'), 'c.js': asset('var f="-apple-system, serif"') } };
		const keepB = compilation.assets['b.css'];
		let tapped = null;
		new WinFontStacksPlugin().apply({ hooks: { emit: { tap: (_name, fn)=>{ tapped = fn; } } } });
		tapped(compilation);
		expect(compilation.assets['a.css'].source()).toBe('x{font-family:-apple-system,Segoe UI, "PingFang SC"}');
		expect(compilation.assets['a.css'].size()).toBe(Buffer.byteLength(compilation.assets['a.css'].source()));
		expect(compilation.assets['b.css']).toBe(keepB);
		expect(compilation.assets['c.js'].source()).toBe('var f="-apple-system, serif"');
		const styles = [];
		const walkAll = (dir)=>fs.readdirSync(dir, { withFileTypes: true }).forEach((e)=>{
			const p = path.join(dir, e.name);
			if(e.isDirectory()){ if(e.name !== '__tests__'){ walkAll(p); } }
			else if(/\.(js|jsx|less|css)$/.test(e.name)){ styles.push(p); }
		});
		walkAll(SRC);
		let fixed = 0;
		const left = [];
		styles.forEach((p)=>{
			const src = fs.readFileSync(p, 'utf8');
			if(src.indexOf('-apple-system,') < 0){ return; }
			const out = loader.call({ resourcePath: p, cacheable(){} }, src);
			if(out !== src){ fixed += 1; }
			out.split('\n').forEach((line, i)=>{ if(line.indexOf('-apple-system,') >= 0 && !/Segoe UI/.test(line)){ left.push(`${path.relative(UI_ROOT, p)}:${i + 1}`); } });
		});
		expect(fixed).toBeGreaterThanOrEqual(4);
		expect(left).toEqual([]);
	});

	it('④ .umirc.js 接线:预处理规则、排除快捷键现算文件与用例、回退开关', ()=>{
		const rc = fs.readFileSync(path.join(UI_ROOT, '.umirc.js'), 'utf8');
		expect(rc).toContain("config.module.rule('win-platform-wording')");
		expect(rc).toContain(".enforce('pre')");
		expect(rc).toContain("require.resolve('./scripts/win-platform-wording-loader.js')");
		expect(rc).toContain("process.env.HOROSA_WIN_WORDING !== '0'");
		expect(rc).toContain("config.plugin('win-font-stacks').use(require('./scripts/winPlatformWording').WinFontStacksPlugin);");
		expect(rc).toMatch(/shortcuts\\\.js\$/);
		const phrases = path.join(TABLE_DIR, 'en', 'phrases.json');
		expect(loader.call({ resourcePath: phrases }, '{"k":"on this Mac"}')).toBe('{"k":"on this PC"}');
		expect(loader.call({ resourcePath: path.join(SRC, 'components', 'x.js') }, "'on this Mac'")).toBe("'on this Mac'");
	});
});
