import { FileSystemItem } from '@/types/fileSystem';

const STORAGE_KEY = 'file-explorer-data';

export class StorageService {
  private static getItems(): FileSystemItem[] {
    if (typeof window === 'undefined') return [];
    
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const rootFolder: FileSystemItem = {
        id: 'root',
        name: 'Raiz',
        type: 'folder',
        size: 0,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      this.saveItems([rootFolder]);
      return [rootFolder];
    }
    
    return JSON.parse(stored);
  }

  private static saveItems(items: FileSystemItem[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  static getAllItems(): FileSystemItem[] {
    return this.getItems();
  }

  static saveItem(item: FileSystemItem): void {
    const items = this.getItems();
    const index = items.findIndex(i => i.id === item.id);
    
    if (index >= 0) {
      items[index] = item;
    } else {
      items.push(item);
    }
    
    this.saveItems(items);
  }

  static deleteItem(itemId: string): void {
    const items = this.getItems();
    const filtered = items.filter(i => i.id !== itemId);
    this.saveItems(filtered);
  }

  static getItemById(id: string): FileSystemItem | undefined {
    return this.getItems().find(item => item.id === id);
  }

  static getItemsByParentId(parentId: string | null): FileSystemItem[] {
    return this.getItems().filter(item => item.parentId === parentId);
  }

  static updateItemSize(itemId: string, size: number): void {
    const items = this.getItems();
    const index = items.findIndex(i => i.id === itemId);
    
    if (index >= 0) {
      items[index].size = size;
      items[index].updatedAt = Date.now();
      this.saveItems(items);
    }
  }
}
