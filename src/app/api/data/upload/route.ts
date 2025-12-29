/**
 * 文件上传API - 保存原始数据文件到服务器
 * POST /api/data/upload
 */

import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: '没有上传文件' },
        { status: 400 }
      );
    }

    // 验证文件类型
    const allowedTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/json',
    ];

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx', 'xls', 'json'].includes(fileExtension || '')) {
      return NextResponse.json(
        { error: '不支持的文件格式，仅支持 CSV、Excel 和 JSON' },
        { status: 400 }
      );
    }

    // 验证文件大小（50MB限制）
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: '文件大小不能超过50MB' },
        { status: 400 }
      );
    }

    // 创建上传目录
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // 生成唯一的文件名
    const fileId = uuidv4();
    const fileName = `${fileId}_${file.name}`;
    const filePath = path.join(uploadDir, fileName);

    // 保存文件到磁盘
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    console.log('✅ 文件上传成功:', {
      fileName,
      filePath,
      fileSize: file.size,
      fileType: file.type
    });

    return NextResponse.json({
      success: true,
      fileId,
      fileName,
      filePath: `uploads/${fileName}`, // 相对路径
      originalFileName: file.name,
      fileSize: file.size,
      fileType: file.type
    });

  } catch (error) {
    console.error('❌ 文件上传失败:', error);
    return NextResponse.json(
      {
        error: '文件上传失败',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}
