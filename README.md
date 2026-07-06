# AuraTask // Premium Personal Task Manager

A professional, high-fidelity, and responsive task management web application built with a modern dark-mode glassmorphic aesthetic. It runs entirely on pure **HTML5**, **CSS3**, and **ES6 Vanilla JavaScript** with direct browser data persistence.

---

## 🚀 Key Features

*   **Smart Board Partitioning**: Task items are dynamically split into two columns:
    *   **Today's Focus**: Automatically gathers active high-priority tasks and tasks due today.
    *   **Scheduled & General**: Holds future tasks, lower-priority tasks, and completed tasks.
*   **Full CRUD Operations**:
    *   **Create**: Add tasks with titles, categories, custom priorities, and due dates.
    *   **Read**: Real-time render pipelines supporting text queries, chip filtering, and key sorting.
    *   **Update**: Edit titles, categories, priorities, and dates inline inside any active task card, or check tasks off to archive them.
    *   **Delete**: Remove tasks with smooth, animated scale transitions.
*   **Dynamic Accent Themes (Color Changer)**: Shift the app's visual color schemes between *Aura Violet*, *Emerald Glow*, *Sunset Rose*, and *Midnight Cyan* instantly. Color choices automatically override styling variables and persist across page reloads.
*   **Interactive Analytics**: Includes a custom SVG radial progress ring that computes and displays task completion percentages in real-time.
*   **Dynamic Headers**: Greets the user depending on the hour of the day (Morning, Afternoon, Evening) and rotates motivational productivity quotes.
*   **Toast Notifications**: Glassmorphic status notifications alert users about operations (adds, completes, edits, deletions).
*   **Offline Support**: Syncs task states and theme preferences locally with browser `localStorage`.

---

## 📂 File Structure

```
c:/Users/K/OneDrive/Desktop/DO TO LIST/
├── index.html   # Structural framework, icons CDN link, and fonts setup
├── style.css    # Design variables, responsive grid rules, animations, and color themes
├── app.js       # Core application engine, classes, event bindings, and toast systems
└── README.md    # General documentation and setup instructions
```

---

## 🛠️ Tech Stack & Dependencies

*   **Core Languages**: HTML5, CSS3, Vanilla ES6+ JavaScript.
*   **Typography**: Google Fonts (Outfit for headings, Inter for body copy).
*   **Vector Icons**: Lucide Icons CDN (crisp SVG vectors).
*   **Build Requirements**: None (zero-dependency, purely client-side).

---

## 💻 Getting Started

1.  **Clone or Download** the folder to your local desktop.
2.  Open the `index.html` file directly in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari) by double-clicking it.
3.  *Optional*: Serve the folder using a lightweight HTTP server:
    ```bash
    # Run using Python
    python -m http.server 8080
    
    # Run using Node.js
    npx http-server -p 8080
    ```
    Then visit `http://localhost:8080` in your browser.

---

## 🧩 Architectural Design

The application uses an Object-Oriented design divided into three principal components:

1.  **`Task` Model**: Represents a task entity, establishing attributes like unique IDs, creation timestamps, categories, priority scores, and timezone-adjusted due dates.
2.  **`TaskManager` State Handler**: Encapsulates all data state modifications. Loads/saves array data from storage, manages additions, deletions, updates, completion toggling, and handles filters/sorting sorting algorithms.
3.  **`UIController` Interface Driver**: Controls DOM renders. Coordinates edit forms, active animation transitions, progress bar math, theme switching, date greetings, and toast notifications.
