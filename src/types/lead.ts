export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  source: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type LeadPayload = {
  name: string;
  email: string;
  phone: string;
  status: string;
  source: string;
  notes: string;
};

export type LeadQueryParams = {
  status: string;
  source: string;
  search: string;
  sort: 'newest' | 'oldest';
  page: number;
  limit: number;
};

export type LeadsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type LeadsResponse = {
  data: Lead[];
  pagination: LeadsPagination;
};

export const LEAD_STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Lost', 'Won'];
