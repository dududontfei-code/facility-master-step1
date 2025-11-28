import { useState } from 'react'
import { 
  FacilityMasterStep1, 
  FacilityPIC, 
  FacilityACCTime, 
  FacilityTime,
  InboundAcceptance,
  Prefecture,
  FacilityType,
  AccommodationType,
  StarRating,
  ReservationRequired,
  ActiveStatus
} from '../types'
import FacilityPicModal from '../modals/FacilityPicModal'
import FacilityACCTimeModal from '../modals/FacilityACCTimeModal'
import FacilityTimeModal from '../modals/FacilityTimeModal'
import './FacilityStep1Page.css'

const PREFECTURES: Prefecture[] = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
]

const FACILITY_TYPES: { value: FacilityType; label: string }[] = [
  { value: 'ACC', label: 'ACC（宿泊）' },
  { value: 'RST', label: 'RST（レストラン）' },
  { value: 'SPT', label: 'SPT（スポーツ）' },
  { value: 'VHL', label: 'VHL（車両）' },
  { value: 'OTH', label: 'OTH（その他）' }
]

const ACCOMMODATION_TYPES: AccommodationType[] = [
  'ホテル', '旅館', '民宿', 'ペンション', 'その他'
]

const STAR_RATINGS: StarRating[] = ['1', '2', '3', '4', '5']

