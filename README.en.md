# Parfait for Two · 芭菲

[中文](README.md) · Source-available, non-commercial

Make a parfait in a glass, together with your AI.

**When to credit**

- **Using it yourself, inside your own front end:** use it, change it, no credit needed.
- **Showing or sharing it:** credit is required. That covers screenshots, recordings, posts, a public web page, and handing the package or a modified version to someone else.
- No commercial use either way.

Copy this line:

```
Parfait for Two by lokilily · https://github.com/lokilily/parfait-for-two
```

The scanned food works the same way: nothing to do for private use; keep [the credits table](ASSETS.md) with anything public.

You pour a layer of jam; a long pair of tongs reaches in from the other side and sets down a strawberry. Turn the glass around, serve it, and you get a card with a few lines your AI wrote to you. Finished glasses line up on glass shelves, two to a shelf, each with its card.

It is meant for people who already have an AI companion and a front end of their own. Once connected, each parfait grows out of one thing that happened between the two of you, and no name is used twice.

![Twelve parfaits](docs/images/twelve.jpg)

## What is inside

- **Two looks.** By day, a menu: tap a name and it drops into the glass. By night, black, with one light on the glass and the ingredients in an arc.
- **Over two hundred ingredients and six glasses.** The fruit and pastries are scans of real ones; ice cream, cream, jelly and sugar lace are computed.
- **Your AI at the counter.** It follows a short [craft guide](craft/CRAFT.md) (in Chinese) and writes a JSON draft: which moment, what idea, one of eight silhouettes, who the hero is, what to take away. The page builds it piece by piece.
- **It also works by hand.** Build whatever you like, name it, write your own lines. Set `ai: false` in `config.js` to drop the AI button.
- **Cards and glass shelves.** The card is a watercolour of the glass you just made. Both can be saved as pictures. The watercolour is painted by the page itself, with no image model and no network.

![Card and stand](docs/images/card-shelf.jpg)

![Day and night](docs/images/day-night.jpg)

![Layer by layer](docs/images/layers.jpg)

No framework, no build step, no outside requests. The rendering is hand-written WebGL2. The interface is Chinese with French on the menu.

## Run it

```bash
python3 server/server.py --demo
```

Open http://localhost:8787. Demo mode needs no key. Any static server works for the front end alone; opening `index.html` from disk does not.

## Connect your AI

```bash
cp server/settings.example.env server/settings.env
cp server/persona.example.md server/persona.md
cp server/about-us.example.md server/about-us.md
```

For Claude:

```bash
pip install anthropic
```

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

Any OpenAI-compatible endpoint also works: fill in `BASE_URL`, `API_KEY` and `MODEL` in `settings.env`. Then:

```bash
python3 server/server.py
```

If you have your own back end, skip the example and give the page one function that takes the current state and returns a draft:

```js
window.PARFAIT = {
  names: { me: 'Mia', ai: 'Ash' },
  ask: async ctx => (await fetch('/my-backend', { method: 'POST', body: JSON.stringify(ctx) })).json(),
};
```

Drafts are checked. Unknown ingredients go back to the AI with the valid choices, up to two times. **Keep keys on the server**; anything in `config.js` is public.

The other guides are in Chinese: [connecting](docs/CONNECT.md), [embedding, storage and phones](docs/EMBED.md), [adding ingredients](docs/INGREDIENTS.md).

## Not done

- **Frame rate on a real iPhone has not been measured.** In the iPhone simulator and in Safari's engine on a Mac the median frame is around 17 ms.
- **There is no sound.**
- WebGL2 is required.

## License

| What | License |
|---|---|
| Code | [PolyForm Noncommercial 1.0.0](LICENSE) |
| Text, visuals, craft guide, samples | [CC BY-NC 4.0](LICENSE-CONTENT.md) |
| Scanned food | CC BY 4.0, [credited one by one](ASSETS.md) |
| Light and marble | CC0 |
| Fonts | SIL OFL 1.1, [listed here](fonts/README.md) |

This is source-available, not open source in the OSI sense, because commercial use is not allowed. When you pass on the code or a modified version, include `LICENSE`, `LICENSE-CONTENT.md`, `ASSETS.md` and the license files in `fonts/`.
