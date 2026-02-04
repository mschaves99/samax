'use client';

import { FileSystemItem } from '@/types/fileSystem';
import { useFileSystemStore } from '@/store/fileSystemStore';
import { formatFileSize } from '@/utils/fileSize';
import { useState, useRef, useEffect } from 'react';
import { 
  FiFolder, 
  FiFile, 
  FiPackage, 
  FiTrash2,
  FiX 
} from 'react-icons/fi';

interface FileItemProps {
  item: FileSystemItem;
  showPath?: boolean;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  isDragging?: boolean;
  isDragOver?: boolean;
}

export default function FileItem({ 
  item, 
  showPath = false,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  isDragging = false,
  isDragOver = false,
}: FileItemProps) {
  const { navigateToFolder, deleteItem, moveItem, getAllItems } = useFileSystemStore();
  const items = getAllItems();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const [moveError, setMoveError] = useState<string | null>(null);
  const moveMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moveMenuRef.current && !moveMenuRef.current.contains(event.target as Node)) {
        setShowMoveMenu(false);
        setMoveError(null);
      }
    };

    if (showMoveMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMoveMenu]);

  const handleClick = () => {
    if (item.type === 'folder') {
      navigateToFolder(item.id);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Tem certeza que deseja excluir "${item.name}"?`)) {
      setIsDeleting(true);
      deleteItem(item.id);
      setTimeout(() => setIsDeleting(false), 300);
    }
  };

  const handleMove = (targetFolderId: string | null) => {
    try {
      moveItem(item.id, targetFolderId);
      setShowMoveMenu(false);
      setMoveError(null);
    } catch (err) {
      setMoveError(err instanceof Error ? err.message : 'Erro ao mover item');
    }
  };

  const getItemPath = (): string => {
    if (!showPath) return '';
    
    const allItems = items;
    const path: string[] = [];
    let currentId: string | null = item.parentId;

    while (currentId !== null) {
      const parent = allItems.find(i => i.id === currentId);
      if (parent) {
        path.unshift(parent.name);
        currentId = parent.parentId;
      } else {
        break;
      }
    }

    return path.length > 0 ? `/${path.join('/')}` : '/Raiz';
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', item.id);
    if (onDragStart) onDragStart();
  };

  const handleDragEnd = () => {
    if (onDragEnd) onDragEnd();
  };

  const Icon = item.type === 'folder' ? FiFolder : FiFile;
  const size = formatFileSize(item.size);
  const itemPath = getItemPath();

  const rootFolder = items.find(i => i.parentId === null);
  const allFolders = items.filter(i => 
    i.type === 'folder' && 
    i.id !== item.id && 
    i.id !== rootFolder?.id
  );

  return (
    <div
      className={`
        flex items-center p-3 border border-gray-200 rounded-lg mb-2 bg-white cursor-pointer transition-all gap-4 relative
        ${isDeleting ? 'opacity-0 scale-95' : ''}
        ${isDragging ? 'opacity-50 cursor-grabbing' : ''}
        ${isDragOver ? 'border-primary border-2 bg-primary-light' : ''}
        ${showMoveMenu ? 'z-10' : 'z-[1]'}
        hover:bg-gray-50 hover:border-primary hover:-translate-y-px hover:shadow-sm
      `}
      onClick={handleClick}
      draggable={!showPath}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
      role={item.type === 'folder' ? 'button' : undefined}
      tabIndex={item.type === 'folder' ? 0 : undefined}
      onKeyDown={(e) => {
        if (item.type === 'folder' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <div className="text-2xl flex-shrink-0 flex items-center justify-center text-gray-600">
        <Icon size={24} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm text-gray-800 mb-1 break-words">{item.name}</div>
        {showPath && itemPath && (
          <div className="text-xs text-gray-500 mb-1 font-mono">{itemPath}</div>
        )}
        <div className="flex gap-3 text-xs text-gray-600">
          <span className="font-medium">{size}</span>
          {item.type === 'folder' && (
            <span className="px-2 py-0.5 bg-primary-light text-primary rounded text-xs">Pasta</span>
          )}
        </div>
      </div>
      <div className="flex gap-1 flex-shrink-0">
        {!showPath && (
          <button
            className="bg-transparent border-none cursor-pointer p-2 rounded opacity-60 hover:bg-primary-light hover:opacity-100 transition-all flex items-center justify-center text-gray-600"
            onClick={(e) => {
              e.stopPropagation();
              setShowMoveMenu(!showMoveMenu);
              setMoveError(null);
            }}
            aria-label={`Mover ${item.name}`}
            title="Mover"
          >
            <FiPackage size={18} />
          </button>
        )}
        <button
          className="bg-transparent border-none cursor-pointer p-2 rounded opacity-60 hover:bg-red-50 hover:opacity-100 transition-all flex items-center justify-center text-gray-600"
          onClick={handleDelete}
          aria-label={`Excluir ${item.name}`}
          title="Excluir"
        >
          <FiTrash2 size={18} />
        </button>
      </div>
      {showMoveMenu && (
        <div
          className="absolute top-full right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-[1000] min-w-[200px] max-w-[300px] max-h-[300px] overflow-y-auto"
          ref={moveMenuRef}
        >
          <div className="flex justify-between items-center p-3 border-b border-gray-200 text-sm">
            <strong>Mover para:</strong>
            <button
              className="bg-transparent border-none cursor-pointer text-base p-1 opacity-60 hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                setShowMoveMenu(false);
              }}
            >
              <FiX size={16} />
            </button>
          </div>
          {moveError && (
            <div className="p-3 bg-red-50 text-red-700 text-sm">{moveError}</div>
          )}
          <div className="p-2">
            <button
              className="w-full text-left p-3 border-none bg-transparent cursor-pointer rounded text-sm transition-colors flex items-center text-gray-800 hover:bg-gray-100"
              onClick={(e) => {
                e.stopPropagation();
                handleMove(null);
              }}
            >
              <FiFolder size={16} className="mr-2" />
              Raiz
            </button>
            {allFolders.map((folder) => (
              <button
                key={folder.id}
                className="w-full text-left p-3 border-none bg-transparent cursor-pointer rounded text-sm transition-colors flex items-center text-gray-800 hover:bg-gray-100"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMove(folder.id);
                }}
              >
                <FiFolder size={16} className="mr-2" />
                {folder.name}
              </button>
            ))}
            {allFolders.length === 0 && (
              <div className="p-3 text-gray-500 text-sm text-center">Nenhuma pasta disponível</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
