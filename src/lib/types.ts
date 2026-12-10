export type Role = 'admin' | 'agent';

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  designation: string | null;
  initials: string;
  agency: string | null;
  permissions: Record<string, boolean>;
};

export type PropertyStatus = 'available' | 'reserved' | 'sold' | 'draft';
export type PropertyType = 'house' | 'land' | 'apartment' | 'commercial' | 'condominium' | 'villa';

export type Photo = { id: number; url: string };

export type Property = {
  id: number;
  reference_code: string;
  title: string;
  type: PropertyType;
  listing_type: 'sale' | 'rent';
  status: PropertyStatus;
  price: number;
  price_label: string;
  size_label: string;
  bedrooms: number | null;
  bathrooms: number | null;
  listed_date: string | null;
  description: string | null;
  map_url: string | null;
  location?: { id: number; name: string } | null;
  agent?: { id: number; name: string; phone: string | null } | null;
  cover_url: string | null;
  photos: Photo[];
  categories?: string[];
  amenities?: string[];
  owner?: { owner_name: string | null; owner_phone: string | null; owner_address: string | null } | null;
};

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'noshow';

export type Booking = {
  id: number;
  status: BookingStatus;
  status_label: string;
  channel: 'app' | 'portal' | 'phone';
  scheduled_at: string;
  notes: string | null;
  customer?: { id: number; name: string; phone: string; email: string | null };
  property?: { id: number; title: string; reference_code: string } | null;
  agent?: { id: number; name: string } | null;
};

export type Customer = {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  initials: string;
  bookings_count?: number;
  bookings?: Booking[];
};

export type InquiryStatus = 'new' | 'attended' | 'unattended';

export type Inquiry = {
  id: number;
  name: string;
  contact: string;
  message: string | null;
  status: InquiryStatus;
  created_at: string;
  property?: { id: number; title: string; reference_code: string } | null;
};

export type FacebookPost = {
  id: number;
  caption: string;
  hashtags: string[];
  status: 'published' | 'scheduled' | 'failed' | 'draft';
  scheduled_at: string | null;
  published_at: string | null;
  reach: number | null;
  property?: { id: number; title: string } | null;
};

export type Dashboard = {
  properties: { total: number; available: number; reserved: number; sold: number };
  bookings: { today: number; this_month: number; pending: number };
  inquiries: { active: number; unattended: number };
  sales: { value_sold_this_year: number; annual_target: number; target_percent: number | null };
  upcoming_bookings: Booking[];
  new_properties: Property[];
};

export type Lookups = {
  locations: { id: number; name: string }[];
  categories: { id: number; name: string }[];
  amenities: { id: number; name: string }[];
  agents: { id: number; name: string }[];
};

export type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; total: number };
};
