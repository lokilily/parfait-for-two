#!/usr/bin/env python3
"""最小的后端：把页面交来的「现在这杯」转给你的 AI，把它写的稿交回去。顺带把这一页也开起来。

    python3 server/server.py --demo     不要钥匙，拿自带的样稿走一遍，看通不通
    python3 server/server.py            读 server/settings.env，接真的 AI

钥匙只在这个进程里用，不会发给网页，也不会写进日志。
"""
import json, os, random, sys, threading, time, urllib.error, urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def load_env(path):
    if not os.path.exists(path):
        return
    for line in open(path, encoding="utf8"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip("'\""))


load_env(os.path.join(HERE, "settings.env"))
E = os.environ.get
PROVIDER = "demo" if "--demo" in sys.argv else E("PROVIDER", "demo")
HOST, PORT = E("HOST", "127.0.0.1"), int(E("PORT", "8787"))
MAX_PER_HOUR = int(E("MAX_PER_HOUR", "60"))
VISION = E("VISION", "1") != "0"


def read(*names):
    """按顺序找，用第一个存在的。"""
    for n in names:
        p = os.path.join(ROOT, n)
        if os.path.exists(p):
            return open(p, encoding="utf8").read().strip()
    return ""


FORMAT = """# 怎么回

每次收到的是一份 JSON，讲现在是什么情况。只回一个 JSON 对象，前后不要写别的话。

- 「模式」是「整杯」：杯子空着，请你做一整杯。回一份完整的稿，格式照「稿的样子」。
- 「模式」是「接着做」：杯子里已经有东西了，「现在这杯」写着有什么。你添一到四样，回 {"动作":[…],"一句话":"…"}，动作的写法见「动作」。
- 「模式」是「看一眼」：你刚做完的那杯，附上了图（或者只有「话」）。满意就回 {"留着":true}；想改就回一份改好的完整的稿，可以还叫原来的名字。
- 哪一种都可以说这样就好，回 {"留着":true}。
- 有「错」的时候，是上一份稿（「上次」）里有写错的地方，照着改，回改好的完整一份。
- 料、味、杯、轮廓只能用「手边有什么」里有的字，一个字都不要改。
- 「名册」是以前做过的，名字不能重，样子也别做得像。
"""


def system_prompt():
    parts = [read("server/persona.md", "server/persona.example.md"),
             read("server/about-us.md", "server/about-us.example.md"),
             read("craft/CRAFT.md"), read("craft/ACTIONS.md"), FORMAT]
    return "\n\n---\n\n".join(p for p in parts if p)


# ———— 三种来源 ————

def ask_demo(ctx, image):
    if ctx.get("模式") == "看一眼":
        return '{"留着":true}'
    if ctx.get("模式") == "接着做":
        return json.dumps({"动作": [{"做": "放", "料": random.choice(["树莓", "蓝莓", "金箔"]),
                                   "放哪": {"top": [random.randint(-60, 60), 1.6]}}], "一句话": "添一颗。"}, ensure_ascii=False)
    used = {c.get("名") for c in ctx.get("名册") or []}
    drafts = json.loads(read("samples/drafts.json"))
    fresh = [d for d in drafts if d["名"] not in used] or drafts
    return json.dumps(random.choice(fresh), ensure_ascii=False)


