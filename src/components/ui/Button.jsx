export default function Button({className="",type="button",variant="secondary",...props}){
  return <button type={type} className={`raised face-${variant} ${className}`} {...props}/>;
}
