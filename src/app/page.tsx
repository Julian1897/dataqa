'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { FileUploadZone } from '@/components/features/data-upload/file-upload-zone';
import { SessionCard } from '@/components/features/history/session-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Session } from '@/types/session';
import {
  Upload,
  MessageSquare,
  BarChart3,
  FileText,
  ArrowRight,
  Sparkles,
  Loader2
} from 'lucide-react';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('upload');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const router = useRouter();

  // 加载会话列表
  useEffect(() => {
    if (activeTab === 'history') {
      loadSessions();
    }
  }, [activeTab]);

  const loadSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const response = await fetch('/api/session/list');
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
      }
    } catch (error) {
      console.error('加载会话列表失败:', error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/session/${sessionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSessions(prev => prev.filter(s => s.id !== sessionId));
      } else {
        alert('删除失败');
      }
    } catch (error) {
      console.error('删除会话失败:', error);
      alert('删除失败');
    }
  };

  const handleDataParsed = async (data: any, file: File) => {
    try {
      console.log('📤 开始上传原始文件...');

      // 🔥 步骤1：上传原始文件到服务器
      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await fetch('/api/data/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        const uploadError = await uploadResponse.json();
        throw new Error(uploadError.error || '文件上传失败');
      }

      const uploadResult = await uploadResponse.json();
      console.log('✅ 原始文件上传成功:', uploadResult.filePath);

      // 🔥 步骤2：创建会话（包含文件路径）
      const response = await fetch('/api/session/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          dataSchema: {
            table_name: `table_${Date.now()}`,
            columns: data.columns,
            rowCount: data.rowCount,
            fileSize: file.size,
            encoding: 'utf-8',
            dataSample: data.data.slice(0, 10000), // 🔥 保留数据样本用于预览
            filePath: uploadResult.filePath, // 🔥 新增：保存原始文件路径
            useFullData: true, // 🔥 新增：标记使用全部数据
          },
          rowCount: data.rowCount,
          columnCount: data.columnCount,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.details || errorData.error || '创建会话失败';
        throw new Error(errorMessage);
      }

      const result = await response.json();

      console.log('✅ 会话创建成功，将使用全部数据进行分析');
      // 跳转到对话页面
      router.push(`/chat/${result.session.id}`);
    } catch (error) {
      console.error('创建会话失败:', error);

      // 🔥 提供更详细的错误信息
      let errorMessage = '创建会话失败，请稍后重试';

      if (error instanceof Error) {
        if (error.message.includes('Redis')) {
          errorMessage = 'Redis 服务不可用，请确保 Redis 已启动。\n\n' +
                        '启动方法：\n' +
                        '- Windows: 在服务管理器启动 Redis，或运行 redis-server\n' +
                        '- macOS: brew services start redis\n' +
                        '- Linux: sudo systemctl start redis';
        } else {
          errorMessage = error.message;
        }
      }

      handleError(errorMessage);
    }
  };

  const handleError = (error: string) => {
    console.error('错误:', error);
    alert(error);
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 overflow-auto">
        {/* Enhanced Header */}
        <div className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-10 shadow-sm">
          <div className="px-12 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  {activeTab === 'upload' && '上传数据'}
                  {activeTab === 'history' && '历史记录'}
                  {activeTab === 'settings' && '设置'}
                </h1>
                <p className="text-gray-600">
                  {activeTab === 'upload' && '上传您的数据文件，开启智能分析之旅'}
                  {activeTab === 'history' && '查看所有会话历史记录'}
                  {activeTab === 'settings' && '配置系统参数和偏好设置'}
                </p>
              </div>
              <Sparkles className="h-12 w-12 text-blue-500 opacity-50" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-12 py-10">
          <div className="max-w-5xl mx-auto">
            {/* Upload Tab */}
            {activeTab === 'upload' && (
              <div className="space-y-8">
                <FileUploadZone
                  onDataParsed={handleDataParsed}
                  onError={handleError}
                />

                {/* Feature Cards */}
                <div className="grid grid-cols-3 gap-6 pt-4">
                  <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow border border-gray-100">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center mb-4">
                      <Upload className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-sm font-bold text-gray-900 mb-1">
                      支持格式
                    </div>
                    <div className="text-sm text-gray-600">
                      CSV, XLSX, JSON
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow border border-gray-100">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mb-4">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-sm font-bold text-gray-900 mb-1">
                      最大文件
                    </div>
                    <div className="text-sm text-gray-600">
                      50 MB
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow border border-gray-100">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mb-4">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-sm font-bold text-gray-900 mb-1">
                      处理时间
                    </div>
                    <div className="text-sm text-gray-600">
                      通常 &lt; 10 秒
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <div>
                {isLoadingSessions ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="pt-20 pb-24 text-center">
                    <div className="bg-white rounded-3xl p-12 shadow-xl border border-gray-100 max-w-2xl mx-auto">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <FileText className="h-10 w-10 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-3">
                        暂无历史记录
                      </h2>
                      <p className="text-gray-600 mb-8 text-lg">
                        上传数据后开始创建会话记录
                      </p>
                      <Button
                        onClick={() => setActiveTab('upload')}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-6 text-base font-semibold shadow-lg"
                      >
                        <ArrowRight className="w-5 h-5 mr-2" />
                        上传数据
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sessions.map((session) => (
                      <SessionCard
                        key={session.id}
                        session={session}
                        onDelete={handleDeleteSession}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <Card className="border-gray-100 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6">
                    <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-6 h-6" />
                      系统信息
                    </CardTitle>
                  </div>
                  <CardContent className="p-8">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center py-4 border-b border-gray-100">
                        <span className="text-base text-gray-600 font-medium">版本</span>
                        <span className="text-base font-bold text-gray-900 bg-blue-50 px-4 py-2 rounded-lg">v1.0.0</span>
                      </div>
                      <div className="flex justify-between items-center py-4 border-b border-gray-100">
                        <span className="text-base text-gray-600 font-medium">AI 模型</span>
                        <span className="text-base font-bold text-gray-900 bg-purple-50 px-4 py-2 rounded-lg">DeepSeek</span>
                      </div>
                      <div className="flex justify-between items-center py-4">
                        <span className="text-base text-gray-600 font-medium">状态</span>
                        <span className="text-base font-bold text-green-600 bg-green-50 px-4 py-2 rounded-lg flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                          正常运行
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
