export type PermissionCategory = 'batches' | 'templates' | 'users' | 'results';

export interface PermissionDto {
  id: string;
  name: string;
  description: string;
  category: PermissionCategory;
}
