// Web Worker for file parsing
// This runs in a separate thread to avoid blocking the UI

import { parse } from 'papaparse';

self.onmessage = async (e) => {
  const { file, parseType } = e.data;

  try {
    let result: any;

    if (parseType === 'csv') {
      result = await parseCSV(file);
    } else if (parseType === 'excel') {
      result = await parseExcel(file);
    } else {
      throw new Error('Unsupported file type');
    }

    // 计算统计信息
    const statistics = calculateStatistics(result.data);

    // 数据质量检测
    const qualityReport = detectQualityIssues(result.data);

    self.postMessage({
      success: true,
      data: result.data.slice(0, 10), // 只返回前10行预览
      columns: result.columns || result.fields,
      statistics,
      qualityReport,
      rowCount: result.data.length
    });

  } catch (error) {
    self.postMessage({
      success: false,
      error: error.message
    });
  }
};

async function parseCSV(file: File): Promise<any> {
  return new Promise((resolve, reject) => {
    parse(file, {
      complete: (results) => resolve(results),
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      error: reject
    });
  });
}

async function parseExcel(file: File): Promise<any> {
  // Note: This would require xlsx library to be loaded
  // For now, return a placeholder
  const buffer = await file.arrayBuffer();
  // In a real implementation, you would use SheetJS here
  throw new Error('Excel parsing not implemented in this demo');
}

function calculateStatistics(data: any[]): any {
  if (data.length === 0) return null;

  const columns = Object.keys(data[0]);
  const statistics: any = {};

  columns.forEach(col => {
    const values = data.map(row => row[col]).filter(v => v !== null && v !== undefined);

    if (values.length > 0) {
      const isNumeric = values.every(v => !isNaN(Number(v)));

      if (isNumeric) {
        const nums = values.map(Number);
        statistics[col] = {
          type: 'numeric',
          count: values.length,
          nullCount: data.length - values.length,
          min: Math.min(...nums),
          max: Math.max(...nums),
          avg: nums.reduce((a, b) => a + b, 0) / nums.length,
          uniqueValues: [...new Set(nums)].length
        };
      } else {
        statistics[col] = {
          type: 'text',
          count: values.length,
          nullCount: data.length - values.length,
          uniqueValues: [...new Set(values)].length,
          sampleValues: [...new Set(values)].slice(0, 5)
        };
      }
    }
  });

  return statistics;
}

function detectQualityIssues(data: any[]): any[] {
  const issues = [];

  if (data.length === 0) {
    issues.push({
      type: 'error',
      message: '文件为空或格式不正确'
    });
    return issues;
  }

  // 检查空值
  const columns = Object.keys(data[0]);
  columns.forEach(col => {
    const nullCount = data.filter(row => row[col] === null || row[col] === undefined).length;
    const nullPercentage = (nullCount / data.length) * 100;

    if (nullPercentage > 50) {
      issues.push({
        type: 'warning',
        column: col,
        message: `列"${col}"有${nullPercentage.toFixed(1)}%的空值`
      });
    }
  });

  return issues;
}