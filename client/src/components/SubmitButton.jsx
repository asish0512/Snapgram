export default function SubmitButton({ loading, disabled, children }) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="w-full rounded-lg bg-sky-500 py-2.5 text-sm font-semibold text-white transition
        hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? 'Please wait...' : children}
    </button>
  );
}
