export default function AmountInput({ id, value, onChange }) {
  function handleChange(e) {
    const raw = e.target.value.replace(/[^0-9.]/g, '')
    const parts = raw.split('.')
    const clean = parts.length > 1 ? parts[0] + '.' + parts[1].slice(0, 2) : parts[0]
    onChange(clean)
  }

  const [whole, decimal] = value.split('.')
  const shown =
    (whole ? Number(whole).toLocaleString('en-NG') : '') +
    (decimal !== undefined ? '.' + decimal : '')

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      value={shown}
      onChange={handleChange}
      placeholder="0.00"
      required
    />
  )
}