def ask_claude(ctx, image):
    import anthropic  # pip install anthropic
    model = E("MODEL", "claude-opus-5-6")
    content = [{"type": "text", "text": json.dumps(ctx, ensure_ascii=False, indent=1)}]
    if image:
        content.insert(0, {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": image}})
    extra, betas = {}, []
    if model.startswith(("claude-opus-5-5", "claude-opus-5-6", "claude-sonnet-5-5", "claude-sonnet-5-6", "claude-fable-5")):
        extra["fallbacks"], betas = "default", ["server-side-fallback-2026-07-01"]  # 被误拦时自动换一个模型重写
    try:
        r = anthropic.Anthropic(timeout=110.0, max_retries=1).beta.messages.create(
            model=model, max_tokens=16000, betas=betas, output_config={"effort": E("EFFORT", "medium")}, **extra,
            system=[{"type": "text", "text": system_prompt(), "cache_control": {"type": "ephemeral"}}],
            messages=[{"role": "user", "content": content}])
    except anthropic.AuthenticationError:
        raise RuntimeError("钥匙不对，看看 server/settings.env")
    except anthropic.RateLimitError:
        raise RuntimeError("额度用完了，或者问得太快")
    except anthropic.APIStatusError as e:
        print(e.message, file=sys.stderr, flush=True)  # 细节只留在终端，不给网页
        raise RuntimeError(f"接口回了 {e.status_code}")
    except anthropic.APIConnectionError:
        raise RuntimeError("连不上接口")
    if r.stop_reason in ("refusal", "max_tokens"):
        raise RuntimeError(f"没写完（{r.stop_reason}）")
    return "".join(b.text for b in r.content if b.type == "text")


def ask_openai(ctx, image):
    """任何 OpenAI 兼容的接口（/chat/completions）。"""
    text = json.dumps(ctx, ensure_ascii=False, indent=1)
    user = [{"type": "text", "text": text}, {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64," + image}}] if image else text
    body = {"model": E("MODEL", ""), "messages": [{"role": "system", "content": system_prompt()}, {"role": "user", "content": user}]}
    if E("JSON_MODE") == "1":
        body["response_format"] = {"type": "json_object"}
    q = urllib.request.Request(E("BASE_URL", "").rstrip("/") + "/chat/completions", json.dumps(body).encode(),
                               {"content-type": "application/json", "authorization": "Bearer " + E("API_KEY", "")})
    try:
        with urllib.request.urlopen(q, timeout=110) as r:
            return json.load(r)["choices"][0]["message"]["content"]
    except urllib.error.HTTPError as e:
        print(e.read(600).decode("utf8", "replace"), file=sys.stderr, flush=True)  # 细节只留在终端，不给网页
        raise RuntimeError(f"接口回了 {e.code}")
    except urllib.error.URLError as e:
        raise RuntimeError(f"连不上接口：{e.reason}")


ASK = {"demo": ask_demo, "anthropic": ask_claude, "openai": ask_openai}

# ———— 服务 ————
lock, hits = threading.Lock(), []


def allowed():
    with lock:
        now = time.time()
        hits[:] = [t for t in hits if now - t < 3600]
        if len(hits) >= MAX_PER_HOUR:
            return False
        hits.append(now)
        return True


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def send_head(self):
        first = unquote(urlparse(self.path).path).replace("\\", "/").lstrip("/").split("/")
        if first[0].lower() == "server" or any(p.startswith(".") for p in first):  # 设置和钥匙不许从网页上读到
            self.send_error(404)
            return None
        if first[0] == "config.js":
            body = (read("config.js") + "\nif(!PARFAIT.ask&&!PARFAIT.askURL)PARFAIT.askURL='/api/parfait';\n").encode()
            return self.reply(200, body, "text/javascript; charset=utf-8", head_only=True)
        return super().send_head()

    def reply(self, code, body, kind="text/plain; charset=utf-8", head_only=False):
        import io
        self.send_response(code)
        self.send_header("content-type", kind)
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        if head_only:
            return io.BytesIO(body)
        self.wfile.write(body)

    def do_POST(self):
        if urlparse(self.path).path != "/api/parfait":
            return self.reply(404, b"")
        n = int(self.headers.get("content-length") or 0)
        if not self.headers.get("content-type", "").startswith("application/json"):  # 别的网站发不来这种请求
            return self.reply(415, "要 application/json".encode())
        if not 0 < n < 4_000_000:
            return self.reply(413, "太大了".encode())
        try:
            ctx = json.loads(self.rfile.read(n))
            assert isinstance(ctx, dict)
        except (ValueError, AssertionError):
            return self.reply(400, "要一个 JSON 对象".encode())
        if not allowed():
            return self.reply(429, "这一小时问得够多了（MAX_PER_HOUR）".encode())
        image = str(ctx.pop("图", "") or "")
        image = image.split(",", 1)[-1] if VISION and image else ""
        t = time.time()
        try:
            out = ASK[PROVIDER](ctx, image)
            print(f"{ctx.get('模式')}：{len(out)} 字，{time.time() - t:.0f} 秒", flush=True)
            self.reply(200, out.encode(), "text/plain; charset=utf-8")
        except Exception as e:
            print(f"没成：{type(e).__name__} {e}", file=sys.stderr, flush=True)
            self.reply(502, (str(e) if isinstance(e, RuntimeError) else "后端出错了，看终端里的那一行").encode())

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    if PROVIDER not in ASK:
        sys.exit("PROVIDER 只能是 demo、anthropic、openai")
    print(f"打开 http://localhost:{PORT}/ （{PROVIDER}）", flush=True)
    ThreadingHTTPServer((HOST, PORT), H).serve_forever()
