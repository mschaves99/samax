'use client';

import React from 'react';
import { useFileSystemStore } from '@/store/fileSystemStore';
import { FiHome } from 'react-icons/fi';

export default function Breadcrumb() {
  const { getPathItems, navigateToPath } = useFileSystemStore();
  const pathItems = getPathItems();

  const handleClick = (index: number) => {
    const newPath = pathItems.slice(0, index + 1).map(item => item.id);
    navigateToPath(newPath);
  };

  return (
    <nav className="flex items-center p-4 bg-gray-100 border-b border-gray-200 flex-wrap gap-1" aria-label="Navegação">
      <button
        className="bg-transparent border-none cursor-pointer px-3 py-2 rounded text-sm text-primary hover:bg-primary-light transition-colors flex items-center"
        onClick={() => navigateToPath([])}
        aria-label="Ir para raiz"
      >
        <FiHome size={16} className="mr-2" />
        Raiz
      </button>
      {pathItems.map((item, index) => (
        <React.Fragment key={item.id}>
          <span className="text-gray-600 text-sm">/</span>
          <button
            className="bg-transparent border-none cursor-pointer px-3 py-2 rounded text-sm text-primary hover:bg-primary-light transition-colors"
            onClick={() => handleClick(index)}
            aria-label={`Ir para ${item.name}`}
          >
            {item.name}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
}