function FacilityStep1Page() {
  // L1: 主表單狀態
  const [formData, setFormData] = useState<FacilityMasterStep1>({
    inboundAcceptance: '可能',
    prefecture: '',
    facilityTypes: [],
    nameJa: '',
    nameEn: '',
    nameZh: '',
    shortName: '',
    tel: '',
    fax: '',
    email: '',
    address: '',
    officialWebsite: '',
    reservationRequired: '要',
    contactMethods: [],
    memo: '',
    activeStatus: '有効'
  })

  // L2: 子表單資料
  const [pics, setPics] = useState<FacilityPIC[]>([])
  const [accTimes, setAccTimes] = useState<FacilityACCTime[]>([])
  const [facilityTimes, setFacilityTimes] = useState<FacilityTime[]>([])

  // Modal 顯示狀態
  const [showPicModal, setShowPicModal] = useState(false)
  const [showACCTimeModal, setShowACCTimeModal] = useState(false)
  const [showTimeModal, setShowTimeModal] = useState(false)
  const [timeModalType, setTimeModalType] = useState<'RST' | 'SPT' | 'VHL'>('RST')

  // 驗證錯誤
  const [errors, setErrors] = useState<Record<string, string>>({})

  // 檢查設施種類是否包含 ACC
  const hasACC = formData.facilityTypes.includes('ACC')
  
  // 檢查設施種類是否包含 RST/SPT/VHL
  const hasRST = formData.facilityTypes.includes('RST')
  const hasSPT = formData.facilityTypes.includes('SPT')
  const hasVHL = formData.facilityTypes.includes('VHL')
  const hasTimeSetting = hasRST || hasSPT || hasVHL

  // 處理事前確認・インバウンド受入變更
  const handleInboundAcceptanceChange = (value: InboundAcceptance) => {
    setFormData(prev => ({
      ...prev,
      inboundAcceptance: value,
      inboundAcceptanceReason: value === '不可' ? prev.inboundAcceptanceReason : undefined,
      activeStatus: value === '不可' ? '無効' : prev.activeStatus
    }))
  }

  // 處理設施種類變更
  const handleFacilityTypeChange = (type: FacilityType, checked: boolean) => {
    setFormData(prev => {
      const newTypes = checked
        ? [...prev.facilityTypes, type]
        : prev.facilityTypes.filter(t => t !== type)
      
      // 如果移除 ACC，清除相關欄位
      if (!newTypes.includes('ACC')) {
        return {
          ...prev,
          facilityTypes: newTypes,
          accommodationType: undefined,
          starRating: undefined
        }
      }
      
      return { ...prev, facilityTypes: newTypes }
    })
  }

  // 驗證表單
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // 事前確認：選「不可」時原因必填
    if (formData.inboundAcceptance === '不可' && !formData.inboundAcceptanceReason?.trim()) {
      newErrors.inboundAcceptanceReason = '原因を入力してください'
    }

    // 基本情報必填欄位
    if (!formData.prefecture) {
      newErrors.prefecture = '都道府県を選択してください'
    }
    if (formData.facilityTypes.length === 0) {
      newErrors.facilityTypes = '施設種類を選択してください'
    }
    if (!formData.nameJa.trim()) {
      newErrors.nameJa = '日文名称を入力してください'
    }
    if (!formData.shortName.trim()) {
      newErrors.shortName = '略称を入力してください'
    }
    if (!formData.tel.trim()) {
      newErrors.tel = 'TELを入力してください'
    }
    if (!formData.email.trim()) {
      newErrors.email = 'E-mailを入力してください'
    }
    if (!formData.address.trim()) {
      newErrors.address = '住所を入力してください'
    }

    // ACC 相關必填
    if (hasACC) {
      if (!formData.accommodationType) {
        newErrors.accommodationType = '宿泊タイプを選択してください'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // 下書き保存
  const handleSaveDraft = () => {
    if (!validateForm()) {
      alert('入力内容に誤りがあります。確認してください。')
      return
    }

    const allData = {
      mainForm: formData,
      pics,
      accTimes,
      facilityTimes
    }
    console.log('下書き保存:', allData)
    alert('下書き保存しました（コンソールを確認）')
  }

  // 次へ
  const handleNext = () => {
    if (!validateForm()) {
      alert('入力内容に誤りがあります。確認してください。')
      return
    }

    console.log('Step2 へ進む')
    alert('Step2 へ進む（実装予定）')
  }

  // 開啟時間設定 Modal
  const handleOpenTimeModal = (type: 'RST' | 'SPT' | 'VHL') => {
    setTimeModalType(type)
    setShowTimeModal(true)
  }

  return (
    <div className="facility-step1-page">
      <h1 className="page-title">Step1. 基本情報</h1>

      <div className="form-container">
        {/* L1: 事前確認・インバウンド受入 */}
        <section className="form-section">
          <h2 className="section-title">事前確認・インバウンド受入</h2>
          <div className="form-group">
            <label>インバウンド受入</label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  value="可能"
                  checked={formData.inboundAcceptance === '可能'}
                  onChange={(e) => handleInboundAcceptanceChange(e.target.value as InboundAcceptance)}
                />
                可能
              </label>
              <label>
                <input
                  type="radio"
                  value="不可"
                  checked={formData.inboundAcceptance === '不可'}
                  onChange={(e) => handleInboundAcceptanceChange(e.target.value as InboundAcceptance)}
                />
                不可
              </label>
            </div>
          </div>

          {formData.inboundAcceptance === '不可' && (
            <>
              <div className="form-group">
                <label>原因 <span className="required">*</span></label>
                <textarea
                  value={formData.inboundAcceptanceReason || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, inboundAcceptanceReason: e.target.value }))}
                  rows={3}
                  className={errors.inboundAcceptanceReason ? 'error' : ''}
                />
                {errors.inboundAcceptanceReason && (
                  <span className="error-message">{errors.inboundAcceptanceReason}</span>
                )}
              </div>
              {formData.activeStatus === '無効' && (
                <div className="warning-message">
                  ⚠️ インバウンド受入が「不可」の場合、「有・無効」は自動的に「無効」に設定されます。
                </div>
              )}
            </>
          )}
        </section>

        {/* L1: 基本情報 */}
        <section className="form-section">
          <h2 className="section-title">基本情報</h2>
          
          <div className="form-group">
            <label>都道府県 <span className="required">*</span></label>
            <select
              value={formData.prefecture}
              onChange={(e) => setFormData(prev => ({ ...prev, prefecture: e.target.value as Prefecture }))}
              className={errors.prefecture ? 'error' : ''}
            >
              <option value="">選択してください</option>
              {PREFECTURES.map(pref => (
                <option key={pref} value={pref}>{pref}</option>
              ))}
            </select>
            {errors.prefecture && (
              <span className="error-message">{errors.prefecture}</span>
            )}
          </div>

          <div className="form-group">
            <label>施設種類 <span className="required">*</span></label>
            <div className="checkbox-group">
              {FACILITY_TYPES.map(type => (
                <label key={type.value}>
                  <input
                    type="checkbox"
                    checked={formData.facilityTypes.includes(type.value)}
                    onChange={(e) => handleFacilityTypeChange(type.value, e.target.checked)}
                  />
                  {type.label}
                </label>
              ))}
            </div>
            {errors.facilityTypes && (
              <span className="error-message">{errors.facilityTypes}</span>
            )}
          </div>

          {hasACC && (
            <>
              <div className="form-group">
                <label>宿泊タイプ <span className="required">*</span></label>
                <select
                  value={formData.accommodationType || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, accommodationType: e.target.value as AccommodationType }))}
                  className={errors.accommodationType ? 'error' : ''}
                >
                  <option value="">選択してください</option>
                  {ACCOMMODATION_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.accommodationType && (
                  <span className="error-message">{errors.accommodationType}</span>
                )}
              </div>

              <div className="form-group">
                <label>星付</label>
                <select
                  value={formData.starRating || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, starRating: e.target.value as StarRating }))}
                >
                  <option value="">選択してください</option>
                  {STAR_RATINGS.map(rating => (
                    <option key={rating} value={rating}>{rating}つ星</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label>日文名称 <span className="required">*</span></label>
            <input
              type="text"
              value={formData.nameJa}
              onChange={(e) => setFormData(prev => ({ ...prev, nameJa: e.target.value }))}
              className={errors.nameJa ? 'error' : ''}
            />
            {errors.nameJa && (
              <span className="error-message">{errors.nameJa}</span>
            )}
          </div>

          <div className="form-group">
            <label>英文名称</label>
            <input
              type="text"
              value={formData.nameEn}
              onChange={(e) => setFormData(prev => ({ ...prev, nameEn: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>中文名称</label>
            <input
              type="text"
              value={formData.nameZh}
              onChange={(e) => setFormData(prev => ({ ...prev, nameZh: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>略称 <span className="required">*</span></label>
            <input
              type="text"
              value={formData.shortName}
              onChange={(e) => setFormData(prev => ({ ...prev, shortName: e.target.value }))}
              className={errors.shortName ? 'error' : ''}
            />
            {errors.shortName && (
              <span className="error-message">{errors.shortName}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>TEL <span className="required">*</span></label>
              <input
                type="tel"
                value={formData.tel}
                onChange={(e) => setFormData(prev => ({ ...prev, tel: e.target.value }))}
                className={errors.tel ? 'error' : ''}
              />
              {errors.tel && (
                <span className="error-message">{errors.tel}</span>
              )}
            </div>

            <div className="form-group">
              <label>FAX</label>
              <input
                type="tel"
                value={formData.fax}
                onChange={(e) => setFormData(prev => ({ ...prev, fax: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label>E-mail <span className="required">*</span></label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className={errors.email ? 'error' : ''}
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label>住所 <span className="required">*</span></label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              rows={2}
              className={errors.address ? 'error' : ''}
            />
            {errors.address && (
              <span className="error-message">{errors.address}</span>
            )}
          </div>

          <div className="form-group">
            <label>公式サイト</label>
            <input
              type="url"
              value={formData.officialWebsite}
              onChange={(e) => setFormData(prev => ({ ...prev, officialWebsite: e.target.value }))}
            />
          </div>
        </section>

        {/* L1: 予約要否 */}
        <section className="form-section">
          <h2 className="section-title">予約要否</h2>
          <div className="form-group">
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  value="要"
                  checked={formData.reservationRequired === '要'}
                  onChange={(e) => setFormData(prev => ({ ...prev, reservationRequired: e.target.value as ReservationRequired }))}
                />
                要
              </label>
              <label>
                <input
                  type="radio"
                  value="不要"
                  checked={formData.reservationRequired === '不要'}
                  onChange={(e) => setFormData(prev => ({ ...prev, reservationRequired: e.target.value as ReservationRequired }))}
                />
                不要
              </label>
            </div>
          </div>
        </section>

        {/* L1: 連絡方法 */}
        <section className="form-section">
          <h2 className="section-title">連絡方法</h2>
          <div className="form-group">
            <div className="checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={formData.contactMethods.includes('システム')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: [...prev.contactMethods, 'システム']
                      }))
                    } else {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: prev.contactMethods.filter(m => m !== 'システム')
                      }))
                    }
                  }}
                />
                システム
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={formData.contactMethods.includes('E-mail')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: [...prev.contactMethods, 'E-mail']
                      }))
                    } else {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: prev.contactMethods.filter(m => m !== 'E-mail')
                      }))
                    }
                  }}
                />
                E-mail
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={formData.contactMethods.includes('Fax')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: [...prev.contactMethods, 'Fax']
                      }))
                    } else {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: prev.contactMethods.filter(m => m !== 'Fax')
                      }))
                    }
                  }}
                />
                Fax
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={formData.contactMethods.includes('施設マニュアル')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: [...prev.contactMethods, '施設マニュアル']
                      }))
                    } else {
                      setFormData(prev => ({
                        ...prev,
                        contactMethods: prev.contactMethods.filter(m => m !== '施設マニュアル')
                      }))
                    }
                  }}
                />
                施設マニュアル
              </label>
            </div>
            {/* TODO: 根據 PDF 實作互斥邏輯 */}
          </div>
        </section>

        {/* L1: Check-IN/OUT 設定摘要（ACC 時顯示） */}
        {hasACC && (
          <section className="form-section">
            <h2 className="section-title">
              Check-IN/OUT 設定
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowACCTimeModal(true)}
                title="設定を開く"
              >
                ⚙️
              </button>
            </h2>
            {accTimes.length === 0 ? (
              <p className="summary-empty">設定がありません</p>
            ) : (
              <div className="summary-list">
                {accTimes
                  .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                  .map(acc => (
                    <div key={acc.id} className="summary-item">
                      <div>
                        <strong>Check-IN:</strong> {acc.checkInTime} / 
                        <strong> Check-OUT:</strong> {acc.checkOutTime}
                      </div>
                      {acc.earlyCheckInPossible && acc.earlyCheckInTime && (
                        <div>Early Check-IN: {acc.earlyCheckInTime} {acc.earlyCheckInFee && `(+${acc.earlyCheckInFee}${acc.earlyCheckInFeeUnit})`}</div>
                      )}
                      {acc.lateCheckOutPossible && acc.lateCheckOutTime && (
                        <div>Late Check-OUT: {acc.lateCheckOutTime} {acc.lateCheckOutFee && `(+${acc.lateCheckOutFee}${acc.lateCheckOutFeeUnit})`}</div>
                      )}
                      {acc.activeStatus === '無効' && <span className="inactive-badge">無効</span>}
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        {/* L1: 営業時間設定摘要（RST/SPT/VHL 時顯示） */}
        {hasTimeSetting && (
          <section className="form-section">
            <h2 className="section-title">
              営業時間設定
              {hasRST && (
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => handleOpenTimeModal('RST')}
                  title="RST 設定を開く"
                >
                  ⚙️ RST
                </button>
              )}
              {hasSPT && (
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => handleOpenTimeModal('SPT')}
                  title="SPT 設定を開く"
                >
                  ⚙️ SPT
                </button>
              )}
              {hasVHL && (
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => handleOpenTimeModal('VHL')}
                  title="VHL 設定を開く"
                >
                  ⚙️ VHL
                </button>
              )}
            </h2>
            {facilityTimes.length === 0 ? (
              <p className="summary-empty">設定がありません</p>
            ) : (
              <div className="summary-list">
                {facilityTimes.map(time => (
                  <div key={time.id} className="summary-item">
                    <div>
                      <strong>[{time.type}]</strong> {time.timeFrom} - {time.timeTo}
                      {time.periodSetting === 'あり' && time.periodFrom && time.periodTo && (
                        <span> ({time.periodFrom} ～ {time.periodTo})</span>
                      )}
                      {time.weekdays.length > 0 && (
                        <span> [曜日: {time.weekdays.map(d => ['日', '月', '火', '水', '木', '金', '土'][d]).join(', ')}]</span>
                      )}
                    </div>
                    {time.memo && <div className="memo-text">{time.memo}</div>}
                    {time.activeStatus === '無効' && <span className="inactive-badge">無効</span>}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* L1: 担当者情報 */}
        <section className="form-section">
          <h2 className="section-title">
            担当者情報
            <button
              type="button"
              className="add-button"
              onClick={() => setShowPicModal(true)}
            >
              ＋ 新規
            </button>
          </h2>
          {pics.length === 0 ? (
            <p className="summary-empty">担当者が登録されていません</p>
          ) : (
            <div className="summary-list">
              {pics.map(pic => (
                <div key={pic.id} className="summary-item">
                  <div>
                    <strong>{pic.name}</strong>
                    {pic.isMain && <span className="main-badge">主要担当</span>}
                    {pic.department && <span> ({pic.department})</span>}
                  </div>
                  <div>
                    {pic.useRepresentativeTel ? '代表TEL使用' : pic.tel && `TEL: ${pic.tel}`} / 
                    {pic.useRepresentativeFax ? '代表FAX使用' : pic.fax && `FAX: ${pic.fax}`} / 
                    E-mail: {pic.email}
                  </div>
                  {pic.sendList && <span className="send-list-badge">発送リスト</span>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* L1: メモ */}
        <section className="form-section">
          <h2 className="section-title">メモ</h2>
          <div className="form-group">
            <textarea
              value={formData.memo}
              onChange={(e) => setFormData(prev => ({ ...prev, memo: e.target.value }))}
              rows={5}
            />
          </div>
        </section>

        {/* L1: 有・無効 */}
        <section className="form-section">
          <h2 className="section-title">有・無効</h2>
          <div className="form-group">
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  value="有効"
                  checked={formData.activeStatus === '有効'}
                  onChange={(e) => setFormData(prev => ({ ...prev, activeStatus: e.target.value as ActiveStatus }))}
                  disabled={formData.inboundAcceptance === '不可'}
                />
                有効
              </label>
              <label>
                <input
                  type="radio"
                  value="無効"
                  checked={formData.activeStatus === '無効'}
                  onChange={(e) => setFormData(prev => ({ ...prev, activeStatus: e.target.value as ActiveStatus }))}
                />
                無効
              </label>
            </div>
          </div>
        </section>

        {/* 操作按鈕 */}
        <div className="action-buttons">
          <button type="button" className="btn btn-secondary" onClick={handleSaveDraft}>
            下書き保存
          </button>
          <button type="button" className="btn btn-primary" onClick={handleNext}>
            次へ▶
          </button>
        </div>
      </div>

      {/* L2: Modal */}
      {showPicModal && (
        <FacilityPicModal
          onClose={() => setShowPicModal(false)}
          onSave={(newPics) => {
            setPics(newPics)
            setShowPicModal(false)
          }}
          existingPics={pics}
          representativeTel={formData.tel}
          representativeFax={formData.fax}
        />
      )}

      {showACCTimeModal && (
        <FacilityACCTimeModal
          onClose={() => setShowACCTimeModal(false)}
          onSave={(newAccTimes) => {
            setAccTimes(newAccTimes)
            setShowACCTimeModal(false)
          }}
          existingAccTimes={accTimes}
        />
      )}

      {showTimeModal && (
        <FacilityTimeModal
          onClose={() => setShowTimeModal(false)}
          onSave={(newTimes) => {
            // 合併新時間設定（同一 type 的會覆蓋）
            setFacilityTimes(prev => {
              const filtered = prev.filter(t => t.type !== timeModalType)
              return [...filtered, ...newTimes]
            })
            setShowTimeModal(false)
          }}
          existingTimes={facilityTimes.filter(t => t.type === timeModalType)}
          type={timeModalType}
        />
      )}
    </div>
  )
}

export default FacilityStep1Page
