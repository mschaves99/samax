'use client';

import { useEffect, useState, useMemo } from 'react';
import { useFileSystemStore } from '@/store/fileSystemStore';
import FileItem from '@/components/FileItem/FileItem';
import Breadcrumb from '@/components/Breadcrumb/Breadcrumb';
import { FiPlus, FiSearch, FiX } from 'react-icons/fi';

export default function FileExplorer() {
  const {
    loadItems,
    getCurrentFolderItems,
    createFolder,
    createFile,
    searchItems,
    updateItemOrder,
  } = useFileSystemStore();

  const [newItemName, setNewItemName] = useState('');
  const [newItemSize, setNewItemSize] = useState('');
  const [itemType, setItemType] = useState<'file' | 'folder'>('folder');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

  useEffect(() => {
    loadItems();
  }, []);

  const allItems = getCurrentFolderItems();
  const searchResults = useMemo(() => {
    if (!isSearchMode || !searchQuery.trim()) {
      return [];
    }
    return searchItems(searchQuery);
  }, [searchQuery, isSearchMode, searchItems]);

  const currentItems = isSearchMode ? searchResults : allItems;

  const handleCreate = () => {
    if (!newItemName.trim()) {
      setError('Nome é obrigatório');
      return;
    }

    try {
      if (itemType === 'folder') {
        createFolder(newItemName);
      } else {
        const size = parseInt(newItemSize) || 0;
        if (size < 0) {
          setError('Tamanho deve ser um número positivo');
          return;
        }
        createFile(newItemName, size);
      }

      setNewItemName('');
      setNewItemSize('');
      setShowCreateForm(false);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar item');
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setIsSearchMode(value.trim().length > 0);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearchMode(false);
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverItemId(null);
  };

  const handleDragOver = (itemId: string) => (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedItemId && draggedItemId !== itemId) {
      setDragOverItemId(itemId);
    }
  };

  const handleDrop = (itemId: string) => (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!draggedItemId || draggedItemId === itemId || isSearchMode) {
      setDragOverItemId(null);
      return;
    }

    const currentOrder = allItems.map(item => item.id);
    const draggedIndex = currentOrder.indexOf(draggedItemId);
    const dropIndex = currentOrder.indexOf(itemId);

    if (draggedIndex === -1 || dropIndex === -1) {
      setDragOverItemId(null);
      return;
    }

    const newOrder = [...currentOrder];
    newOrder.splice(draggedIndex, 1);
    newOrder.splice(dropIndex, 0, draggedItemId);

    updateItemOrder(newOrder);
    setDragOverItemId(null);
    setDraggedItemId(null);
  };

  const handleItemDragStart = (itemId: string) => {
    setDraggedItemId(itemId);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Breadcrumb />
      
      <div className="p-4 bg-white border-b border-gray-200 flex gap-4 items-center">
        <div className="flex-1 flex gap-2 items-center max-w-2xl">
          <div className="flex-1 relative flex items-center">
            <FiSearch className="absolute left-3 text-gray-500 pointer-events-none" size={18} />
            <input
              type="text"
              className="flex-1 pl-10 pr-4 py-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-primary transition-colors"
              placeholder="Buscar arquivos e pastas..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          {isSearchMode && (
            <button
              className="bg-gray-100 border border-gray-300 rounded px-3 py-2 cursor-pointer text-sm hover:bg-gray-200 transition-colors flex items-center justify-center"
              onClick={handleClearSearch}
              aria-label="Limpar busca"
            >
              <FiX size={16} />
            </button>
          )}
        </div>
        {!isSearchMode && (
          <button
            className="bg-primary text-white border-none px-6 py-3 rounded-md text-sm font-medium cursor-pointer hover:bg-primary-dark transition-colors flex items-center justify-center"
            onClick={() => {
              setShowCreateForm(!showCreateForm);
              setError(null);
            }}
          >
            <FiPlus size={18} className="mr-2" />
            Criar Novo
          </button>
        )}
      </div>

      {showCreateForm && (
        <div className="m-4 p-6 bg-white border border-gray-200 rounded-lg shadow-md">
          <div className="mb-4">
            <label className="flex flex-col gap-2 font-medium text-gray-800">
              Tipo:
              <select
                className="p-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary transition-colors"
                value={itemType}
                onChange={(e) => {
                  setItemType(e.target.value as 'file' | 'folder');
                  setError(null);
                }}
              >
                <option value="folder">Pasta</option>
                <option value="file">Arquivo</option>
              </select>
            </label>
          </div>

          <div className="mb-4">
            <label className="flex flex-col gap-2 font-medium text-gray-800">
              Nome:
              <input
                type="text"
                className="p-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary transition-colors"
                value={newItemName}
                onChange={(e) => {
                  setNewItemName(e.target.value);
                  setError(null);
                }}
                placeholder="Digite o nome"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCreate();
                  }
                }}
              />
            </label>
          </div>

          {itemType === 'file' && (
            <div className="mb-4">
              <label className="flex flex-col gap-2 font-medium text-gray-800">
                Tamanho (bytes):
                <input
                  type="number"
                  className="p-3 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary transition-colors"
                  value={newItemSize}
                  onChange={(e) => {
                    setNewItemSize(e.target.value);
                    setError(null);
                  }}
                  placeholder="0"
                  min="0"
                />
              </label>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded mb-4 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleCreate}
              className="bg-primary text-white border-none px-6 py-3 rounded text-sm font-medium cursor-pointer hover:bg-primary-dark transition-colors"
            >
              Criar
            </button>
            <button
              onClick={() => {
                setShowCreateForm(false);
                setNewItemName('');
                setNewItemSize('');
                setError(null);
              }}
              className="bg-gray-100 text-gray-800 border border-gray-300 px-6 py-3 rounded text-sm font-medium cursor-pointer hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 relative">
        {isSearchMode && searchQuery.trim() && (
          <div className="p-3 bg-primary-light text-primary rounded-md mb-4 text-sm">
            {searchResults.length > 0 ? (
              <p>Encontrados {searchResults.length} resultado(s) para "{searchQuery}"</p>
            ) : (
              <p>Nenhum resultado encontrado para "{searchQuery}"</p>
            )}
          </div>
        )}
        {currentItems.length === 0 ? (
          <div className="text-center py-16 px-8 text-gray-600">
            <p>{isSearchMode ? 'Nenhum resultado encontrado' : 'Esta pasta está vazia'}</p>
            <p className="text-sm mt-2 text-gray-500">
              {isSearchMode
                ? 'Tente uma busca diferente'
                : 'Use o botão "Criar Novo" para adicionar arquivos ou pastas'}
            </p>
          </div>
        ) : (
          currentItems.map((item) => (
            <FileItem
              key={item.id}
              item={item}
              showPath={isSearchMode}
              onDragStart={() => handleItemDragStart(item.id)}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver(item.id)}
              onDrop={handleDrop(item.id)}
              isDragging={draggedItemId === item.id}
              isDragOver={dragOverItemId === item.id}
            />
          ))
        )}
      </div>
    </div>
  );
}
