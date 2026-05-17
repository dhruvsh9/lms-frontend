import { useEffect, useState, type FormEvent } from 'react';

import { LEAD_STATUS_OPTIONS, type Lead, type LeadPayload } from '../types/lead';

type LeadFormProps = {
  activeLead?: Lead | null;
  feedbackMessage?: string | null;
  feedbackTone?: 'error' | 'success' | 'info';
  isSubmitting: boolean;
  onCancelEdit: () => void;
  onSubmit: (payload: LeadPayload) => Promise<void> | void;
};

const EMPTY_FORM: LeadPayload = {
  name: '',
  email: '',
  phone: '',
  status: 'New',
  source: '',
  notes: '',
};

export function LeadForm({
  activeLead,
  feedbackMessage,
  feedbackTone = 'info',
  isSubmitting,
  onCancelEdit,
  onSubmit,
}: LeadFormProps) {
  const [formValues, setFormValues] = useState<LeadPayload>(EMPTY_FORM);

  useEffect(() => {
    if (!activeLead) {
      setFormValues(EMPTY_FORM);
      return;
    }

    setFormValues({
      name: activeLead.name,
      email: activeLead.email,
      phone: activeLead.phone,
      status: activeLead.status,
      source: activeLead.source,
      notes: activeLead.notes,
    });
  }, [activeLead]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      ...formValues,
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      phone: formValues.phone.trim(),
      source: formValues.source.trim(),
      notes: formValues.notes.trim(),
    });

    if (!activeLead) {
      setFormValues(EMPTY_FORM);
    }
  }

  const isEditing = Boolean(activeLead);

  return (
    <section className="panel p-6">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/70">
            {isEditing ? 'Edit lead' : 'Create lead'}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">
            {isEditing ? activeLead?.name : 'Capture a new opportunity'}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Keep lead details current so the dashboard list, detail panel, and filters stay useful.
          </p>
        </div>
        {isEditing ? (
          <button className="button-secondary" onClick={onCancelEdit} type="button">
            Cancel edit
          </button>
        ) : null}
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label>
            <span className="field-label">Name</span>
            <input
              className="field"
              onChange={(event) => setFormValues((current) => ({ ...current, name: event.target.value }))}
              placeholder="John Doe"
              required
              value={formValues.name}
            />
          </label>

          <label>
            <span className="field-label">Email</span>
            <input
              className="field"
              onChange={(event) => setFormValues((current) => ({ ...current, email: event.target.value }))}
              placeholder="john@example.com"
              required
              type="email"
              value={formValues.email}
            />
          </label>

          <label>
            <span className="field-label">Phone</span>
            <input
              className="field"
              onChange={(event) => setFormValues((current) => ({ ...current, phone: event.target.value }))}
              placeholder="9876543210"
              value={formValues.phone}
            />
          </label>

          <label>
            <span className="field-label">Status</span>
            <select
              className="field"
              onChange={(event) => setFormValues((current) => ({ ...current, status: event.target.value }))}
              value={formValues.status}
            >
              {LEAD_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          <span className="field-label">Source</span>
          <input
            className="field"
            onChange={(event) => setFormValues((current) => ({ ...current, source: event.target.value }))}
            placeholder="Website, Referral, Event"
            value={formValues.source}
          />
        </label>

        <label>
          <span className="field-label">Notes</span>
          <textarea
            className="field min-h-32 resize-y"
            onChange={(event) => setFormValues((current) => ({ ...current, notes: event.target.value }))}
            placeholder="Interested in a demo and pricing follow-up."
            value={formValues.notes}
          />
        </label>

        {feedbackMessage ? <div className={`notice-${feedbackTone}`}>{feedbackMessage}</div> : null}

        <button className="button-primary w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Saving...' : isEditing ? 'Update lead' : 'Create lead'}
        </button>
      </form>
    </section>
  );
}
