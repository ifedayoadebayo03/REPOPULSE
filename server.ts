import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper function to create GitHub API requests
  const githubApi = axios.create({
    baseURL: "https://api.github.com",
    headers: {
      Accept: "application/vnd.github.v3+json",
      ...(process.env.GITHUB_TOKEN ? { Authorization: `token ${process.env.GITHUB_TOKEN}` } : {}),
    },
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/analyze", async (req, res) => {
    const { owner, repo } = req.query;

    if (!owner || !repo) {
      return res.status(400).json({ error: "Missing owner or repo" });
    }

    try {
      // Fetch repo details
      const repoRes = await githubApi.get(`/repos/${owner}/${repo}`);
      
      // Fetch languages
      const langRes = await githubApi.get(`/repos/${owner}/${repo}/languages`);
      
      // Fetch commit activity (last year, weekly)
      const activityRes = await githubApi.get(`/repos/${owner}/${repo}/stats/commit_activity`);
      
      // Fetch contributor stats
      const contributorsRes = await githubApi.get(`/repos/${owner}/${repo}/stats/contributors`);

      // Calculate Bus Factor
      let busFactor = 0;
      let contributors = [];
      
      if (Array.isArray(contributorsRes.data)) {
        // Sort contributors by total commits descending
        const sortedContributors = [...contributorsRes.data].sort((a, b) => b.total - a.total);
        const totalCommits = sortedContributors.reduce((sum, c) => sum + c.total, 0);
        
        let cumulativeCommits = 0;
        for (const c of sortedContributors) {
          busFactor++;
          cumulativeCommits += c.total;
          contributors.push({
            author: c.author.login,
            avatar_url: c.author.avatar_url,
            commits: c.total,
          });
          if (cumulativeCommits >= totalCommits * 0.5) {
            break; // Found the minimal set of developers accounting for 50% of the commits
          }
        }
      }

      const languageData = Object.entries(langRes.data || {}).map(([name, value]) => ({
        name,
        value
      }));

      // In case stats are empty (GitHub calculates them asynchronously)
      const activityData = Array.isArray(activityRes.data) ? activityRes.data.map(week => ({
        week: week.week, // Unix timestamp representing start of week
        total: week.total,
      })) : [];

      res.json({
        repo: {
          name: repoRes.data.name,
          full_name: repoRes.data.full_name,
          description: repoRes.data.description,
          stargazers_count: repoRes.data.stargazers_count,
          forks_count: repoRes.data.forks_count,
          url: repoRes.data.html_url,
          created_at: repoRes.data.created_at,
          updated_at: repoRes.data.updated_at,
        },
        languages: languageData,
        activity: activityData,
        contributors: contributors, // Top contributors accounting for 50%
        busFactor,
      });

    } catch (error: any) {
      console.error("GitHub API error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json({ 
        error: error.response?.data?.message || "Failed to fetch repository data",
        rateLimit: error.response?.headers?.['x-ratelimit-remaining'] === '0'
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
