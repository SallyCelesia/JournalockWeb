import { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContextValue.js'

const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('journalspace-theme') === 'dark' ? 'dark' : 'light'
  ))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('journalspace-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export default ThemeProvider

