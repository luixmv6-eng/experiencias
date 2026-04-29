import { createContext, useContext, useState, useEffect } from 'react'
import { PROFILES } from '../utils/colorFilters'

const ProfileCtx = createContext(null)

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    const root = document.documentElement
    if (profile) {
      const p = PROFILES[profile]
      root.style.setProperty('--accent', p.accent)
      root.style.setProperty('--accent-rgb', p.accentRgb)
      root.className = `profile-${profile}`
    } else {
      root.style.setProperty('--accent', '#00C896')
      root.style.setProperty('--accent-rgb', '0,200,150')
      root.className = ''
    }
  }, [profile])

  return (
    <ProfileCtx.Provider value={{ profile, setProfile, profileData: profile ? PROFILES[profile] : null }}>
      {children}
    </ProfileCtx.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useProfile = () => useContext(ProfileCtx)
