# Energy sources

A kitchen with a dining room in a Polish block of flats, with a globe above it. Made for day 13 of
[Advent of AI Slop](https://advent-of-slop.quesma.com), "Energy sources".

**Live:** https://nablaone.github.io/advent-of-slop-13-energy-sources/

- No people are drawn, only the family's things: fridge, gas cooker, kettle, radiator, TV in the wall unit,
  laptop, Sunday dinner, table and chairs, toys, clothes on the drying rack, car keys on the hook, ceiling lamp
  and the Christmas tree.
- Click a thing. Lines run from the globe into it, one per place its energy comes from: coal mines, gas and oil
  fields, uranium mines, wind and solar farms, dams, forests and sunlit fields.
- Dotted lines: production, the energy to make it (food and clothes: one year's worth). Solid lines: usage, the
  energy it uses in a year. Each can be switched off in the panel.
- Line colour is the source, line width is the amount. The globe turns to show the places.
- "Show the whole flat" draws everything at once.
- All numbers are rough estimates in kWh, rounded on purpose. They show orders of magnitude, not measurements.

## Sources

- Country shapes: [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth, 1:110m), drawn with
  [d3-geo](https://github.com/d3/d3-geo).
- Polish electricity and heat mix: [Ember, Poland](https://ember-energy.org/countries-and-regions/poland/) and
  [Our World in Data, energy](https://ourworldindata.org/energy/country/poland).
- Chinese electricity mix: [Ember, China](https://ember-energy.org/countries-and-regions/china/).
- Polish gas and crude oil imports: [Gaz-System, Baltic Pipe](https://www.gaz-system.pl/en/transmission-system/baltic-pipe.html)
  and [Orlen](https://www.orlen.pl/en).
- Embodied energy of products, food and clothes: estimates in the spirit of Mike Berners-Lee,
  [How Bad Are Bananas?](https://howbadarebananas.com/), and David MacKay,
  [Sustainable Energy – without the hot air](https://www.withouthotair.com/).
- The flat, the furniture and everything in it are drawn in SVG by hand in code. No pictures.

## How it was made

Built with Claude Code (agent) running Claude Opus 5.5 (model), in one session, from the brief "a picture of a
typical Polish flat, a dining room with kitchen, a family living there, a globe above the flat; clicking items
links them to the globe by production and usage energy; furniture, food, TV, laptops, toys, clothes; energy from
sun, oil, gas, uranium; no people, just items". Checked with screenshots in headless Chrome. Tokens used: not
measured.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```
