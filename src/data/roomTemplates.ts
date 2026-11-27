import type { RoomTemplate } from '../types';

export const ROOM_TEMPLATES: RoomTemplate[] = [
  // Living Room — 100% empty rooms (bare walls & floors, zero furniture/accessories)
  {
    id: 'rt-living-001',
    name: 'Modern Living Room',
    nameAr: 'غرفة معيشة عصرية',
    category: 'Living Room',
    categoryAr: 'غرفة المعيشة',
    image: '/rooms/living-1.jpg',
    thumbnail: '/rooms/living-1.jpg',
    style: 'empty',
    description: 'Bright, empty modern living room — start designing!',
    descriptionAr: 'غرفة معيشة عصرية فارغة — ابدأ التصميم!',
  },
  {
    id: 'rt-living-002',
    name: 'Scandinavian Living Space',
    nameAr: 'غرفة معيشة اسكندنافية',
    category: 'Living Room',
    categoryAr: 'غرفة المعيشة',
    image: '/rooms/living-2.jpg',
    thumbnail: '/rooms/living-2.jpg',
    style: 'empty',
    description: 'Clean Scandinavian-style empty room, natural light.',
    descriptionAr: 'غرفة اسكندنافية فارغة بضوء طبيعي.',
  },
  {
    id: 'rt-living-003',
    name: 'Minimalist White Living',
    nameAr: 'غرفة معيشة بيضاء مينيمالست',
    category: 'Living Room',
    categoryAr: 'غرفة المعيشة',
    image: '/rooms/living-3.jpg',
    thumbnail: '/rooms/living-3.jpg',
    style: 'empty',
    description: 'All-white empty room canvas. Unlimited creativity!',
    descriptionAr: 'غرفة بيضاء فارغة. إبداع بلا حدود!',
  },
  // Bedroom — 100% empty rooms
  {
    id: 'rt-bedroom-001',
    name: 'Luxury Master Bedroom',
    nameAr: 'غرفة نوم رئيسية فاخرة',
    category: 'Bedroom',
    categoryAr: 'غرفة النوم',
    image: '/rooms/bedroom-1.jpg',
    thumbnail: '/rooms/bedroom-1.jpg',
    style: 'empty',
    description: 'Spacious empty bedroom with elegant architecture.',
    descriptionAr: 'غرفة نوم فارغة وفسيحة بمعمار أنيق.',
  },
  {
    id: 'rt-bedroom-002',
    name: 'Cozy Bedroom Suite',
    nameAr: 'جناح نوم دافئ',
    category: 'Bedroom',
    categoryAr: 'غرفة النوم',
    image: '/rooms/bedroom-2.jpg',
    thumbnail: '/rooms/bedroom-2.jpg',
    style: 'empty',
    description: 'Cozy empty bedroom suite, ready for your personal touch.',
    descriptionAr: 'جناح نوم فارغ ودافئ جاهز للمسة الشخصية.',
  },
  // Dining Room — 100% empty room
  {
    id: 'rt-dining-001',
    name: 'Contemporary Dining Room',
    nameAr: 'غرفة طعام معاصرة',
    category: 'Dining Room',
    categoryAr: 'غرفة الطعام',
    image: '/rooms/dining-1.jpg',
    thumbnail: '/rooms/dining-1.jpg',
    style: 'empty',
    description: 'Open empty dining area, perfect for a show-stopping table setup.',
    descriptionAr: 'منطقة طعام مفتوحة فارغة مثالية لإعداد مميز.',
  },
  // Home Office — 100% empty room
  {
    id: 'rt-office-001',
    name: 'Minimalist Home Office',
    nameAr: 'مكتب منزلي مينيمالست',
    category: 'Home Office',
    categoryAr: 'المكتب المنزلي',
    image: '/rooms/office-1.jpg',
    thumbnail: '/rooms/office-1.jpg',
    style: 'empty',
    description: 'Empty home office space — add your perfect desk setup.',
    descriptionAr: 'مساحة مكتب منزلي فارغة — أضف إعداد مكتبك المثالي.',
  },
  // Kids Room — 100% empty room
  {
    id: 'rt-kids-001',
    name: 'Playful Kids Room',
    nameAr: 'غرفة أطفال مرحة',
    category: 'Kids Room',
    categoryAr: 'غرفة الأطفال',
    image: '/rooms/kids-1.jpg',
    thumbnail: '/rooms/kids-1.jpg',
    style: 'empty',
    description: 'Bright, empty kids room ready for creative furniture.',
    descriptionAr: 'غرفة أطفال فارغة ومبهجة جاهزة للأثاث الإبداعي.',
  },
];

export const ROOM_CATEGORIES = [
  { id: 'all', name: 'All Rooms', nameAr: 'جميع الغرف' },
  { id: 'Living Room', name: 'Living Room', nameAr: 'غرفة المعيشة' },
  { id: 'Bedroom', name: 'Bedroom', nameAr: 'غرفة النوم' },
  { id: 'Dining Room', name: 'Dining Room', nameAr: 'غرفة الطعام' },
  { id: 'Home Office', name: 'Home Office', nameAr: 'المكتب المنزلي' },
  { id: 'Kids Room', name: 'Kids Room', nameAr: 'غرفة الأطفال' },
  { id: 'Entryway', name: 'Entryway', nameAr: 'المدخل' },
  { id: 'Outdoor Space', name: 'Outdoor Space', nameAr: 'المساحة الخارجية' },
];

export const WALL_COLORS = [
  { id: 'white', name: 'White', nameAr: 'أبيض', hex: '#FFFFFF' },
  { id: 'beige', name: 'Beige', nameAr: 'بيج', hex: '#F5F0E8' },
  { id: 'grey', name: 'Grey', nameAr: 'رمادي', hex: '#E8E8E8' },
  { id: 'cream', name: 'Cream', nameAr: 'كريمي', hex: '#FFF8E7' },
  { id: 'brown', name: 'Light Brown', nameAr: 'بني فاتح', hex: '#DEB887' },
];

export const FLOOR_TYPES = [
  { id: 'light-wood', name: 'Light Wood', nameAr: 'خشب فاتح', color: '#D4A76A' },
  { id: 'dark-wood', name: 'Dark Wood', nameAr: 'خشب داكن', color: '#5C3317' },
  { id: 'grey-tile', name: 'Grey Tile', nameAr: 'بلاط رمادي', color: '#9CA3AF' },
  { id: 'marble', name: 'Marble', nameAr: 'رخام', color: '#E8E8E8' },
  { id: 'beige-tile', name: 'Beige Tile', nameAr: 'بلاط بيج', color: '#D4B896' },
];

export const LIGHTING_OPTIONS = [
  { id: 'warm', name: 'Warm', nameAr: 'دافئ', filter: 'sepia(0.2) brightness(1.05)' },
  { id: 'neutral', name: 'Neutral', nameAr: 'محايد', filter: 'none' },
  { id: 'cool', name: 'Cool', nameAr: 'بارد', filter: 'hue-rotate(10deg) brightness(0.98)' },
];
