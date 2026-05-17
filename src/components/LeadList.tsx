import type { Lead, LeadQueryParams, LeadsPagination } from '../types/lead';

type LeadListProps = {
  errorMessage?: string | null;
  exportErrorMessage?: string | null;
  isLoading: boolean;
  isExporting: boolean;
  leads: Lead[];
  canDelete: boolean;
  onDownloadCsv: () => void;
  onDelete: (lead: Lead) => void;
  onEdit: (lead: Lead) => void;
  onQueryChange: (updates: Partial<LeadQueryParams>) => void;
  onSearchChange: (value: string) => void;
  onSelect: (leadId: string) => void;
  pagination: LeadsPagination;
  query: LeadQueryParams;
  searchValue: string;
  selectedLeadId: string | null;
};

export function LeadList({
  errorMessage,
  exportErrorMessage,
  isLoading,
  isExporting,
  leads,
  canDelete,
  onDownloadCsv,
  onDelete,
  onEdit,
  onQueryChange,
  onSearchChange,
  onSelect,
  pagination,
  query,
  searchValue,
  selectedLeadId,
}: LeadListProps) {
  return (
    <section className="panel p-6">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-300/70">Lead pipeline</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Browse and manage leads</h2>
          <p className="mt-2 text-sm text-slate-400">
            Search by name or email, narrow with filters, then inspect or edit individual records. Delete access is limited to admins.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
            {pagination.total} total leads
          </div>
          <button className="button-secondary" disabled={isExporting} onClick={onDownloadCsv} type="button">
            {isExporting ? 'Downloading...' : 'Download CSV'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <label className="xl:col-span-2">
          <span className="field-label">Search</span>
          <input
            className="field"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by name or email"
            value={searchValue}
          />
        </label>

        <label>
          <span className="field-label">Status</span>
          <select
            className="field"
            onChange={(event) => onQueryChange({ page: 1, status: event.target.value })}
            value={query.status}
          >
            <option value="">All statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Lost">Lost</option>
            <option value="Won">Won</option>
          </select>
        </label>

        <label>
          <span className="field-label">Source</span>
          <select
            className="field"
            onChange={(event) => onQueryChange({ page: 1, source: event.target.value })}
            value={query.source}
          >
            <option value="">All sources</option>
            <option value="Website">Website</option>
            <option value="Referral">Referral</option>
            <option value="Social Media">Social Media</option>
            <option value="Email">Email</option>
            <option value="Event">Event</option>
          </select>
        </label>

        <label>
          <span className="field-label">Sort</span>
          <select
            className="field"
            onChange={(event) =>
              onQueryChange({ page: 1, sort: event.target.value as LeadQueryParams['sort'] })
            }
            value={query.sort}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>

      {errorMessage ? <div className="notice-error mt-4">{errorMessage}</div> : null}

      {exportErrorMessage ? <div className="notice-error mt-4">{exportErrorMessage}</div> : null}

      {isLoading ? <div className="notice-info mt-4">Loading leads...</div> : null}

      {!isLoading && !errorMessage && leads.length === 0 ? (
        <div className="notice-info mt-4">
          No leads match the current search and filter state. Adjust the controls or create a new lead.
        </div>
      ) : null}

      {!isLoading && leads.length > 0 ? (
        <div className="mt-6 overflow-hidden rounded-3xl border border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-left text-sm">
              <thead className="bg-white/5 text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Lead</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 bg-slate-950/40">
                {leads.map((lead) => {
                  const isSelected = lead.id === selectedLeadId;

                  return (
                    <tr
                      className={isSelected ? 'bg-cyan-400/10' : 'hover:bg-white/5'}
                      key={lead.id}
                    >
                      <td className="px-4 py-4">
                        <button
                          className="text-left"
                          onClick={() => onSelect(lead.id)}
                          type="button"
                        >
                          <div className="font-medium text-white">{lead.name}</div>
                          <div className="text-slate-400">{lead.email}</div>
                        </button>
                      </td>
                      <td className="px-4 py-4 text-slate-200">{lead.status || 'New'}</td>
                      <td className="px-4 py-4 text-slate-300">{lead.source || 'Unspecified'}</td>
                      <td className="px-4 py-4 text-slate-400">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button className="button-secondary px-3 py-2" onClick={() => onEdit(lead)} type="button">
                            Edit
                          </button>
                          <button className="button-secondary px-3 py-2" onClick={() => onSelect(lead.id)} type="button">
                            Details
                          </button>
                           {canDelete ? (
                             <button className="button-danger px-3 py-2" onClick={() => onDelete(lead)} type="button">
                               Delete
                             </button>
                           ) : null}
                         </div>
                       </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-400">
          Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <span>Rows</span>
            <select
              className="field w-24 px-3 py-2"
              onChange={(event) => onQueryChange({ limit: Number(event.target.value), page: 1 })}
              value={query.limit}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </label>
          <button
            className="button-secondary px-3 py-2"
            disabled={!pagination.hasPrevPage || isLoading}
            onClick={() => onQueryChange({ page: query.page - 1 })}
            type="button"
          >
            Previous
          </button>
          <button
            className="button-secondary px-3 py-2"
            disabled={!pagination.hasNextPage || isLoading}
            onClick={() => onQueryChange({ page: query.page + 1 })}
            type="button"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
