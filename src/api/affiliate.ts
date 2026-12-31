import { apiClient } from './client'
import type {
  AffiliateStats,
  AffiliateCommission,
  AffiliateSettings,
  MLMNetworkStats,
  MLMTreeNode,
  SponsorInfo,
  MemberDashboardResponse,
  PaginatedResponse,
} from '../types'

export const affiliateApi = {
  // ── Public ─────────────────────────────────────────────────────────────────
  verifyReferralCode: (code: string) =>
    apiClient
      .get<{ valid: boolean; referralCode: string; memberCode: string; sponsorName: string; memberRank: string }>(
        `/public/referral/${encodeURIComponent(code)}`
      )
      .then((r) => r.data),

  // ── Customer / Member ──────────────────────────────────────────────────────
  myDashboard: () =>
    apiClient.get<MemberDashboardResponse>('/me/dashboard').then((r) => r.data),

  myStats: () =>
    apiClient.get<AffiliateStats>('/me/affiliate/stats').then((r) => r.data),

  myNetworkStats: () =>
    apiClient.get<MLMNetworkStats>('/me/affiliate/network-stats').then((r) => r.data),

  mySponsor: () =>
    apiClient.get<SponsorInfo>('/me/affiliate/sponsor').then((r) => r.data),

  myNetworkTree: () =>
    apiClient.get<MLMTreeNode>('/me/affiliate/network-tree').then((r) => r.data),

  myCommissions: (params?: { page?: number; pageSize?: number }) =>
    apiClient
      .get<PaginatedResponse<AffiliateCommission>>('/me/affiliate/commissions', { params })
      .then((r) => r.data),

  // ── Admin ──────────────────────────────────────────────────────────────────
  listCommissions: (params?: { status?: string; page?: number }) =>
    apiClient
      .get<PaginatedResponse<AffiliateCommission>>('/admin/affiliate/commissions', { params })
      .then((r) => r.data),

  getSettings: () =>
    apiClient.get<AffiliateSettings>('/admin/affiliate/settings').then((r) => r.data),

  updateSettings: (data: {
    introducerRates?: Record<string, number>
    repurchaseRates?: Record<string, number>
    teamPerfGen1Rate?: number
    teamPerfGen2Rate?: number
    baIncentiveRate?: number
    baMentorshipRate?: number
    brandPartnerMinPv?: number
    brandAmbassadorMinPv?: number
    monthlyMinPersonalPv?: number
    dailySettlementDays?: number
    minPayoutAmt?: number
    withdrawalBelowMinFee?: number
    isActive?: boolean
  }) => apiClient.put<AffiliateSettings>('/admin/affiliate/settings', data).then((r) => r.data),

  approveCommission: (id: string) =>
    apiClient.post(`/admin/affiliate/commissions/${id}/approve`).then((r) => r.data),

  markPaid: (id: string) =>
    apiClient.post(`/admin/affiliate/commissions/${id}/pay`).then((r) => r.data),

  adminNetworkTree: (userId: string) =>
    apiClient.get<MLMTreeNode>(`/admin/affiliate/network/${userId}`).then((r) => r.data),

  // ── Admin Daily Bonus Process (Aameba origin/dev) ──────────────────────────
  listBonusRuns: (params?: { page?: number; pageSize?: number }) =>
    apiClient.get<PaginatedResponse<any>>('/admin/bonus/runs', { params }).then((r) => r.data),

  getBonusRunDetail: (id: string) =>
    apiClient.get<any>(`/admin/bonus/runs/${id}`).then((r) => r.data),

  calculateDailyBonus: (data: {
    stmtDate: string
    runType?: 'daily' | 'monthly'
    isRerun?: boolean
    includeAllUnbonused?: boolean
    ignore7DayHold?: boolean
  }) => apiClient.post<any>('/admin/bonus/runs/calculate', data).then((r) => r.data),

  confirmDailyBonus: (id: string) =>
    apiClient.post<any>(`/admin/bonus/runs/${id}/confirm`).then((r) => r.data),

  myBonusStatements: (params?: { page?: number; pageSize?: number }) =>
    apiClient.get<PaginatedResponse<any>>('/me/bonus/statements', { params }).then((r) => r.data),

  myBonusStatementDetail: (id: string) =>
    apiClient.get<any>(`/me/bonus/statements/${id}`).then((r) => r.data),

  adminBonusStatementDetail: (id: string) =>
    apiClient.get<any>(`/admin/bonus/statements/${id}`).then((r) => r.data),

  adminRankTrace: (userId: string) =>
    apiClient.get<any>(`/admin/users/${userId}/rank-trace`).then((r) => r.data),

  adminSetRank: (userId: string, rank: string) =>
    apiClient.put(`/admin/users/${userId}/rank`, { rank }).then((r) => r.data),
}
