# Abrar Auto

A demo used-car dealer laid out as a showroom: one big photo per car with year, mileage, fuel, gearbox and price. Buyers filter the stock, ask on WhatsApp or book a visit or test drive. The owner sees the requests on a protected screen. French, English and Arabic, light and dark, made for phones first.

Live demo: https://abrar-auto.ilyass-bd.workers.dev

![Screens](screenshots/overview.png)

## Adapt it for a real client

Everything about the shop is in `site.config.json`: name, contacts, address, opening hours, colours, cars, prices, badges and photos. Put photos in `public/photos/`, with a small copy (240 px wide) of each in `public/photos/small/` for the thumbnails.

## Run it

```
npm install
npm test
npm start
```

The owner screen is at `/#/owner`. Locally its password comes from a `.dev.vars` file with `OWNER_KEY=...`, which is never committed.

## Put it online (free, Cloudflare)

```
npx wrangler d1 create abrar-auto
```

Copy the printed id into `wrangler.jsonc`, then:

```
npx wrangler d1 execute abrar-auto --remote --file=schema.sql
npm run deploy
npx wrangler secret put OWNER_KEY
```

## Credits

Photos from Unsplash (free licence). Some show real makes; the car names, prices, mileage and dealer are invented. Fonts: Manrope and Readex Pro (SIL Open Font License).
