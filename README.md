# Miss Demeanor — Law Offices of Victoria Clemans

Single-page website for the Law Offices of Victoria Clemans (brand: **Miss Demeanor**),
a DUI and Title IX defense attorney in Santa Monica serving Los Angeles County.

## Stack

Vanilla HTML, CSS and JavaScript — no build step. Open `index.html` or serve the
directory statically:

```sh
python3 -m http.server 8000
```

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The entire site (single page, semantic landmarks, JSON-LD) |
| `styles.css` | Design system and all layout/responsive rules |
| `script.js` | Footer year, `_page` field, inline validation, fetch submit, confirmation |
| `favicon.svg` | Favicon |
| `robots.txt`, `sitemap.xml` | Crawler basics |

## Business details used

- Phone (primary call to action): (310) 488-6357
- Office: 401 Wilshire Blvd PH, Santa Monica, CA 90401
- Google rating: 5.0 from 12 reviews — https://maps.google.com/?cid=6319697230949345026

Reviews, the rating and the review count are quoted from the real Google Business
Profile. No case results, awards, years in business or credentials are claimed
anywhere on the page, because none were available to verify.

## Form handling

The consultation form POSTs to the LeadrVision endpoint in the `action`
attribute. JavaScript submits the same URL via `fetch()` and shows an inline
confirmation; with JavaScript disabled the browser performs the plain POST and
the visitor returns to the page with `?submitted=1`, which also renders the
confirmation. Includes a `_form` name, a `_page` field set to
`window.location.href`, and a hidden `_gotcha` honeypot.
