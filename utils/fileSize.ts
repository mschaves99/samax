export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function calculateFolderSize(
  folderId: string,
  allItems: Array<{ id: string; type: 'file' | 'folder'; size: number; parentId: string | null }>
): number {
  const folder = allItems.find(item => item.id === folderId);
  if (!folder || folder.type !== 'folder') {
    return 0;
  }

  let totalSize = 0;
  
  const directChildren = allItems.filter(item => item.parentId === folderId);
  
  for (const child of directChildren) {
    if (child.type === 'file') {
      totalSize += child.size;
    } else if (child.type === 'folder') {
      totalSize += calculateFolderSize(child.id, allItems);
    }
  }
  
  return totalSize;
}
