# Organize Home / SITE-003

此私有仓库保存站点源代码、商品数据、设计资料、测试及历史验收资料。

## 恢复并调整项目

```powershell
git clone https://github.com/samsusan936602-pixel/site-003-home-organization.git
cd site-003-home-organization/nextjs
npm ci
npm run dev
```

修改后执行项目所需检查，提交并推送到 GitHub。生产构建使用 `npm run build`，运行使用 `npm run start`。

GitHub 备份本身不代表已配置自动部署。上线前需确认托管平台与部署流程。若直接修改服务器项目，应把改动同步回 GitHub，避免两处版本不一致。

## 备份范围（2026-10-12，Asia/Shanghai）

- 原有 237 个 Git 跟踪文件，包括源代码、商品数据、设计文件和测试。
- `backup/HANDOVER-S003.md`：此前保存在项目父目录的交接资料，包含历史状态，不能作为当前部署成功的证明。
- `backup/local-evidence-2026-10-12.zip`：此前被忽略的 `nextjs/output` 验收资料、两份构建日志及 Playwright 控制台日志。
- 不保存可重新安装的 `node_modules`、可重新构建的 `.next` 和 TypeScript 缓存。
- 密钥、环境变量和本地部署关联资料不进入仓库。清理后的原本地目录仅保留 `DEPLOYMENT-LOCAL`。

本地发现了 Vercel 项目关联（项目名 `organize-home`），但没有在此次备份中验证线上部署或服务器连接。应用配置域名为 `ramireztrade.com`；不能仅凭此配置推断服务器地址。
