# 放进自己的 App

整页是一个全屏的画面，占满它所在的窗口。两种放法。

## 一、iframe（推荐）

把整个文件夹放到你网站的 `/parfait/` 下面，外层页面写：

```html
<div id="box" style="position:fixed;inset:0"></div>
<script src="/parfait/embed/host.js"></script>
<script>
  const parfait = ParfaitHost.mount(document.getElementById('box'), {
    src: '/parfait/index.html',
    names: { me: '小满', ai: '阿青' },
    ask: async (ctx, { signal }) => askMyAI(ctx, signal),   // 不写就用芭菲自己 config.js 里的
    onServe: cup => {},
    onShelf: cup => {},
  });
  // parfait.make(稿)　parfait.night(true)　parfait.remove()
</script>
```

退出就 `parfait.remove()`，显存跟着一起放掉。

芭菲和外层不在同一个网址时，在芭菲的 `config.js` 里写上外层的地址，`host: 'https://your-app.example'`。它只跟这个地址说话，别的页面套它也拿不到你的杯子。

原生 App 里的 WebView（WKWebView、Capacitor、Electron……）也是一样：开一个网页视图指过去。

## 二、直接引入

```html
<script>window.PARFAIT = { auto: false, names: { me: '小满', ai: '阿青' } }</script>
<script src="/parfait/parfait.js"></script>
<script>PARFAIT.start()</script>
```

样式、画布、脚本它自己装，路径跟着 `parfait.js` 走。适合单独的一页或者一个独立的 WebView。放进已有的页面要留意：

- 它会改 `html`、`body` 的底色和滚动，用到 `#c`、`#ui`、`#ld`、`#lk` 这几个 id，还有全局的 `P` 和 `PARFAIT`；
- 一页只能有一个；
- 没有拆掉它的办法，离开就刷新页面。单页应用里请用 iframe。

## 杯子存在哪

默认都在这台设备的浏览器里：正在做的那杯在 localStorage（`bafei2`），展示台上的在 IndexedDB（`bafei-shelf2`）。清掉浏览器数据就没了；苹果的浏览器里，很久不打开的网站也可能被系统清掉。无痕窗口里存不住：杯子当时能看，关掉就没了。

要存到自己的库，换掉 `store`：

```js
window.PARFAIT = {
  store: {
    // 新的在前
    all: async () => (await (await fetch('/api/cups')).json()).map(读回来),
    put: async cup => fetch('/api/cups', { method: 'POST', body: await 打包(cup) }),
    remove: async 名 => fetch('/api/cups/' + encodeURIComponent(名), { method: 'DELETE' }),   // 展示台上的「拿掉」
  },
};
```

一只杯子是 `{名, 法文, 一句话, 日, 存, t, 杯, 卡}`，稿上其余的字（`他写的`、`色`……）在 `存` 里面。`存` 是一段 JSON 字符串，拿它就能把整杯摆回去；`t` 是时间；`杯` 是两张透明底 PNG（白天、夜里），`卡` 是 `{0: 那张卡}`，JPEG，都是 Blob。`all()` 要把 Blob 原样给回来，或者给图片网址也行。一只杯子连图大约 1 到 2 MB。

`put` 会用同一个 `名` 覆盖旧的。

## 手机上

- 第一次打开要下大约 11 MB，主要是扫描的食材。让服务器开 HTTP/2 和压缩，`assets/`、`fonts/` 设长一点的缓存。
- 更新以后，手机里可能还留着旧脚本，跟新素材混着用会出怪事。换一个目录名最省心（`/parfait-2/`），杯子不会丢，它们是按网址的域名存的。
- 看不见的时候别让它在底下跑：iframe 就移掉，WebView 就停掉。
- 外层页面自己也有很多动效、模糊的话，进芭菲之前先停掉，两边抢显卡都会卡。
- 要占满屏幕、留出刘海，外层的 viewport 要写 `viewport-fit=cover`。
- 系统把显卡收走时，它会存好杯子自己重开，大约四秒。别把这当成崩了去强行刷新。
- 真 iPhone 上的帧数我们没有量过，接进去以后请在自己的手机上转一转、放一放。
