export default function Alert({ children, success = false }) {
  return children ? (
    <p
      role={success ? 'status' : 'alert'}
      className={success ? 'success' : 'error'}
    >
      {children}
    </p>
  ) : null
}
