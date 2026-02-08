export default function Card({ children, className = '' }) {
  return (
    <div
      className={`
        bg-eco-dark-800/60 backdrop-blur-sm rounded-2xl border border-eco-emerald-800/20
        shadow-eco-lg p-6
        ${className}
      `}
    >
      {children}
    </div>
  );
}
