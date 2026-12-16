import type { ImageSourcePropType } from 'react-native';
import { API_URL } from '@/config';
import type { Category } from '@/types';

/** Photos that ship with the app. Pictures added in the admin panel come from the server instead. */
export const PHOTOS = {
  hero: require('../../assets/photos/hero.webp') as ImageSourcePropType,
  /** The same scene with empty space on the left for a headline. */
  heroWide: require('../../assets/photos/hero-wide.webp') as ImageSourcePropType,
  night: require('../../assets/photos/night.webp') as ImageSourcePropType,
  shop: require('../../assets/photos/shop.webp') as ImageSourcePropType,
};

export const CATEGORY_PHOTOS: Record<Category | '', ImageSourcePropType> = {
  '': require('../../assets/photos/all.webp') as ImageSourcePropType,
  formula: require('../../assets/photos/formula.webp') as ImageSourcePropType,
  diapers: require('../../assets/photos/diapers.webp') as ImageSourcePropType,
  wipes: require('../../assets/photos/wipes.webp') as ImageSourcePropType,
  feeding: require('../../assets/photos/feeding.webp') as ImageSourcePropType,
  colic: require('../../assets/photos/colic.webp') as ImageSourcePropType,
};

/** Uploaded pictures are stored as "/media/<id>" so they keep working if the server address changes. */
export const mediaUrl = (path: string): string => (path.startsWith('/media/') ? `${API_URL}${path}` : path);

/** The product's own photo, or its category's photo until the shop adds one. */
export const productPhoto = (item: { image?: string; category?: Category }): ImageSourcePropType =>
  item.image ? { uri: mediaUrl(item.image) } : CATEGORY_PHOTOS[item.category ?? ''];
