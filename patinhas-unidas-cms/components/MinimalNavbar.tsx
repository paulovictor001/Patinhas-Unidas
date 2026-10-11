export function MinimalNavbar() {
  return (
    <div
      style={{
        alignItems: 'center',
        background: '#fff8ef',
        borderBottom: '1px solid #f0e2cc',
        display: 'flex',
        gap: '0.5rem',
        padding: '0.6rem 1rem'
      }}
    >
      <span aria-hidden style={{fontSize: '1.25rem', lineHeight: 1}}>
        {'\uD83D\uDC3E'}
      </span>
      <span style={{color: '#1c1410', fontSize: '0.95rem', fontWeight: 700}}>
        Patinhas Unidas — Conteúdo
      </span>
    </div>
  )
}
