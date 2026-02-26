# 贪吃蛇 · 联网排行榜互通

本服务同时提供**游戏页面**和**全服排行榜 API**，所有人访问同一地址即可玩游戏并共用一份排行榜（联网互通）。

---

## 无需本地运行：部署到云端，发链接给大家即可联网

**不用在自己电脑上开服务**，把项目部署到云端后，把链接发给别人，大家打开就能玩，排行榜自动互通。

### 方式一：Render（推荐，免费）

1. 打开 [https://render.com](https://render.com)，注册/登录。
2. 点击 **New → Web Service**。
3. 连接你的 Git 仓库（或先把这个 `snake` 文件夹推送到 GitHub/GitLab）。
4. 若仓库根目录不是 `snake`，在 **Root Directory** 里填 `snake`（或你放游戏的目录名）。
5. **Build Command** 填：`cd server && npm install`  
   **Start Command** 填：`node server/server.js`  
   （若仓库里已有根目录的 `render.yaml`，Render 会按里面配置自动填好。）
6. 选 **Free** 计划，点 **Create Web Service**。
7. 等部署完成，会得到一个公网地址，例如：`https://snake-game-xxxx.onrender.com`。
8. **把这个链接发给所有人**，大家点开即可玩游戏，排行榜全服互通，无需连接你本地。

### 方式二：Railway / Fly.io 等

把 `snake` 目录部署到任意支持 Node.js 的云服务，启动命令为 `node server/server.js`，工作目录需能访问到 `server` 和 `index.html`。部署后把服务提供的公网 URL 发给大家即可。

---

## 本地运行（可选）

```bash
cd server
npm install
npm start
```

浏览器打开 **http://localhost:3000** 即可玩游戏，排行榜与本地服务互通。

## 联网互通说明

- 游戏和排行榜共用一个地址：打开链接即玩游戏，**无需再连你电脑**。
- 部署到云端后，所有人访问同一链接，看到的都是**同一份全服排行榜**。
- 若直接双击本地 `index.html`（file://），则无法连上服务器，排行榜仅为本机。

## API

- **GET /api/leaderboard** — 获取全服排行榜（按分数从高到低，同名只保留最高分）
- **POST /api/leaderboard** — 提交分数  
  - Body: `{ "name": "玩家名", "score": 100 }`  
  - 同名会更新为更高分

## 数据库

- 文件：`leaderboard.db`（在 `server` 目录下自动创建）
- 表：`leaderboard (id, name, score, updated_at)`
