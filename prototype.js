import React, { useState } from 'react';
import {
  LayoutDashboard,
  MessageSquareText,
  FileText,
  Settings,
  UploadCloud,
  Database,
  Send,
  MoreHorizontal,
  BarChart3,
  PieChart,
  Download,
  Share2,
  CheckCircle2,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

// ==========================================
// Mock Data & Shared Components (模拟数据与组件)
// ==========================================

// 模拟上传后的数据预览
const mockDataPreview = {
  fileName: "2025年Q4销售数据.csv",
  rowCount: 12580,
  columns: ["日期", "地区", "产品类别", "销售额", "利润率"],
  qualityScore: 92,
  issues: [{ type: "warning", text: "在“利润率”列中检测到 5 个缺失值" }]
};

// 模拟对话记录
const mockChatHistory = [
  { id: 1, role: 'user', content: '帮我分析一下各地区的销售情况，我想看看哪里表现最好。' },
  {
    id: 2,
    role: 'ai',
    content: '好的，已为您分析各地区的销售总额。',
    isLoading: false,
    hasChart: true,
    chartType: 'bar',
    insights: [
      '华东地区销售额遥遥领先，占比达到 45%。',
      '西北地区本季度增长最快，环比增长 120%。',
      '建议重点关注华南地区的库存积压问题。'
    ]
  },
  { id: 3, role: 'user', content: '把华东地区各产品类别的占比也给我看看。' }
];

// 基础按钮组件 (模拟 shadcn/ui 风格)
const Button = ({ children, variant = 'default', className = '', ...props }) => {
  const baseStyle = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2";
  const variants = {
    default: "bg-slate-900 text-white hover:bg-slate-900/90 shadow",
    outline: "border border-gray-200 bg-white hover:bg-gray-100 hover:text-slate-900",
    ghost: "hover:bg-gray-100 hover:text-slate-900",
    secondary: "bg-gray-100 text-slate-900 hover:bg-gray-100/80"
  };
  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// 卡片组件 (模拟 shadcn/ui 风格)
const Card = ({ children, className = '' }) => (
  <div className={`rounded-lg border border-gray-200 bg-white text-slate-950 shadow-sm ${className}`}>
    {children}
  </div>
);

// 图表占位符 (PRD 2.3 智能可视化)
const ChartPlaceholder = ({ type }) => (
  <div className="w-full h-64 bg-gray-50 rounded border border-gray-100 flex flex-col items-center justify-center text-gray-400 relative overflow-hidden group">
    {type === 'bar' ? <BarChart3 size={48} className="mb-2 opacity-50" /> : <PieChart size={48} className="mb-2 opacity-50" />}
    <span className="text-sm font-medium">AI 生成的{type === 'bar' ? '柱状图' : '饼图'}预览</span>
    <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/5 flex items-end justify-end p-4 opacity-0 group-hover:opacity-100">
       <Button variant="outline" className="h-8 px-2 bg-white/80 backdrop-blur">
         <Download size={14} className="mr-2"/> 导出图表
       </Button>
    </div>
  </div>
);

// AI 洞察卡片 (PRD 2.4 数据洞察)
const InsightCard = ({ insights }) => (
  <div className="mt-4 bg-blue-50/50 border border-blue-100 rounded-md p-4">
    <div className="flex items-center mb-3 text-blue-700 font-medium">
      <Sparkles size={16} className="mr-2 fill-blue-200" />
      关键洞察发现
    </div>
    <ul className="space-y-2">
      {insights.map((insight, idx) => (
        <li key={idx} className="flex items-start text-sm text-slate-700">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 mr-2 flex-shrink-0"></span>
          {insight}
        </li>
      ))}
    </ul>
  </div>
);


// ==========================================
// Main Layout Components (主要布局组件)
// ==========================================

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'data', icon: Database, label: '数据管理' },
    { id: 'chat', icon: MessageSquareText, label: '智能分析' },
    { id: 'report', icon: FileText, label: '报告中心' },
  ];

  return (
    <div className="w-64 border-r border-gray-200 bg-white h-screen flex flex-col">
      <div className="h-14 flex items-center px-6 border-b border-gray-200 font-semibold text-lg text-slate-800">
        <LayoutDashboard className="mr-2 h-5 w-5 text-blue-600" />
        DataAgent.ai
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === item.id
                ? 'bg-gray-100 text-slate-900'
                : 'text-slate-600 hover:bg-gray-50 hover:text-slate-900'
            }`}
          >
            <item.icon className={`mr-3 h-5 w-5 ${activeTab === item.id ? 'text-blue-600' : 'text-slate-400'}`} />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-gray-200">
         <button className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-md text-slate-600 hover:bg-gray-50 hover:text-slate-900">
            <Settings className="mr-3 h-5 w-5 text-slate-400" />
            设置
          </button>
      </div>
    </div>
  );
};


// ==========================================
// View: Data Management (数据管理视图 - PRD 2.1 & 2.5)
// ==========================================
const DataManagementView = ({ onStartAnalysis }) => {
  const [uploadState, setUploadState] = useState('idle'); // idle, uploading, done

  const handleUploadSim = () => {
    setUploadState('uploading');
    setTimeout(() => setUploadState('done'), 2000);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">数据接入</h1>
        <p className="text-slate-500 mt-1">上传您的业务数据（CSV, Excel），系统将自动解析并检测质量。</p>
      </div>

      {uploadState !== 'done' ? (
        <Card className="p-12 border-2 border-dashed border-gray-300 bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer flex flex-col items-center justify-center text-center">
          <div className="p-4 bg-white rounded-full shadow-sm mb-4">
            <UploadCloud className={`h-10 w-10 ${uploadState === 'uploading' ? 'text-blue-500 animate-bounce' : 'text-gray-400'}`} />
          </div>
          <h3 className="text-sm font-medium text-slate-900">点击或拖拽文件至此上传</h3>
          <p className="text-xs text-slate-500 mt-1">支持 CSV, Excel (.xlsx/.xls) 格式，最大 50MB</p>
          {uploadState === 'idle' && (
            <Button className="mt-6" onClick={handleUploadSim}>选择文件</Button>
          )}
          {uploadState === 'uploading' && (
            <div className="mt-6 w-64">
               <div className="text-sm text-slate-600 mb-2 flex justify-between"><span>正在解析...</span><span>45%</span></div>
               <div className="h-2 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-[45%] transition-all duration-500"></div></div>
            </div>
          )}
        </Card>
      ) : (
        /* Upload Done - Preview & Quality (PRD 2.5) */
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="p-6">
            <div className="flex items-start justify-between ">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FileText className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-base font-medium text-slate-900">{mockDataPreview.fileName}</h3>
                  <p className="text-sm text-slate-500 mt-1 flex items-center">
                    <span className="flex items-center mr-4"><Database size={14} className="mr-1"/> {mockDataPreview.rowCount.toLocaleString()} 行数据</span>
                    <span className="flex items-center">5 个字段 ({mockDataPreview.columns.join(', ')})</span>
                  </p>
                </div>
              </div>
               <div className="text-right">
                  <div className="text-sm text-slate-500 mb-1">数据质量得分</div>
                  <div className="text-3xl font-bold text-slate-900 flex items-center justify-end">
                    <CheckCircle2 className="h-6 w-6 text-green-500 mr-2" />
                    {mockDataPreview.qualityScore}
                  </div>
               </div>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-4">
               <h4 className="text-sm font-medium text-slate-800 mb-3 flex items-center">
                 <AlertTriangle size={16} className="text-amber-500 mr-2" />
                 检测到的问题与建议
               </h4>
               <ul className="space-y-2">
                 {mockDataPreview.issues.map((issue, idx) => (
                   <li key={idx} className="text-sm bg-amber-50 text-amber-800 p-2 rounded border border-amber-100 flex items-center">
                     {issue.text}
                     <Button variant="ghost" className="h-7 text-xs ml-auto text-amber-700 hover:bg-amber-100">自动修复</Button>
                   </li>
                 ))}
               </ul>
            </div>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button variant="outline" onClick={() => setUploadState('idle')}>重新上传</Button>
            <Button className="px-8" onClick={onStartAnalysis}>
              <MessageSquareText className="mr-2 h-4 w-4" />
              开始对话分析
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};


// ==========================================
// View: Analysis Chat (智能分析视图 - PRD 2.2 & 2.3 & 2.4)
// ==========================================
const AnalysisChatView = () => {
  const [messages, setMessages] = useState(mockChatHistory);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    const newUserMsg = { id: Date.now(), role: 'user', content: inputValue };
    setMessages([...messages, newUserMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI Response
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        content: '已为您生成华东地区各产品类别的占比分析。',
        hasChart: true,
        chartType: 'pie',
        insights: ['电子产品在华东地区占比最高（40%），其次是家居用品（30%）。']
      }]);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50/50">
      {/* Chat Header */}
      <div className="h-14 border-b border-gray-200 bg-white px-6 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="font-semibold text-slate-800 flex items-center">
            当前分析数据集：2025年Q4销售数据.csv
            <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">Ready</span>
          </h2>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" className="h-8">
            <Share2 className="h-4 w-4 mr-2" />分享分析
          </Button>
          <Button variant="outline" className="h-8">
            <FileText className="h-4 w-4 mr-2" />生成报告
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'ai' && (
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                <Sparkles className="h-4 w-4 text-blue-600" />
              </div>
            )}
            <div className={`max-w-3xl space-y-4 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`p-4 rounded-2xl ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
                  : 'bg-white border border-gray-200 text-slate-800 rounded-bl-none shadow-sm'
              }`}>
                <p className="text-sm leading-relaxed">{msg.content}</p>
              </div>

              {/* PRD 2.3 & 2.4: Visualization & Insights within Chat */}
              {msg.role === 'ai' && msg.hasChart && (
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 ml-2">
                  <Card className="p-5 overflow-hidden">
                    <ChartPlaceholder type={msg.chartType} />
                    {msg.insights && <InsightCard insights={msg.insights} />}
                  </Card>
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start animate-pulse">
             <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center mr-3"></div>
             <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
             </div>
          </div>
        )}
      </div>

      {/* Input Area (PRD 2.2) */}
      <div className="p-4 bg-white border-t border-gray-200 flex-shrink-0">
        <div className="max-w-4xl mx-auto relative">
          <div className="absolute -top-10 left-0 flex space-x-2">
            {['销售额最高的5个产品', '各地区利润趋势', '客单价分析'].map(suggestion => (
              <button key={suggestion} onClick={() => setInputValue(suggestion)} className="text-xs bg-white border border-gray-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-gray-50 hover:border-blue-200 transition-colors shadow-sm">
                <Sparkles size={10} className="inline mr-1 text-blue-500"/>{suggestion}
              </button>
            ))}
          </div>
          <div className="flex items-end bg-gray-50 p-2 rounded-xl border border-gray-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-200 transition-all shadow-sm">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="用自然语言提问，例如：“帮我分析一下各地区的销售情况”"
              className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 min-h-[44px] py-2.5 px-3 text-sm text-slate-800 placeholder:text-slate-400"
              rows={1}
            />
            <Button onClick={handleSend} disabled={!inputValue.trim()} className="mb-1 mr-1 h-9 w-9 p-0 rounded-lg shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-center text-xs text-slate-400 mt-2">AI 生成内容可能存在误差，请结合实际业务判断。</p>
        </div>
      </div>
    </div>
  );
};


// ==========================================
// Main App Component (主应用)
// ==========================================
const App = () => {
  const [activeTab, setActiveTab] = useState('data');

  // 简单的路由切换逻辑
  const renderContent = () => {
    switch (activeTab) {
      case 'data':
        return <DataManagementView onStartAnalysis={() => setActiveTab('chat')} />;
      case 'chat':
        return <AnalysisChatView />;
      case 'report':
        return <div className="p-8 text-slate-500">报告中心功能开发中 (Placeholder)...</div>;
      default:
        return <DataManagementView />;
    }
  };

  return (
    <div className="flex h-screen bg-white font-sans antialiased text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-hidden relative z-0 focus:outline-none">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;