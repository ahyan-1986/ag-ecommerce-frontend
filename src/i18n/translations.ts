export type Language = 'en' | 'cn'

export const translations = {
  en: {
    brand: {
      name: 'Ascend Group',
      tagline: 'Rise · Glow · Reward',
      plantBased: 'Plant-Powered',
      noSugar: 'Zero Added Sugar',
    },
    nav: {
      home: 'Home',
      shop: 'Shop',
      plan: 'AG Plan',
      merchants: 'Mall Partners',
      login: 'Sign In',
      register: 'Join Free',
      dashboard: 'Dashboard',
    },
    aiChat: {
      title: 'Ascend Group AI Advisor',
      subtitle: '24/7 Wellness & Product Assistant',
      activeStatus: 'Online',
      greeting: 'Hello! I am the Ascend Group AI Advisor ✨ Ask me about Seabuck Elixir, Tribiotics, Lumibiotics, or your RM10 Welcome Voucher!',
      placeholder: 'Ask about Ascend wellness & beauty products...',
      thinking: 'Thinking...',
      quickPrompts: [
        'Tell me about Seabuck Elixir & Tribiotics',
        'Best products for skin glow?',
        'How do I claim my RM10 Welcome Voucher?',
      ],
    },
  },
  cn: {
    brand: {
      name: 'Ascend Group',
      tagline: '活力 · 焕采 · 共享',
      plantBased: '天然植萃',
      noSugar: '无添加蔗糖',
    },
    nav: {
      home: '首页',
      shop: '活力商城',
      plan: 'AG 奖励计划',
      merchants: '商家入驻',
      login: '登录',
      register: '免费注册',
      dashboard: '会员中心',
    },
    aiChat: {
      title: 'Ascend Group AI 顾问',
      subtitle: '24/7 营养搭配与产品咨询',
      activeStatus: '在线',
      greeting: '您好！我是 Ascend Group AI 顾问 ✨ 请问想了解 Seabuck Elixir、Tribiotics，还是 RM10 迎新礼券？',
      placeholder: '输入您的问题...',
      thinking: '正在思考...',
      quickPrompts: [
        'Seabuck Elixir 有什么功效？',
        '肠道健康推荐哪一款？',
        '如何领取 RM10 迎新礼券？',
      ],
    },
  },
}

export type TranslationDict = typeof translations.en
