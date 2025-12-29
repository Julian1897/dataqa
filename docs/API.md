# API 文档

## 认证

所有API都需要用户认证。使用JWT token在请求头中：

```
Authorization: Bearer <your-jwt-token>
```

## 数据管理 API

### POST /api/data/metadata

保存文件元数据到数据库。

**请求体**:
```json
{
  "datasetName": "销售数据2025",
  "filePath": "uploads/abc123.csv",
  "fileSize": 1048576,
  "rowCount": 1000,
  "columnCount": 5,
  "dataSchema": {
    "table_name": "user_data_abc123",
    "columns": [
      {
        "name": "date",
        "type": "date",
        "nullable": false
      }
    ]
  },
  "dataSummary": {
    "basic_stats": {
      "total_rows": 1000,
      "total_columns": 5
    }
  },
  "qualityScore": 92.5
}
```

**响应**:
```json
{
  "success": true,
  "datasetId": "uuid-123-456",
  "message": "Dataset metadata saved successfully"
}
```

## 聊天分析 API

### POST /api/chat/ask

执行AI数据查询分析。

**请求体**:
```json
{
  "sessionId": "uuid-session-123",
  "query": "显示销售额最高的5个产品",
  "context": {
    "previousQueries": ["各地区的销售情况"],
    "currentFilters": {}
  }
}
```

**响应**:
```json
{
  "success": true,
  "result": {
    "data": [
      {"product": "产品A", "sales": 15000},
      {"product": "产品B", "sales": 12000}
    ],
    "sql": "SELECT product, sales FROM user_data ORDER BY sales DESC LIMIT 5",
    "insights": [
      "产品A销售额最高，达到15000元",
      "前5个产品占总销售额的60%"
    ],
    "chartConfig": {
      "type": "bar",
      "title": "产品销售额排行"
    },
    "processingTime": 1500,
    "tokenUsage": 256
  }
}
```

## 错误处理

所有API都遵循统一的错误响应格式：

```json
{
  "success": false,
  "error": "错误描述",
  "code": "ERROR_CODE"
}
```

### 常见错误码

- `UNAUTHORIZED` - 未授权访问
- `INVALID_REQUEST` - 请求参数错误
- `INTERNAL_ERROR` - 服务器内部错误
- `RATE_LIMIT_EXCEEDED` - 请求频率超限

## 限制说明

- 文件上传大小限制：50MB
- API请求频率限制：每分钟60次
- SQL查询结果限制：最多1000行
- Token使用限制：每月10万tokens