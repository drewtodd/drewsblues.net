# drewsblues.net

Drew Todd's music site: shows, videos, gear and news. A static
[Hugo](https://gohugo.io/) site served by Cloudflare Workers and deployed by
GitHub Actions. It replaced a WordPress site in December 2026.

## Common jobs

**Add a show.** Copy the example at the top of `data/shows.yaml`. If the venue
is new, add it to `data/venues.yaml` first. Shows move from "Upcoming" to
"Past performances" by date: past ones are hidden from "Upcoming" in the
browser straight away, and move to the past list at the next deploy.

**Write a news post.** Make a folder `content/news/<address>/` with an
`index.md`; the folder name becomes the page address. Put photos in the same
folder. Front matter:

```yaml
---
title: "Back at Campus Jax"
date: 2027-01-15T10:00:00
video: "eBlPv6sCvVg"          # optional YouTube ID, shown at the top
videoTitle: "Wang Dang Doodle"
images:                       # optional, shown under the text
  - src: "band.jpg"
    alt: "The band on stage"
---
```

**Add a photo page.** The same, in `content/portfolio-items/<address>/`.

**Before adding photos,** shrink them and remove camera and location data
(this repo is public):
`magick in.jpg -auto-orient -strip -resize '2000x2000>' -quality 86 out.jpg`

**Add a video.** Save its thumbnail as `assets/video/<id>.jpg`, for example from
`https://i.ytimg.com/vi/<id>/maxresdefault.jpg`. YouTube's player only loads
when a visitor clicks.

Shortcodes for page text: `photo`, `video`, `audio`, `specs` and `button`; see
`layouts/_shortcodes/` and how `content/gear/index.md` uses them.

## Working on it locally

You need Hugo 0.172.4 or later (`brew install hugo`).

```sh
hugo server      # http://localhost:1313, live reload
tools/qa.sh      # the same checks CI runs; or name some: links html a11y perf
```

## Deployment

`.github/workflows/deploy.yml` builds and checks every change (links, valid
HTML, accessibility on every page, Lighthouse). A pull request gets a preview
address, shown in the job summary; a merge to `main` goes live.

It needs two repository secrets: `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`.

### Things that will bite you

- `static/_headers` sets a strict content security policy: no inline scripts or
  styles, and no outside services except the YouTube player.
- `static/_redirects` keeps old WordPress addresses working. A `/thing/*` rule
  also catches `/thing/` itself, so don't add one for a page that exists.
- Fonts are Lobster (SIL OFL) and Droid Sans (Apache 2.0), self-hosted; the
  licences are in `static/fonts/`.
- Email for the domain is on DreamHost and has nothing to do with this repo.

### Cloudflare API token

`CLOUDFLARE_API_TOKEN` is the Cloudflare token `github-actions-drewsblues`
(Edit Cloudflare Workers template, Drew Laboratories account and zones). It
**expires around December 21, 2027**: create a new one before then and run
`gh secret set CLOUDFLARE_API_TOKEN -R drewtodd/drewsblues.net`, or deploys
will fail.
