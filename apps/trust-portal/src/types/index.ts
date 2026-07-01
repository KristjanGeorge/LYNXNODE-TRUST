export interface Operator {
  id: string;
  email: string;
  full_name: string;
  role: 'ANALYST' | 'COMPLIANCE_OFFICER' | 'DIRECTOR' | 'SYSTEM';
  did: string;
  last_login_at?: string;
}

export interface KycReview {
  id: string;
  subject_did: string;
  kyc_level: 1 | 2 | 3;
  document_type: string;
  document_hash: string;
  country_code: string;
  selfie_url?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ESCALATED';
  reviewer_id?: string;
  reviewer_name?: string;
  reviewer_notes?: string;
  smartlab_kyc_id?: string;
  reviewed_at?: string;
  requested_at: string;
}

export interface EmissionReview {
  id: string;
  workflow_id: string;
  issuer_did: string;
  asset_name: string;
  asset_type: string;
  asset_reference?: string;
  total_amount_micros: string;
  token_price_micros: string;
  nominal_value_micros: string;
  current_step: string;
  country_code: string;
  description?: string;
  cmf_ref?: string;
  reviewer_id?: string;
  reviewer_name?: string;
  legal_review_notes?: string;
  cmf_submission_ref?: string;
  cmf_approved_at?: string;
  status: 'IN_PROGRESS' | 'LEGAL_APPROVED' | 'CMF_SUBMITTED' | 'CMF_APPROVED' | 'COMPLETED' | 'REJECTED';
  requested_at: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  smartlab_workflow?: any;
}

export interface AmlCase {
  id: string;
  subject_did: string;
  alert_type: string;
  amount_micros: string;
  risk_score: number;
  description?: string;
  analyst_notes?: string;
  uaf_ref?: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'SAR_FILED' | 'CLEARED' | 'ESCALATED';
  detected_at: string;
  resolved_at?: string;
}

export interface TrustDocument {
  id: string;
  filename: string;
  doc_type: string;
  subject_ref?: string;
  minio_url?: string;
  mime_type?: string;
  archive_until?: string;
  uploaded_by?: string;
  uploaded_at: string;
}

export interface Document {
  id: string;
  token_id?: string;
  workflow_id?: string;
  subject_did?: string;
  type: string;
  title: string;
  storage_key: string;
  content_hash: string;
  file_size_bytes?: number;
  uploaded_by?: string;
  uploaded_by_name?: string;
  ledger_entry_hash?: string;
  downloadUrl?: string;
  created_at: string;
}

export interface TrustAction {
  id: string;
  operator_id?: string;
  operator_name?: string;
  operator_email?: string;
  action_type: string;
  subject_ref?: string;
  detail: Record<string, unknown>;
  ip_address?: string;
  created_at: string;
}

export interface DashboardStats {
  kycPending: number;
  emissionsActive: number;
  sarPending: number;
  totalVolumeMicros: string;
}
