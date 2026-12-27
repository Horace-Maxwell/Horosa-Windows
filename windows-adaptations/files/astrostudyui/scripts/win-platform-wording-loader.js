// webpack 预处理:脚本与译文表进 babel / json 之前,把苹果键盘 / 苹果系统的写法换成 Windows 的。
'use strict';

const { toWindowsWording, tableToWindows, withWindowsFonts } = require('./winPlatformWording');

const TABLE = /[\\/]src[\\/]utils[\\/]scriptConvert[\\/](en|ja)[\\/][^\\/]+\.json$/;

module.exports = function winPlatformWordingLoader(source) {
  if (this && typeof this.cacheable === 'function') this.cacheable();
  const file = (this && this.resourcePath) || '';
  const table = file.match(TABLE);
  if (table) return JSON.stringify(tableToWindows(JSON.parse(source), table[1]));
  return /\.json$/.test(file) ? toWindowsWording(source) : withWindowsFonts(toWindowsWording(source));
};
