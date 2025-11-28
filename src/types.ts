// L1: Facility_Master_Step1_Common 型別定義

// 事前確認・インバウンド受入
export type InboundAcceptance = '可能' | '不可'

// 都道府県
export type Prefecture = 
  | '北海道' | '青森県' | '岩手県' | '宮城県' | '秋田県' | '山形県' | '福島県'
  | '茨城県' | '栃木県' | '群馬県' | '埼玉県' | '千葉県' | '東京都' | '神奈川県'
  | '新潟県' | '富山県' | '石川県' | '福井県' | '山梨県' | '長野県' | '岐阜県'
  | '静岡県' | '愛知県' | '三重県' | '滋賀県' | '京都府' | '大阪府' | '兵庫県'
  | '奈良県' | '和歌山県' | '鳥取県' | '島根県' | '岡山県' | '広島県' | '山口県'
  | '徳島県' | '香川県' | '愛媛県' | '高知県' | '福岡県' | '佐賀県' | '長崎県'
  | '熊本県' | '大分県' | '宮崎県' | '鹿児島県' | '沖縄県'

// 施設種類
export type FacilityType = 'ACC' | 'RST' | 'SPT' | 'VHL' | 'OTH'

// 宿泊タイプ
export type AccommodationType = 'ホテル' | '旅館' | '民宿' | 'ペンション' | 'その他'

// 星付
export type StarRating = '1' | '2' | '3' | '4' | '5'

// 予約要否
export type ReservationRequired = '要' | '不要'

// 連絡方法
export type ContactMethod = 'システム' | 'E-mail' | 'Fax' | '施設マニュアル'

// 有・無効
export type ActiveStatus = '有効' | '無効'

// L1: 主表單資料
export interface FacilityMasterStep1 {
  // 事前確認・インバウンド受入
  inboundAcceptance: InboundAcceptance
  inboundAcceptanceReason?: string // 選「不可」時必填

  // 基本情報
  prefecture: Prefecture | ''
  facilityTypes: FacilityType[] // 複選
  accommodationType?: AccommodationType // 施設種類含 ACC 時顯示
  starRating?: StarRating // 施設種類含 ACC 時顯示
  nameJa: string
  nameEn: string
  nameZh: string
  shortName: string
  tel: string
  fax: string
  email: string
  address: string
  officialWebsite: string

  // 予約要否
  reservationRequired: ReservationRequired

  // 連絡方法
  contactMethods: ContactMethod[]

  // メモ
  memo: string

  // 有・無効
  activeStatus: ActiveStatus
}

// L2: Facility_PIC (担当者情報)
export interface FacilityPIC {
  id: string
  name: string // 必填
  department?: string
  departmentPosition?: string
  tel?: string
  fax?: string
  email: string // 必填
  useRepresentativeTel: boolean // 代表 TEL を使用
  useRepresentativeFax: boolean // 代表 FAX を使用
  sendList: boolean // 発送リスト
  isMain: boolean // 主要担当
}

// L2: Facility_ACC_Time (Check-IN/OUT 設定)
export interface FacilityACCTime {
  id: string
  checkInTime: string // 必填
  checkOutTime: string // 必填
  earlyCheckInPossible: boolean
  earlyCheckInTime?: string
  earlyCheckInFee?: number
  earlyCheckInFeeUnit?: string // 追加料金單位
  lateCheckInPossible: boolean
  lateCheckInTime?: string
  lateCheckInFee?: number
  lateCheckInFeeUnit?: string
  earlyCheckOutPossible: boolean
  earlyCheckOutTime?: string
  earlyCheckOutFee?: number
  earlyCheckOutFeeUnit?: string
  lateCheckOutPossible: boolean
  lateCheckOutTime?: string
  lateCheckOutFee?: number
  lateCheckOutFeeUnit?: string
  memo?: string
  activeStatus: ActiveStatus
  createdAt: string // 建立時間（用於排序）
}

// L2: Facility_RST/SPT/VHL_Time (営業時間設定)
export type FacilityTimeType = 'RST' | 'SPT' | 'VHL'

export interface FacilityTime {
  id: string
  type: FacilityTimeType
  periodSetting: 'あり' | 'なし' // 期間/曜日により設定
  periodFrom?: string // 期間 From
  periodTo?: string // 期間 To
  weekdays: number[] // 曜日複選 (0=日, 1=月, ..., 6=土)
  timeFrom: string // 必填
  timeTo: string // 必填
  memo?: string
  activeStatus: ActiveStatus
}
