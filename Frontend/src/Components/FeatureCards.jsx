
const FeatureCards = ({icon,h3,p}) => {
  return (
    <div className="featuresCards">
        <div className="iconbg">{icon}</div>
        <h3>{h3}</h3>
        <p>{p}</p>
    </div>
  )
}

export default FeatureCards