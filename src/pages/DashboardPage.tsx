import { startTransition, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ConfirmDialog } from '../components/ConfirmDialog';
import { LeadDetail } from '../components/LeadDetail';
import { LeadForm } from '../components/LeadForm';
import { LeadList } from '../components/LeadList';
import { useAuth } from '../context/useAuth';
import { createLead, deleteLead, exportLeadsCsv, getLeadById, getLeads, updateLead } from '../lib/api';
import type { Lead, LeadPayload, LeadQueryParams, LeadsPagination } from '../types/lead';

const INITIAL_QUERY: LeadQueryParams = {
  status: '',
  source: '',
  search: '',
  sort: 'newest',
  page: 1,
  limit: 10,
};

const EMPTY_PAGINATION: LeadsPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

type FeedbackState = {
  message: string | null;
  tone: 'error' | 'success' | 'info';
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { accessToken, logout, session } = useAuth();
  const canDeleteLeads = session?.user.role === 'admin';
  const [query, setQuery] = useState<LeadQueryParams>(INITIAL_QUERY);
  const [searchValue, setSearchValue] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<LeadsPagination>(EMPTY_PAGINATION);
  const [listError, setListError] = useState<string | null>(null);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [formFeedback, setFormFeedback] = useState<FeedbackState>({ message: null, tone: 'info' });
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletingLead, setIsDeletingLead] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isExportingCsv, setIsExportingCsv] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setQuery((currentQuery) => {
        if (currentQuery.search === searchValue) {
          return currentQuery;
        }

        return {
          ...currentQuery,
          search: searchValue,
          page: 1,
        };
      });
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [searchValue]);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const token = accessToken;

    let ignore = false;

    async function loadLeads() {
      setIsLoadingLeads(true);
      setListError(null);

      try {
        const response = await getLeads(token, query);

        if (ignore) {
          return;
        }

        setLeads(response.data);
        setPagination(response.pagination);

        if (response.data.length === 0 && query.page > 1 && response.pagination.totalPages > 0) {
          setQuery((currentQuery) => ({
            ...currentQuery,
            page: Math.max(1, response.pagination.totalPages),
          }));
        }
      } catch (error) {
        if (ignore) {
          return;
        }

        setListError(error instanceof Error ? error.message : 'Failed to fetch leads');
      } finally {
        if (!ignore) {
          setIsLoadingLeads(false);
        }
      }
    }

    void loadLeads();

    return () => {
      ignore = true;
    };
  }, [accessToken, query, refreshKey]);

  useEffect(() => {
    if (!accessToken || !selectedLeadId) {
      return;
    }

    const token = accessToken;
    const leadId = selectedLeadId;

    let ignore = false;

    async function loadLeadDetail() {
      setIsLoadingDetail(true);
      setDetailError(null);

      try {
        const lead = await getLeadById(token, leadId);

        if (ignore) {
          return;
        }

        setSelectedLead(lead);
      } catch (error) {
        if (ignore) {
          return;
        }

        setSelectedLead(null);
        setDetailError(error instanceof Error ? error.message : 'Failed to fetch lead');
      } finally {
        if (!ignore) {
          setIsLoadingDetail(false);
        }
      }
    }

    void loadLeadDetail();

    return () => {
      ignore = true;
    };
  }, [accessToken, selectedLeadId, refreshKey]);

  function refreshLeads() {
    setRefreshKey((current) => current + 1);
  }

  function handleQueryChange(updates: Partial<LeadQueryParams>) {
    setQuery((currentQuery) => ({
      ...currentQuery,
      ...updates,
    }));
  }

  async function handleLeadSubmit(payload: LeadPayload) {
    if (!accessToken) {
      return;
    }

    setIsSubmittingLead(true);
    setFormFeedback({ message: null, tone: 'info' });

    try {
      const lead = editingLead
        ? await updateLead(accessToken, editingLead.id, payload)
        : await createLead(accessToken, payload);

      setEditingLead(null);
      setSelectedLeadId(lead.id);
      setSelectedLead(lead);
      setFormFeedback({
        message: editingLead ? 'Lead updated successfully.' : 'Lead created successfully.',
        tone: 'success',
      });
      refreshLeads();
    } catch (error) {
      setFormFeedback({
        message: error instanceof Error ? error.message : 'Failed to save lead',
        tone: 'error',
      });
    } finally {
      setIsSubmittingLead(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!accessToken || !deleteTarget) {
      return;
    }

    setIsDeletingLead(true);
    setDeleteError(null);

    try {
      await deleteLead(accessToken, deleteTarget.id);

      if (selectedLeadId === deleteTarget.id) {
        setSelectedLeadId(null);
        setSelectedLead(null);
      }

      if (editingLead?.id === deleteTarget.id) {
        setEditingLead(null);
      }

      setDeleteTarget(null);
      setFormFeedback({ message: 'Lead deleted successfully.', tone: 'success' });
      refreshLeads();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Failed to delete lead');
    } finally {
      setIsDeletingLead(false);
    }
  }

  async function handleDownloadCsv() {
    if (!accessToken) {
      return;
    }

    setIsExportingCsv(true);
    setExportError(null);

    try {
      const { blob, fileName } = await exportLeadsCsv(accessToken, query);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = downloadUrl;
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Failed to download CSV');
    } finally {
      setIsExportingCsv(false);
    }
  }

  function handleLogout() {
    logout();
    startTransition(() => {
      navigate('/', { replace: true });
    });
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="panel p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300/80">Authenticated workspace</p>
              <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Lead dashboard</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                Create, review, and refine leads from a single responsive workspace connected to the backend auth and CRM endpoints.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm">
                <div className="text-slate-500">Signed in as</div>
                <div className="mt-1 font-semibold text-white">{session?.user.name}</div>
                <div className="text-slate-400">{session?.user.email}</div>
                <div className="mt-2 text-xs uppercase tracking-[0.18em] text-cyan-300">
                  Role: {session?.user.role ?? 'unknown'}
                </div>
              </div>
              <button className="button-secondary" onClick={handleLogout} type="button">
                Logout
              </button>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_1.25fr]">
          <LeadForm
            activeLead={editingLead}
            feedbackMessage={formFeedback.message}
            feedbackTone={formFeedback.tone}
            isSubmitting={isSubmittingLead}
            key={editingLead?.id ?? 'new-lead'}
            onCancelEdit={() => setEditingLead(null)}
            onSubmit={handleLeadSubmit}
          />

          <LeadDetail
            canDelete={canDeleteLeads}
            errorMessage={selectedLeadId ? detailError : null}
            isLoading={Boolean(selectedLeadId) && isLoadingDetail}
            lead={selectedLeadId ? selectedLead : null}
            onDelete={(lead) => {
              setDeleteTarget(lead);
              setDeleteError(null);
            }}
            onEdit={(lead) => {
              setEditingLead(lead);
              setFormFeedback({ message: 'Editing the selected lead.', tone: 'info' });
            }}
          />
        </div>

        <LeadList
          canDelete={canDeleteLeads}
          errorMessage={listError}
          exportErrorMessage={exportError}
          isExporting={isExportingCsv}
          isLoading={isLoadingLeads}
          leads={leads}
          onDownloadCsv={handleDownloadCsv}
          onDelete={(lead) => {
            setDeleteTarget(lead);
            setDeleteError(null);
          }}
          onEdit={(lead) => {
            setEditingLead(lead);
            setSelectedLeadId(lead.id);
            setFormFeedback({ message: 'Editing the selected lead.', tone: 'info' });
          }}
          onQueryChange={handleQueryChange}
          onSearchChange={setSearchValue}
          onSelect={(leadId) => {
            setSelectedLeadId(leadId);
            setSelectedLead(null);
            setDetailError(null);
          }}
          pagination={pagination}
          query={query}
          searchValue={searchValue}
          selectedLeadId={selectedLeadId}
        />
      </div>

      <ConfirmDialog
        confirmLabel="Delete lead"
        description={
          deleteTarget
            ? `This will permanently delete ${deleteTarget.name} from the pipeline.`
            : 'This action cannot be undone.'
        }
        errorMessage={deleteError}
        isOpen={Boolean(deleteTarget)}
        isSubmitting={isDeletingLead}
        onCancel={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete selected lead?"
      />
    </main>
  );
}
