# FundScope 🌐

一切以数据说话 / Let the Data Speak

基金数据分析与 AI 智能研报平台。

## 功能

- 📊 中美股市指数实时行情与走势对比
- 🔍 板块选择与关联基金浏览
- 🤖 AI 驱动的板块分析报告（估值/情绪/政策/机构观点/投资建议）
- 📈 基金详情（净值走势、核心指标、持仓分析）
- 🌓 亮色/暗色双模式

## 技术栈

Next.js · TypeScript · Tailwind CSS · shadcn/ui · Recharts · Vercel AI SDK

## 快速开始

```bash
npm install
cp .env.local.example .env.local  # 编辑填入 API Keys
npm run dev
```

## 环境变量

| 变量 | 说明 |
|------|------|
| `OPENAI_API_KEY` | OpenAI API Key (GPT-4o) |
| `ANTHROPIC_API_KEY` | Anthropic API Key (Claude) |
| `ALPHA_VANTAGE_API_KEY` | Alpha Vantage API Key |
| `NEWS_API_KEY` | NewsAPI Key |

## 免责声明

本站所有分析仅供参考，不构成任何投资建议。投资有风险，入市需谨慎。
