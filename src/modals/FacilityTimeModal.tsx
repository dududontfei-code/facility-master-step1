import { useState } from 'react'
import { FacilityTime, FacilityTimeType, ActiveStatus } from '../types'
import './Modal.css'

interface FacilityTimeModalProps {
  onClose: () => void
  onSave: (times: FacilityTime[]) => void
  existingTimes: FacilityTime[]
  type: FacilityTimeType
}

// L2: Facility_RST/SPT/VHL_Time Modal
function FacilityTimeModal({ onClose, onSave, existingTimes, type }: FacilityTimeModalProps) {
  const [times, setTimes] = useState<FacilityTime[]>(
    existingTimes.length > 0 
      ? existingTimes 
      : [{
          id: crypto.randomUUID(),
          type,
          periodSetting: 'なし',
          weekdays: [],
          timeFrom: '',
          timeTo: '',
          activeStatus: '有効'
        }]
  )

  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({})

  const typeLabels: Record<FacilityTimeType, string> = {
    RST: 'レストラン',
    SPT: 'スポーツ',
    VHL: '車両'
  }

  const weekdays = [
    { value: 0, label: '日' },
    { value: 1, label: '月' },
    { value: 2, label: '火' },
    { value: 3, label: '水' },
    { value: 4, label: '木' },
    { value: 5, label: '金' },
    { value: 6, label: '土' }
  ]

  const updateTime = (id: string, updates: Partial<FacilityTime>) => {
    setTimes(prev => prev.map(time => 
      time.id === id ? { ...time, ...updates } : time
    ))
  }

  const toggleWeekday = (timeId: string, weekday: number) => {
    setTimes(prev => prev.map(time => {
      if (time.id !== timeId) return time
      const weekdays = time.weekdays.includes(weekday)
        ? time.weekdays.filter(w => w !== weekday)
        : [...time.weekdays, weekday]
      return { ...time, weekdays }
    }))
  }

  const addNewTime = () => {
    setTimes(prev => [...prev, {
      id: crypto.randomUUID(),
      type,
      periodSetting: 'なし',
      weekdays: [],
      timeFrom: '',
      timeTo: '',
      activeStatus: '有効'
    }])
  }

  const removeTime = (id: string) => {
    setTimes(prev => prev.filter(time => time.id !== id))
  }

  const validate = (): boolean => {
    const newErrors: Record<string, Record<string, string>> = {}
    let isValid = true

    times.forEach((time, index) => {
      const timeErrors: Record<string, string> = {}
      
      if (!time.timeFrom.trim()) {
        timeErrors.timeFrom = '開始時間を入力してください'
        isValid = false
      }
      if (!time.timeTo.trim()) {
        timeErrors.timeTo = '終了時間を入力してください'
        isValid = false
      }

      if (time.periodSetting === 'あり') {
        if (!time.periodFrom) {
          timeErrors.periodFrom = '期間 From を入力してください'
          isValid = false
        }
        if (!time.periodTo) {
          timeErrors.periodTo = '期間 To を入力してください'
          isValid = false
        }
      }

      if (Object.keys(timeErrors).length > 0) {
        newErrors[index] = timeErrors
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

    onSave(times)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{typeLabels[type]} 営業時間設定</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {times.map((time, index) => (
            <div key={time.id} className="time-form-block">
              <h3>設定 {index + 1}</h3>

              <div className="form-group">
                <label>期間/曜日により設定</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      value="あり"
                      checked={time.periodSetting === 'あり'}
                      onChange={(e) => updateTime(time.id, { periodSetting: e.target.value as 'あり' | 'なし' })}
                    />
                    あり
                  </label>
                  <label>
                    <input
                      type="radio"
                      value="なし"
                      checked={time.periodSetting === 'なし'}
                      onChange={(e) => updateTime(time.id, { periodSetting: e.target.value as 'あり' | 'なし' })}
                    />
                    なし
                  </label>
                </div>
              </div>

              {time.periodSetting === 'あり' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>期間 From <span className="required">*</span></label>
                      <input
                        type="date"
                        value={time.periodFrom || ''}
                        onChange={(e) => updateTime(time.id, { periodFrom: e.target.value })}
                        className={errors[index]?.periodFrom ? 'error' : ''}
                      />
                      {errors[index]?.periodFrom && (
                        <span className="error-message">{errors[index].periodFrom}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label>期間 To <span className="required">*</span></label>
                      <input
                        type="date"
                        value={time.periodTo || ''}
                        onChange={(e) => updateTime(time.id, { periodTo: e.target.value })}
                        className={errors[index]?.periodTo ? 'error' : ''}
                      />
                      {errors[index]?.periodTo && (
                        <span className="error-message">{errors[index].periodTo}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>曜日</label>
                    <div className="checkbox-group">
                      {weekdays.map(day => (
                        <label key={day.value}>
                          <input
                            type="checkbox"
                            checked={time.weekdays.includes(day.value)}
                            onChange={() => toggleWeekday(time.id, day.value)}
                          />
                          {day.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label>時間（開始） <span className="required">*</span></label>
                  <input
                    type="time"
                    value={time.timeFrom}
                    onChange={(e) => updateTime(time.id, { timeFrom: e.target.value })}
                    className={errors[index]?.timeFrom ? 'error' : ''}
                  />
                  {errors[index]?.timeFrom && (
                    <span className="error-message">{errors[index].timeFrom}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>時間（終了） <span className="required">*</span></label>
                  <input
                    type="time"
                    value={time.timeTo}
                    onChange={(e) => updateTime(time.id, { timeTo: e.target.value })}
                    className={errors[index]?.timeTo ? 'error' : ''}
                  />
                  {errors[index]?.timeTo && (
                    <span className="error-message">{errors[index].timeTo}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>備註</label>
                <textarea
                  value={time.memo || ''}
                  onChange={(e) => updateTime(time.id, { memo: e.target.value })}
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
                      checked={time.activeStatus === '有効'}
                      onChange={(e) => updateTime(time.id, { activeStatus: e.target.value as ActiveStatus })}
                    />
                    有効
                  </label>
                  <label>
                    <input
                      type="radio"
                      value="無効"
                      checked={time.activeStatus === '無効'}
                      onChange={(e) => updateTime(time.id, { activeStatus: e.target.value as ActiveStatus })}
                    />
                    無効
                  </label>
                </div>
              </div>

              {times.length > 1 && (
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeTime(time.id)}
                >
                  削除
                </button>
              )}
            </div>
          ))}

          <button type="button" className="btn-add" onClick={addNewTime}>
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

export default FacilityTimeModal
