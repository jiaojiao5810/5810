# GitHub Account Checker（防限流版本）

一个简单的 Next.js 小工具，用来批量检测 GitHub 用户名是否正常。

- 只把 **HTTP 404（账号不存在/被标记等）和 -1（请求异常）** 当作不正常账号
- 对于 GitHub API 限流 / 防滥用导致的 403，会直接返回错误提示，而不是把账号算进异常列表
- 每个请求之间有一个小延迟，减轻被限流的风险

## 使用方法

1. 安装依赖：

```bash
npm install
# 或
pnpm install
# 或
yarn
```

2. 建议：在本地或 Vercel 中设置环境变量 `GITHUB_TOKEN`，使用你的任意一个 GitHub 个人访问令牌（PAT），可以大幅提高速率限制。

3. 本地开发：

```bash
npm run dev
```

打开浏览器访问 http://localhost:3000

4. 部署到 Vercel

- 将整个项目推送到 GitHub
- 在 Vercel 中 `New Project` -> 选择该仓库 -> 部署
- 在 Vercel 项目 Settings -> Environment Variables 中设置 `GITHUB_TOKEN`（推荐）

部署完成后，访问 Vercel 提供的 URL 即可使用。