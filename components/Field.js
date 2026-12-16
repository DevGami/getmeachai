/** A labelled input with optional help and an error tied to it for screen readers. */
export default function Field({ id, label, help, error, prefix, ...input }) {
  const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      <div className="relative">
        {prefix && (
          <span aria-hidden="true" className="absolute inset-y-0 left-3.5 flex items-center font-semibold">{prefix}</span>
        )}
        <input
          id={id}
          name={id}
          type="text"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`field ${prefix ? 'pl-8' : ''}`}
          {...input}
        />
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 font-semibold text-pink-deep">{error}</p>}
      {help && <p id={`${id}-help`} className="mt-1.5 text-[0.9375rem]">{help}</p>}
    </div>
  )
}
