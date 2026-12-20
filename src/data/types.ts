export type CategoryAnimationStyle =
  | 'silk-lift'
  | 'curtain-reveal'
  | 'glide-horizontal'
  | 'hex-zoom'
  | 'editorial-split'
  | 'drift-parallax'
  | 'aperture-unveil'
  | 'cascade-flow'
  | 'golden-horizon';

export type PairingIntensity =
  | 'Delicate Floral'
  | 'Velvety & Botanical'
  | 'Deep & Woodland';

export type CheeseFamily =
  | 'Soft & Bloomy'
  | 'Aged & Nutty'
  | 'Fresh & Tangy'
  | 'Bold & Blue';

export type TeaFamily =
  | 'White & Green'
  | 'Floral Oolong'
  | 'Rich Black'
  | 'Spiced & Herbal';

export interface HoneyPairingProfile {
  intensity: PairingIntensity;
  idealMoment: string;
  cheese: {
    name: string;
    cheeseFamily: CheeseFamily;
    pairingNote: string;
    garnishTip: string;
  };
  tea: {
    name: string;
    teaFamily: TeaFamily;
    steepNote: string;
    pairingNote: string;
  };
}

export interface HoneyCategory {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  shortDescription: string;
  longDescription: string;
  image: string;
  accentHex: string;
  surfaceHex: string;
  textTone: 'dark' | 'light';
  animationStyle: CategoryAnimationStyle;
  showBeeAccent: boolean;
  showHoneyDripAfter: boolean;
  isActive: boolean;
  displayOrder: number;
  originNote: string;
  harvestSeason: string;
  pairingProfile: HoneyPairingProfile;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface HoneyProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  shortDescription: string;
  description: string;
  originalPrice: number;
  sellingPrice: number;
  weight: string;
  rating: number;
  reviewCount: number;
  stock: number;
  status: 'Active' | 'Draft' | 'Out of Stock';
  featured: boolean;
  bestSeller: boolean;
  images: string[];
  specifications: ProductSpecification[];
  tastingNotes: string;
  harvestBatch: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  variantLabel?: string;
  unitPriceOverride?: number;
}

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  weight: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderAddress {
  fullName: string;
  mobile: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface HoneyOrder {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  orderDate: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'Razorpay' | 'Cash on Delivery';
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  shippingAddress: OrderAddress;
  trackingNumber: string;
  paymentReferenceId?: string;
  giftNote?: string;
  gstNumber?: string;
  timeline: OrderTimelineEvent[];
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  mobile: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  dob: string;
  role: 'customer' | 'admin';
  status: 'Active' | 'Inactive';
  joinedDate: string;
  addresses: SavedAddress[];
}

export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  image: string;
  isActive: boolean;
  placement: 'Homepage Hero' | 'Shop Header' | 'Seasonal Promo';
}

export interface HomepageContent {
  heroEyebrow: string;
  heroHeadline: string;
  heroDescription: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  experienceHeading: string;
  experienceSubheading: string;
  experienceStory: string;
  whyChooseTitle: string;
  newsletterHeading: string;
  newsletterDescription: string;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  location: string;
  role: string;
  productName: string;
  rating: number;
  comment: string;
  date: string;
  status: 'Approved' | 'Pending' | 'Hidden';
  adminReply?: string;
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  date: string;
  status: 'New' | 'In Review' | 'Resolved';
  adminNote?: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedDate: string;
  source: string;
}

export interface PolicyDocument {
  id: 'privacy' | 'terms' | 'no-return';
  title: string;
  lastUpdated: string;
  intro: string;
  sections: { heading: string; body: string }[];
}

export interface WebsiteSettings {
  brandName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  currencySymbol: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  whatsappNumber: string;
}
