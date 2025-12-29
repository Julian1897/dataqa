import { NextRequest, NextResponse } from 'next/server';
import { RedisService } from '@/lib/redis';
import { v4 as uuidv4 } from 'uuid';
import { rateLimit } from '@/lib/rate-limit';

export interface DatasetMetadata {
  id: string;
  name: string;
  filePath: string;
  fileSize: number;
  rowCount: number;
  columnCount: number;
  dataSchema: any;
  dataSummary?: any;
  qualityScore?: number;
  dataSample?: any[]; // 存储数据样本（前1000行）
  createdAt: number;
  updatedAt: number;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const { success } = await rateLimit.upload.limit(request.ip || 'anonymous');
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      datasetName,
      filePath,
      fileSize,
      rowCount,
      columnCount,
      dataSchema,
      dataSummary,
      qualityScore,
      dataSample // 新增：接收数据样本
    } = body;

    // 验证必填字段
    if (!datasetName || !filePath || !dataSchema) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // 生成唯一的数据集ID
    const datasetId = uuidv4();
    const now = Date.now();

    const dataset: DatasetMetadata = {
      id: datasetId,
      name: datasetName,
      filePath,
      fileSize: fileSize || 0,
      rowCount: rowCount || 0,
      columnCount: columnCount || 0,
      dataSchema,
      dataSummary,
      qualityScore,
      dataSample: dataSample || [], // 存储数据样本
      createdAt: now,
      updatedAt: now,
    };

    // 存储到Redis
    const datasetKey = `dataset:${datasetId}`;
    const globalDatasetKey = `global:datasets`;

    // 使用pipeline确保原子性
    const pipeline = RedisService.createPipeline();
    pipeline.set(datasetKey, JSON.stringify(dataset));
    pipeline.rpush(globalDatasetKey, datasetId);
    pipeline.expire(datasetKey, 30 * 24 * 60 * 60); // 30天过期

    await pipeline.exec();

    return NextResponse.json({
      success: true,
      datasetId,
      message: 'Dataset metadata saved successfully'
    });

  } catch (error) {
    console.error('Metadata API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const datasetId = searchParams.get('id');

    if (datasetId) {
      // 获取特定数据集
      const datasetKey = `dataset:${datasetId}`;
      const dataset = await RedisService.getObject(datasetKey);

      if (!dataset) {
        return NextResponse.json(
          { error: 'Dataset not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        dataset,
      });
    } else {
      // 获取所有数据集
      const globalDatasetKey = `global:datasets`;
      const datasetIds = await RedisService.lrange(globalDatasetKey, 0, -1);

      if (!datasetIds.length) {
        return NextResponse.json({
          success: true,
          datasets: [],
        });
      }

      // 批量获取数据集信息
      const datasetKeys = datasetIds.map(id => `dataset:${id}`);
      const datasets = await Promise.all(
        datasetKeys.map(key => RedisService.getObject(key))
      );

      // 过滤有效数据集并按创建时间排序
      const validDatasets = datasets
        .filter(dataset => dataset)
        .sort((a, b) => b.createdAt - a.createdAt);

      return NextResponse.json({
        success: true,
        datasets: validDatasets,
      });
    }

  } catch (error) {
    console.error('Get datasets error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}