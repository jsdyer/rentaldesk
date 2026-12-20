# Rental Desk

[Open Rental Desk](https://coolcode.ca/rentaldesk/).

<!-- coolcode:guide -->
Choose any Canadian province or territory and a topic: deposits, rent changes or dispute preparation. Compare a second jurisdiction, check the scope and exceptions, follow the official forms, and export or print a practical checklist. The starting example compares BC and Nova Scotia deposits. Thirteen source-backed guides are pre-rendered for search. Every summary has a manual review date; Yukon’s December 1, 2026 transition and older territorial guide editions are explicit. No legal deadline calculator, filing or rent-withholding recommendation.
Use the address search to open Building Report with the city and street already selected. Compare Toronto evaluations or check Vancouver’s outstanding rental issues.
<!-- /coolcode:guide -->

## Sources and maintenance

`web/data/rules.json` contains reviewed summaries and their individual primary-source links, including statutes, tenancy offices and tribunals. Sources are not interchangeable: Ontario's final-period rent deposit is distinct from a damage deposit, and a guideline exemption is distinct from exemption from tenancy law. Check special tenancy types before applying a summary.

The review date means a person reviewed the cited content, not that a law was amended or a government form updated that day. The app warns after the configurable 45-day review interval. Older source editions remain explicitly identified. Official pages may announce transitions before updating all explanatory pages; the Yukon alert preserves that uncertainty instead of calculating a deadline. Nunavut's rent-change entry deliberately routes to its office rather than inventing a standard notice period.

No scheduled scraper rewrites legal summaries or advances their review dates. This is a reference tool, so no data collector, schedule guard, secret, API key or collector freshness target is required. Ordinary Pages deployment checks and the CoolCode catalogue audit still apply. Re-review after changes to legislation, annual guidelines or forms; versioned Git commits retain prior reviewed editions.

## Expand or customize

Edit `web/config.json` for default jurisdictions and topics. All jurisdictions in `web/data/rules.json` populate both selectors; presets do not restrict use. Add or revise a record with its scope, exceptions, exact primary-source links and actual review date. The builder validates identifiers, dates and links and derives guide counts from the records. Avoid adding automatic deadlines without a separately reviewed model for service methods, exceptions and transition dates.

## Privacy

Selections and checklist ticks stay in the page session. Share links include only jurisdiction/topic selections. No account, address, names, lease uploads or financial details are requested. Downloads are local; clicking an official source opens that external site. The shared visit counter receives only the tool ID.

## Check and publish

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

The build is offline. GitHub Actions runs browser checks at desktop and phone widths and deploys successful main builds through Pages. Push with author and committer `911357+jsdyer@users.noreply.github.com`, preserving existing authorization. No ZIP handoff. Synchronize the hub manifest, guide, sitemap and lifecycle audit after successful deployment.

The address form submits city and q to the sibling Building Report URL. The address appears in the URL, so omit unit and personal details. Building Report maintains the municipal data, dates and official links. Update the city options and coverage text together when that scope changes. Verify a Toronto address and Vancouver area after publication.

### Keep separate checklists

Switch topics or locations and return to the same selection to resume its checklist. Swap reverses a pair without losing checkmarks. This temporary progress lives only in the current page and clears on reload. Download the checklist to keep a local copy. Shared comparison links contain only places and topic.
