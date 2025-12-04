import { RotateCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';

function SettingsPage() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gpt-4o-mini');
  const [enableRAG, setEnableRAG] = useState(true);
  const [streamResponses, setStreamResponses] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('chatSettings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setApiKey(parsed.apiKey || '');
      setModel(parsed.model || 'gpt-4o-mini');
      setEnableRAG(parsed.enableRAG ?? true);
      setStreamResponses(parsed.streamResponses ?? false);
    }
  }, []);

  const handleSave = () => {
    const settings = {
      apiKey,
      model,
      enableRAG,
      streamResponses
    };
    localStorage.setItem('chatSettings', JSON.stringify(settings));

    // Show success message
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings?')) {
      localStorage.removeItem('chatSettings');
      setApiKey('');
      setModel('gpt-4o-mini');
      setEnableRAG(true);
      setStreamResponses(false);
    }
  };

  return (
    <div className="h-full p-6 overflow-auto bg-gray-900">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          {showSuccess && (
            <span className="text-green-400 text-sm font-medium animate-fadeIn">
              Settings saved successfully!
            </span>
          )}
        </div>

        <div className="space-y-6">
          {/* API Configuration */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              API Configuration
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  OpenAI API Key (Optional)
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Leave blank to use the server-side configured key.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Model
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="gpt-4o-mini">GPT-4o Mini (Fastest)</option>
                  <option value="gpt-4o">GPT-4o (Smartest)</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                </select>
              </div>
            </div>
          </div>

          {/* Chat Settings */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4">Chat Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-2 hover:bg-gray-700/50 rounded-lg transition-colors">
                <div>
                  <span className="text-gray-200 font-medium block">Enable RAG</span>
                  <span className="text-gray-500 text-xs">Use uploaded documents for context</span>
                </div>
                <button
                  onClick={() => setEnableRAG(!enableRAG)}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${enableRAG ? 'bg-blue-600' : 'bg-gray-600'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${enableRAG ? 'left-7' : 'left-1'}`}></span>
                </button>
              </div>

              <div className="flex items-center justify-between p-2 hover:bg-gray-700/50 rounded-lg transition-colors">
                <div>
                  <span className="text-gray-200 font-medium block">Stream Responses</span>
                  <span className="text-gray-500 text-xs">Show answer as it's being generated</span>
                </div>
                <button
                  onClick={() => setStreamResponses(!streamResponses)}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-200 ${streamResponses ? 'bg-blue-600' : 'bg-gray-600'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${streamResponses ? 'left-7' : 'left-1'}`}></span>
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 pt-4">
            <button
              onClick={handleSave}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-lg shadow-blue-900/20"
            >
              <Save size={20} />
              Save Settings
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-gray-300 font-medium rounded-xl transition-colors"
              title="Reset to defaults"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
