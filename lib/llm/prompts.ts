import type { AnalyzeContext } from '@/types';

export function buildAnalyzePrompt(ctx: AnalyzeContext, language: 'zh' | 'en'): string {
  const isZh = language === 'zh';

  const header = isZh
    ? `你是一位资深金融分析师。请对「${ctx.sector.name}」板块进行全面分析。
当前板块涨跌: ${ctx.sector.changePercent > 0 ? '+' : ''}${ctx.sector.changePercent}%

相关基金:
${ctx.sector.funds.map((f) => `- ${f.name}: ${f.changePercent > 0 ? '+' : ''}${f.changePercent}%`).join('\n')}

近期资讯:
${ctx.news.map((n) => `- [${n.source}] ${n.title}`).join('\n')}

大盘环境:
${ctx.marketIndices.map((m) => `- ${m.name}: ${m.changePercent > 0 ? '+' : ''}${m.changePercent}%`).join('\n')}`

    : `You are a senior financial analyst. Provide a comprehensive analysis of the "${ctx.sector.name}" sector.
Current sector change: ${ctx.sector.changePercent > 0 ? '+' : ''}${ctx.sector.changePercent}%

Related funds:
${ctx.sector.funds.map((f) => `- ${f.name}: ${f.changePercent > 0 ? '+' : ''}${f.changePercent}%`).join('\n')}

Recent news:
${ctx.news.map((n) => `- [${n.source}] ${n.title}`).join('\n')}

Market environment:
${ctx.marketIndices.map((m) => `- ${m.name}: ${m.changePercent > 0 ? '+' : ''}${m.changePercent}%`).join('\n')}`;

  const sections = isZh
    ? `
请按以下结构输出分析报告（使用 Markdown）：

## 📊 估值分析
- 当前 PE/PB 水平及历史分位
- 估值是否合理，是否存在泡沫或低估

## 🌡️ 市场情绪
- 资金流向分析
- 市场情绪指标（恐惧/贪婪）
- 交易量分析

## 📰 政策与宏观环境
- 相关政策影响
- 国际局势对板块的影响
- 宏观经济因素

## 🏦 机构观点汇总
- 列举主要证券公司对该板块的评级和预测
- 多空观点对比

## 💡 总结与投资建议
- 综合判断
- 具体的投资建议
- ⚠️ 风险提示（至少列出 3 个风险点）
`
    : `
Structure your analysis as follows (use Markdown):

## 📊 Valuation Analysis
- Current PE/PB levels and historical percentile
- Whether valuation is reasonable

## 🌡️ Market Sentiment
- Capital flow analysis
- Fear/Greed indicators
- Volume analysis

## 📰 Policy & Macro Environment
- Relevant policy impacts
- International situation effects
- Macroeconomic factors

## 🏦 Institutional Views
- Major securities firms' ratings and predictions
- Bull vs bear comparison

## 💡 Summary & Investment Advice
- Overall assessment
- Specific investment recommendations
- ⚠️ Risk warnings (at least 3 risk points)
`;

  return header + sections;
}
