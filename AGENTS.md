# Project Architecture Rules

- Private application data uses authenticated owner/participant RLS and private storage folders; reporting merges only within one owner, while admin registration access stays behind its checked RPC, so helpers cannot bypass account isolation.
- Private media is downloaded with the authenticated Storage API into revocable local object URLs, never new bearer download links, so viewing files requires the owner's session.

- Admin navigation and routes use a shared server-validated access hook and guard that withhold cached approval during identity revalidation; the registration directory uses an authenticated security-definer RPC checked against the current Auth identity, never editable profile data. This keeps presentation restrictions backed by current server authorization.
- The Settings invitation has separate server-validated eligibility from administrator authorization; its dedicated credential page signs into the admin identity and clears query caches before switching accounts. An invitation never grants access to registration data.
- The registration directory pages over Auth users with a left join to profiles so accounts without profiles are included; city comes from the latest report or existing signup metadata and stays unknown when unavailable.
- Authority agents use the existing collector role with an assigned institution; server-checked RLS scopes reports, history and private media to that institution, while status changes go through a dedicated RPC so agents cannot rewrite other report fields or other services' data.

- Reuse `PaymentOperators` for every Orange Money, Moov Africa, or Wave selector so payment choices stay consistent across transactional screens.
- Product cards open variant selection through the product detail query parameter and send ordering to the shared cart, keeping purchase actions consistent across shop and marketplace grids.
- Gate retired directory, marketplace and cart entries through `FEATURE_AVAILABILITY`; preserve source, assets and backend data so restoration never requires rebuilding them.
- Before changing files to retire options, preserve exact originals under `.lovable/retired-options/originals`; use these as the restoration baseline without overwriting later unrelated changes.
