# Twelve Packets

An interactive look at twelve packets of flower seeds: real photographs, when to sow each one, and a garden that grows as you drag through the year.

Plain HTML, CSS and JavaScript. No build step, no server code, no tracking.

    python3 -m http.server 8440 --directory .

- `data.js`: the packets (seed counts, heights, sowing months, flowering times)
- `wind.js`: the moving photographs (WebGL)
- `garden.js`: the growing garden
- `credits.json`: who took each photograph, and its licence

Photographs come from Wikimedia Commons and iNaturalist under the licences listed in `credits.json`. The cut-out flowers in `blooms/` are adaptations and carry the licence of the photograph they come from. Fonts: Rozha One and Hind (SIL Open Font License).
