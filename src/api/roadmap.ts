import { apiClient } from './client'

export interface EngagementStatus {
  checkedInToday: boolean
  currentStreak: number
  nextRewardPoints: number
  sharesToday: number
  dailyShareCap: number
  spinsLeftToday: number
  birthdayEligible: boolean
  birthdayClaimed: boolean
  recentCheckIns: { id: string; checkInDate: string; streakDay: number; pointsAwarded: number }[]
  recentSpins: { id: string; spinDate: string; prizeLabel: string; prizeType: string; prizeValue: number }[]
}

export interface MarketingAsset {
  id: string
  title: string
  category: 'poster' | 'video' | 'script' | 'testimonial' | 'ai_class' | 'training' | string
  description: string
  content: string
  mediaUrl: string
  tag: string
  isActive: boolean
  sortOrder: number
}

export interface Merchant {
  id: string
  businessName: string
  brandName: string
  exclusiveCategory: string
  contactName: string
  contactEmail: string
  contactPhone: string
  bankName: string
  bankAccountNo: string
  commissionRate: number
  status: 'pending' | 'approved' | 'suspended'
  foundingPartner: boolean
  complimentaryBaGranted: boolean
  logoUrl: string
  description: string
  createdAt: string
}

export interface MerchantSettlement {
  id: string
  merchantId: string
  merchantName: string
  settlementNo: string
  periodLabel: string
  orderCount: number
  grossSales: number
  platformFee: number
  netPayout: number
  status: 'pending' | 'paid'
  paidAt?: string
  remark: string
  createdAt: string
}

export const roadmapApi = {
  // Member Engagement
  getEngagementStatus: () =>
    apiClient.get<EngagementStatus>('/me/engagement/status').then((r) => r.data),
  dailyCheckIn: () =>
    apiClient.post<{ streakDay: number; pointsAwarded: number }>('/me/engagement/check-in').then((r) => r.data),
  shareAndEarn: (data: { productId?: string; productName: string; platform: string }) =>
    apiClient.post<{ pointsAwarded: number }>('/me/engagement/share-earn', data).then((r) => r.data),
  playSpin: () =>
    apiClient.post<{ prizeLabel: string; prizeType: string; prizeValue: number }>('/me/engagement/play-spin').then((r) => r.data),
  claimBirthday: () =>
    apiClient.post<{ voucherCode: string }>('/me/engagement/birthday-claim').then((r) => r.data),

  // Marketing & Training Hub
  listMemberAssets: (category?: string) =>
    apiClient.get<{ items: MarketingAsset[] }>('/me/marketing-hub', { params: { category } }).then((r) => r.data),
  listAdminAssets: (category?: string) =>
    apiClient.get<{ items: MarketingAsset[] }>('/admin/marketing-hub', { params: { category } }).then((r) => r.data),
  createAsset: (data: Partial<MarketingAsset>) =>
    apiClient.post<MarketingAsset>('/admin/marketing-hub', data).then((r) => r.data),
  deleteAsset: (id: string) =>
    apiClient.delete(`/admin/marketing-hub/${id}`).then((r) => r.data),

  // Multi-Merchant Mall
  listPublicMerchants: () =>
    apiClient.get<{ items: Merchant[] }>('/public/merchants').then((r) => r.data),
  applyMerchant: (data: {
    businessName: string
    brandName: string
    exclusiveCategory: string
    contactName: string
    contactEmail: string
    contactPhone: string
    bankName?: string
    bankAccountNo?: string
    description?: string
  }) => apiClient.post<Merchant>('/public/merchants/apply', data).then((r) => r.data),
  listAdminMerchants: () =>
    apiClient.get<{ items: Merchant[] }>('/admin/merchants').then((r) => r.data),
  approveMerchant: (id: string) =>
    apiClient.post<Merchant>(`/admin/merchants/${id}/approve`).then((r) => r.data),
  suspendMerchant: (id: string) =>
    apiClient.post<Merchant>(`/admin/merchants/${id}/suspend`).then((r) => r.data),
  listSettlements: () =>
    apiClient.get<{ items: MerchantSettlement[] }>('/admin/merchants/settlements').then((r) => r.data),
  createSettlement: (merchantId: string, data: { periodLabel: string; grossSales: number; orderCount: number; remark?: string }) =>
    apiClient.post<MerchantSettlement>(`/admin/merchants/${merchantId}/settle`, data).then((r) => r.data),
  markSettlementPaid: (id: string) =>
    apiClient.post<MerchantSettlement>(`/admin/merchants/settlements/${id}/pay`).then((r) => r.data),
}
