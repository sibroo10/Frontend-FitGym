export default function FormError({ errors, name }) {
  if (!errors || !name) return null;

  const value = errors[name];
  const message = Array.isArray(value) ? value[0] : value;

  if (!message) return null;

  return <div className="invalid-feedback d-block">{message}</div>;
}
