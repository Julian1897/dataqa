import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export interface ParsedData {
  data: any[];
  columns: ColumnInfo[];
  rowCount: number;
  columnCount: number;
  statistics: DataStatistics;
  qualityReport: QualityReport;
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  nullable: boolean;
  uniqueCount: number;
  missingCount: number;
  sampleValues: any[];
}

export interface DataStatistics {
  totalRows: number;
  totalColumns: number;
  dataQualityScore: number;
  columnStats: Record<string, any>;
}

export interface QualityReport {
  issues: QualityIssue[];
  score: number;
  suggestions: string[];
}

export interface QualityIssue {
  type: 'missing_data' | 'duplicate_data' | 'inconsistent_format' | 'outlier';
  column: string;
  count: number;
  severity: 'low' | 'medium' | 'high';
  description: string;
}

export class FileParser {
  static async parseFile(file: File, onProgress?: (progress: number) => void): Promise<ParsedData> {
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    onProgress?.(10);

    let data: any[] = [];
    let columns: string[] = [];

    try {
      if (fileExtension === 'csv') {
        const result = await this.parseCSV(file);
        data = result.data;
        columns = result.meta.fields || [];
      } else if (['xlsx', 'xls'].includes(fileExtension || '')) {
        const result = await this.parseExcel(file);
        data = result.data;
        columns = result.columns;
      } else if (fileExtension === 'json') {
        const result = await this.parseJSON(file);
        data = result.data;
        columns = result.columns;
      } else {
        throw new Error(`不支持的文件格式: ${fileExtension}`);
      }

      onProgress?.(50);

      // 分析列信息
      const columnInfos = this.analyzeColumns(data, columns);
      onProgress?.(70);

      // 计算统计信息
      const statistics = this.calculateStatistics(data, columnInfos);
      onProgress?.(85);

      // 生成质量报告
      const qualityReport = this.generateQualityReport(data, columnInfos);
      onProgress?.(100);

      return {
        data,
        columns: columnInfos,
        rowCount: data.length,
        columnCount: columns.length,
        statistics,
        qualityReport
      };

    } catch (error) {
      throw new Error(`文件解析失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  private static parseCSV(file: File): Promise<Papa.ParseResult<any>> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (results) => resolve(results),
        error: (error) => reject(error)
      });
    });
  }

  private static async parseExcel(file: File): Promise<{ data: any[], columns: string[] }> {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // 转换为JSON格式
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    if (jsonData.length === 0) {
      throw new Error('Excel文件为空');
    }

    const columns = jsonData[0] as string[];
    const data = jsonData.slice(1).map((row: any) => {
      const obj: any = {};
      columns.forEach((col, index) => {
        obj[col] = row[index];
      });
      return obj;
    });

    return { data, columns };
  }

  private static async parseJSON(file: File): Promise<{ data: any[], columns: string[] }> {
    const text = await file.text();
    const jsonData = JSON.parse(text);

    let data: any[] = [];
    if (Array.isArray(jsonData)) {
      data = jsonData;
    } else if (typeof jsonData === 'object') {
      // 尝试找到数组属性
      const arrayKey = Object.keys(jsonData).find(key => Array.isArray(jsonData[key]));
      if (arrayKey) {
        data = jsonData[arrayKey];
      } else {
        throw new Error('JSON文件格式不正确，未找到数组数据');
      }
    }

    if (data.length === 0) {
      throw new Error('JSON文件中没有数据');
    }

    const columns = Object.keys(data[0]);
    return { data, columns };
  }

  private static analyzeColumns(data: any[], columnNames: string[]): ColumnInfo[] {
    if (data.length === 0) return [];

    return columnNames.map(name => {
      const values = data.map(row => row[name]).filter(val => val !== null && val !== undefined && val !== '');
      const totalValues = data.length;
      const missingValues = totalValues - values.length;

      // 推断数据类型
      let type: 'string' | 'number' | 'date' | 'boolean' = 'string';

      if (values.length > 0) {
        // 检查是否为数字
        const numericValues = values.filter(val => !isNaN(Number(val)) && val !== '');
        if (numericValues.length / values.length > 0.8) {
          type = 'number';
        }
        // 检查是否为日期
        else if (values.every(val => !isNaN(Date.parse(val)) && val !== '')) {
          type = 'date';
        }
        // 检查是否为布尔值
        else if (values.every(val => ['true', 'false', '1', '0', 'yes', 'no'].includes(String(val).toLowerCase()))) {
          type = 'boolean';
        }
      }

      return {
        name,
        type,
        nullable: missingValues > 0,
        uniqueCount: new Set(values).size,
        missingCount: missingValues,
        sampleValues: values.slice(0, 5)
      };
    });
  }

  private static calculateStatistics(data: any[], columns: ColumnInfo[]): DataStatistics {
    const columnStats: Record<string, any> = {};

    columns.forEach(col => {
      const values = data.map(row => row[col.name]).filter(val => val !== null && val !== undefined);

      if (col.type === 'number' && values.length > 0) {
        const numericValues = values.map(Number);
        columnStats[col.name] = {
          min: Math.min(...numericValues),
          max: Math.max(...numericValues),
          mean: numericValues.reduce((a, b) => a + b, 0) / numericValues.length,
          median: this.calculateMedian(numericValues),
          stdDev: this.calculateStandardDeviation(numericValues)
        };
      } else if (col.type === 'string' && values.length > 0) {
        const valueCounts = values.reduce((acc, val) => {
          acc[val] = (acc[val] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        columnStats[col.name] = {
          mostCommon: Object.keys(valueCounts).reduce((a, b) => valueCounts[a] > valueCounts[b] ? a : b),
          uniqueRatio: col.uniqueCount / values.length
        };
      }
    });

    // 计算数据质量评分
    const qualityScore = this.calculateDataQualityScore(data, columns);

    return {
      totalRows: data.length,
      totalColumns: columns.length,
      dataQualityScore: qualityScore,
      columnStats
    };
  }

  private static generateQualityReport(data: any[], columns: ColumnInfo[]): QualityReport {
    const issues: QualityIssue[] = [];
    let totalDeduction = 0;

    columns.forEach(col => {
      // 检查缺失数据
      if (col.missingCount > 0) {
        const missingPercentage = (col.missingCount / data.length) * 100;
        let severity: 'low' | 'medium' | 'high';

        if (missingPercentage > 20) {
          severity = 'high';
          totalDeduction += 20;
        } else if (missingPercentage > 10) {
          severity = 'medium';
          totalDeduction += 10;
        } else {
          severity = 'low';
          totalDeduction += 5;
        }

        issues.push({
          type: 'missing_data',
          column: col.name,
          count: col.missingCount,
          severity,
          description: `列 "${col.name}" 有 ${col.missingCount} 个缺失值 (${missingPercentage.toFixed(1)}%)`
        });
      }
    });

    // 检查重复数据
    const uniqueRows = new Set(data.map(row => JSON.stringify(row))).size;
    const duplicateCount = data.length - uniqueRows;
    if (duplicateCount > 0) {
      const duplicatePercentage = (duplicateCount / data.length) * 100;
      totalDeduction += Math.min(duplicatePercentage, 15);

      issues.push({
        type: 'duplicate_data',
        column: '全表',
        count: duplicateCount,
        severity: duplicatePercentage > 10 ? 'high' : 'medium',
        description: `发现 ${duplicateCount} 行重复数据 (${duplicatePercentage.toFixed(1)}%)`
      });
    }

    const score = Math.max(0, 100 - totalDeduction);
    const suggestions = this.generateSuggestions(issues);

    return {
      issues,
      score,
      suggestions
    };
  }

  private static calculateMedian(values: number[]): number {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  }

  private static calculateStandardDeviation(values: number[]): number {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
    const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
    return Math.sqrt(avgSquaredDiff);
  }

  private static calculateDataQualityScore(data: any[], columns: ColumnInfo[]): number {
    let score = 100;

    // 基于缺失值扣分
    const totalMissing = columns.reduce((sum, col) => sum + col.missingCount, 0);
    const totalValues = data.length * columns.length;
    const missingPercentage = (totalMissing / totalValues) * 100;
    score -= missingPercentage * 0.5;

    // 基于唯一值比例扣分
    const avgUniqueRatio = columns.reduce((sum, col) => sum + (col.uniqueCount / data.length), 0) / columns.length;
    if (avgUniqueRatio < 0.1) {
      score -= 20; // 可能存在重复数据
    }

    return Math.max(0, Math.min(100, score));
  }

  private static generateSuggestions(issues: QualityIssue[]): string[] {
    const suggestions: string[] = [];

    const missingDataIssues = issues.filter(i => i.type === 'missing_data');
    if (missingDataIssues.length > 0) {
      suggestions.push('建议：处理缺失数据，可以使用填充值或删除包含缺失值的行');
    }

    const duplicateIssues = issues.filter(i => i.type === 'duplicate_data');
    if (duplicateIssues.length > 0) {
      suggestions.push('建议：删除重复数据，确保数据准确性');
    }

    if (issues.some(i => i.severity === 'high')) {
      suggestions.push('建议：优先处理高严重性的数据质量问题');
    }

    return suggestions;
  }
}