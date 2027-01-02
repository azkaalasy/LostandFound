export type ItemCategory =
  | 'Elektronik'
  | 'Kartu'
  | 'Dompet'
  | 'Kunci'
  | 'Lainnya';

export type ItemReportType = 'found' | 'lost';

export type ItemStatus = 'lost' | 'returned';

export type SecurityTier = 'tier_1' | 'tier_2';

export type TimeFilter = 'all' | 'today' | 'week' | 'two_weeks' | 'month' | 'custom';

export type AppRoute =
  | { name: 'home' }
  | { name: 'notifications' }
  | { name: 'profile' }
  | { name: 'search'; initialCategory?: ItemCategory | 'Semua' }
  | { name: 'detail'; itemId: string; from?: 'home' | 'search' | 'handover' }
  | { name: 'report'; initialType?: ItemReportType }
  | { name: 'report-success'; itemId: string }
  | { name: 'claim'; itemId: string }
  | { name: 'claim-success'; claimId: string }
  | { name: 'verification'; verifSubTab?: 'incoming' | 'history' }
  | { name: 'handover'; claimId: string };

export interface LostFoundItem {
  id: string;
  code: string;
  title: string;
  category: ItemCategory;
  type: ItemReportType;
  status: ItemStatus;
  securityTier: SecurityTier;
  location: string;
  shortNote: string;
  description: string;
  imageUrl: string;
  reportedAt: string; // ISO string
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:mm
  reporterName: string;
  reporterContact: string;
  reporterEmail?: string;
  pickupPoint?: string;
}

export type ClaimStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export interface ClaimPhotoMeta {
  fileName: string;
  sizeKb: number;
  uploadedAt: string;
  previewUrl?: string;
}

export interface ClaimRequest {
  id: string;
  ticketId: string;
  itemId: string;
  tier: SecurityTier;
  claimantName: string;
  uniqueTrait: string;
  phone?: string;
  email?: string;
  additionalNote?: string;
  selfiePhoto?: ClaimPhotoMeta;
  ktpPhoto?: ClaimPhotoMeta;
  securityLogConsent?: boolean;
  createdAt: string; // ISO string
  status: ClaimStatus;
  verificationStatus: string;
  handoverNote?: string;
  completedAt?: string;
  decisionAt?: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  variant?: 'success' | 'info' | 'error';
}
