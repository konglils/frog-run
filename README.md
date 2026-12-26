# 奶蛙快跑

一个可以离线玩的 2D 像素跑酷游戏。听到大白的喇叭声后，帮奶蛙跳过大狗和会飞的叮咚鸡。

![奶蛙快跑主菜单](docs/menu.png)

## 开始游戏

打开 `dist/index.html` 就能玩。网页中已嵌入动画、字体、音效和原声。若想在固定地址下保存进度，在仓库根目录运行下面的命令，用同一浏览器访问 [本地游戏](http://127.0.0.1:3000/)。

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

- 点屏幕、按空格或 ↑ 起跳，空中再按一次二段跳。双箭头提示高障碍。
- 身份证提供一次护盾，雨伞可长按滑翔，手机会吸引附近的铃铛。
- 按 P 或 Esc 暂停和继续，按 M 切换声音。点主菜单的奶蛙可以试听原声。
- 只有一条命。无护盾时撞上障碍，大白就会抓住奶蛙。

## 分数和钱包

铃铛是货币。每捡一个，余额增加 1，立即保存。主菜单和跑动时显示总余额。暂停和结算时，铃铛旁的 `+N` 表示本局收入。铃铛不会加分或授予护盾。当前版本只累计货币，尚无消费功能。

跑动每秒得 5 分，跳过障碍得 15 分，捡道具得 30 分，集齐三种道具额外得 100 分。

| 浏览器 localStorage 键 | 内容 |
| --- | --- |
| `ddBells` | 铃铛总余额，初始为 0 |
| `ddBest` | 历史最高分 |
| `ddMute` | 静音开关 |

存档属于当前浏览器配置和站点。换设备、域名、端口或协议会使用另一份存档。直接打开本地 HTML 时，浏览器对 `file://` 存储的支持各不相同。若写入受限，界面会提示“临时”，当前页面内仍可累计。写入恢复后，下一次拾取会补存。清除站点数据会删除存档。下载项目和 Git 仓库不会一并备份浏览器中的个人存档。

## 修改和构建

普通修改只需要 Python 3 和 Pillow。编辑 `src/` 里的源文件，然后重新生成 `dist/index.html`。单独编辑生成的网页会在下次构建时丢失。

```sh
python3 -m pip install -r requirements.txt
python3 build.py
```

| 路径 | 内容 |
| --- | --- |
| `src/game.js`、`src/play.js` | 钱包、主循环、计分、碰撞、道具与结算 |
| `src/ui.js`、`src/type.js`、`src/logo.js` | 菜单、像素字和手绘标题 |
| `src/opening.js`、`src/voices.js`、`src/effects.js` | 开场、配音与音效 |
| `art/` | 动画绘制脚本，逐帧图集和锚点保存在 `art/cels/` |
| `fonts/` | 像素字形表、原字库、授权和生成脚本 |
| `audio/` | 剪辑后的 WAV 文件、片段索引和来源 |
| `tests/wallet.cjs` | 余额、存档、分数与护盾的浏览器测试 |

增加中文字符后先运行 `python3 fonts/subset.py`，再运行 `python3 build.py`。字形表和动画图集都已入库。

修改动画绘制脚本或运行测试时需要额外安装 Node.js 依赖。重新绘制动画用 `npm run art`，随后运行 `python3 build.py`。浏览器测试默认寻找 Linux 系统 Chromium 或 Playwright Chromium，也可用环境变量 `CHROMIUM_PATH` 指定浏览器。

```sh
npm install
npx playwright install chromium
npm test
```

## 保存和恢复

ZIP 版解压后进入 `frog-run` 目录即可使用 Git。保留隐藏的 `.git` 目录。若拿到的是独立 bundle 文件，可以直接创建工作副本。

```sh
git clone frog-run.bundle frog-run
cd frog-run
git remote remove origin
```

在仓库根目录查看记录。前五个版本从实际保留的项目快照导入，提交日期是导入日期。

```sh
git log --oneline --decorate
git status
```

| 标签 | 快照 |
| --- | --- |
| `first` | 叮咚鸡初版 |
| `items` | 原声与三件道具 |
| `chase` | 奶蛙与大白追逐 |
| `cels` | 逐帧动画 |
| `pre-wallet` | 高清字版，铃铛仍加分 |
| `wallet` | 跨局钱包、初版像素字体和新版标题 |

可以将旧版导出到单独的目录，不影响当前工作。

```sh
git worktree add --detach ../frog-first first
```

每次修改后先构建，再检查和提交。以下命令还会在仓库外生成一份包含所有提交与标签的备份。请把备份放在自己的设备或可信存储空间里。

```sh
python3 build.py
git status
git add src art audio fonts tests docs dist build.py README.md package.json requirements.txt
git diff --cached --stat
git commit -m "记录这次修改"
git bundle create ../frog-run-backup.bundle --all
git bundle verify ../frog-run-backup.bundle
```

若要同步到自己的远端，先新建空的私有 Git 仓库，再把下面的地址替换成实际地址。

```sh
git remote add origin https://github.com/YOUR-NAME/frog-run.git
git push -u origin main
git push origin --tags
```

## 素材

保留了用户提供的视频中剪出的台词。音效及 CC0 来源见 [audio/SOURCES.md](audio/SOURCES.md)。中文字使用 Fusion Pixel 12px Proportional SC，授权见 [fonts/OFL.txt](fonts/OFL.txt)。公开发布或分发前，请确认对原声等素材拥有相应权限。
