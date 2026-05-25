# RepoPulse 📊

**RepoPulse** is a full-stack Git Repository Analyzer that provides deep insights into any public GitHub repository. It gives you a "High Density", developer-focused dashboard highlighting things like commit frequency, code churn, language distribution, and contributor metrics (like the "Bus Factor").

This project is built with **React**, **TypeScript**, and **Tailwind CSS** on the frontend, and powered by an **Express.js (Node.js)** backend that proxies requests to the GitHub REST API.

---

## ✨ Features

- **Vital Metrics:** Instantly see Stars, Forks, Total Commits (Last Year), and the "Bus Factor" (the minimum number of developers accounting for 50% of the commits).
- **Commit Velocity:** A 52-week activity chart showing commit volume across the repository.
- **Language Composition:** Visual breakdown of the primary tech stack by bytes.
- **Core Contributors:** A leaderboard of the developers driving the repository forward.
- **High-Density Aesthetic:** A dark, terminal-inspired, minimal user interface designed for developers.

---

## 🛠 Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, Recharts, Lucide React
- **Backend:** Node.js, Express.js, Axios
- **Language:** TypeScript

---

## 🏗 System Architecture

RepoPulse uses a full-stack architecture where a Node.js Express backend serves both the React application and acts as an API proxy.

```text
┌────────────────────────┐           ┌────────────────────────┐           ┌──────────────────────┐
│  Client Browser        │   HTTP    │  Express.js Backend    │   REST    │  GitHub REST API     │
│  (React, Recharts)     │ ────────> │  (Node.js, Axios)      │ ────────> │                      │
│                        │           │  - Validates input     │           │  - /repos/...        │
│  - Renders UI          │ <──────── │  - Injects GITHUB_TOKEN│ <──────── │  - /stats/...        │
│  - Parses User Input   │   JSON    │  - Computes Bus Factor │   JSON    │  - /languages        │
└────────────────────────┘           └────────────────────────┘           └──────────────────────┘
```

### Data Flow
1. **Client Request:** The user enters a repository URL. The frontend extracts the `owner` and `repo` name, sending an `HTTP GET` request to the local backend (`/api/analyze`).
2. **Backend Proxying & Aggregation:** The Express server acts as a proxy. It securely attaches the `GITHUB_TOKEN` from server environment variables (preventing client-side token exposure) and makes several targeted requests to GitHub API endpoints.
3. **Data Processing:** The backend handles complex operations like calculating the "Bus Factor" (sorting contributors and finding the minimal set that accounts for 50% of the commits) to minimize the processing load on the browser.
4. **Visualization:** A cleaned, unified JSON payload is returned to the React frontend to seamlessly map the data to the dashboard charts and widgets.

---

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

You will need the following tools installed on your system:
- **Node.js** (v18.0.0 or higher recommended)
- **Git**

### 1. Clone the repository

Open your terminal or command prompt and run:

```bash
git clone https://github.com/your-username/repopulse.git
cd repopulse
```

### 2. Install Dependencies

Install the required packages using npm:

```bash
npm install
```

### 3. Environment Variables (Required for API Rate Limits)

The GitHub API enforces strict rate limits for unauthenticated requests (60 requests per hour). To use the app reliably, you should provide a **GitHub Personal Access Token**.

1. Go to your GitHub account settings -> Developer Settings -> Personal access tokens.
2. Generate a new token (no specific scopes are required for public repos, just the default public access is fine).
3. Create a `.env` file in the root directory of the project:

**Linux / macOS:**
```bash
cp .env.example .env
nano .env  # Or use whatever editor you prefer
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example -Destination .env
notepad .env
```

Add your token to the `.env` file:
```env
GITHUB_TOKEN="your_personal_access_token_here"
```

---

## 💻 Running the Application

### Development Mode (Linux / macOS)

Start the development server, which runs both the Express backend and Vite frontend:

```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

### Development Mode (Windows)

Open PowerShell or Command Prompt, navigate to the folder, and run:

```cmd
npm run dev
```
The application will be available at `http://localhost:3000`.

*(Note: The process is identical on Windows as standard npm scripts are used, which cross-platform compatible via tools like `tsx` and standard `node` commands).*

---

## 🏗 Building for Production

If you want to build the optimized, production-ready version of the application:

1. Build the frontend and backend:
   ```bash
   npm run build
   ```
   *This compiles the React app into static files in `dist/` and bundles the Express server into `dist/server.cjs`.*

2. Start the production server:
   ```bash
   npm start
   ```

## 📝 Usage

1. Open your browser and navigate to `http://localhost:3000`.
2. In the search bar, enter either an `owner/repo` string (e.g., `facebook/react`) or paste a full GitHub URL (e.g., `https://github.com/torvalds/linux`).
3. Click **Analyze** and wait for the metrics to populate!

---

## 📄 License

This project is open-source and available under the terms of the Apache-2.0 License.
