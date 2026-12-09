export default function FormField({ label, error, ...inputProps }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        placeholder={label}
        aria-invalid={!!error}
        className={`w-full rounded-lg border bg-neutral-50 px-3 py-2.5 text-sm outline-none transition
          focus:bg-white focus:border-neutral-400
          ${error ? 'border-red-400' : 'border-neutral-200'}`}
        {...inputProps}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
