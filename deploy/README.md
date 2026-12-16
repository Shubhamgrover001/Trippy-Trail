# Deploy extras

`_headers` sets security and caching headers on hosts that support it (Netlify, Cloudflare Pages).
GitHub Pages ignores it, so it is kept here, outside `website/`, so it is not published as a public file.
Copy it into the published folder only when moving to a host that reads it.
