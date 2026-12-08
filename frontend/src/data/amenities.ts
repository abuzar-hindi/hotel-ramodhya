export interface AmenityItem {
  id?: string;
  name: string;
  description?: string;
  icon: string;
  categoryId?: string;
  categoryName?: string;
  showOnHome?: boolean;
}

export interface AmenityCategoryGroup {
  id: string;
  name: string;
  sortOrder: number;
  amenities: AmenityItem[];
}
