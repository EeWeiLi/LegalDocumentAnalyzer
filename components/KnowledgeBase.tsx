
import React, { useState, useRef, useEffect } from 'react';
import { Collections } from '../types.ts';
import { ArchiveIcon, FolderIcon, PlusIcon, UploadCloudIcon, TrashIcon, ChevronDownIcon, FileIcon } from './icons.tsx';

interface KnowledgeBaseProps {
  collections: Collections;
  onCollectionsChange: (collections: Collections) => void;
  selectedFiles: File[];
  onSelectedFilesChange: (files: File[] | ((prev: File[]) => File[])) => void;
}

const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({
  collections,
  onCollectionsChange,
  selectedFiles,
  onSelectedFilesChange,
}) => {
  const [newCollectionName, setNewCollectionName] = useState('');
  const [error, setError] = useState('');
  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const collectionCheckboxRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [currentTargetCollection, setCurrentTargetCollection] = useState<string | null>(null);

  useEffect(() => {
    // FIX: Explicitly type [name, files] to avoid 'unknown' type errors on files.length and files.filter
    Object.entries(collections).forEach(([name, files]: [string, File[]]) => {
      const checkbox = collectionCheckboxRefs.current[name];
      if (!checkbox) return;

      if (files.length === 0) {
        checkbox.indeterminate = false;
        checkbox.checked = false;
        return;
      }

      const selectedCount = files.filter(f => selectedFiles.includes(f)).length;
      const allSelected = selectedCount === files.length;
      const someSelected = selectedCount > 0 && !allSelected;

      checkbox.indeterminate = someSelected;
      checkbox.checked = allSelected;
    });
  }, [collections, selectedFiles]);


  const handleCreateCollection = () => {
    const trimmedName = newCollectionName.trim();
    if (!trimmedName) {
      setError('Collection name cannot be empty.');
      return;
    }
    if (collections[trimmedName]) {
      setError('A collection with this name already exists.');
      return;
    }
    onCollectionsChange({ ...collections, [trimmedName]: [] });
    setNewCollectionName('');
    setError('');
    setExpandedCollections(prev => new Set(prev).add(trimmedName));
  };
  
  const handleDeleteCollection = (name: string) => {
    const newCollections = { ...collections };
    delete newCollections[name];
    onCollectionsChange(newCollections);
  };

  const handleUploadClick = (collectionName: string) => {
    setCurrentTargetCollection(collectionName);
    fileInputRef.current?.click();
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentTargetCollection || !event.target.files) return;

    const files = Array.from(event.target.files);
    const collectionFiles = collections[currentTargetCollection] || [];
    // FIX: Explicitly type 'file' as File to handle 'unknown' type inference.
    const newFiles = files.filter(
        (file: File) => !collectionFiles.some(
            (existing: File) => existing.name === file.name && existing.size === file.size
        )
    );

    const updatedCollection = [...collectionFiles, ...newFiles];
    onCollectionsChange({ ...collections, [currentTargetCollection]: updatedCollection });

    if (event.target) {
        event.target.value = ''; // Reset file input
    }
    setCurrentTargetCollection(null);
  };
  
  const handleDeleteFile = (collectionName: string, fileToDelete: File) => {
    const updatedFiles = collections[collectionName].filter(file => file !== fileToDelete);
    onCollectionsChange({ ...collections, [collectionName]: updatedFiles });
  };
  
  const handleToggleSelectFile = (file: File) => {
    onSelectedFilesChange(prev =>
      prev.includes(file) ? prev.filter(f => f !== file) : [...prev, file]
    );
  };

  const handleToggleSelectCollection = (filesInCollection: File[]) => {
    if (filesInCollection.length === 0) return;

    const selectedCount = filesInCollection.filter(f => selectedFiles.includes(f)).length;
    const allCurrentlySelected = selectedCount === filesInCollection.length;
    
    onSelectedFilesChange(prevSelected => {
      // Files from other collections
      const otherSelectedFiles = prevSelected.filter(sf => !filesInCollection.includes(sf));
      if (allCurrentlySelected) {
        // All were selected, so unselect them from this collection
        return otherSelectedFiles;
      } else {
        // Not all were selected (or none were), so select them all from this collection
        return [...otherSelectedFiles, ...filesInCollection];
      }
    });
  };

  const toggleExpand = (name: string) => {
    setExpandedCollections(prev => {
        const newSet = new Set(prev);
        if (newSet.has(name)) {
            newSet.delete(name);
        } else {
            newSet.add(name);
        }
        return newSet;
    });
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-2xl p-6">
      <h2 className="text-2xl font-bold text-gray-200 mb-4 flex items-center">
        <ArchiveIcon className="w-6 h-6 mr-3 text-blue-400" />
        Knowledge Base
      </h2>

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          type="text"
          value={newCollectionName}
          onChange={(e) => {
            setNewCollectionName(e.target.value);
            setError('');
          }}
          placeholder="New collection name..."
          className="flex-grow bg-gray-700 text-gray-200 rounded-lg p-2 border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleCreateCollection}
          className="flex items-center justify-center bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Create Collection
        </button>
      </div>
      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp, application/pdf, text/plain"
        multiple
      />

      <div className="space-y-3 mt-6">
        {Object.keys(collections).length > 0 ? (
          // FIX: Explicitly type destructured [name, files] to resolve 'unknown' type from Object.entries.
          Object.entries(collections).map(([name, files]: [string, File[]]) => (
            <div key={name} className="bg-gray-700/50 rounded-lg">
              <div className="flex items-center p-3">
                 <input
                    type="checkbox"
                    // FIX: The ref callback should not return a value. Wrap the assignment in a block statement.
                    ref={el => { collectionCheckboxRefs.current[name] = el; }}
                    onChange={() => handleToggleSelectCollection(files)}
                    onClick={(e) => e.stopPropagation()}
                    className="form-checkbox h-4 w-4 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500 mr-3 flex-shrink-0"
                    aria-label={`Select all files in ${name} collection`}
                />
                <div className="flex items-center flex-grow cursor-pointer" onClick={() => toggleExpand(name)}>
                    <FolderIcon className="w-5 h-5 mr-3 text-blue-300 flex-shrink-0" />
                    <span className="font-semibold text-gray-200 truncate">{name}</span>
                    <span className="text-xs text-gray-400 ml-2 bg-gray-600 px-2 py-0.5 rounded-full">{files.length}</span>
                    <div className="flex-grow" />
                    <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${expandedCollections.has(name) ? 'rotate-180' : ''}`} />
                </div>
              </div>
              
              {expandedCollections.has(name) && (
                <div className="border-t border-gray-600 p-3 space-y-2">
                    {files.length > 0 ? files.map((file, index) => (
                        <div key={`${file.name}-${index}`} className="flex items-center bg-gray-900/50 p-2 rounded-md">
                            <input
                                type="checkbox"
                                checked={selectedFiles.includes(file)}
                                onChange={() => handleToggleSelectFile(file)}
                                className="form-checkbox h-4 w-4 rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500 mr-3 flex-shrink-0"
                            />
                            <FileIcon className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0"/>
                            <span className="text-sm text-gray-300 truncate flex-grow">{file.name}</span>
                            <button onClick={() => handleDeleteFile(name, file)} className="ml-2 text-gray-500 hover:text-red-400">
                                <TrashIcon className="w-4 h-4"/>
                            </button>
                        </div>
                    )) : (
                        <p className="text-sm text-gray-500 px-2">This collection is empty.</p>
                    )}
                    <div className="pt-2 flex gap-2">
                        <button 
                            onClick={() => handleUploadClick(name)}
                            className="flex items-center text-sm bg-blue-600/20 text-blue-300 font-semibold py-1 px-3 rounded-md hover:bg-blue-600/40 transition-colors"
                        >
                            <UploadCloudIcon className="w-4 h-4 mr-2"/>
                            Upload Files
                        </button>
                         <button 
                            onClick={() => handleDeleteCollection(name)}
                            className="flex items-center text-sm bg-red-600/20 text-red-300 font-semibold py-1 px-3 rounded-md hover:bg-red-600/40 transition-colors"
                        >
                            <TrashIcon className="w-4 h-4 mr-2"/>
                            Delete Collection
                        </button>
                    </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 py-6">
              <>
                <p>Your knowledge base is empty.</p>
                <p>Create a collection to get started.</p>
              </>
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowledgeBase;
    