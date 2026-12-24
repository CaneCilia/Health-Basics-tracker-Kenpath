export default function Button({ variant = '', type = 'button', ...props }) {
  return <button type={type} className={'button ' + variant} {...props} />
}
