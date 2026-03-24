import { createContext, useContext, useState, useCallback } from 'react'
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi'

const ToastContext = createContext({})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
  }, [])

  const remove = (id) => setToasts(prev => prev.filter(t => t.id !== id))

  const icons = { success: FiCheckCircle, error: FiAlertCircle, info: FiInfo }

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="toast-container-custom">
        {toasts.map(t => {
          const Icon = icons[t.type] || FiInfo
          return (
            <div key={t.id} className={`toast-item ${t.type}`}>
              <div className="d-flex align-items-center gap-2">
                <Icon size={16} />
                <span className="flex-grow-1">{t.message}</span>
                <button onClick={() => remove(t.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0 2px' }}>
                  <FiX size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
