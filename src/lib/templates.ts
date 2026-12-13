export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  text: string;
  fontHeading: 'serif' | 'sans';
  heroStyle: 'full' | 'split' | 'centered';
  cardStyle: 'rounded' | 'square' | 'elevated';
}

export const templates: Template[] = [
  { id: 'maison', name: 'Maison', description: 'Luxury fashion', category: 'Fashion', primary: '#171717', secondary: '#D6C5AD', accent: '#C65D3B', bg: '#F8F5EF', text: '#171717', fontHeading: 'serif', heroStyle: 'split', cardStyle: 'square' },
  { id: 'circuit', name: 'Circuit', description: 'Modern electronics', category: 'Electronics', primary: '#0A0A0A', secondary: '#1F2937', accent: '#3B82F6', bg: '#000000', text: '#FFFFFF', fontHeading: 'sans', heroStyle: 'full', cardStyle: 'rounded' },
  { id: 'bloom', name: 'Bloom', description: 'Cosmetics & skincare', category: 'Cosmetics', primary: '#F4A6B8', secondary: '#FFE4E9', accent: '#C65D3B', bg: '#FFF8FA', text: '#4A2730', fontHeading: 'serif', heroStyle: 'centered', cardStyle: 'rounded' },
  { id: 'habitat', name: 'Habitat', description: 'Furniture & interior', category: 'Home', primary: '#4A3F35', secondary: '#E8DFD3', accent: '#8B6F47', bg: '#FAF7F2', text: '#2D2620', fontHeading: 'serif', heroStyle: 'split', cardStyle: 'square' },
  { id: 'market', name: 'Market', description: 'Grocery & daily', category: 'Grocery', primary: '#2D7A2D', secondary: '#FFE8A3', accent: '#F39C12', bg: '#FFFFFF', text: '#1A3A1A', fontHeading: 'sans', heroStyle: 'centered', cardStyle: 'rounded' },
  { id: 'atelier', name: 'Atelier', description: 'Handmade products', category: 'Handmade', primary: '#B8C9A3', secondary: '#D6C5AD', accent: '#C65D3B', bg: '#F8F5EF', text: '#3D3D3D', fontHeading: 'serif', heroStyle: 'split', cardStyle: 'elevated' },
  { id: 'mono', name: 'Mono', description: 'Minimalist accessories', category: 'Accessories', primary: '#000000', secondary: '#F0F0F0', accent: '#000000', bg: '#FFFFFF', text: '#000000', fontHeading: 'sans', heroStyle: 'centered', cardStyle: 'square' },
  { id: 'active', name: 'Active', description: 'Sports products', category: 'Sports', primary: '#FF4500', secondary: '#000000', accent: '#FFD700', bg: '#0A0A0A', text: '#FFFFFF', fontHeading: 'sans', heroStyle: 'full', cardStyle: 'rounded' },
  { id: 'littlejoy', name: 'Little Joy', description: 'Toys & family', category: 'Toys', primary: '#FFB6C1', secondary: '#87CEEB', accent: '#FFD700', bg: '#FFFEF5', text: '#333333', fontHeading: 'serif', heroStyle: 'centered', cardStyle: 'rounded' },
  { id: 'chapter', name: 'Chapter', description: 'Books & stationery', category: 'Books', primary: '#8B4513', secondary: '#F5DEB3', accent: '#DAA520', bg: '#FFFAF0', text: '#2D1810', fontHeading: 'serif', heroStyle: 'split', cardStyle: 'square' },
  { id: 'gifthouse', name: 'Gift House', description: 'Gifts & celebrations', category: 'Gifts', primary: '#C71585', secondary: '#FFD700', accent: '#FF69B4', bg: '#FFF0F5', text: '#4A0032', fontHeading: 'serif', heroStyle: 'centered', cardStyle: 'elevated' },
  { id: 'bazaar', name: 'Bazaar', description: 'General retail', category: 'General', primary: '#1E40AF', secondary: '#FBBF24', accent: '#DC2626', bg: '#FFFFFF', text: '#111827', fontHeading: 'sans', heroStyle: 'full', cardStyle: 'rounded' },
];

export function getTemplate(id: string): Template {
  return templates.find(t => t.id === id) || templates[0];
}
