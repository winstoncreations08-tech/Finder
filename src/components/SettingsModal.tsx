import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, KeyRound, ExternalLink, ShieldCheck } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem('yt_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('yt_api_key', apiKey.trim());
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleClear = () => {
    localStorage.removeItem('yt_api_key');
    setApiKey('');
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 transition-opacity" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[#0f0f0f] border border-[#272727] shadow-2xl rounded-2xl z-50 focus:outline-none overflow-hidden">
          
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#272727]">
            <Dialog.Title className="text-xl font-bold text-[#f1f1f1] flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#ff0000]" />
              API Settings
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-2 rounded-full hover:bg-[#272727] text-[#aaaaaa] hover:text-[#f1f1f1] transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="p-6 space-y-6">
            <Dialog.Description asChild>
              <div className="bg-[#181818] border border-[#272727] rounded-xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-[#aaaaaa] leading-relaxed">
                  <strong>Secure & Private:</strong> Your API key is stored securely in your browser's local storage. It is never saved on our servers. It is only sent directly to the YouTube API to fetch data.
                </div>
              </div>
            </Dialog.Description>

            <div className="space-y-3">
              <label className="text-[13px] font-medium text-[#f1f1f1]">Your YouTube API Key</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSyB..."
                  className="flex-1 bg-[#121212] border border-[#272727] rounded-lg px-4 py-2.5 text-sm text-[#f1f1f1] focus:outline-none focus:border-[#1c62b9] transition-colors"
                />
                <button 
                  onClick={handleSave}
                  disabled={!apiKey.trim()}
                  className="bg-[#f1f1f1] text-[#0f0f0f] hover:bg-[#d9d9d9] disabled:opacity-50 disabled:cursor-not-allowed font-medium px-5 py-2.5 rounded-lg transition-colors text-sm"
                >
                  {isSaved ? 'Saved!' : 'Save Key'}
                </button>
              </div>
              {apiKey && (
                <button onClick={handleClear} className="text-xs text-[#ff0000] hover:underline">
                  Clear stored key
                </button>
              )}
            </div>

            <div className="h-[1px] bg-[#272727] w-full" />

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-[#f1f1f1]">How to get a free API Key:</h3>
              <ol className="list-decimal list-inside text-sm text-[#aaaaaa] space-y-2.5 ml-1">
                <li>Go to the <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#3ea6ff] hover:underline inline-flex items-center gap-1">Google Cloud Console <ExternalLink className="w-3 h-3" /></a></li>
                <li>Create a new project (or select an existing one).</li>
                <li>Navigate to <strong>APIs & Services {'>'} Library</strong>.</li>
                <li>Search for <strong>YouTube Data API v3</strong> and click <strong>Enable</strong>.</li>
                <li>Go to <strong>APIs & Services {'>'} Credentials</strong>.</li>
                <li>Click <strong>+ CREATE CREDENTIALS</strong> and select <strong>API key</strong>.</li>
                <li>Copy the generated key and paste it above.</li>
              </ol>
            </div>
          </div>

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
