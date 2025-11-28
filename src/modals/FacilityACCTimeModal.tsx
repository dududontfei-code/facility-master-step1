import { useState } from 'react'
import { FacilityACCTime, ActiveStatus } from '../types'
import './Modal.css'

interface FacilityACCTimeModalProps {
  onClose: () => void
  onSave: (accTimes: FacilityACCTime[]) => void
  existingAccTimes: FacilityACCTime[]
}

// L2: Facility_ACC_Time Modal
function FacilityACCTimeModal({ onClose, onSave, existingAccTimes }: FacilityACCTimeModalProps) {
  const [accTimes, setAccTimes] = useState<FacilityACCTime[]>(
    existingAccTimes.length > 0 
      ? existingAccTimes 
      : [{
          id: crypto.randomUUID(),
          checkInTime: '',
          checkOutTime: '',
          earlyCheckInPossible: false,
          lateCheckInPossible: false,
          earlyCheckOutPossible: false,
          lateCheckOutPossible: false,
          activeStatus: '有効',
          createdAt: new Date().toISOString()
        }]
  )

  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({})

  // TODO: 從 Master Table/SELECT 取得追加料金單位選項（目前先用 hard-code）
  const feeUnits = ['円', 'USD', 'EUR']

  const updateAccTime = (id: string, updates: Partial<FacilityACCTime>) => {
    setAccTimes(prev => prev.map(acc => 
      acc.id === id ? { ...acc, ...updates } : acc
    ))
  }

  const addNewAccTime = () => {
    setAccTimes(prev => [...prev, {
      id: crypto.randomUUID(),
      checkInTime: '',
      checkOutTime: '',
      earlyCheckInPossible: false,
      lateCheckInPossible: false,
      earlyCheckOutPossible: false,
      lateCheckOutPossible: false,
      activeStatus: '有効',
      createdAt: new Date().toISOString()
    }])
  }

  const removeAccTime = (id: string) => {
    setAccTimes(prev => prev.filter(acc => acc.id !== id))
  }

  const validate = (): boolean => {
    const newErrors: Record<string, Record<string, string>> = {}
    let isValid = true

    accTimes.forEach((acc, index) => {
      const accErrors: Record<string, string> = {}
      
      if (!acc.checkInTime.trim()) {
        accErrors.checkInTime = 'Check-IN時間を入力してください'
        isValid = false
      }
      if (!acc.checkOutTime.trim()) {
        accErrors.checkOutTime = 'Check-OUT時間を入力してください'
        isValid = false
      }

      if (Object.keys(accErrors).length > 0) {
        newErrors[index] = accErrors
      }
    })

    setErrors(newErrors)
    return isValid
  }

  const handleSave = () => {
    if (!validate()) {
      alert('入力内容に誤りがあります。確認してください。')
      return
    }

    onSave(accTimes)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Check-IN/OUT 設定</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {accTimes.map((acc, index) => (
            <div key={acc.id} className="acc-time-form-block">
              <h3>設定 {index + 1}</h3>

              <div className="form-row">
                <div className="form-group">
                  <label>Check-IN時間 <span className="required">*</span></label>
                  <input
                    type="time"
                    value={acc.checkInTime}
                    onChange={(e) => updateAccTime(acc.id, { checkInTime: e.target.value })}
                    className={errors[index]?.checkInTime ? 'error' : ''}
                  />
                  {errors[index]?.checkInTime && (
                    <span className="error-message">{errors[index].checkInTime}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Check-OUT時間 <span className="required">*</span></label>
                  <input
                    type="time"
                    value={acc.checkOutTime}
                    onChange={(e) => updateAccTime(acc.id, { checkOutTime: e.target.value })}
                    className={errors[index]?.checkOutTime ? 'error' : ''}
                  />
                  {errors[index]?.checkOutTime && (
                    <span className="error-message">{errors[index].checkOutTime}</span>
                  )}
                </div>
              </div>

              {/* Early Check-IN */}
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={acc.earlyCheckInPossible}
                    onChange={(e) => updateAccTime(acc.id, { earlyCheckInPossible: e.target.checked })}
                  />
                  Early Check-IN 可能
                </label>
                {acc.earlyCheckInPossible && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Early Check-IN時間</label>
                      <input
                        type="time"
                        value={acc.earlyCheckInTime || ''}
                        onChange={(e) => updateAccTime(acc.id, { earlyCheckInTime: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>追加料金</label>
                      <div className="form-row-inline">
                        <input
                          type="number"
                          value={acc.earlyCheckInFee || ''}
                          onChange={(e) => updateAccTime(acc.id, { earlyCheckInFee: e.target.value ? Number(e.target.value) : undefined })}
                          placeholder="金額"
                        />
                        <select
                          value={acc.earlyCheckInFeeUnit || ''}
                          onChange={(e) => updateAccTime(acc.id, { earlyCheckInFeeUnit: e.target.value })}
                        >
                          <option value="">単位</option>
                          {feeUnits.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Late Check-IN */}
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={acc.lateCheckInPossible}
                    onChange={(e) => updateAccTime(acc.id, { lateCheckInPossible: e.target.checked })}
                  />
                  Late Check-IN 可能
                </label>
                {acc.lateCheckInPossible && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Late Check-IN時間</label>
                      <input
                        type="time"
                        value={acc.lateCheckInTime || ''}
                        onChange={(e) => updateAccTime(acc.id, { lateCheckInTime: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>追加料金</label>
                      <div className="form-row-inline">
                        <input
                          type="number"
                          value={acc.lateCheckInFee || ''}
                          onChange={(e) => updateAccTime(acc.id, { lateCheckInFee: e.target.value ? Number(e.target.value) : undefined })}
                          placeholder="金額"
                        />
                        <select
                          value={acc.lateCheckInFeeUnit || ''}
                          onChange={(e) => updateAccTime(acc.id, { lateCheckInFeeUnit: e.target.value })}
                        >
                          <option value="">単位</option>
                          {feeUnits.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Early Check-OUT */}
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={acc.earlyCheckOutPossible}
                    onChange={(e) => updateAccTime(acc.id, { earlyCheckOutPossible: e.target.checked })}
                  />
                  Early Check-OUT 可能
                </label>
                {acc.earlyCheckOutPossible && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Early Check-OUT時間</label>
                      <input
                        type="time"
                        value={acc.earlyCheckOutTime || ''}
                        onChange={(e) => updateAccTime(acc.id, { earlyCheckOutTime: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>追加料金</label>
                      <div className="form-row-inline">
                        <input
                          type="number"
                          value={acc.earlyCheckOutFee || ''}
                          onChange={(e) => updateAccTime(acc.id, { earlyCheckOutFee: e.target.value ? Number(e.target.value) : undefined })}
                          placeholder="金額"
                        />
                        <select
                          value={acc.earlyCheckOutFeeUnit || ''}
                          onChange={(e) => updateAccTime(acc.id, { earlyCheckOutFeeUnit: e.target.value })}
                        >
                          <option value="">単位</option>
                          {feeUnits.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Late Check-OUT */}
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={acc.lateCheckOutPossible}
                    onChange={(e) => updateAccTime(acc.id, { lateCheckOutPossible: e.target.checked })}
                  />
                  Late Check-OUT 可能
                </label>
                {acc.lateCheckOutPossible && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Late Check-OUT時間</label>
                      <input
                        type="time"
                        value={acc.lateCheckOutTime || ''}
                        onChange={(e) => updateAccTime(acc.id, { lateCheckOutTime: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>追加料金</label>
                      <div className="form-row-inline">
                        <input
                          type="number"
                          value={acc.lateCheckOutFee || ''}
                          onChange={(e) => updateAccTime(acc.id, { lateCheckOutFee: e.target.value ? Number(e.target.value) : undefined })}
                          placeholder="金額"
                        />
                        <select
                          value={acc.lateCheckOutFeeUnit || ''}
                          onChange={(e) => updateAccTime(acc.id, { lateCheckOutFeeUnit: e.target.value })}
                        >
                          <option value="">単位</option>
                          {feeUnits.map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>備註</label>
                <textarea
                  value={acc.memo || ''}
                  onChange={(e) => updateAccTime(acc.id, { memo: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="form-group">
                <label>有・無効</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      value="有効"
                      checked={acc.activeStatus === '有効'}
                      onChange={(e) => updateAccTime(acc.id, { activeStatus: e.target.value as ActiveStatus })}
                    />
                    有効
                  </label>
                  <label>
                    <input
                      type="radio"
                      value="無効"
                      checked={acc.activeStatus === '無効'}
                      onChange={(e) => updateAccTime(acc.id, { activeStatus: e.target.value as ActiveStatus })}
                    />
                    無効
                  </label>
                </div>
              </div>

              {accTimes.length > 1 && (
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeAccTime(acc.id)}
                >
                  削除
                </button>
              )}
            </div>
          ))}

          <button type="button" className="btn-add" onClick={addNewAccTime}>
            ＋ 設定を追加
          </button>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            キャンセル
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

export default FacilityACCTimeModal
