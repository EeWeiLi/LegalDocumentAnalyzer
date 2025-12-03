
import React, { useState, useRef, useEffect } from 'react';
import { ChatSession } from '../types.ts';
import { PlusIcon, TrashIcon, EditIcon } from './icons.tsx';

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onSwitchChat: (sessionId: string) => void;
  onDeleteChat: (sessionId: string) => void;
  onRenameChat: (sessionId: string, newName: string) => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  activeSessionId,
  onNewChat,
  onSwitchChat,
  onDeleteChat,
  onRenameChat,
}) => {
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingSessionId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingSessionId]);

  const handleStartEditing = (session: ChatSession) => {
    setEditingSessionId(session.id);
    setEditingName(session.name);
  };

  const handleCancelEditing = () => {
    setEditingSessionId(null);
    setEditingName('');
  };

  const handleSaveRename = () => {
    if (editingSessionId && editingName.trim()) {
      onRenameChat(editingSessionId, editingName.trim());
    }
    handleCancelEditing();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSaveRename();
    } else if (event.key === 'Escape') {
      handleCancelEditing();
    }
  };

  return (
    <aside className="bg-gray-800 rounded-lg shadow-2xl p-4 flex flex-col">
      <h2 className="text-xl font-bold text-gray-200 mb-4">Chats</h2>
      <button
        onClick={onNewChat}
        className="w-full flex items-center justify-center bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors mb-4"
      >
        <PlusIcon className="w-5 h-5 mr-2" />
        New Chat
      </button>
      <div className="flex-grow overflow-y-auto -mr-2 pr-2 space-y-2">
        {sessions.map((session) => (
          <div
            key={session.id}
            onClick={() => editingSessionId !== session.id && onSwitchChat(session.id)}
            className={`flex items-center justify-between p-2 rounded-md cursor-pointer group transition-colors ${
              activeSessionId === session.id
                ? 'bg-blue-600/30'
                : 'hover:bg-gray-700/50'
            } ${editingSessionId === session.id ? 'bg-gray-700' : ''}`}
          >
            {editingSessionId === session.id ? (
              <input
                ref={inputRef}
                type="text"
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onBlur={handleSaveRename}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent text-white focus:outline-none"
              />
            ) : (
                <>
                  <span className={`truncate font-medium ${activeSessionId === session.id ? 'text-white' : 'text-gray-300'}`}>{session.name}</span>
                  <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEditing(session);
                        }}
                        className="text-gray-400 hover:text-white mr-1"
                        aria-label={`Rename ${session.name}`}
                      >
                        <EditIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteChat(session.id);
                        }}
                        className="text-gray-400 hover:text-red-400"
                        aria-label={`Delete ${session.name}`}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                  </div>
                </>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
};

export default ChatSidebar;
