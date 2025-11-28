import { useState } from 'react'
import { FacilityPIC } from '../types'
import './Modal.css'

interface FacilityPicModalProps {
  onClose: () => void
  onSave: (pics: FacilityPIC[]) => void
  existingPics: FacilityPIC[]
  representativeTel: string
  representativeFax: string
}

// L2: Facility_PIC Modal
function FacilityPicModal({ onClose, onSave, existingPics, representativeTel, representativeFax }: FacilityPicModalProps) {
  const [pics, setPics] = useState<FacilityPIC[]>(existingPics.length > 0 ? existingPics : [{
    id: crypto.randomUUID(),
    name: '',
    email: '',
    useRepresentativeTel: false,
    useRepresentativeFax: false,
    sendList: false,
    isMain: existingPics.length === 0 // 第一筆預設為主要担当
  }])

  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({})

  const updatePic = (id: string, updates: Partial<FacilityPIC>) => {
    setPics(prev => prev.map(pic => 
      pic.id === id ? { ...pic, ...updates } : pic
    ))
  }

  const addNewPic = () => {
    setPics(prev => [...prev, {
      id: crypto.randomUUID(),
      name: '',
      email: '',
      useRepresentativeTel: false,
      useRepresentativeFax: false,
      sendList: false,
      isMain: false
    }])
  }

  const removePic = (id: string) => {
    setPics(prev => prev.filter(pic => pic.id !== id))
  }

  const validate = (): boolean => {
    const newErrors: Record<string, Record<string, string>> = {}
    let isValid = true

    pics.forEach((pic, index) => {
      const picErrors: Record<string, string> = {}
      
      if (!pic.name.trim()) {
        picErrors.name = '名前を入力してください'
        isValid = false
      }
      if (!pic.email.trim()) {
        picErrors.email = 'E-mailを入力してください'
        isValid = false
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pic.email)) {
        picErrors.email = '有効なE-mailアドレスを入力してください'
        isValid = false
      }

      if (Object.keys(picErrors).length > 0) {
        newErrors[index] = picErrors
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

    onSave(pics)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>担当者情報</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {pics.map((pic, index) => (
            <div key={pic.id} className="pic-form-block">
              <div className="form-group">
                <label>名前 <span className="required">*</span></label>
                <input
                  type="text"
                  value={pic.name}
                  onChange={(e) => updatePic(pic.id, { name: e.target.value })}
                  className={errors[index]?.name ? 'error' : ''}
                />
                {errors[index]?.name && (
                  <span className="error-message">{errors[index].name}</span>
                )}
              </div>

              <div className="form-group">
                <label>部署</label>
                <input
                  type="text"
                  value={pic.department || ''}
                  onChange={(e) => updatePic(pic.id, { department: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>役職</label>
                <input
                  type="text"
                  value={pic.departmentPosition || ''}
                  onChange={(e) => updatePic(pic.id, { departmentPosition: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>TEL</label>
                  <input
                    type="tel"
                    value={pic.tel || ''}
                    onChange={(e) => updatePic(pic.id, { tel: e.target.value })}
                    disabled={pic.useRepresentativeTel}
                  />
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={pic.useRepresentativeTel}
                      onChange={(e) => updatePic(pic.id, { useRepresentativeTel: e.target.checked })}
                    />
                    代表 TEL ({representativeTel || '未設定'}) を使用
                  </label>
                </div>

                <div className="form-group">
                  <label>FAX</label>
                  <input
                    type="tel"
                    value={pic.fax || ''}
                    onChange={(e) => updatePic(pic.id, { fax: e.target.value })}
                    disabled={pic.useRepresentativeFax}
                  />
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={pic.useRepresentativeFax}
                      onChange={(e) => updatePic(pic.id, { useRepresentativeFax: e.target.checked })}
                    />
                    代表 FAX ({representativeFax || '未設定'}) を使用
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>E-mail <span className="required">*</span></label>
                <input
                  type="email"
                  value={pic.email}
                  onChange={(e) => updatePic(pic.id, { email: e.target.value })}
                  className={errors[index]?.email ? 'error' : ''}
                />
                {errors[index]?.email && (
                  <span className="error-message">{errors[index].email}</span>
                )}
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={pic.sendList}
                    onChange={(e) => updatePic(pic.id, { sendList: e.target.checked })}
                  />
                  発送リスト
                </label>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={pic.isMain}
                    onChange={(e) => {
                      // 如果設為主要担当，其他設為非主要
                      const newIsMain = e.target.checked
                      setPics(prev => prev.map(p => 
                        p.id === pic.id 
                          ? { ...p, isMain: newIsMain }
                          : { ...p, isMain: newIsMain ? false : p.isMain }
                      ))
                    }}
                  />
                  主要担当
                </label>
              </div>

              {pics.length > 1 && (
                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removePic(pic.id)}
                >
                  削除
                </button>
              )}
            </div>
          ))}

          <button type="button" className="btn-add" onClick={addNewPic}>
            ＋ 担当者を追加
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

export default FacilityPicModal
