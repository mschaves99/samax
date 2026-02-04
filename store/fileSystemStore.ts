import { create } from 'zustand';
import { FileSystemItem, FileSystemState } from '@/types/fileSystem';
import { StorageService } from '@/services/storage';
import { calculateFolderSize } from '@/utils/fileSize';

interface FileSystemStore extends FileSystemState {
  loadItems: () => void;
  navigateToFolder: (folderId: string | null) => void;
  navigateToPath: (path: string[]) => void;
  createFolder: (name: string) => void;
  createFile: (name: string, size: number) => void;
  deleteItem: (itemId: string) => void;
  moveItem: (itemId: string, targetFolderId: string | null) => void;
  updateFolderSizes: () => void;
  getCurrentFolderItems: () => FileSystemItem[];
  getPathItems: () => FileSystemItem[];
  getAllItems: () => FileSystemItem[];
  searchItems: (query: string) => FileSystemItem[];
  updateItemOrder: (itemIds: string[]) => void;
}

export const useFileSystemStore = create<FileSystemStore>((set, get) => ({
  items: [],
  currentPath: [],
  currentFolderId: null,

  loadItems: () => {
    const items = StorageService.getAllItems();
    set({ items });
    
    const { currentFolderId } = get();
    const rootFolder = items.find(item => item.parentId === null);
    
    if (currentFolderId === null || (rootFolder && currentFolderId === rootFolder.id)) {
      if (rootFolder) {
        get().navigateToFolder(rootFolder.id);
      }
    }
  },

  navigateToFolder: (folderId: string | null) => {
    const { items } = get();
    const path: FileSystemItem[] = [];
    let currentId: string | null = folderId;

    while (currentId !== null) {
      const item = items.find(i => i.id === currentId);
      if (item) {
        path.unshift(item);
        currentId = item.parentId;
      } else {
        break;
      }
    }

    set({
      currentFolderId: folderId,
      currentPath: path.map(p => p.id),
    });
  },

  navigateToPath: (path: string[]) => {
    if (path.length === 0) {
      const rootFolder = get().items.find(item => item.parentId === null);
      if (rootFolder) {
        get().navigateToFolder(rootFolder.id);
      }
      return;
    }

    const lastFolderId = path[path.length - 1];
    get().navigateToFolder(lastFolderId);
  },

  createFolder: (name: string) => {
    const { items, currentFolderId } = get();
    
    const existingNames = items
      .filter(item => item.parentId === currentFolderId)
      .map(item => item.name.toLowerCase());
    
    if (existingNames.includes(name.toLowerCase())) {
      throw new Error(`Já existe um item com o nome "${name}" nesta pasta`);
    }

    const newFolder: FileSystemItem = {
      id: `folder-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      type: 'folder',
      size: 0,
      parentId: currentFolderId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    StorageService.saveItem(newFolder);
    get().updateFolderSizes();
  },

  createFile: (name: string, size: number) => {
    const { items, currentFolderId } = get();

    const existingNames = items
      .filter(item => item.parentId === currentFolderId)
      .map(item => item.name.toLowerCase());
    
    if (existingNames.includes(name.toLowerCase())) {
      throw new Error(`Já existe um item com o nome "${name}" nesta pasta`);
    }

    const newFile: FileSystemItem = {
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      type: 'file',
      size: size,
      parentId: currentFolderId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    StorageService.saveItem(newFile);
    get().updateFolderSizes();
  },

  deleteItem: (itemId: string) => {
    const deleteRecursive = (id: string) => {
      const allItems = StorageService.getAllItems();
      const children = allItems.filter(item => item.parentId === id);
      children.forEach(child => {
        deleteRecursive(child.id);
      });
      StorageService.deleteItem(id);
    };

    deleteRecursive(itemId);
    get().updateFolderSizes();
  },

  updateFolderSizes: () => {
    const allItems = StorageService.getAllItems();
    const folders = allItems.filter(item => item.type === 'folder');
    
    folders.forEach(folder => {
      const size = calculateFolderSize(folder.id, allItems);
      if (folder.size !== size) {
        StorageService.updateItemSize(folder.id, size);
      }
    });
    
    const updatedItems = StorageService.getAllItems();
    set({ items: updatedItems });
  },

  getCurrentFolderItems: () => {
    const { items, currentFolderId } = get();
    const rootFolder = items.find(i => i.parentId === null);
    const isRoot = currentFolderId === null || currentFolderId === rootFolder?.id;
    
    return items
      .filter(item => {
        if (item.id === rootFolder?.id) {
          return false;
        }
        
        if (isRoot) {
          return item.parentId === null || item.parentId === rootFolder?.id;
        }
        return item.parentId === currentFolderId;
      })
      .sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order;
        }
        if (a.order !== undefined) return -1;
        if (b.order !== undefined) return 1;
        if (a.type !== b.type) {
          return a.type === 'folder' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
  },

  getPathItems: () => {
    const { items, currentPath } = get();
    const pathItems = currentPath.map(id => items.find(item => item.id === id)).filter(Boolean) as FileSystemItem[];
    return pathItems.filter(item => item.parentId !== null);
  },

  getAllItems: () => {
    return get().items;
  },

  searchItems: (query: string) => {
    const { items } = get();
    if (!query.trim()) {
      return [];
    }

    const searchTerm = query.toLowerCase().trim();
    const results: FileSystemItem[] = [];

    const searchRecursive = (parentId: string | null) => {
      const children = items.filter(item => item.parentId === parentId);
      
      for (const item of children) {
        if (item.name.toLowerCase().includes(searchTerm)) {
          results.push(item);
        }
        
        if (item.type === 'folder') {
          searchRecursive(item.id);
        }
      }
    };

    searchRecursive(null);
    
    return results;
  },

  moveItem: (itemId: string, targetFolderId: string | null) => {
    const { items } = get();
    const item = items.find(i => i.id === itemId);
    
    if (!item) {
      throw new Error('Item não encontrado');
    }

    const rootFolder = items.find(i => i.parentId === null);
    const actualTargetFolderId = targetFolderId === null && rootFolder ? rootFolder.id : targetFolderId;

    if (item.type === 'folder' && actualTargetFolderId) {
      const isDescendant = (folderId: string, checkId: string | null): boolean => {
        if (checkId === null) return false;
        const checkItem = items.find(i => i.id === checkId);
        if (!checkItem) return false;
        if (checkItem.id === folderId) return true;
        return isDescendant(folderId, checkItem.parentId);
      };

      if (isDescendant(itemId, actualTargetFolderId)) {
        throw new Error('Não é possível mover uma pasta para dentro de si mesma');
      }
    }

    const isMovingToRoot = actualTargetFolderId === rootFolder?.id;
    const targetItems = items.filter(i => {
      if (i.id === rootFolder?.id) return false;
      
      if (isMovingToRoot) {
        return i.parentId === null || i.parentId === rootFolder?.id;
      }
      return i.parentId === actualTargetFolderId;
    });
    
    const existingName = targetItems.find(
      i => i.id !== itemId && i.name.toLowerCase() === item.name.toLowerCase()
    );

    if (existingName) {
      throw new Error(`Já existe um item com o nome "${item.name}" na pasta de destino`);
    }

    if (!rootFolder) {
      throw new Error('Pasta raiz não encontrada');
    }
    const finalParentId = isMovingToRoot ? rootFolder.id : actualTargetFolderId;
    const updatedItem = {
      ...item,
      parentId: finalParentId,
      updatedAt: Date.now(),
    };

    StorageService.saveItem(updatedItem);
    
    const allItems = StorageService.getAllItems();
    set({ items: allItems });
    
    get().updateFolderSizes();
  },

  updateItemOrder: (itemIds: string[]) => {
    const { items, currentFolderId } = get();
    
    itemIds.forEach((itemId, index) => {
      const item = items.find(i => i.id === itemId && i.parentId === currentFolderId);
      if (item) {
        const updatedItem = {
          ...item,
          order: index,
          updatedAt: Date.now(),
        };
        StorageService.saveItem(updatedItem);
      }
    });

    get().loadItems();
  },
}));
