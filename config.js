// 只改这一个文件就够了。每一项的说明在 docs/CONNECT.md
window.PARFAIT = {
  // 两个人怎么称呼。me 是看着屏幕的人，ai 是你的 AI
  names: { me: '我', ai: 'TA' },

  // —— 接你的 AI（二选一；都不写就用自带的样稿）——
  // askURL: '/api/parfait',              // 把请求 POST 到你的后端，后端回一份 JSON 稿
  // ask: async (ctx, { signal }) => {},  // 或者自己写：收 ctx，回一份稿（对象或 JSON 字符串都行）

  ai: true,           // 写 false：不要「请 TA」这个按钮，全靠自己动手
  rounds: 1,          // 写 2：做完给 AI 看一眼成品图，可以改一次（多花一次请求）
  timeout: 120000,    // 等 AI 最久多少毫秒
  samples: true,      // 展示台上要不要摆自带的几杯样品

  // —— 端上桌、放上展示台的时候告诉你（比如写进聊天记录、写进 AI 的记忆）——
  // onServe: cup => {},
  // onShelf: cup => {},

  // —— 杯子默认存在这台设备的浏览器里；要存到自己的库，换掉这两个 ——
  // store: { all: async () => [], put: async cup => {} },

  // 这一页放在别的网址的 iframe 里时，写上外层页面的地址，只跟它说话
  // host: 'https://your-app.example',
};
