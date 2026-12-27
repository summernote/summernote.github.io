# Summernote homepage

## For development

Homepage is powered by jekyll. For more details about jekyll please visit [jekyll site](http://jekyllrb.com/)

```bash
# install jekyll and jekyll-sitemap
gem install jekyll
gem install jekyll-sitemap

# run local server on 4000 port
bundle exec jekyll s
```

### Design work with Claude

The [impeccable](https://impeccable.style) design skill is in
`.claude/skills/impeccable`. Ask Claude Code for `/impeccable audit` or
`/impeccable critique <page>`. It reads `PRODUCT.md` (what the site is for) and
`DESIGN.md` (how it looks today).

The first run downloads its engine from the network and checks it against
`scripts/engine-checksums.txt`. To turn off its anonymous usage data, run
`.claude/skills/impeccable/scripts/impeccable telemetry off`.
