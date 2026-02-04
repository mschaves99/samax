export type FileType = 'file' | 'folder';

export interface FileSystemItem {
  id: string;
  name: string;
  type: FileType;
  size: number;
  parentId: string | null;
  createdAt: number;
  updatedAt: number;
  order?: number;
  children?: FileSystemItem[];
}

export interface FileSystemState {
  items: FileSystemItem[];
  currentPath: string[];
  currentFolderId: string | null;
}
