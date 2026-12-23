# 芭菲 · Parfait for Two

[English](README.en.md) · 源码公开、非商用

在一只玻璃杯里，和你的 AI 一起做一杯芭菲。

**怎么用、什么时候署名**

- **自己用，放进自己的前端自己玩**：随便用、随便改，不用署名。
- **发出来，就要署名**：发截图、录屏、帖子，放成公开的网页，把包或者改过的版本给别人，都算。
- 哪一种都不能商用。

照抄这一句就行：

```
芭菲 Parfait for Two by lokilily · https://github.com/lokilily/parfait-for-two
```

扫描的食材也一样：自己用不用管，公开放出来，[素材出处](ASSETS.md)那张表要留着。

你倒一层果酱，它伸过来一把长镊子，放一颗草莓。杯子可以转着看，做完端上桌，出一张卡，上面印着它写给你的一段话。做过的杯子都摆在玻璃架上，一层两杯，旁边立着各自的卡。

给有 AI、也有自己前端的人：接上以后，每一杯都从你们之间的一件事里长出来，名字不会重。

![十二杯](docs/images/twelve.jpg)

## 里面有什么

- **两套样子**。白天是一页菜单，点名字就进杯里；夜里全黑，只有杯子被照亮，食材排成一道弧，往上拖自己放。
- **两百多样料**，六种杯子。草莓、无花果塔、可颂是真东西扫描来的，冰淇淋、奶油、果冻、糖网是算出来的。放进去不会穿模，会滚、会陷进奶油里。
- **你的 AI 来做**。它按一份《[手艺](craft/CRAFT.md)》写一张 JSON 稿：哪件事、什么主意、八种轮廓挑一种、谁是主角、最后拿掉哪一样。页面照稿一样一样摆出来。
- **自己动手**。不接 AI 也是完整的：随便搭，起名字，自己写几句。`config.js` 里写 `ai: false`，「请 TA」的按钮就没有了。
- **卡和展示台**。端上桌出一张水彩小卡，画的就是刚才那一杯；放上展示台，立在杯子旁边。展示台是一格一格的玻璃架，做得多就往下加层，点一杯走到它面前。都能存成图。水彩是网页自己照着那一杯现画的，不用画图模型，不花钱也不联网。

![卡和展示台](docs/images/card-shelf.jpg)

![白天和夜里](docs/images/day-night.jpg)

![一层一层](docs/images/layers.jpg)

没有框架，没有构建步骤，不连外网。画面是自己写的 WebGL2。

## 三分钟跑起来

```bash
python3 server/server.py --demo
```

打开 http://localhost:8787 。这是演示模式：不要钥匙，点「请 TA」会拿自带的样稿做一杯。

只想看前端，随便一个静态服务都行（直接双击 `index.html` 不行，浏览器不让本地文件读素材）：

```bash
python3 -m http.server 8787 --bind 127.0.0.1
```

## 接上你的 AI

```bash
cp server/settings.example.env server/settings.env    # 填用哪家、钥匙
cp server/persona.example.md server/persona.md        # 你的 AI 是谁
cp server/about-us.example.md server/about-us.md      # 你们之间的事，越具体越好
```

用 Claude 的话再装一个包，然后登录或者填钥匙：

```bash
pip install anthropic
```

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

别家只要是 OpenAI 兼容的接口就能用，在 `settings.env` 里填 `BASE_URL`、`API_KEY`、`MODEL`。然后去掉 `--demo` 再开一次：

```bash
python3 server/server.py
```

两个人怎么称呼，在 `config.js` 里改。

**已经有自己后端的**，不用这个示例。写一个函数，收「现在什么情况」，回一份稿：

```js
window.PARFAIT = {
  names: { me: '小满', ai: '阿青' },
  ask: async ctx => (await fetch('/我的后端', { method: 'POST', body: JSON.stringify(ctx) })).json(),
};
```

稿里写错了料名，页面会挑出来，连同能选的一起还给 AI 改，最多改两回。字段、校验、出错怎么办都在 [docs/CONNECT.md](docs/CONNECT.md)。

**钥匙只放后端。** 网页里的东西谁都看得到，别把钥匙写进 `config.js`。

## 接着看

| 想做什么 | 看哪里 |
|---|---|
| 让 AI 写稿、收成品、把杯子写进它的记忆 | [docs/CONNECT.md](docs/CONNECT.md) |
| 放进自己的 App（iframe 或直接引入）、杯子存到自己的库、手机上要注意的 | [docs/EMBED.md](docs/EMBED.md) |
| 加口味、加自己扫描的食材 | [docs/INGREDIENTS.md](docs/INGREDIENTS.md) |
| 教 AI 做得好看 | [craft/CRAFT.md](craft/CRAFT.md)，动作写法在 [craft/ACTIONS.md](craft/ACTIONS.md) |

| 目录 | 是什么 |
|---|---|
| `config.js` | 平时只改这一个 |
| `parfait.js`、`src/` | 页面本身。变量名是中文的，写得很挤，改之前先开着页面对着看 |
| `craft/` | 给 AI 看的手艺 |
| `server/` | 最小的后端示例，Python，核心只用标准库 |
| `embed/` | 从外层页面跟 iframe 说话 |
| `samples/` | 自带的九份样稿，事情都是编的 |
| `assets/`、`fonts/` | 食材、光、字体 |
| `tools/` | 把扫描件烘成食材的脚本 |

## 还没做到的

- **真 iPhone 上的帧数没量过。** iPhone 模拟器和 Mac 的 Safari 内核里，一帧中位在 17 毫秒上下。老手机不知道。
- **没有声音。**
- 要浏览器支持 WebGL2。显卡被系统收走（手机切后台久了会这样），页面会自己重开，杯子还在。
- 界面只有中文，菜单上配着法文。
- 随手乱堆，偶尔还是会摆出怪样子。撤一步就好。

## 授权

| 什么 | 授权 |
|---|---|
| 代码 | [PolyForm Noncommercial 1.0.0](LICENSE) |
| 文字、画面、手艺、样例 | [CC BY-NC 4.0](LICENSE-CONTENT.md) |
| 扫描的食材 | 各位原作者，CC BY 4.0，[逐件写在这里](ASSETS.md) |
| 环境光、大理石 | CC0 |
| 字体 | SIL OFL 1.1，[在这里](fonts/README.md) |

什么时候要署名，[开头](#芭菲--parfait-for-two)写了。把代码或者改过的版本给别人时，`LICENSE`、`LICENSE-CONTENT.md`、`ASSETS.md`、`fonts/` 里的授权文件一起带上。

它是源码公开，不是 OSI 定义的那种开源，因为不许商用。想商用先来问。
