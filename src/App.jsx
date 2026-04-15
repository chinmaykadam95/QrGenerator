import React, { useState } from 'react';
import { QrCode, Download, Link as LinkIcon, RefreshCw, ExternalLink } from 'lucide-react';

export default function App() {
  const [url, setUrl] = useState('');
  const [qrData, setQrData] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  // We use a reliable free API for QR generation
  const qrImageUrl = qrData 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(qrData)}&margin=10` 
    : '';

  const handleGenerate = (e) => {
    e.preventDefault();
    setError('');
    
    if (!url.trim()) {
      setError('Please enter a valid URL or text.');
      return;
    }

    setIsGenerating(true);
    
    // Slight delay for UX to show the generating state
    setTimeout(() => {
      setQrData(url.trim());
      setIsGenerating(false);
    }, 400);
  };

  const handleDownload = async () => {
    if (!qrImageUrl) return;
    
    try {
      // Attempt to fetch and download as a blob to force download behavior
      const response = await fetch(qrImageUrl);
      if (!response.ok) throw new Error('Network response was not ok');
      
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `QR_Code_${new URL(qrData).hostname || 'Link'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      // Fallback: if CORS or URL parsing fails, open in a new tab
      console.warn("Direct download failed, opening in new tab", err);
      window.open(qrImageUrl, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-8 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* Header Section */}
        <div className="bg-blue-600 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute -top-10 -right-10 text-blue-500 opacity-20">
            <QrCode size={150} />
          </div>
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm mb-3">
              <QrCode size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">QR Generator</h1>
            <p className="text-blue-100 text-sm mt-1">Convert any link into a QR code instantly</p>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Input Form */}
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label htmlFor="url-input" className="block text-sm font-medium text-gray-700 mb-1">
                Enter your URL
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LinkIcon size={18} className="text-gray-400" />
                </div>
                <input
                  id="url-input"
                  type="text"
                  className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError('');
                  }}
                />
              </div>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>

            <button
              type="submit"
              disabled={isGenerating || !url.trim()}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isGenerating ? (
                <>
                  <RefreshCw size={18} className="animate-spin mr-2" />
                  Generating...
                </>
              ) : (
                'Generate QR Code'
              )}
            </button>
          </form>

          {/* Result Section */}
          <div className={`mt-8 transition-all duration-500 ease-in-out ${qrData ? 'opacity-100 transform translate-y-0' : 'opacity-0 hidden transform translate-y-4'}`}>
            <div className="pt-6 border-t border-gray-100 flex flex-col items-center">
              <div className="p-3 bg-white border-2 border-dashed border-gray-200 rounded-2xl shadow-sm relative group">
                {qrImageUrl && (
                  <img 
                    src={qrImageUrl} 
                    alt="Generated QR Code" 
                    className="w-48 h-48 rounded-lg object-contain"
                  />
                )}
                
                {/* Hover overlay for direct open */}
                <div className="absolute inset-0 bg-black/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <a 
                    href={qrImageUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-white text-gray-800 p-2 rounded-full shadow-md hover:bg-gray-50 transition-colors"
                    title="Open image in new tab"
                  >
                    <ExternalLink size={20} />
                  </a>
                </div>
              </div>
              
              <div className="mt-6 w-full">
                <button
                  onClick={handleDownload}
                  className="w-full flex justify-center items-center py-2.5 px-4 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                >
                  <Download size={18} className="mr-2 text-gray-500" />
                  Download Image
                </button>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}