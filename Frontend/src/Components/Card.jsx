
const Card = ({ cardText, width, height, onClick }) => {
  return (
    <button type="button" className="card" style={{ width, height }} onClick={onClick}>
      <h3>{cardText}</h3>
    </button>
  )
}

export default Card