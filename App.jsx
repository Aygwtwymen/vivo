import React, { useState, useRef, useEffect } from 'react';
import { Send, Copy, Download, Zap, Lightbulb, Play, Code, Eye, Settings, Menu, X, Code2, AlertCircle, CheckCircle } from 'lucide-react';

const AIWebDeveloperBot = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentCode, setCurrentCode] = useState({ html: '', css: '', javascript: '' });
  const [projectType, setProjectType] = useState('landing-page');
  const [activeTab, setActiveTab] = useState('preview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef(null);
  const iframeRef = useRef(null);

  // Netlify API Base URL
  const API_BASE = '/.netlify/functions';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: inputValue,
      type: 'text'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/generate-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: userMessage.content,
          projectType: projectType
        })
      });

      const data = await response.json();

      if (data.success) {
        const codeData = data.data;
        setCurrentCode({
          html: codeData.html || '',
          css: codeData.css || '',
          javascript: codeData.javascript || ''
        });

        const assistantMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: codeData.description || 'تم توليد الكود بنجاح! ✨',
          type: 'code',
          features: codeData.features || []
        };

        setMessages(prev => [...prev, assistantMessage]);
        setActiveTab('preview');
      } else {
        throw new Error(data.error || 'حدث خطأ');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: '❌ عذراً، حدث خطأ: ' + error.message,
        type: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert('✅ تم نسخ الكود');
  };

  const downloadCode = () => {
    const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Project</title>
  <style>
    ${currentCode.css}
  </style>
</head>
<body>
  ${currentCode.html}
  <script>
    ${currentCode.javascript}
  </script>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project.html';
    a.click();
  };

  const generatePreviewHTML = () => {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    ${currentCode.css}
  </style>
</head>
<body>
  ${currentCode.html}
  <script>
    ${currentCode.javascript}
  </script>
</body>
</html>`;
  };

  return (
    <div className="flex h-screen bg-[#0d1117] text-white overflow-hidden font-mono">
      <style>{`
        * { box-sizing: border-box; }
        
        body { margin: 0; font-family: 'Fira Code', 'Consolas', monospace; }
        
        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #30363d;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #484f58;
        }

        @keyframes slideIn {
          from { transform: translateY(10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .message {
          animation: slideIn 0.3s ease-out;
        }

        .gradient-text {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>

      {/* الشريط الجانبي */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-[#161b22] border-r border-[#30363d] flex flex-col transition-all duration-300 overflow-hidden`}>
        <div className="p-4 border-b border-[#30363d]">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="gradient-text" size={24} />
            <h1 className="text-lg font-bold">CodeAI</h1>
          </div>
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="w-full bg-[#0d1117] border border-[#30363d] rounded text-sm p-2 text-white"
          >
            <option value="landing-page">صفحة هبوط</option>
            <option value="dashboard">لوحة تحكم</option>
            <option value="ecommerce">متجر إلكتروني</option>
            <option value="portfolio">محفظة</option>
            <option value="blog">مدونة</option>
            <option value="form">نموذج</option>
            <option value="game">لعبة</option>
            <option value="calculator">حاسبة</option>
            <option value="todo">قائمة مهام</option>
            <option value="chat">تطبيق دردشة</option>
          </select>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
          <div className="space-y-2 mb-4">
            <h3 className="text-xs font-bold text-[#8b949e] uppercase">الميزات</h3>
            <ul className="text-xs text-[#8b949e] space-y-1">
              <li>✓ توليد كود</li>
              <li>✓ معاينة حية</li>
              <li>✓ تحميل الملف</li>
              <li>✓ نسخ الكود</li>
            </ul>
          </div>
        </div>

        <div className="p-4 border-t border-[#30363d]">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="w-full bg-[#21262d] hover:bg-[#30363d] text-white py-2 px-3 rounded text-sm flex items-center justify-center gap-2 transition"
          >
            <Settings size={16} /> الإعدادات
          </button>
        </div>
      </div>

      {/* المحتوى الرئيسي */}
      <div className="flex-1 flex flex-col">
        {/* شريط الأدوات */}
        <div className="bg-[#161b22] border-b border-[#30363d] px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-[#30363d] rounded transition"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex gap-2">
            {currentCode.html && (
              <>
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 rounded text-sm transition flex items-center gap-1 ${
                    activeTab === 'preview'
                      ? 'bg-[#238636] text-white'
                      : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]'
                  }`}
                >
                  <Eye size={16} /> معاينة
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-3 py-1 rounded text-sm transition flex items-center gap-1 ${
                    activeTab === 'code'
                      ? 'bg-[#238636] text-white'
                      : 'text-[#8b949e] hover:text-white hover:bg-[#21262d]'
                  }`}
                >
                  <Code2 size={16} /> الكود
                </button>
                <button
                  onClick={downloadCode}
                  className="px-3 py-1 rounded text-sm text-[#8b949e] hover:text-white hover:bg-[#21262d] transition flex items-center gap-1"
                >
                  <Download size={16} /> تحميل
                </button>
              </>
            )}
          </div>
        </div>

        {/* منطقة المحتوى */}
        <div className="flex-1 flex overflow-hidden">
          {/* منطقة الكود والمعاينة */}
          <div className="flex-1 flex flex-col border-r border-[#30363d]">
            {currentCode.html && (
              <div className="flex-1 overflow-auto bg-white">
                {activeTab === 'preview' && (
                  <iframe
                    ref={iframeRef}
                    srcDoc={generatePreviewHTML()}
                    className="w-full h-full border-none"
                    sandbox="allow-scripts allow-same-origin"
                  />
                )}
                {activeTab === 'code' && (
                  <div className="p-4 space-y-4 bg-[#0d1117] h-full overflow-auto">
                    {currentCode.html && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-[#58a6ff]">HTML</span>
                          <button onClick={() => copyCode(currentCode.html)} className="text-[#8b949e] hover:text-white">
                            <Copy size={16} />
                          </button>
                        </div>
                        <pre className="bg-[#161b22] p-3 rounded text-xs overflow-auto text-[#e6edf3] max-h-48">
                          {currentCode.html}
                        </pre>
                      </div>
                    )}
                    {currentCode.css && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-[#79c0ff]">CSS</span>
                          <button onClick={() => copyCode(currentCode.css)} className="text-[#8b949e] hover:text-white">
                            <Copy size={16} />
                          </button>
                        </div>
                        <pre className="bg-[#161b22] p-3 rounded text-xs overflow-auto text-[#e6edf3] max-h-48">
                          {currentCode.css}
                        </pre>
                      </div>
                    )}
                    {currentCode.javascript && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-[#ffd700]">JavaScript</span>
                          <button onClick={() => copyCode(currentCode.javascript)} className="text-[#8b949e] hover:text-white">
                            <Copy size={16} />
                          </button>
                        </div>
                        <pre className="bg-[#161b22] p-3 rounded text-xs overflow-auto text-[#e6edf3] max-h-48">
                          {currentCode.javascript}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {!currentCode.html && (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Code size={48} className="mx-auto mb-4 text-[#30363d]" />
                  <p className="text-[#8b949e] mb-2">لم يتم توليد أي كود بعد</p>
                  <p className="text-xs text-[#6e7681]">اكتب طلبك في الدردشة لبدء التوليد</p>
                </div>
              </div>
            )}
          </div>

          {/* لوحة الدردشة */}
          <div className="w-96 bg-[#161b22] border-l border-[#30363d] flex flex-col">
            {/* رأس الدردشة */}
            <div className="p-4 border-b border-[#30363d] flex items-center gap-2">
              <Zap size={20} className="gradient-text" />
              <div>
                <h2 className="font-bold text-sm">CodeAI Assistant</h2>
                <p className="text-xs text-[#8b949e]">مساعدك في البرمجة</p>
              </div>
            </div>

            {/* الرسائل */}
            <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-[#8b949e] py-8">
                  <Code size={32} className="mx-auto mb-3 opacity-50" />
                  <p className="text-sm mb-2">👋 مرحباً بك في CodeAI</p>
                  <p className="text-xs">أخبرني بفكرتك وسأنشئ لك موقعاً ويب متكاملاً!</p>
                </div>
              ) : (
                messages.map(msg => (
                  <div key={msg.id} className={`message flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-xs p-3 rounded-lg text-sm break-words ${
                        msg.role === 'user'
                          ? 'bg-[#238636] text-white'
                          : msg.type === 'error'
                          ? 'bg-[#da3633] text-white'
                          : 'bg-[#21262d] text-[#e6edf3]'
                      }`}
                    >
                      {msg.content}
                      {msg.features && msg.features.length > 0 && (
                        <ul className="mt-2 text-xs space-y-1">
                          {msg.features.map((feature, idx) => (
                            <li key={idx}>✓ {feature}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#21262d] text-[#8b949e] p-3 rounded-lg">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-[#8b949e] rounded-full pulse"></div>
                      <div className="w-2 h-2 bg-[#8b949e] rounded-full pulse" style={{animationDelay: '0.2s'}}></div>
                      <div className="w-2 h-2 bg-[#8b949e] rounded-full pulse" style={{animationDelay: '0.4s'}}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* صندوق الإدخال */}
            <div className="p-4 border-t border-[#30363d] space-y-2">
              {showSettings && (
                <div className="text-xs text-[#8b949e] p-2 bg-[#0d1117] rounded">
                  ✓ API متصل مع Google Gemini
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="اكتب طلبك هنا..."
                  className="flex-1 bg-[#0d1117] border border-[#30363d] rounded text-white text-sm p-2 focus:border-[#238636] outline-none transition"
                  disabled={isLoading}
                />
                <button
                  onClick={sendMessage}
                  disabled={isLoading || !inputValue.trim()}
                  className="bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-white p-2 rounded transition"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIWebDeveloperBot;
