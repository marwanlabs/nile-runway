export type Audience = 'everyone' | 'men' | 'boys' | 'girls';
export type LookAudience = Exclude<Audience, 'everyone'>;

export type Occasion = 'all' | 'tailored' | 'occasion' | 'evening' | 'casual';
export type LookOccasion = Exclude<Occasion, 'all'>;

export interface GarmentPiece {
  id: string;
  category: string;
  name: string;
  material: string;
  price: number;
  thumbnail: string;
  sizes: string[];
  defaultSize: string;
}

export interface RunwayLook {
  id: string;
  number: string;
  title: string;
  audience: LookAudience;
  occasions: LookOccasion[];
  primaryOccasionLabel: string;
  walkImage: string;
  heroImage: string;
  heroVideo?: string;
  pieces: GarmentPiece[];
  totalPrice: number;
  studioNote: string;
}

export interface CartItem {
  key: string;
  pieceId: string;
  lookId: string;
  lookTitle: string;
  lookNumber: string;
  piece: GarmentPiece;
  selectedSize: string;
  quantity: number;
}
