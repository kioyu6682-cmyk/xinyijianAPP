import type { ClothingItem } from '../types';
import whiteTshirtImage from '../assets/wardrobe-items/white-tshirt.png';
import blueJeansImage from '../assets/wardrobe-items/blue-jeans.png';
import blackPufferImage from '../assets/wardrobe-items/black-puffer.png';
import beigeTrenchImage from '../assets/wardrobe-items/beige-trench.png';
import stripedDressImage from '../assets/wardrobe-items/striped-dress.png';
import grayHoodieImage from '../assets/wardrobe-items/gray-hoodie.png';
import whiteSneakersImage from '../assets/wardrobe-items/white-sneakers.png';
import blackHandbagImage from '../assets/wardrobe-items/black-handbag.png';

const ITEM_IMAGES: Record<string, string> = {
  'offline-1': whiteTshirtImage,
  'offline-2': blueJeansImage,
  'offline-3': blackPufferImage,
  'offline-4': beigeTrenchImage,
  'offline-5': stripedDressImage,
  'offline-6': grayHoodieImage,
  'offline-7': whiteSneakersImage,
  'offline-8': blackHandbagImage,
  'mock-1': whiteTshirtImage,
  'mock-2': blueJeansImage,
  'mock-3': blackPufferImage,
  'mock-4': beigeTrenchImage,
  'mock-5': stripedDressImage,
  'mock-6': grayHoodieImage,
  'mock-7': whiteSneakersImage,
  'mock-8': blackHandbagImage,
  w1: whiteTshirtImage,
  w2: beigeTrenchImage,
  w3: blueJeansImage,
  w4: grayHoodieImage,
  w5: stripedDressImage,
};

export const getWardrobeItemImage = (item: ClothingItem) =>
  ITEM_IMAGES[item.id] || item.images?.[0] || item.thumbnail;
