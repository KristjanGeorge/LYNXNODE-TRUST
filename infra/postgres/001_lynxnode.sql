-- LynxNode Trust — Schema de proveedor de confianza
-- Operadores, revisiones KYC, emisiones, documentos, audit log

CREATE SCHEMA IF NOT EXISTS lynxnode;

-- ── Operadores del portal ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS lynxnode.operators (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  email           TEXT        NOT NULL UNIQUE,
  full_name       TEXT        NOT NULL,
  role            TEXT        NOT NULL DEFAULT 'ANALYST'
                  CHECK (role IN ('ANALYST','COMPLIANCE_OFFICER','DIRECTOR','SYSTEM')),
  password_hash   TEXT        NOT NULL,
  totp_secret     TEXT,
  did             TEXT        NOT NULL UNIQUE,
  active          BOOLEAN     NOT NULL DEFAULT TRUE,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Dev seed: password = LynxNode2026!  (bcrypt hash)
INSERT INTO lynxnode.operators (email, full_name, role, password_hash, did)
VALUES (
  'trust@lynxnode.io',
  'LynxNode Trust Admin',
  'DIRECTOR',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
  'did:neuron:cl:lynxnode-trust'
) ON CONFLICT (email) DO NOTHING;

-- ── Revisiones KYC ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS lynxnode.kyc_reviews (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_did     TEXT        NOT NULL,
  kyc_level       SMALLINT    NOT NULL CHECK (kyc_level BETWEEN 1 AND 3),
  document_type   TEXT        NOT NULL
                  CHECK (document_type IN ('RUT','PASSPORT','NATIONAL_ID','COMPANY_RUT','TAX_ID')),
  document_hash   CHAR(64)    NOT NULL,
  country_code    CHAR(2)     NOT NULL,
  selfie_url      TEXT,
  status          TEXT        NOT NULL DEFAULT 'PENDING'
                  CHECK (status IN ('PENDING','APPROVED','REJECTED','ESCALATED')),
  reviewer_id     UUID        REFERENCES lynxnode.operators(id),
  reviewer_notes  TEXT,
  smartlab_kyc_id UUID,
  reviewed_at     TIMESTAMPTZ,
  requested_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Revisiones de emisión RWA ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS lynxnode.emission_reviews (
  id                      UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id             UUID        NOT NULL UNIQUE,
  issuer_did              TEXT        NOT NULL,
  asset_type              TEXT        NOT NULL
                          CHECK (asset_type IN ('REAL_ESTATE','INFRASTRUCTURE','EMISSION_RIGHT','EQUIPMENT','FUND_UNIT','OTHER')),
  asset_reference         TEXT,
  nominal_value_micros    TEXT        NOT NULL,
  current_step            TEXT        NOT NULL DEFAULT 'INITIATED',
  reviewer_id             UUID        REFERENCES lynxnode.operators(id),
  legal_review_notes      TEXT,
  cmf_submission_ref      TEXT,
  cmf_approved_at         TIMESTAMPTZ,
  status                  TEXT        NOT NULL DEFAULT 'IN_PROGRESS'
                          CHECK (status IN ('IN_PROGRESS','LEGAL_APPROVED','CMF_SUBMITTED','CMF_APPROVED','COMPLETED','REJECTED')),
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Vault de documentos legales ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS lynxnode.documents (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  token_id          TEXT,
  workflow_id       UUID,
  subject_did       TEXT,
  type              TEXT        NOT NULL
                    CHECK (type IN ('LEGAL_TITLE','CMF_CERTIFICATE','DUE_DILIGENCE','VALUATION','ENVIRONMENTAL','INSURANCE','OTHER')),
  title             TEXT        NOT NULL,
  storage_key       TEXT        NOT NULL,
  content_hash      CHAR(64)    NOT NULL,
  file_size_bytes   BIGINT,
  uploaded_by       UUID        REFERENCES lynxnode.operators(id),
  ledger_entry_hash TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Audit log de acciones de confianza ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS lynxnode.trust_actions (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  operator_id   UUID        REFERENCES lynxnode.operators(id),
  action_type   TEXT        NOT NULL
                CHECK (action_type IN (
                  'KYC_APPROVED','KYC_REJECTED',
                  'EMISSION_STEP_ADVANCED','EMISSION_REJECTED',
                  'AML_CONFIRMED','AML_ESCALATED',
                  'DOCUMENT_UPLOADED','DOCUMENT_DELETED',
                  'ESCROW_AUTHORIZED','LOGIN','LOGOUT'
                )),
  subject_ref   TEXT,
  detail        JSONB       NOT NULL DEFAULT '{}',
  ip_address    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Índices ───────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS lynxnode_kyc_status_idx       ON lynxnode.kyc_reviews (status);
CREATE INDEX IF NOT EXISTS lynxnode_kyc_subject_idx      ON lynxnode.kyc_reviews (subject_did);
CREATE INDEX IF NOT EXISTS lynxnode_kyc_requested_idx    ON lynxnode.kyc_reviews (requested_at DESC);
CREATE INDEX IF NOT EXISTS lynxnode_emission_status_idx  ON lynxnode.emission_reviews (status);
CREATE INDEX IF NOT EXISTS lynxnode_emission_wf_idx      ON lynxnode.emission_reviews (workflow_id);
CREATE INDEX IF NOT EXISTS lynxnode_docs_token_idx       ON lynxnode.documents (token_id);
CREATE INDEX IF NOT EXISTS lynxnode_docs_type_idx        ON lynxnode.documents (type);
CREATE INDEX IF NOT EXISTS lynxnode_audit_op_idx         ON lynxnode.trust_actions (operator_id);
CREATE INDEX IF NOT EXISTS lynxnode_audit_type_idx       ON lynxnode.trust_actions (action_type);
CREATE INDEX IF NOT EXISTS lynxnode_audit_created_idx    ON lynxnode.trust_actions (created_at DESC);
