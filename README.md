# ResQ-Track: Search and Rescue Coordination Platform

A beginner-friendly web application designed for a **1st Semester Computer Science / IT Web Development Project**.

---

## 🎯 Project Overview (Problem Statement)
> **Problem Statement:**  
> Search-and-rescue operations may involve multiple teams searching different zones, reporting findings, and requesting additional resources.
> 
> **Objective:**  
> Build a coordination interface for managing search zones, teams, findings, resource requests, and incident updates.

---

## 🚀 Key Features Implemented (Aligned with Project Scope)
1. **Operation Dashboard:**
   - Real-time mission metrics (Active Incidents, Deployed Teams, Search % Progress, Pending Logistics).
   - Quick navigation & quick action dispatch shortcuts.
   - Live tactical mini-grid overview.
2. **Incident Creation & Management:**
   - Form to log new rescue operations (Emergency category, location/sector, priority level, commander).
   - Dynamic incidents directory with status toggling (Active vs Resolved).
3. **Search Zones & Team Assignment:**
   - Define search sectors with terrain classification (Dense Forest, Steep Ridge, River Basin, etc.).
   - Assign specialized units (Alpha Foot Patrol, Bravo K-9, Charlie Drone Wing, Delta Mountain Rescue, Echo River Boat).
   - Cycle zone search progress (`Pending` ➔ `In Progress` ➔ `Clue Found` ➔ `Cleared`).
4. **Field Findings & Clues Logger:**
   - Log critical evidence, observations, and coordinates with timestamps and reporting teams.
   - Chronological tactical intelligence stream.
5. **Resource Requests & Dispatch:**
   - Request emergency assets (Medevac helicopter, thermal drones, K-9 tracker, rope rigging).
   - Multi-state logistics workflow (`Pending` ➔ `Dispatched` ➔ `Delivered`).
6. **Data Persistence (`localStorage`):**
   - Data persists when refreshing or closing the browser—no complex database setup required!

---

## 🛠️ Technology Stack (Tailored for 1st Semester Students)
- **HTML5:** Semantic document structure (`<header>`, `<nav>`, `<main>`, `<section>`, `<table>`, `<form>`).
- **CSS3:** Responsive layout using CSS Grid & Flexbox, custom color variables, tactical dark/light dashboard theme, and hover animations.
- **Vanilla JavaScript (ES6):**
  - DOM manipulation (`document.getElementById`, `innerHTML`, `createElement`).
  - Event Listeners (`submit`, `click`).
  - Array methods (`filter`, `map`, `forEach`, `unshift`).
  - Browser Storage (`localStorage.getItem`, `localStorage.setItem`).

---

## 📅 Project Timeline (4-Week Semester Plan)

| Phase | Timeline | Focus Area | Deliverables / Milestones |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Week 1** | **Requirement Gathering & UI Wireframing** | - Define Search & Rescue operational workflows.<br>- Sketch low-fidelity wireframes for Dashboard, Incidents, Zones, and Resources.<br>- Choose tactical color palette and font typography. |
| **Phase 2** | **Week 2** | **Frontend Structure (HTML5) & Styling (CSS3)** | - Code semantic HTML page structure (`index.html`).<br>- Build responsive grids, navigation tabs, stat cards, and form layouts.<br>- Style badges, tables, and buttons (`style.css`). |
| **Phase 3** | **Week 3** | **Core Logic & Interactivity (JavaScript)** | - Implement Tab-switching mechanism.<br>- Write CRUD operations for Incidents, Zones, Findings, and Resources.<br>- Integrate `localStorage` to save state across page reloads.<br>- Calculate dynamic statistics (Active incidents, % zones cleared). |
| **Phase 4** | **Week 4** | **Testing, Documentation & Viva Preparation** | - Test form validations and interactive status toggles.<br>- Verify mobile and desktop responsiveness.<br>- Prepare project report, presentation slides, and Viva Q&A. |

---

## 💻 How to Run the Website
No installations or server commands are required!
1. Open this folder on your computer: `c:\Users\DELL\Desktop\Tanish project`.
2. Double-click on `index.html` to open it in **Google Chrome**, **Microsoft Edge**, or any web browser.
3. Everything works immediately right out of the box!

---

## 🎓 Viva / Oral Presentation Q&A (For Semester Exams)

**Q1: Why did you use HTML, CSS, and Vanilla JavaScript instead of frameworks like React or Angular?**  
*Answer:* As a 1st-semester project, using standard HTML, CSS, and Vanilla JavaScript helps build a strong foundational understanding of the core web technologies, the Document Object Model (DOM), and event-driven programming without unnecessary framework overhead.

**Q2: How does the application store data without a backend database?**  
*Answer:* We use the browser's built-in `localStorage` API. Data is serialized into JSON strings and saved under a key (`resq_track_data`). When the page loads, it parses this JSON back into JavaScript objects.

**Q3: How are the dashboard metrics (like "% Zones Cleared") calculated?**  
*Answer:* The script filters the zones array for items where `status === 'Cleared'`, divides by the total number of zones, and multiplies by 100 using `Math.round()`.

