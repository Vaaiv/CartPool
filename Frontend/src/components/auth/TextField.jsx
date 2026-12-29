// A label with its text box. Extra settings such as type or minLength go to the input.
function TextField({ id, label, hint, value, setValue, ...inputSettings }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-describedby={hint ? id + '-hint' : undefined}
        required
        className="mt-1 w-full rounded-lg border-2 border-ink bg-white px-4 py-3 text-lg focus:outline-4 focus:outline-basket"
        {...inputSettings}
      />
      {hint && (
        <p id={id + '-hint'} className="mt-1 text-sm text-gray-600">
          {hint}
        </p>
      )}
    </div>
  )
}

export default TextField
