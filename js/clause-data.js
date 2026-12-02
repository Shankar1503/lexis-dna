/**
 * LEXIS DNA — Official Legal Document Presets & Clause Database
 * Pre-configured official agreements with structured clauses, categories,
 * cross-document relational mappings, and dynamic dependency graphs.
 */

const DOCUMENT_PRESETS = {
  'msa_vs_sla': {
    id: 'msa_vs_sla',
    title: 'Enterprise MSA vs. Production SLA',
    subtitle: 'Master Services Agreement & Operational Service Level Agreement',
    description: 'Corporate Master Services Agreement compared against an operational Service Level Agreement. Contains high-risk liability cap, cure period, and uptime notice conflicts.',
    docA: {
      name: 'Master Services Agreement (MSA v4.2)',
      type: 'Primary Contract',
      effectiveDate: '2026-01-15',
      clauses: [
        {
          id: 'A-1.1',
          number: 'Section 1.1',
          title: 'Scope of Licensed Services',
          category: 'Scope & Delivery',
          text: 'Provider agrees to deliver enterprise spatial compute infrastructure and edge deployment pipelines as specified in each executed Work Order. Provider warrants 99.9% uptime across all primary cluster nodes.',
          relatedTo: 'B-1.1',
          relationType: 'aligned',
          similarityScore: 94,
          riskLevel: 'low',
          analysis: 'Terms are structurally harmonious. Baseline warranty aligns with SLA availability parameters.',
          dependsOn: [],
          affects: ['A-3.2', 'B-1.1']
        },
        {
          id: 'A-3.2',
          number: 'Section 3.2',
          title: 'Aggregate Limitation of Liability',
          category: 'Liability & Risk',
          text: 'Under no circumstances shall Provider total aggregate liability arising out of or related to this Agreement exceed the total fees actually paid by Customer in the preceding six (6) months, regardless of the theory of liability.',
          relatedTo: 'B-3.1',
          relationType: 'conflict',
          similarityScore: 42,
          riskLevel: 'critical',
          analysis: 'CRITICAL CONTRADICTION: MSA limits liability to 6 months of fees ($120k cap), whereas SLA §3.1 establishes uncapped liquidated damages for tier-1 service outages.',
          dependsOn: ['A-1.1'],
          affects: ['B-3.1', 'A-7.1']
        },
        {
          id: 'A-5.4',
          number: 'Section 5.4',
          title: 'Mutual Confidentiality Obligations',
          category: 'Confidentiality',
          text: 'Each party agrees to hold the other party Confidential Information in strict confidence for a period of five (5) years from the date of initial disclosure, using at least reasonable care.',
          relatedTo: 'B-5.2',
          relationType: 'mutation',
          similarityScore: 71,
          riskLevel: 'moderate',
          analysis: 'MUTATION DETECTED: MSA specifies 5-year confidentiality period, whereas SLA §5.2 claims confidentiality over incident logs expires after 12 months.',
          dependsOn: [],
          affects: ['B-5.2', 'A-11.2']
        },
        {
          id: 'A-7.1',
          number: 'Section 7.1',
          title: 'Termination for Cause & Cure Period',
          category: 'Termination',
          text: 'Either party may terminate this Agreement immediately upon written notice if the other party breaches any material term and fails to cure such breach within thirty (30) days of receiving written notice.',
          relatedTo: 'B-4.2',
          relationType: 'conflict',
          similarityScore: 38,
          riskLevel: 'critical',
          analysis: 'PROCEDURAL CLASH: MSA mandates a 30-day cure period for material breach, but SLA §4.2 allows Customer immediate termination without cure for consecutive monthly SLA misses.',
          dependsOn: ['A-3.2'],
          affects: ['B-4.2', 'A-9.3']
        },
        {
          id: 'A-9.3',
          number: 'Section 9.3',
          title: 'Governing Law and Exclusive Jurisdiction',
          category: 'Dispute Resolution',
          text: 'This Agreement shall be governed by and construed in accordance with the laws of the State of Delaware, without regard to its conflict of law principles. Exclusive forum is New Castle County, DE.',
          relatedTo: 'B-7.1',
          relationType: 'aligned',
          similarityScore: 98,
          riskLevel: 'low',
          analysis: 'Fully aligned Delaware jurisdiction and forum selection across both contractual instruments.',
          dependsOn: ['A-7.1'],
          affects: ['B-7.1']
        },
        {
          id: 'A-11.2',
          number: 'Section 11.2',
          title: 'Data Protection & Security Addendum',
          category: 'Data Governance',
          text: 'Customer personal data handling shall be subject to the Data Processing Addendum (DPA) set forth in Schedule C, incorporated herein by reference.',
          relatedTo: 'B-6.1',
          relationType: 'dependency',
          similarityScore: 84,
          riskLevel: 'moderate',
          analysis: 'CROSS-DOCUMENT DEPENDENCY: MSA references Schedule C DPA which must validate that SLA performance logs comply with cross-border residency covenants.',
          dependsOn: ['A-5.4'],
          affects: ['B-6.1']
        }
      ]
    },
    docB: {
      name: 'Service Level Agreement (SLA Schedule B)',
      type: 'Operational Schedule',
      effectiveDate: '2026-02-01',
      clauses: [
        {
          id: 'B-1.1',
          number: 'Clause 1.1',
          title: 'Service Availability Commitment',
          category: 'Scope & Delivery',
          text: 'Provider guarantees 99.95% monthly uptime. Downtime shall be calculated based on edge monitor probes polled at 60-second intervals from nine independent geographic availability zones.',
          relatedTo: 'A-1.1',
          relationType: 'aligned',
          similarityScore: 94,
          riskLevel: 'low',
          analysis: 'Complementary operational specification elaborating on MSA §1.1 baseline commitments.',
          dependsOn: ['A-1.1'],
          affects: ['B-3.1']
        },
        {
          id: 'B-3.1',
          number: 'Clause 3.1',
          title: 'Service Credit & Liquidated Outage Damages',
          category: 'Liability & Risk',
          text: 'In the event of unexcused service unavailability exceeding four (4) consecutive hours, Customer shall receive a 100% monthly credit plus liquidated outage recovery damages not subject to standard liability ceilings.',
          relatedTo: 'A-3.2',
          relationType: 'conflict',
          similarityScore: 42,
          riskLevel: 'critical',
          analysis: 'DIRECT CONFLICT: Uncapped liquidated damages explicitly override MSA §3.2 six-month liability cap without an express superseding rider.',
          dependsOn: ['A-3.2', 'B-1.1'],
          affects: ['B-4.2']
        },
        {
          id: 'B-4.2',
          number: 'Clause 4.2',
          title: 'Immediate Cancellation for Repeated Outages',
          category: 'Termination',
          text: 'Customer reserves the non-waivable right to terminate the Master Services Agreement immediately without penalty or cure window if uptime falls below 98.0% in any single calendar month.',
          relatedTo: 'A-7.1',
          relationType: 'conflict',
          similarityScore: 38,
          riskLevel: 'critical',
          analysis: 'DIRECT CONFLICT: Deprives Provider of the 30-day notice and cure window guaranteed under MSA §7.1.',
          dependsOn: ['A-7.1', 'B-3.1'],
          affects: ['B-7.1']
        },
        {
          id: 'B-5.2',
          number: 'Clause 5.2',
          title: 'Telemetry & Incident Log Archival',
          category: 'Confidentiality',
          text: 'Post-mortem incident reports and network telemetry shall remain confidential for twelve (12) months following incident resolution, after which aggregated anonymized data may be disclosed.',
          relatedTo: 'A-5.4',
          relationType: 'mutation',
          similarityScore: 71,
          riskLevel: 'moderate',
          analysis: 'TENURE MUTATION: Shortens 5-year general confidentiality obligation to 12 months for incident telemetries.',
          dependsOn: ['A-5.4'],
          affects: ['B-6.1']
        },
        {
          id: 'B-6.1',
          number: 'Clause 6.1',
          title: 'Diagnostic Data Sovereignty',
          category: 'Data Governance',
          text: 'Diagnostic traces containing IP headers and encrypted session IDs must remain localized within the designated deployment region in strict compliance with MSA Data Addendum.',
          relatedTo: 'A-11.2',
          relationType: 'dependency',
          similarityScore: 84,
          riskLevel: 'moderate',
          analysis: 'INTER-DEPENDENCY: Directly constrained by MSA §11.2 data sovereignty DPA rules.',
          dependsOn: ['A-11.2', 'B-5.2'],
          affects: []
        },
        {
          id: 'B-7.1',
          number: 'Clause 7.1',
          title: 'Jurisdiction & Dispute Escalation',
          category: 'Dispute Resolution',
          text: 'Any technical dispute regarding uptime measurements shall be referred to binding expedited arbitration in Delaware under AAA Commercial Rules.',
          relatedTo: 'A-9.3',
          relationType: 'aligned',
          similarityScore: 98,
          riskLevel: 'low',
          analysis: 'Matches MSA §9.3 Delaware jurisdiction specification.',
          dependsOn: ['A-9.3', 'B-4.2'],
          affects: []
        }
      ]
    }
  },

  'saas_enterprise': {
    id: 'saas_enterprise',
    title: 'SaaS Enterprise Subscription Agreement',
    subtitle: 'Cloud Platform Subscription & Security SLA',
    description: 'High-volume SaaS Agreement mapping payment defaults to immediate service termination and automated data retention triggers.',
    docA: {
      name: 'Software Subscription Agreement (SSA)',
      type: 'Core Terms',
      effectiveDate: '2026-03-01',
      clauses: [
        {
          id: 'A-1.0',
          number: 'Section 1.0',
          title: 'Platform Subscription Grant',
          category: 'Licensing',
          text: 'Provider grants Subscriber a non-exclusive, non-transferable right to access and use the Cloud Platform subject to timely payment of annual subscription fees.',
          relatedTo: 'B-1.0',
          relationType: 'dependency',
          similarityScore: 90,
          riskLevel: 'low',
          analysis: 'Base subscription license linked to fee compliance.',
          dependsOn: [],
          affects: ['A-2.0', 'A-3.0']
        },
        {
          id: 'A-2.0',
          number: 'Section 2.0',
          title: 'Payment Terms & Late Charges',
          category: 'Financials',
          text: 'Subscriber shall pay all invoices within thirty (30) days. Late payments accrue interest at 1.5% per month. Failure to pay within 45 days constitutes material breach.',
          relatedTo: 'B-2.0',
          relationType: 'conflict',
          similarityScore: 45,
          riskLevel: 'critical',
          analysis: 'FINANCIAL BREACH TRIGGER: Failure here immediately cascades to Section 3.0 termination and Section 4.0 data purge.',
          dependsOn: ['A-1.0'],
          affects: ['A-3.0', 'B-2.0']
        },
        {
          id: 'A-3.0',
          number: 'Section 3.0',
          title: 'Suspension & Immediate Termination',
          category: 'Termination',
          text: 'Provider reserves the right to suspend API access or terminate the subscription upon 5 days notice if payment is defaulted under Section 2.0.',
          relatedTo: 'B-3.0',
          relationType: 'conflict',
          similarityScore: 50,
          riskLevel: 'critical',
          analysis: 'CASCADING TERMINATION: Triggers automatic data deletion under Section 4.0.',
          dependsOn: ['A-2.0'],
          affects: ['A-4.0', 'B-3.0']
        },
        {
          id: 'A-4.0',
          number: 'Section 4.0',
          title: 'Data Destruction & Export Window',
          category: 'Data Governance',
          text: 'Upon termination under Section 3.0, Subscriber data shall be permanently purged after a 14-day retention buffer.',
          relatedTo: 'B-4.0',
          relationType: 'dependency',
          similarityScore: 88,
          riskLevel: 'critical',
          analysis: 'IRREVERSIBLE DATA LOSS: Dependent on Section 3.0 termination cascade.',
          dependsOn: ['A-3.0'],
          affects: ['B-4.0']
        }
      ]
    },
    docB: {
      name: 'Cloud Security & Privacy Addendum',
      type: 'Technical Schedule',
      effectiveDate: '2026-03-01',
      clauses: [
        {
          id: 'B-1.0',
          number: 'Clause 1.0',
          title: 'Uptime & Service Credit Guarantee',
          category: 'SLA',
          text: 'Provider warrants 99.9% uptime. Failure triggers service credit rebates credited against Section 2.0 invoices.',
          relatedTo: 'A-1.0',
          relationType: 'dependency',
          similarityScore: 90,
          riskLevel: 'low',
          analysis: 'Service credits directly offset Section 2.0 fee obligations.',
          dependsOn: ['A-1.0'],
          affects: ['A-2.0']
        },
        {
          id: 'B-2.0',
          number: 'Clause 2.0',
          title: 'Disputed Invoice Hold',
          category: 'Financials',
          text: 'Subscriber may withhold payment on disputed charges without triggering Section 2.0 late fee penalties.',
          relatedTo: 'A-2.0',
          relationType: 'conflict',
          similarityScore: 45,
          riskLevel: 'critical',
          analysis: 'DIRECT CONFLICT: B-2.0 allows payment withholding, contradicting SSA §2.0 45-day default clause.',
          dependsOn: ['A-2.0'],
          affects: ['B-3.0']
        },
        {
          id: 'B-3.0',
          number: 'Clause 3.0',
          title: 'Data Backup Export Grace Window',
          category: 'Termination',
          text: 'In event of cancellation, Provider guarantees 60 days of full SQL backup export before any database purging.',
          relatedTo: 'A-3.0',
          relationType: 'conflict',
          similarityScore: 50,
          riskLevel: 'critical',
          analysis: 'DIRECT TIMELINE CLASH: SSA §4.0 purges data in 14 days, but Security Addendum guarantees 60 days.',
          dependsOn: ['B-2.0'],
          affects: ['B-4.0']
        },
        {
          id: 'B-4.0',
          number: 'Clause 4.0',
          title: 'SOC2 Security Audit Compliance',
          category: 'Data Governance',
          text: 'Provider agrees to maintain annual SOC2 Type II compliance reports available to Subscriber upon request.',
          relatedTo: 'A-4.0',
          relationType: 'aligned',
          similarityScore: 88,
          riskLevel: 'low',
          analysis: 'Standard security compliance obligation.',
          dependsOn: ['B-3.0'],
          affects: []
        }
      ]
    }
  },

  'loan_facility': {
    id: 'loan_facility',
    title: 'Master Debt & Credit Facility Agreement',
    subtitle: 'Senior Secured Credit Agreement & Security Pledge',
    description: 'Commercial loan facility with strict cross-default triggers: a breach in any collateral ratio immediately accelerates debt repayment.',
    docA: {
      name: 'Credit Agreement (Facility A)',
      type: 'Financing Agreement',
      effectiveDate: '2026-04-01',
      clauses: [
        {
          id: 'A-1.0',
          number: 'Section 1.0',
          title: 'Principal Commitment & Interest Rate',
          category: 'Financial Terms',
          text: 'Lender commits $10,000,000 credit facility bearing interest at SOFR + 3.50% payable quarterly.',
          relatedTo: 'B-1.0',
          relationType: 'aligned',
          similarityScore: 95,
          riskLevel: 'low',
          analysis: 'Core facility pricing.',
          dependsOn: [],
          affects: ['A-2.0']
        },
        {
          id: 'A-2.0',
          number: 'Section 2.0',
          title: 'Debt Service Coverage Ratio (DSCR Covenant)',
          category: 'Covenants',
          text: 'Borrower shall maintain DSCR of not less than 1.25x tested quarterly. Failure to maintain DSCR constitutes Covenant Default.',
          relatedTo: 'B-2.0',
          relationType: 'conflict',
          similarityScore: 40,
          riskLevel: 'critical',
          analysis: 'COVENANT BREACH TRIGGER: DSCR breach triggers cross-default under Section 3.0.',
          dependsOn: ['A-1.0'],
          affects: ['A-3.0', 'B-2.0']
        },
        {
          id: 'A-3.0',
          number: 'Section 3.0',
          title: 'Cross-Default & Debt Acceleration',
          category: 'Default',
          text: 'Upon occurrence of any Covenant Default under Section 2.0, Lender may declare all outstanding principal and accrued interest immediately due and payable.',
          relatedTo: 'B-3.0',
          relationType: 'conflict',
          similarityScore: 35,
          riskLevel: 'critical',
          analysis: 'MASSIVE FINANCIAL CASCADE: Accelerates $10M loan debt immediately.',
          dependsOn: ['A-2.0'],
          affects: ['A-4.0', 'B-3.0']
        },
        {
          id: 'A-4.0',
          number: 'Section 4.0',
          title: 'Collateral Liquidation & Foreclosure',
          category: 'Security',
          text: 'Upon debt acceleration under Section 3.0, Lender may initiate immediate foreclosure on pledged IP and corporate equity.',
          relatedTo: 'B-4.0',
          relationType: 'dependency',
          similarityScore: 80,
          riskLevel: 'critical',
          analysis: 'CASCADING FORECLOSURE: Final execution step following DSCR breach.',
          dependsOn: ['A-3.0'],
          affects: ['B-4.0']
        }
      ]
    },
    docB: {
      name: 'Security & Guarantee Agreement',
      type: 'Collateral Instrument',
      effectiveDate: '2026-04-01',
      clauses: [
        {
          id: 'B-1.0',
          number: 'Clause 1.0',
          title: 'Pledge of Intellectual Property',
          category: 'Collateral',
          text: 'Borrower grants Lender a first-priority security interest in all patents, trademarks, and source code assets.',
          relatedTo: 'A-1.0',
          relationType: 'aligned',
          similarityScore: 95,
          riskLevel: 'low',
          analysis: 'Security interest grant.',
          dependsOn: ['A-1.0'],
          affects: ['B-2.0']
        },
        {
          id: 'B-2.0',
          number: 'Clause 2.0',
          title: 'Minimum Liquidity Cure Window',
          category: 'Covenants',
          text: 'In the event of DSCR covenant miss, Borrower shall have 45 calendar days to deposit equity cure funds to restore DSCR.',
          relatedTo: 'A-2.0',
          relationType: 'conflict',
          similarityScore: 40,
          riskLevel: 'critical',
          analysis: 'CURE CONFLICT: Guarantee Agreement allows 45-day equity cure, while Credit Agreement §3.0 allows immediate acceleration.',
          dependsOn: ['A-2.0'],
          affects: ['B-3.0']
        },
        {
          id: 'B-3.0',
          number: 'Clause 3.0',
          title: 'Subordination of Intercompany Debt',
          category: 'Default',
          text: 'All intercompany notes owed to affiliates shall be fully subordinated to Senior Facility debt upon default notice.',
          relatedTo: 'A-3.0',
          relationType: 'conflict',
          similarityScore: 35,
          riskLevel: 'critical',
          analysis: 'Subordination triggered during acceleration cascade.',
          dependsOn: ['B-2.0'],
          affects: ['B-4.0']
        },
        {
          id: 'B-4.0',
          number: 'Clause 4.0',
          title: 'Power of Attorney Execution',
          category: 'Security',
          text: 'Borrower irrevocably appoints Lender attorney-in-fact to sign asset transfer documentation following foreclosure.',
          relatedTo: 'A-4.0',
          relationType: 'dependency',
          similarityScore: 80,
          riskLevel: 'critical',
          analysis: 'Execution mechanism for Section 4.0 foreclosure.',
          dependsOn: ['A-4.0'],
          affects: []
        }
      ]
    }
  }
};

if (typeof window !== 'undefined') {
  window.DOCUMENT_PRESETS = DOCUMENT_PRESETS;
}
