import { useState } from "react";

type ResultItem = {
  username: string;
  status: number;
};

export default function Home() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    setError(null);
    setResult([]);
    setLoading(true);

    const usernames = input
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    if (usernames.length === 0) {
      setError("请输入至少一个 GitHub 用户名");
      setLoading(false);
      return;
    }

    try {
      const resp = await fetch("/api/check-users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ usernames }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setError(data.error || `请求失败（HTTP ${resp.status}）`);
      } else {
        setResult(data.abnormal || []);
      }
    } catch (e: any) {
      setError(e.message || "网络错误");
    } finally {
      setLoading(false);
    }
  };

  const copyAbnormal = () => {
    if (!result.length) return;
    const text = result.map((r) => r.username).join("\n");
    navigator.clipboard.writeText(text).catch(() => {});
  };

  return (
    <main
      style={{
        maxWidth: 800,
        margin: "40px auto",
        padding: 20,
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <h1>GitHub 账号批量检测</h1>
      <p style={{ color: "#555", marginBottom: 10 }}>
        在下面输入一批 GitHub 用户名（每行一个），点击“开始检测”。<br />
        这里只把 <strong>HTTP 404（不存在/被标记）和 -1（请求异常）</strong> 当作不正常账号。
      </p>

      <textarea
        style={{
          width: "100%",
          height: 220,
          marginTop: 10,
          padding: 10,
          borderRadius: 6,
          border: "1px solid #ccc",
          fontFamily: "monospace",
          fontSize: 14,
          boxSizing: "border-box",
        }}
        placeholder={`例如：\nuser1\nuser2\nuser3`}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        <button
          onClick={handleCheck}
          disabled={loading}
          style={{
            padding: "8px 16px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            background: loading ? "#999" : "#0070f3",
            color: "#fff",
            fontWeight: 500,
          }}
        >
          {loading ? "检测中..." : "开始检测"}
        </button>

        <button
          onClick={copyAbnormal}
          disabled={!result.length}
          style={{
            padding: "8px 16px",
            borderRadius: 6,
            border: "1px solid #ccc",
            cursor: result.length ? "pointer" : "not-allowed",
            background: "#fff",
          }}
        >
          复制不正常账号
        </button>
      </div>

      {error && (
        <div
          style={{
            color: "red",
            marginTop: 10,
            whiteSpace: "pre-line",
          }}
        >
          错误：{error}
          <div style={{ fontSize: 12, marginTop: 4 }}>
            如果频繁出现限流提示，请在 Vercel 项目中配置 <code>GITHUB_TOKEN</code> 环境变量，
            或减少一次检测的账号数量。
          </div>
        </div>
      )}

      {result.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h2>不正常的用户名（共 {result.length} 个）</h2>
          <p style={{ fontSize: 13, color: "#666" }}>
            这里只包含：HTTP 404（账号不存在/被标记等）和 -1（请求异常）。限流 403 不会统计在这里。
          </p>
          <ul>
            {result.map((item) => (
              <li key={item.username}>
                <code>{item.username}</code>（HTTP 状态：{item.status}）
              </li>
            ))}
          </ul>
        </div>
      )}

      {!loading && !error && result.length === 0 && (
        <div style={{ marginTop: 20, color: "#666" }}>
          检测结果会显示在这里。
        </div>
      )}
    </main>
  );
}