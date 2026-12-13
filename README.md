# Chowk

**A community-driven transit map for Rourkela's shared-auto and e-rickshaw network.**

Google Maps works well if you're driving or booking a cab, but it doesn't show how many students and residents actually get around Rourkela: informal shared autos and e-rickshaws, with unmarked stops, unwritten routes, and fares that can change if the driver thinks you're new in town.

Chowk puts that network on a map. Pick two chowks and it tells you which autos to take, where to switch, what to pay, and whether the price you were just quoted is fair.

> **Project status:** hackathon demo. The routes, fares, hazards and community posts are seeded sample data, and anything you add is saved only in your own browser. There is no backend yet, so check fares and timings on the ground.

---

## Try it

With the default data (day mode), **Rourkela Station → NIT Main Gate** gives:

| | Shared route | Private auto estimate |
|---|---|---|
| Fare | ₹25 | ₹135–₹165 |
| Journey | 3 legs, about 24 min | Direct |

The app has shortcut chips for this trip and two others, so you can explore without typing.

---

## Features

### Plan a trip
- **Cheapest and fastest routes** across shared autos and e-rickshaws, with step-by-step boarding and transfer instructions
- **After 8 PM mode** hides services that don't run at night, adds 25% to the private auto estimate, and warns about poorly lit stops
- **Pothole-aware routing** steers away from reported potholes, waterlogging and bumpy stretches
- **Open in Google Maps** for the selected route

### Don't get overcharged
- **Quote checker:** enter the price a driver asked for and see whether it's fair, worth negotiating, or too high
- **Driver card:** the destination in large Odia, Hindi and English text, with a read-aloud button (voice support depends on your browser)

### Community tools
- Post fare alerts and disruptions, report road hazards, and confirm or mark them fixed
- Add new chowks and routes, which join the routing graph straight away
- Rate a stop's safety on lighting, crowd, nearby shops and auto availability
- Post or join a student auto split
- Turn a hazard with 3 or more confirmations into a ready-to-copy complaint for the Rourkela Municipal Corporation / PWD (you send it yourself)

---

## Run it locally

No installs or build step. You need an internet connection for the map tiles, fonts and libraries.

```bash
git clone https://github.com/adinarayan0706-stack/Chowk.git
cd Chowk
python3 -m http.server 8000
```

Then open <http://localhost:8000>. You can also open `index.html` directly in a browser.

To start over, use the **Reset demo data** button in the app.

---

## How it works

### Routing
Chowks are nodes and each direction of an auto corridor is an edge. The seed data has **18 chowks** and **34 two-way corridors**. Dijkstra's algorithm runs over this graph with two weightings:

- **Cheapest:** fare first, then time
- **Fastest:** time first, then fare

Each transfer adds a 3-minute wait. With pothole avoidance on, edges with reported hazards cost extra. After 8 PM mode removes edges that aren't marked as running at night.

### Fare check
The private auto benchmark is an estimate from a formula, not a metered or official rate:

- Road distance = straight-line distance × 1.35 (at least 0.8 km)
- ₹40 for the first 1.5 km, then ₹22 per km
- 25% extra in After 8 PM mode
- The result is rounded and shown as a range of roughly ±10%

When a shared route exists, a quote is **fair** up to 25% (or ₹5) above the shared fare, **negotiable** up to the top of the private range, and **overpriced** beyond that.

### Trust levels
New users become **Verified Local** after 2 contributions, or **Campus Scout** by entering a college email or roll number. Both double the weight of their confirmations. The email or roll number is only checked for format, so this demonstrates the idea and is not real identity verification.

---

## Tech stack

- **HTML, CSS and vanilla JavaScript**, with no framework and no build step
- **[Leaflet](https://leafletjs.com/)** for the map, with Google, Esri and OpenStreetMap tile layers
- **[OSRM](https://project-osrm.org/)** public server to fit user-added routes to real streets
- **[Lucide](https://lucide.dev/)** icons
- **`localStorage`** for user contributions and preferences

We kept it framework-free so there's little to download on patchy mobile data and nothing to set up for contributors. The layout is mobile-first, inspired by Rapido, for quick one-handed use.

### Project structure

| File | What's in it |
|---|---|
| `index.html` | Page layout, panels and modals |
| `styles.css` | Styling, night theme and mobile bottom sheet |
| `data.js` | Seed chowks, corridors and hazards, plus saving to the browser |
| `router.js` | Dijkstra routing, hazard penalties and fare evaluation |
| `app.js` | Map rendering, UI and event handling |

---

## Roadmap

- A shared backend so reports reach other riders
- Real verification for contributors
- Field-checked fares and last-ride timings
- Offline support

---

## Team

- Aditya ([adinarayan0706-stack](https://github.com/adinarayan0706-stack))
- [Anubhav Chand](https://github.com/anubhavchand)
- [Mihir Nayak](https://github.com/mihirvermaaa)
- [Mudit Sahu](https://github.com/Mudit-bit)

## License

[MIT](LICENSE)
