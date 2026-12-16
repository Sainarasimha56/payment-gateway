/** Label + control + error. Error text is linked to the input through aria-describedby. */
export function FormField({ id, label, error, hint, adornment, children }) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="field__control">
        {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
        {adornment ? <span className="field__adornment">{adornment}</span> : null}
      </div>
      {error ? (
        <p id={errorId} className="field__error">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
