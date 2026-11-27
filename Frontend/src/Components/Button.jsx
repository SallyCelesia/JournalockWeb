
const Button = ({ text, onClick, type = 'button', className = '', ...props }) => {
  return (
    <button type={type} className={className} onClick={onClick} {...props}>
      {text}
    </button>
  )
}

export default Button