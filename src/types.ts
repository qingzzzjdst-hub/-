export type LocationStatus = '待确认' | '已归档' | '识别失败';

export interface Plan {
  id: string;
  date: string;
  locationIds: string[];
  status: 'upcoming' | 'archived';
}

export interface Location {
  id: string;
  name: string;
  country?: string;
  city: string;
  address: string;
  type: string;
  reason: string;
  source: '小红书' | '截图' | '手动';
  originalLink?: string;
  status: LocationStatus;
  lat: number;
  lng: number;
  tags: string[];
  createdAt: string;
  visited?: boolean;
}

export type Language = 'zh' | 'en';

export type ViewState = 'import' | 'library' | 'map' | 'profile' | 'plan-library';
