export default function Button({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  className = '',
  type = 'button',
}) {
  const variants = {
    primary:
      'bg-gradient-to-r from-eco-emerald-500 to-eco-emerald-600 hover:from-eco-emerald-600 hover:to-eco-emerald-700 text-white shadow-eco hover:shadow-eco-lg',
    secondary:
      'bg-eco-dark-800 border border-eco-emerald-600/40 hover:border-eco-emerald-500/60 text-eco-emerald-400',
    danger: 'bg-red-600/20 border border-red-500/40 hover:bg-red-600/30 text-red-400',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        px-6 py-3 rounded-xl font-medium transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${className}
      `}
    >
      {children}
    </button>
  );
}
