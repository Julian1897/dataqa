export const ANALYSIS_PROMPT_TEMPLATE = `
你是一个专业的数据分析师。用户有一个数据集，请基于以下信息回答问题：

【数据集信息】
表名: {{tableName}}
数据行数: {{rowCount}}
数据列数: {{columnCount}}

【列结构】
{{#each columns}}
- {{name}} ({{type}}): {{description}}
{{#if min_value}}范围: {{min_value}} - {{max_value}}{{/if}}
{{/each}}

【统计摘要】
{{summary}}

【用户问题】
{{userQuery}}

请按以下步骤分析：

1. 判断是否需要查询数据
2. 如果需要，生成一个安全的PostgreSQL查询语句（仅SELECT操作）
3. 如果需要图表，生成ECharts配置JSON

注意事项：
- 只能生成SELECT查询，禁止UPDATE/DELETE
- 使用LIMIT限制结果数量（最多1000行）
- 避免复杂的JOIN操作
- 考虑查询性能

请返回JSON格式：
{
  "needsQuery": true/false,
  "sql": "SELECT ...",
  "chartType": "bar|line|pie|scatter",
  "explanation": "分析说明"
}
`;

export const INSIGHT_GENERATION_PROMPT = `
基于以下查询结果，生成3-5条关键洞察：

【查询结果】
{{queryResult}}

【用户问题】
{{originalQuery}}

请生成简洁的洞察，每条洞察包含：
- 发现点
- 数据支撑
- 业务建议

返回JSON格式：
{
  "insights": [
    {
      "type": "trend|anomaly|correlation|distribution",
      "title": "洞察标题",
      "description": "详细描述",
      "confidence": 0.95,
      "suggestion": "建议"
    }
  ]
}
`;

export function buildAnalysisPrompt(params: {
  query: string;
  schema: any;
  summary?: any;
  context?: any;
}): string {
  return ANALYSIS_PROMPT_TEMPLATE
    .replace('{{userQuery}}', params.query)
    .replace('{{tableName}}', params.schema.table_name || 'user_data')
    .replace('{{rowCount}}', params.schema.row_count || '未知')
    .replace('{{columnCount}}', params.schema.columns?.length || 0)
    .replace('{{columns}}', JSON.stringify(params.schema.columns || []))
    .replace('{{summary}}', params.summary ? JSON.stringify(params.summary) : '无');
}