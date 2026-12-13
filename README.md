# Chowk

**A community-driven transit map for Rourkela's shared-auto and e-rickshaw network.**

Google Maps works fine if you're driving a car or booking a cab, but it completely ignores how most people and students actually move around Tier-2 cities. In Rourkela, daily travel runs on informal shared autos and e-rickshaws—unmarked stops, unwritten routes, and fares that change depending on whether the driver thinks you're local.

Chowk digitizes that network into a fast, mobile-first web app built around real street-level data from people who actually commute there.

---

## What It Does

* **Informal Transit Routing (Dijkstra's Algorithm)**  
  Maps local shared-auto and e-rickshaw corridors as a weighted graph to calculate practical point-to-point routes and transfer points, rather than generic car directions.

* **Overcharge Checker**  
  Check standard community-verified fares for a route before you step in, so you immediately know if a quoted price is fair or inflated.

* **Pothole-Aware Navigation**  
  Tracks damaged stretches reported by commuters and factors road conditions into route choices instead of blindly sending you down broken roads.

* **Verified Community Feed**  
  Live updates on route disruptions, bottlenecks, and road hazards. Reports run through a community verification layer to filter out noise and keep data trustworthy.

* **Night-Safety Audits**  
  Crowd-sourced safety checks for late-evening commutes so riders can see which corridors are well-lit and active after dark.

* **Student Auto-Pooling**  
  Lets students heading along the same stretch split rides instead of paying full reserve fares.

* **Municipal Grievance Tools**  
  Converts recurring pothole and infrastructure reports into structured civic complaints rather than letting them die inside a chat feed.

---

## Tech Stack & Design Choices

* **Frontend:** HTML5, CSS3, Vanilla JavaScript
* **Mapping & Routing:** Leaflet.js + custom Dijkstra's shortest-path implementation
* **UI:** Mobile-first, Rapido-inspired layout designed for quick one-handed use

**Why vanilla HTML/CSS/JS instead of a heavy framework?**  
Nobody wants to wait for a bloated bundle to load while standing at a noisy chowk on spotty mobile data. Keeping the stack lightweight gives near-instant load times, smooth map rendering on budget phones, and zero build-step overhead.

Co-authored-by: Anubhav Chand <https://github.com/anubhavchand>
Co-authored-by: Mihir Nayak <https://github.com/mihirvermaaa>
Co-authored-by: Mudit Sahu <https://github.com/Mudit-bit>

---

## Running Locally

No package installs or build tools needed.

```bash
git clone [https://github.com/adinarayan0706-stack/Chowk.git](https://github.com/adinarayan0706-stack/Chowk.git)
cd Chowk
