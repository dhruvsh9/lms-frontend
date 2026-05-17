import type { Lead } from '../types/lead';

type LeadDetailProps = {
  errorMessage?: string | null;
  isLoading: boolean;
  lead: Lead | null;
  canDelete: boolean;
  onDelete: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
};

export function LeadDetail({ canDelete, errorMessage, isLoading, lead, onDelete, onEdit }: LeadDetailProps) {
  return (
    <section className="panel p-6">
      <div className="mb-6">
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/70">Lead detail</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Inspect the selected record</h2>
         <p className="mt-2 text-sm text-slate-400">
           Use this view to review contact details, notes, and last updates before editing. Delete access is limited to admins.
         </p>
      </div>

      {isLoading ? <div className="notice-info">Loading lead details...</div> : null}
      {errorMessage ? <div className="notice-error">{errorMessage}</div> : null}

      {!isLoading && !errorMessage && !lead ? (
        <div className="notice-info">Select a lead from the list to open the detailed view.</div>
      ) : null}

      {!isLoading && lead ? (
        <div className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold text-white">{lead.name}</h3>
                <p className="mt-1 text-slate-300">{lead.email}</p>
              </div>
              <div className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
                {lead.status || 'New'}
              </div>
            </div>

            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Phone</dt>
                <dd className="mt-1 text-slate-200">{lead.phone || 'Not provided'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Source</dt>
                <dd className="mt-1 text-slate-200">{lead.source || 'Unspecified'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Created</dt>
                <dd className="mt-1 text-slate-200">{new Date(lead.createdAt).toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Updated</dt>
                <dd className="mt-1 text-slate-200">{new Date(lead.updatedAt).toLocaleString()}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Notes</h3>
            <div className="mt-3 rounded-3xl border border-white/10 bg-slate-950/50 p-5 text-sm leading-6 text-slate-200">
              {lead.notes || 'No notes added for this lead yet.'}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button className="button-primary" onClick={() => onEdit(lead)} type="button">
              Edit lead
            </button>
            {canDelete ? (
              <button className="button-danger" onClick={() => onDelete(lead)} type="button">
                Delete lead
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
