const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";
export const btn = `rounded bg-blue-800 px-4 py-2 font-medium text-white hover:bg-blue-900 disabled:opacity-50 ${focus}`;
export const btn2 = `rounded border border-slate-600 bg-white px-3 py-1.5 text-sm text-slate-900 hover:bg-slate-100 ${focus}`;
export const btnDanger = `rounded border border-red-800 bg-white px-3 py-1.5 text-sm text-red-800 hover:bg-red-50 ${focus}`;
export const th = "border-b border-slate-300 bg-slate-100 px-3 py-2 text-left text-sm font-semibold";
export const td = "border-b border-slate-200 px-3 py-2";

// Champ de formulaire accessible : le label est toujours relié au champ.
export function Field({ label, name, options, required, className = "", ...rest }) {
  const id = "f-" + name;
  const cls = `w-full rounded border border-slate-600 bg-white px-3 py-2 text-slate-900 ${focus}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {options ? (
        <select id={id} name={name} required={required} className={cls} {...rest}>
          <option value="">— Choisir —</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : (
        <input id={id} name={name} required={required} className={cls} {...rest} />
      )}
    </div>
  );
}

// Messages d'erreur (role=alert) et de succès (role=status), annoncés aux lecteurs d'écran.
export function Msg({ error, ok }) {
  return (
    <div aria-live="polite">
      {error && <p role="alert" className="my-2 rounded border border-red-700 bg-red-50 p-3 text-red-900">{error}</p>}
      {ok && <p role="status" className="my-2 rounded border border-green-700 bg-green-50 p-3 text-green-900">{ok}</p>}
    </div>
  );
}
