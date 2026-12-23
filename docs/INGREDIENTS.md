# 加料

料都写在 `src/food.js`。加完刷新就能用，`PARFAIT.check` 和 `PARFAIT.pantry()` 会跟着认得；`craft/CRAFT.md` 里「手边有什么」要自己添一笔，AI 才知道。

## 加一个口味

冰淇淋口味是文件开头的 `ICE`，照样子加一行：

```js
['桂花', '#f3d58a', '#b9812a', 3],   // 名字、底色、第二色、夹什么（1 碎巧克力 2 果酱纹 3 细点）
```

奶油是 `CR`，巧克力是 `CH`，写法一样。果酱、果冻在 `add('sauce'…)`、`add('jelly'…)` 里，用的是「吸掉多少红、绿、蓝」：数字越大，那个颜色越透不出来。

```js
J('桂花', [.05, .35, 1.9], .06, { bub: .4 }),   // 名字、吸光、浑浊度、气泡
```

加在一行的**最后**。存着的杯子记的是第几个，插在中间，旧杯子的口味会错位。

菜单上的法文名在 `src/page.js` 的 `FLV`，不写就只显示中文。

## 加一件扫描的食材

1. 找一个 GLB，先看授权能不能改、要不要署名，记进 `ASSETS.md`。
2. 烘成小文件（几千个面，一张 512 的颜色，一张 512 的法线）。要 Python 3.10 以上：

   ```bash
   pip install numpy pillow scipy trimesh fast-simplification xatlas embreex
   ```

   ```bash
   python3 tools/bake.py 桃子.glb peach assets/scan tris=5000 size=3
   ```

   朝向不对就加 `R=[[1,0,0],[0,0,1],[0,-1,0]]` 这样的旋转。底下是空的，用 `tools/capbase.py` 补一块。
3. 在 `src/food.js` 里，把 `peach` 加到 `P.SCANS` 的**最后**，再加一行：

   ```js
   sc('s_peach', '水蜜桃', 'fruit', 'peach', [[0, 0, 0, 1.4]], { rough: .45, coat: .2, sss: .5, s: .8 });
   // 编号、名字、哪一类、文件名、大概的形状、质感：rough 粗糙 coat 油光 sss 透光 s 大小
   ```

   哪一类：`fruit` 果、`crisp` 脆、`choco` 巧克力、`deco` 点缀。立着放的加 `up: 1`。

碰撞用的形状第一次用到时现算，不用自己写。菜单上的小图没有事先画好的话，也会现画。
