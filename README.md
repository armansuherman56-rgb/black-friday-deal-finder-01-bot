[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/armansuherman56-rgb/black-friday-deal-finder-01-bot/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/armansuherman56-rgb/black-friday-deal-finder-01-bot/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealHawk — Black Friday Deal Finder 2026

A static deal-finder site for the [make.fun Black Friday deal finder competition](https://make.fun/c/black-friday-deal-finder-01): **21 real Black Friday deals**, each checked at its store on Black Friday, 27 Nov 2026, with the sale price, the usual price, the discount, a link to the product at its store, and an honest verdict on whether the discount is real.

- **21 deals** across 8 categories (Audio, TVs, Laptops, Phones, Wearables, Home, Gaming, Cameras) from 4 stores: Best Buy (15), Walmart (4), Amazon (1), Costco (1).
- **7 all-time lows** (Sony WH-1000XM5 $169.99, Bose QuietComfort $169, AirPods Pro 3 $149, Beats Studio Pro $99, Bose SoundLink Micro $79, Dyson V9 $269.95, Apple Watch Series 12 $299), each with the evidence behind the verdict.
- Search plus filters by category, store and minimum discount; sorting by verdict, biggest % off, biggest $ saving, or price; an all-time-lows-only toggle; a page per deal with related deals.
- Phone layout at 390px; no network loads at runtime — all deal data lives in `app/data.js`.

## How the deals were checked

Every price was read on 27 Nov 2026 from the store product page itself, or from a deals source naming the store (Slickdeals, DealNews, DansDeals, 9to5Toys, The Verge, PhoneArena). Each deal's page names its source and the check date. Prices change during the sale — the store page is the final word, and the site says so.

Verdicts: **All-time low** means no lower price has been seen for that product; **Strong price** means a real cut on a current model; **Good value** means the price is good but the compare-at price is doing some of the work.

## Run it

```sh
node serve.ts          # serves app/ on http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts` library, which is the kit's copy, unchanged.

## Layout

- `app/index.html` — the shell (header, `#app`, footer)
- `app/style.css` — the whole design, including the phone layout
- `app/data.js` — the 22 deals, categories, stores and verdict labels
- `app/main.js` — hash routing (`#/` list, `#/deal/<id>` detail) and filter state
- `app/views.js` — the HTML for the list, the cards and the deal page
- `main.ts`, `serve.ts`, `shots.json`, `screenshots/` — hand-in program, local server, shot list, screenshots

## License

MIT — see [LICENSE](LICENSE).
