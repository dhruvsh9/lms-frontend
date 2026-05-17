import { useState, type FormEvent } from 'react';

type AuthField = {
  autoComplete?: string;
  label: string;
  name: string;
  placeholder: string;
  type: 'email' | 'password' | 'text';
};

type AuthFormProps = {
  description: string;
  fields: AuthField[];
  footer?: string;
  isSubmitting: boolean;
  onSubmit: (values: Record<string, string>) => Promise<void> | void;
  statusMessage?: string | null;
  statusTone?: 'error' | 'success' | 'info';
  submitLabel: string;
  title: string;
};

export function AuthForm({
  description,
  fields,
  footer,
  isSubmitting,
  onSubmit,
  statusMessage,
  statusTone = 'info',
  submitLabel,
  title,
}: AuthFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    fields.reduce<Record<string, string>>((nextValues, field) => {
      nextValues[field.name] = '';
      return nextValues;
    }, {})
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  return (
    <section className="panel p-6 sm:p-8">
      <div className="mb-6 space-y-2">
        <p className="text-sm uppercase tracking-[0.24em] text-cyan-300/80">LMS frontend</p>
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        <p className="text-sm text-slate-400">{description}</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {fields.map((field) => (
          <label key={field.name}>
            <span className="field-label">{field.label}</span>
            <input
              autoComplete={field.autoComplete}
              className="field"
              name={field.name}
              onChange={(event) =>
                setValues((currentValues) => ({
                  ...currentValues,
                  [field.name]: event.target.value,
                }))
              }
              placeholder={field.placeholder}
              required
              type={field.type}
              value={values[field.name]}
            />
          </label>
        ))}

        {statusMessage ? (
          <div className={`notice-${statusTone}`}>{statusMessage}</div>
        ) : null}

        <button className="button-primary w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Working...' : submitLabel}
        </button>
      </form>

      {footer ? <p className="mt-4 text-sm text-slate-500">{footer}</p> : null}
    </section>
  );
}
