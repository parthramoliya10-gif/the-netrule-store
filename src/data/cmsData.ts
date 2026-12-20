import {
  ContactInquiry,
  CustomerReview,
  HeroBanner,
  HomepageContent,
  NewsletterSubscriber,
  PolicyDocument,
  WebsiteSettings,
} from './types';
import { IMAGE_ASSETS } from './categories';

export const INITIAL_HOMEPAGE_CONTENT: HomepageContent = {
  heroEyebrow: 'Single-Origin Raw Harvests',
  heroHeadline: 'Liquid Gold, Gathered From Unspoiled Meadows.',
  heroDescription:
    'Cold-spun, unfiltered artisanal honey harvested in micro-batches from wild Indian forests and blooming highland valleys—preserving every delicate enzyme and floral note.',
  primaryCtaText: 'Shop All Honey',
  secondaryCtaText: 'Explore Nine Collections',
  experienceHeading: 'From Cedar Hive to Glass Jar, Nothing Heated or Hurried.',
  experienceSubheading: 'The Natural Honey Experience',
  experienceStory:
    'Our partner beekeepers migrate sustainably with seasonal blooms, leaving ample winter reserves for every colony. Each frame is uncapped by hand, gravity-strained through coarse linen to preserve golden pollen, and bottled in ultraviolet-shielded glass.',
  whyChooseTitle: 'Why Discerning Kitchens Choose The Natural Store',
  newsletterHeading: 'Join the Seasonal Harvest List',
  newsletterDescription:
    'Receive quiet dispatches when rare high-altitude batches, raw comb cuts, and seasonal botanical infusions leave our cellar.',
};

export const INITIAL_BANNERS: HeroBanner[] = [
  {
    id: 'ban-01',
    title: 'Winter Solstice High-Altitude Release',
    subtitle: 'Numbered glass jars harvested above 2,200 meters now open for pre-order.',
    ctaLabel: 'Explore Solstice Reserve',
    ctaLink: '/categories/honey-category-07',
    image: IMAGE_ASSETS.hero,
    isActive: true,
    placement: 'Homepage Hero',
  },
  {
    id: 'ban-02',
    title: 'Artisanal Festive Tasting Flights',
    subtitle: 'Three signature raw jars paired with a hand-turned olive wood dipper.',
    ctaLabel: 'Shop Gift Editions',
    ctaLink: '/categories/honey-category-09',
    image: IMAGE_ASSETS.infused,
    isActive: true,
    placement: 'Seasonal Promo',
  },
  {
    id: 'ban-03',
    title: 'Raw Unheated Comb Straight From The Frame',
    subtitle: 'Hand-trimmed beeswax comb sealed naturally by the colony.',
    ctaLabel: 'Discover Raw Comb',
    ctaLink: '/categories/honey-category-03',
    image: IMAGE_ASSETS.rawComb,
    isActive: false,
    placement: 'Shop Header',
  },
];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-01',
    customerName: 'Kavita Rao',
    location: 'Mumbai, Maharashtra',
    role: 'Pastry Chef & Culinary Instructor',
    productName: 'Golden Meadow Raw Reserve',
    rating: 5,
    comment:
      'Replaced commercial honey in our bakery tasting menu with The Natural Store’s Golden Meadow. The chamomile aroma survives gentle glazing and guests immediately ask which apiary it comes from.',
    date: '2026-11-29',
    status: 'Approved',
  },
  {
    id: 'rev-02',
    customerName: 'Dr. Siddharth Joshi',
    location: 'Ahmedabad, Gujarat',
    role: 'Holistic Nutritionist',
    productName: 'Deep Forest Mahogany Reserve',
    rating: 5,
    comment:
      'You can taste the absence of heat processing immediately. Rich, earthy, and slightly crystallized around the rim—exactly how genuine raw forest honey behaves in winter.',
    date: '2026-12-03',
    status: 'Approved',
  },
  {
    id: 'rev-03',
    customerName: 'Nandini Verma',
    location: 'Bengaluru, Karnataka',
    role: 'Architect & Home Baker',
    productName: 'Hand-Cut Raw Honeycomb Slab',
    rating: 5,
    comment:
      'Served the raw comb slab on a warm sourdough and burrata platter for ten dinner guests. Every jar arrived impeccably cushioned in honeycomb kraft paper with zero leakage.',
    date: '2026-12-07',
    status: 'Approved',
  },
  {
    id: 'rev-04',
    customerName: 'Devendra Singh',
    location: 'Jaipur, Rajasthan',
    role: 'Hospitality Director',
    productName: 'The Natural Store Grand Tasting Flight',
    rating: 4,
    comment:
      'Ordered twelve gift flights for boutique hotel suite welcomes. The linen box presentation and saffron infusion drew glowing notes from our international guests.',
    date: '2026-12-11',
    status: 'Pending',
  },
];

export const INITIAL_INQUIRIES: ContactInquiry[] = [
  {
    id: 'inq-01',
    fullName: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    mobile: '9811223344',
    subject: 'Corporate Gifting Inquiry — 50 Tasting Flights',
    message: 'We would love to customize fifty The Natural Store Grand Tasting Flight boxes with bespoke greeting cards for our January retreat in Udaipur.',
    date: '2026-12-12',
    status: 'New',
  },
  {
    id: 'inq-02',
    fullName: 'Vikramaditya Patel',
    email: 'vikram.p@example.com',
    mobile: '9879012345',
    subject: 'Batch NMR Lab Certificate Request',
    message: 'Could you please share the purity report for Batch #DF-2026-02 of the Deep Forest Mahogany Reserve?',
    date: '2026-12-09',
    status: 'Resolved',
    adminNote: 'Shared lab certificate PDF via email on Dec 10.',
  },
];

