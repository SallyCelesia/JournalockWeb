import { useContext } from "react"
import { NavLink } from "react-router-dom"
import Button from "./Button"
import { FaMoon } from "react-icons/fa";
import { IoSunny } from "react-icons/io5";
import { IoDocumentLockOutline } from "react-icons/io5";
import { ThemeContext } from "../Context/ThemeContextValue.js";

const Header = () => {
  const { theme, toggleTheme } = useContext(ThemeContext)

  return (
    <header>
      <NavLink className="brand" to="/" aria-label="JournalSpace home">
        <h1>JournalSpace <i><IoDocumentLockOutline /></i></h1>
      </NavLink>

      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/features">Features</NavLink>
      </nav>
          
      <Button
        className="themeToggle"
        text={theme === 'light' ? <FaMoon /> : <IoSunny />}
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      />
    </header>
  )
}

export default Header