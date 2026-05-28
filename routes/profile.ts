import Router, { Request, Response } from 'express';
import { getStoredAnalytics, saveAnalytics } from '../controllers/db';
import { buildAnalytics } from '../controllers/profile';

const router = Router();


router.get("/:username", async (req: Request, res: Response) => {
  const { username } = req.params as { username: string };
  const forceRefresh = req.query.refresh === "true";

  try {
    if (!forceRefresh) {
      const cached = await getStoredAnalytics(username);
      if (cached) {
        console.log(`Cache hit for ${username}`);
        return res.json({ source: "cache", data:cached });
      }
    }

    const analytics = await buildAnalytics(username);
    await saveAnalytics(analytics);
    console.log(`Fetched fresh data for ${username} and saved to DB`);
    return res.json({ source: "github", data: analytics });
  } catch (err: any) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: `GitHub user '${username}' not found` });
    }
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;