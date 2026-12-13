'use client'

import { useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'ruangai_consent'
const OPEN_EVENT = 'ruangai:open-consent'

export function ConsentBanner() {
  const [bannerVisible, setBannerVisible] = useState(false)
  const [extraConsent, setExtraConsent] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === null) {
        setBannerVisible(true)
      } else {
        setExtraConsent(saved === '1')
      }
    } catch {
      setBannerVisible(true)
    }

    const handleOpen = () => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        setExtraConsent(saved === '1')
      } catch {
        setExtraConsent(false)
      }
      dialogRef.current?.showModal()
    }

    window.addEventListener(OPEN_EVENT, handleOpen)
    return () => window.removeEventListener(OPEN_EVENT, handleOpen)
  }, [])

  function saveChoice(allowExtra: boolean) {
    try {
      window.localStorage.setItem(STORAGE_KEY, allowExtra ? '1' : '0')
    } catch {
      // Storage may be unavailable in restricted contexts
    }
    setExtraConsent(allowExtra)
    setBannerVisible(false)
  }

  return (
    <>
      <section className="consent" aria-label="Pengaturan cookie" hidden={!bannerVisible}>
        <div className="wrap row">
          <p>
            RuangAI memakai cookie esensial. Iklan dan analitik tambahan hanya dimuat setelah Anda
            mengizinkan.
          </p>
          <div className="consent-actions">
            <button type="button" className="btn" onClick={() => saveChoice(true)}>
              Terima
            </button>
            <button type="button" className="btn" onClick={() => saveChoice(false)}>
              Tolak non-esensial
            </button>
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                dialogRef.current?.showModal()
              }}
            >
              Atur
            </button>
          </div>
        </div>
      </section>

      <dialog ref={dialogRef} aria-labelledby="consent-dialog-title">
        <h2 id="consent-dialog-title">Atur cookie</h2>
        <label className="dialog-check">
          <input type="checkbox" checked disabled />
          <span>Esensial (selalu aktif)</span>
        </label>
        <label className="dialog-check">
          <input type="checkbox" checked={extraConsent} onChange={(e) => setExtraConsent(e.target.checked)} />
          <span>Iklan dan analitik tambahan</span>
        </label>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              saveChoice(extraConsent)
              dialogRef.current?.close()
            }}
          >
            Simpan pilihan
          </button>
          <button
            type="button"
            className="btn alt"
            onClick={() => {
              dialogRef.current?.close()
            }}
          >
            Tutup
          </button>
        </div>
      </dialog>
    </>
  )
}

export function ConsentSettingsButton() {
  return (
    <button
      type="button"
      className="footer-btn"
      onClick={() => {
        window.dispatchEvent(new Event(OPEN_EVENT))
      }}
    >
      Pengaturan cookie
    </button>
  )
}
