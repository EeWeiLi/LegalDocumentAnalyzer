
import React, { useState, useCallback, useEffect } from 'react';
import { ExtractedData, Collections, ChatMessage, ChatSession } from './types.ts';
import { extractLegalInfo, askQuestion, FileData } from './services/geminiService.ts';
import Header from './components/Header.tsx';
import KnowledgeBase from './components/KnowledgeBase.tsx';
import ExtractionResult from './components/ExtractionResult.tsx';
import Loader from './components/Loader.tsx';
import ChatInterface from './components/ChatInterface.tsx';
import ChatSidebar from './components/ChatSidebar.tsx';
import { FileIcon, AlertTriangleIcon } from './components/icons.tsx';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

const App: React.FC = () => {
  const [collections, setCollections] = useState<Collections>({});
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const handleNewChat = useCallback(() => {
    setSessions(prev => {
      const chatNumbers = prev
        .map(s => s.name.match(/^Chat (\d+)$/))
        .filter(Boolean)
        .map(match => parseInt(match![1], 10));
      const nextChatNumber = chatNumbers.length > 0 ? Math.max(...chatNumbers) + 1 : 1;
      
      const newSession: ChatSession = {
        id: Date.now().toString(),
        name: `Chat ${nextChatNumber}`,
        history: [],
      };
      setActiveSessionId(newSession.id);
      setChatError(null);
      return [newSession, ...prev];
    });
  }, []);

  useEffect(() => {
    // If there are no sessions, create one to start.
    if (sessions.length === 0) {
      handleNewChat();
    }
  }, [sessions.length, handleNewChat]);

  const handleDeleteChat = (sessionId: string) => {
    setSessions(prev => {
      const remaining = prev.filter(s => s.id !== sessionId);
      if (activeSessionId === sessionId) {
        setActiveSessionId(remaining.length > 0 ? remaining[0].id : null);
      }
      return remaining;
    });
  };

  const handleRenameChat = (sessionId: string, newName: string) => {
    setSessions(prev => prev.map(s => 
      s.id === sessionId ? { ...s, name: newName.trim() } : s
    ));
  };


  const handleCollectionsChange = (updatedCollections: Collections) => {
    setCollections(updatedCollections);
    
    // Clean up selected files if they no longer exist
    const allFilesInNewCollections = Object.values(updatedCollections).flat();
    setSelectedFiles(prevSelected => prevSelected.filter(sf => allFilesInNewCollections.includes(sf)));
  };

  const handleExtract = useCallback(async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one file from the knowledge base to extract information.");
      return;
    };

    setIsLoading(true);
    setError(null);
    setExtractedData(null);

    try {
      const filePromises = selectedFiles.map(file =>
        fileToBase64(file).then(base64Data => ({
          base64Data,
          mimeType: file.type || 'application/octet-stream'
        }))
      );
      
      const filesData: FileData[] = await Promise.all(filePromises);
      const data = await extractLegalInfo(filesData);
      setExtractedData(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during extraction.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedFiles]);

  const handleSendChatMessage = useCallback(async (prompt: string, model: string, contextFiles: File[]) => {
    if (!activeSessionId) return;

    // FIX: Explicitly type 'c' as File[] to handle 'unknown' type from Object.values.
    const hasAnyFiles = Object.values(collections).some((c: File[]) => c.length > 0);
    if (!hasAnyFiles) return;

    const currentSession = sessions.find(s => s.id === activeSessionId);
    const historyForApi = currentSession ? currentSession.history : [];

    setIsChatLoading(true);
    setChatError(null);
    
    const userMessage: ChatMessage = { role: 'user', content: prompt, timestamp: Date.now(), contextFiles };

    setSessions(prev => prev.map(s => 
      s.id === activeSessionId ? { ...s, history: [...s.history, userMessage] } : s
    ));
    
    const startTime = performance.now();
    try {
        const filePromises = contextFiles.map(file =>
            fileToBase64(file).then(base64Data => ({
                base64Data,
                mimeType: file.type || 'application/octet-stream',
                name: file.name,
            }))
        );

        const filesData: FileData[] = await Promise.all(filePromises);
        const text = await askQuestion(filesData, prompt, model, historyForApi);
        const endTime = performance.now();
        const duration = endTime - startTime;

        const modelMessage: ChatMessage = { role: 'model', content: text, timestamp: Date.now(), duration };
        setSessions(prev => prev.map(s => 
          s.id === activeSessionId ? { ...s, history: [...s.history, modelMessage] } : s
        ));

    } catch (err) {
        const endTime = performance.now();
        const duration = endTime - startTime;
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setChatError(errorMessage);
        const errorMessageObject: ChatMessage = { role: 'model', content: `Error: ${errorMessage}`, timestamp: Date.now(), duration };
         setSessions(prev => prev.map(s => 
          s.id === activeSessionId ? { ...s, history: [...s.history, errorMessageObject] } : s
        ));
    } finally {
        setIsChatLoading(false);
    }
  }, [collections, activeSessionId, sessions]);

  // FIX: Explicitly type 'files' as File[] to handle 'unknown' type from Object.values.
  const hasFiles = Object.values(collections).some((files: File[]) => files.length > 0);
  const activeChat = sessions.find(s => s.id === activeSessionId);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl mx-auto">
        <Header />
        <div className="mt-8 flex gap-8">
          <aside className="w-96 flex-shrink-0 flex flex-col gap-8">
            <KnowledgeBase 
              collections={collections}
              onCollectionsChange={handleCollectionsChange}
              selectedFiles={selectedFiles}
              onSelectedFilesChange={setSelectedFiles}
            />
            <ChatSidebar 
              sessions={sessions}
              activeSessionId={activeSessionId}
              onNewChat={handleNewChat}
              onSwitchChat={setActiveSessionId}
              onDeleteChat={handleDeleteChat}
              onRenameChat={handleRenameChat}
            />
          </aside>
          
          <main className="flex-1 flex flex-col gap-8 min-w-0">
            {hasFiles && (
                <div className="bg-gray-800 rounded-lg shadow-2xl p-6 flex flex-col">
                  <div className="flex-grow">
                    <h2 className="text-2xl font-bold text-gray-200 mb-4 flex items-center">
                      <FileIcon className="w-6 h-6 mr-3 text-blue-400" />
                      Extracted Information
                    </h2>
                    {isLoading ? (
                      <Loader />
                    ) : error ? (
                      <div className="flex flex-col items-center justify-center h-full text-red-400 bg-red-900/20 rounded-lg p-4">
                        <AlertTriangleIcon className="w-12 h-12 mb-4" />
                        <p className="text-lg font-semibold">Action Failed</p>
                        <p className="text-center text-sm mt-2">{error}</p>
                      </div>
                    ) : extractedData ? (
                      <ExtractionResult data={extractedData} />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500">
                        <p>Select files from the knowledge base and click "Extract Information" to begin.</p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleExtract}
                    disabled={selectedFiles.length === 0 || isLoading}
                    className="w-full mt-6 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
                  >
                    {isLoading ? 'Analyzing...' : 'Extract Information'}
                  </button>
                </div>
            )}

            <div className="flex-1 flex flex-col">
              <ChatInterface 
                  onSendMessage={handleSendChatMessage}
                  chatHistory={activeChat?.history || []}
                  isLoading={isChatLoading}
                  collections={collections}
                  selectedFiles={selectedFiles}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;