export const INITIAL_SUBSCRIBERS: NewsletterSubscriber[] = [
  { id: 'sub-01', email: 'kavita.chef@example.com', subscribedDate: '2026-11-12', source: 'Homepage Newsletter' },
  { id: 'sub-02', email: 'rohan.k@example.com', subscribedDate: '2026-11-28', source: 'Footer Form' },
  { id: 'sub-03', email: 'meera.nair@example.com', subscribedDate: '2026-12-04', source: 'Homepage Newsletter' },
  { id: 'sub-04', email: 'arjun.kapoor@example.com', subscribedDate: '2026-12-11', source: 'Checkout Opt-in' },
];

export const INITIAL_POLICIES: Record<'privacy' | 'terms' | 'no-return', PolicyDocument> = {
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    lastUpdated: 'December 15, 2026',
    intro:
      'Placeholder Legal Notice: This Privacy Policy is editable demonstration copy prepared for The Natural Store and has not undergone independent legal review. Please have qualified legal counsel review and tailor this policy before production launch.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you browse our storefront, create an account, or place an order, we may collect your full name, email address, Indian mobile number, delivery address, date of birth, and order preferences strictly to fulfill your orders and support your account.',
      },
      {
        heading: '2. How We Use Your Information',
        body: 'Your information is used to process and deliver honey shipments, communicate order tracking updates, respond to customer inquiries, and—only where you have opted in—send seasonal harvest notifications.',
      },
      {
        heading: '3. Payment Security',
        body: 'Online payments (when activated in production) will be processed securely through Razorpay. The Natural Store does not store full card numbers, CVV codes, or UPI PINs on its servers.',
      },
      {
        heading: '4. Data Protection & Your Rights',
        body: 'You may review, update, or request deletion of your profile information at any time from your Account Dashboard or by contacting our privacy desk at care@thenaturalstore.in.',
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms and Conditions',
    lastUpdated: 'December 15, 2026',
    intro:
      'Placeholder Legal Notice: These Terms and Conditions serve as editable template copy for frontend demonstration and are not legally reviewed counsel. Replace with attorney-approved terms prior to commercial operation.',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: 'By accessing or purchasing from The Natural Store, you agree to be bound by these terms, our Privacy Policy, and our No Return Policy governing natural food products.',
      },
      {
        heading: '2. Natural Product Characteristics',
        body: 'Raw, unheated honey naturally varies in color, aroma, and viscosity across floral seasons and may naturally crystallize in cooler temperatures. Natural crystallization is a hallmark of purity and not a product defect.',
      },
      {
        heading: '3. Pricing & Availability',
        body: 'All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless otherwise stated. Micro-batch harvests are subject to seasonal availability and may sell out without prior notice.',
      },
      {
        heading: '4. Shipping & Delivery',
        body: 'Orders are packed in protective glass-safe packaging and dispatched via trusted courier partners across India. Estimated delivery timelines are 3 to 7 business days depending on destination pincode.',
      },
    ],
  },
  'no-return': {
    id: 'no-return',
    title: 'No Return Policy',
    lastUpdated: 'December 15, 2026',
    intro:
      'Placeholder Legal Notice: This No Return Policy is editable sample content for storefront presentation and has not been formally reviewed by legal counsel. Customize as required under applicable Indian consumer protection regulations before launch.',
    sections: [
      {
        heading: '1. Food Safety & Hygiene Standard',
        body: 'Because raw artisanal honey and raw honeycomb are natural consumable food products, we maintain a strict No Return Policy once an order has been delivered and accepted. We cannot restock or resell opened or returned food jars.',
      },
      {
        heading: '2. Damaged or Broken Glass in Transit',
        body: 'Although every jar is cushioned in multi-layer honeycomb protection, if your parcel arrives with shattered glass, leakage, or an incorrect item, please share a clear unboxing photograph or short video within 24 hours of delivery to care@thenaturalstore.in.',
      },
      {
        heading: '3. Replacement Assessment',
        body: 'Upon verifying transit damage or fulfillment error, our team will arrange a complimentary replacement shipment at no additional cost, or issue store credit where the seasonal batch is sold out.',
      },
      {
        heading: '4. Order Cancellations',
        body: 'Orders may be cancelled prior to dispatch by contacting support with your Order ID. Once handed over to our courier partner, cancellations cannot be processed.',
      },
    ],
  },
};

export const INITIAL_SETTINGS: WebsiteSettings = {
  brandName: 'The Natural Store',
  tagline: 'Pure Raw Artisanal Honey',
  supportEmail: 'care@thenaturalstore.in',
  supportPhone: '+91 98250 44108',
  address: '14 Cedar Grove Estate, Near Botanical Reserve, Ahmedabad, Gujarat 380054, India',
  freeShippingThreshold: 1200,
  standardShippingFee: 90,
  currencySymbol: '₹',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  youtubeUrl: 'https://youtube.com',
  whatsappNumber: '+91 98250 44108',
};

export const MONTHLY_SALES_SERIES = [
  { month: 'Jul', revenue: 64200, orders: 44 },
  { month: 'Aug', revenue: 78500, orders: 53 },
  { month: 'Sep', revenue: 91400, orders: 61 },
  { month: 'Oct', revenue: 124800, orders: 86 },
  { month: 'Nov', revenue: 158900, orders: 109 },
  { month: 'Dec', revenue: 189400, orders: 128 },
];
