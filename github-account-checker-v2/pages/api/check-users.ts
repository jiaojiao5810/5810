import type { NextApiRequest, NextApiResponse } from "next";

type CheckResult = {
  username: string;
  status: number;
};

type ErrorResp = {
  error: string;
};

type SuccessResp = {
  abnormal: CheckResult[];
  count: number;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ErrorResp | SuccessResp>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { usernames } = req.body as { usernames?: string[] };

  if (!usernames || !Array.isArray(usernames) || usernames.length === 0) {
    return res.status(400).json({ error: "usernames is required" });
  }

  const token = process.env.GITHUB_TOKEN;

  const headers: Record<string, string> = {
    "User-Agent": "github-account-checker",
    Accept: "application/vnd.github+json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const results: CheckResult[] = [];

  for (const username of usernames) {
    try {
      const resp = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}`,
        { headers }
      );

      // 处理 403：可能是 rate limit 或 abuse detection
      if (resp.status === 403) {
        let msg = "";
        try {
          const data = await resp.json();
          msg = (data as any)?.message || "";
        } catch {
          // ignore
        }

        const lowerMsg = msg.toLowerCase();
        if (
          lowerMsg.includes("rate limit") ||
          lowerMsg.includes("abuse") ||
          lowerMsg.includes("forbidden")
        ) {
          return res.status(429).json({
            error:
              "GitHub API 返回 403（可能是限流或防滥用机制）。请确认 GITHUB_TOKEN 是否配置正确，或稍后再试。",
          });
        }
      }

      results.push({
        username,
        status: resp.status,
      });

      // 每个请求之间稍微睡一会，减轻限流风险
      await sleep(150);
    } catch (_e) {
      results.push({
        username,
        status: -1,
      });
    }
  }

  // 只把 404（账号不存在/被标记等）和 -1（请求异常）算作“不正常”
  const abnormal = results.filter((r) => r.status === 404 || r.status === -1);

  return res.status(200).json({
    abnormal,
    count: abnormal.length,
  });
}