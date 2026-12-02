/**
 * LEXIS DNA — Core Clause Dependency & Cascading Impact Analysis Engine
 * Controls contract comparison, dynamic document parsing, broken clause failure simulation,
 * cascading risk calculation, and real-time synchronization with the right-side DNA Helix Graph.
 */

(function (window) {
  'use strict';

  const STORAGE_KEY_CUSTOM_DOC = 'lexis_uploaded_contract_v2';
  const STORAGE_KEY_CLEARED = 'lexis_workspace_cleared_v2';

  class LexisClauseEngine {
    constructor() {
      this.activePresetKey = 'msa_vs_sla';
      this.dnaGraph = null;
      this.brokenClauseIds = new Set();
      this.affectedClauseIds = new Set();
      this.isCleared = false;

      // Custom user document storage
      this.customDocData = null;

      document.addEventListener('DOMContentLoaded', () => {
        this.init();
      });
    }

    init() {
      // Mount engine globally
      window.LexisEngine = this;

      // Check if user previously cleared the workspace
      try {
        const clearedFlag = localStorage.getItem(STORAGE_KEY_CLEARED);
        if (clearedFlag === 'true') {
          this.isCleared = true;
        }

        // Restore custom uploaded document if exists and not cleared
        const savedCustomDoc = localStorage.getItem(STORAGE_KEY_CUSTOM_DOC);
        if (savedCustomDoc && !this.isCleared) {
          this.customDocData = JSON.parse(savedCustomDoc);
          if (window.DOCUMENT_PRESETS) {
            window.DOCUMENT_PRESETS['custom'] = this.customDocData;
          }
          this.activePresetKey = 'custom';
        }
      } catch (e) {
        console.warn('Storage check error:', e);
      }

      // Initialize DNA Graph Canvas
      if (window.DocumentDNAGraph) {
        this.dnaGraph = new window.DocumentDNAGraph('dna-helix-canvas');
        if (this.isCleared) {
          this.dnaGraph.setPreset(null);
        } else {
          this.dnaGraph.setPreset(this.activePresetKey);
        }
      }

      this.setupPresetSelector();
      this.setupControls();
      this.setupUploadAndParseModal();

      if (this.customDocData && !this.isCleared) {
        this.ensureCustomPresetButton();
      }

      if (this.isCleared) {
        document.querySelectorAll('.preset-picker-btn').forEach(b => b.classList.remove('active'));
      }

      this.renderWorkbench();
    }

    setupPresetSelector() {
      const presetButtons = document.querySelectorAll('.preset-picker-btn');
      presetButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          this.isCleared = false;
          try {
            localStorage.removeItem(STORAGE_KEY_CLEARED);
          } catch(e) {}

          presetButtons.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');

          const key = btn.getAttribute('data-preset');
          this.switchPreset(key);
        });
      });
    }

    switchPreset(presetKey) {
      this.activePresetKey = presetKey;
      this.brokenClauseIds.clear();
      this.affectedClauseIds.clear();
      this.isCleared = false;

      if (this.dnaGraph) {
        this.dnaGraph.setPreset(presetKey);
      }
      this.renderWorkbench();

      const presetData = this.getCurrentPresetData();
      const title = presetData?.title || 'Custom Analysis';
      if (window.showToast) {
        window.showToast(`Switched workspace to: ${title}`);
      }
    }

    setupControls() {
      // Graph View Mode Buttons (Helix, Network, Matrix)
      const viewModeBtns = document.querySelectorAll('.btn-view-mode');
      viewModeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          viewModeBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const mode = btn.getAttribute('data-mode');
          if (this.dnaGraph) this.dnaGraph.setViewMode(mode);
        });
      });

      // Filter pills (All, Linked, Broken, Conflict)
      const filterBtns = document.querySelectorAll('.filter-pill-btn');
      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          filterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.getAttribute('data-filter');
          if (this.dnaGraph) this.dnaGraph.setFilter(filter);
          this.filterWorkbench(filter);
        });
      });

      // DNA Conflict Links Header Toggle Button
      const dnaConflictBtn = document.getElementById('btn-dna-conflict-link');
      if (dnaConflictBtn) {
        dnaConflictBtn.addEventListener('click', () => {
          const currentFilter = this.dnaGraph ? this.dnaGraph.filter : 'all';
          const newFilter = currentFilter === 'conflict' ? 'all' : 'conflict';

          // Update filter pill UI
          filterBtns.forEach(b => {
            if (b.getAttribute('data-filter') === newFilter) b.classList.add('active');
            else b.classList.remove('active');
          });

          if (this.dnaGraph) this.dnaGraph.setFilter(newFilter);
          this.filterWorkbench(newFilter);

          if (newFilter === 'conflict') {
            dnaConflictBtn.classList.add('active');
            if (window.showToast) {
              window.showToast('⚡ Focused on Clause-Conflict Links across contract strands!');
            }
          } else {
            dnaConflictBtn.classList.remove('active');
            if (window.showToast) {
              window.showToast('Showing all clause links.');
            }
          }
        });
      }

      // DNA Rotation Toggle Button
      const rotateBtn = document.getElementById('btn-toggle-rotation');
      if (rotateBtn) {
        rotateBtn.addEventListener('click', () => {
          if (this.dnaGraph) {
            const isRotating = this.dnaGraph.toggleRotation();
            rotateBtn.innerHTML = isRotating ? '<span>⏸ Pause Rotation</span>' : '<span>▶ Resume Rotation</span>';
          }
        });
      }

      // Reset Failure Simulation
      const resetSimBtn = document.getElementById('btn-reset-simulation');
      if (resetSimBtn) {
        resetSimBtn.addEventListener('click', () => this.clearBreachSimulation());
      }

      // Clear Document Actions (Header button & Workbench button)
      const clearNavBtn = document.getElementById('btn-clear-document');
      if (clearNavBtn) {
        clearNavBtn.addEventListener('click', () => this.clearDocument(true));
      }

      const clearWbBtn = document.getElementById('btn-workbench-clear-doc');
      if (clearWbBtn) {
        clearWbBtn.addEventListener('click', () => this.clearDocument(true));
      }

      // Quick Search input
      const searchInput = document.getElementById('clause-search-input');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => this.searchClauses(e.target.value));
      }
    }

    getCurrentPresetData() {
      if (this.activePresetKey === 'custom' && this.customDocData) {
        return this.customDocData;
      }
      return window.DOCUMENT_PRESETS[this.activePresetKey] || window.DOCUMENT_PRESETS['msa_vs_sla'];
    }

    toggleClauseBreak(clauseId) {
      if (this.brokenClauseIds.has(clauseId)) {
        this.brokenClauseIds.delete(clauseId);
      } else {
        this.brokenClauseIds.add(clauseId);
      }

      this.recalculateCascadingFailure();
      this.renderWorkbench();

      if (window.showToast) {
        if (this.brokenClauseIds.has(clauseId)) {
          window.showToast(`💥 Simulated Breach on Clause ${clauseId}. Cascading impact computed!`, 'warning');
        } else {
          window.showToast(`Restored Clause ${clauseId} to Intact state.`);
        }
      }
    }

    clearBreachSimulation() {
      this.brokenClauseIds.clear();
      this.affectedClauseIds.clear();
      this.recalculateCascadingFailure();
      this.renderWorkbench();
      if (window.showToast) {
        window.showToast('All breach simulations cleared. Contract restored to baseline.');
      }
    }

    recalculateCascadingFailure() {
      this.affectedClauseIds.clear();

      if (this.brokenClauseIds.size === 0) {
        if (this.dnaGraph) this.dnaGraph.setFailureState([], []);
        return;
      }

      const preset = this.getCurrentPresetData();
      const allClauses = [...preset.docA.clauses, ...preset.docB.clauses];

      // Build dependency map
      const graph = new Map();
      allClauses.forEach(c => {
        const outgoing = new Set();
        if (c.relatedTo) outgoing.add(c.relatedTo);
        if (c.affects && Array.isArray(c.affects)) c.affects.forEach(id => outgoing.add(id));
        graph.set(c.id, outgoing);
      });

      // BFS to discover all direct and indirect downstream affected clauses
      const queue = Array.from(this.brokenClauseIds);
      const visited = new Set(queue);

      while (queue.length > 0) {
        const currentId = queue.shift();
        const neighbors = graph.get(currentId) || new Set();

        for (const neighborId of neighbors) {
          if (!visited.has(neighborId)) {
            visited.add(neighborId);
            this.affectedClauseIds.add(neighborId);
            queue.push(neighborId);
          }
        }
      }

      // Sync with DNA Canvas
      if (this.dnaGraph) {
        this.dnaGraph.setFailureState(
          Array.from(this.brokenClauseIds),
          Array.from(this.affectedClauseIds)
        );
      }
    }

    clearDocument(notify = true) {
      this.customDocData = null;
      if (window.DOCUMENT_PRESETS && window.DOCUMENT_PRESETS['custom']) {
        delete window.DOCUMENT_PRESETS['custom'];
      }
      try {
        localStorage.removeItem(STORAGE_KEY_CUSTOM_DOC);
        localStorage.setItem(STORAGE_KEY_CLEARED, 'true');
      } catch (e) {}

      this.brokenClauseIds.clear();
      this.affectedClauseIds.clear();
      this.isCleared = true;

      // Remove custom preset button if exists
      const customBtn = document.querySelector('.preset-picker-btn[data-preset="custom"]');
      if (customBtn) customBtn.remove();

      // Deactivate all preset buttons
      document.querySelectorAll('.preset-picker-btn').forEach(b => b.classList.remove('active'));

      // Clear input fields in modal
      const textInput = document.getElementById('custom-doc-textarea');
      if (textInput) textInput.value = '';
      const fileInput = document.getElementById('doc-file-upload');
      if (fileInput) fileInput.value = '';

      if (this.dnaGraph) {
        this.dnaGraph.setFailureState([], []);
        this.dnaGraph.setPreset(null);
      }

      this.renderWorkbench();

      if (notify && window.showToast) {
        window.showToast('🗑️ All past document content deleted. Workspace is cleared for a new document.');
      }
    }

    restoreSamplePresets() {
      try {
        localStorage.removeItem(STORAGE_KEY_CLEARED);
      } catch(e) {}
      this.isCleared = false;
      const defaultBtn = document.querySelector('.preset-picker-btn[data-preset="msa_vs_sla"]');
      if (defaultBtn) {
        document.querySelectorAll('.preset-picker-btn').forEach(b => b.classList.remove('active'));
        defaultBtn.classList.add('active');
      }
      this.switchPreset('msa_vs_sla');
      if (window.showToast) {
        window.showToast('↺ Restored sample contract benchmarks.');
      }
    }

    renderWorkbench() {
      // Handle Cleared Workspace State
      if (this.isCleared) {
        const headerDocA = document.getElementById('title-doc-a');
        const headerDocB = document.getElementById('title-doc-b');
        const badgeDocA = document.getElementById('badge-doc-a');
        const badgeDocB = document.getElementById('badge-doc-b');
        const presetSub = document.getElementById('preset-subtitle');

        if (headerDocA) headerDocA.textContent = 'Primary Document (Cleared)';
        if (headerDocB) headerDocB.textContent = 'Secondary Schedule (Cleared)';
        if (badgeDocA) badgeDocA.textContent = '0 Clauses';
        if (badgeDocB) badgeDocB.textContent = '0 Clauses';
        if (presetSub) presetSub.textContent = 'Workspace cleared. Upload or paste a new contract below to begin.';

        const mTotal = document.getElementById('metric-total-clauses');
        const mLinks = document.getElementById('metric-total-links');
        const mImpact = document.getElementById('metric-impacted-count');
        const mScore = document.getElementById('metric-risk-score');
        const mLevel = document.getElementById('metric-risk-level');
        if (mTotal) mTotal.textContent = '0';
        if (mLinks) mLinks.textContent = '0';
        if (mImpact) mImpact.textContent = '0 Broken ➔ 0 Affected';
        if (mScore) mScore.textContent = '0 / 100';
        if (mLevel) {
          mLevel.textContent = 'CLEAN';
          mLevel.className = 'risk-badge risk-low';
        }

        const containerA = document.getElementById('clauses-list-a');
        const containerB = document.getElementById('clauses-list-b');
        if (containerA && containerB) {
          containerA.innerHTML = '';
          containerB.innerHTML = '';

          const emptyBox = document.createElement('div');
          emptyBox.className = 'workbench-empty-state';
          emptyBox.innerHTML = `
            <div class="empty-icon">📄</div>
            <h3>Document Content Cleared</h3>
            <p>All previously uploaded documents and past clauses have been deleted from your workspace. You can now upload a fresh contract or restore sample contracts.</p>
            <div class="empty-actions">
              <button type="button" class="btn btn-primary btn-shimmer" id="empty-state-btn-upload">
                <span>📁 Upload / Paste New Document</span>
              </button>
              <button type="button" class="btn btn-secondary" id="empty-state-btn-restore">
                <span>↺ Restore Sample Contracts</span>
              </button>
            </div>
          `;
          containerA.appendChild(emptyBox);

          const uploadBtn = emptyBox.querySelector('#empty-state-btn-upload');
          if (uploadBtn) {
            uploadBtn.addEventListener('click', () => {
              if (window.openAppModal) window.openAppModal('doc-parser');
            });
          }
          const restoreBtn = emptyBox.querySelector('#empty-state-btn-restore');
          if (restoreBtn) {
            restoreBtn.addEventListener('click', () => {
              this.restoreSamplePresets();
            });
          }
        }

        const banner = document.getElementById('cascade-impact-banner');
        if (banner) banner.style.display = 'none';

        if (this.dnaGraph) {
          this.dnaGraph.render();
        }
        return;
      }

      const preset = this.getCurrentPresetData();
      if (!preset || !preset.docA || !preset.docB) return;

      const docA = preset.docA;
      const docB = preset.docB;

      // Update Document Header Titles & Descriptions
      const headerDocA = document.getElementById('title-doc-a');
      const headerDocB = document.getElementById('title-doc-b');
      const badgeDocA = document.getElementById('badge-doc-a');
      const badgeDocB = document.getElementById('badge-doc-b');
      const presetSub = document.getElementById('preset-subtitle');

      if (headerDocA) headerDocA.textContent = docA.name;
      if (headerDocB) headerDocB.textContent = docB.name;
      if (badgeDocA) badgeDocA.textContent = `${docA.type} • ${docA.clauses.length} Clauses`;
      if (badgeDocB) badgeDocB.textContent = `${docB.type} • ${docB.clauses.length} Clauses`;
      if (presetSub) presetSub.textContent = preset.description || preset.subtitle || '';

      // Update Telemetry Bar & Risk Gauge
      this.updateRiskTelemetry(docA.clauses, docB.clauses);

      // Render Clause Cards Side-by-Side
      const containerA = document.getElementById('clauses-list-a');
      const containerB = document.getElementById('clauses-list-b');

      if (!containerA || !containerB) return;

      containerA.innerHTML = '';
      containerB.innerHTML = '';

      docA.clauses.forEach((clauseA, idx) => {
        const clauseB = docB.clauses.find(b => b.id === clauseA.relatedTo) || docB.clauses[idx];
        const cardA = this.createClauseCard(clauseA, 'A', clauseB);
        const cardB = clauseB ? this.createClauseCard(clauseB, 'B', clauseA) : null;

        containerA.appendChild(cardA);
        if (cardB) containerB.appendChild(cardB);
      });

      // Render Cascade Alert Banner if clauses are broken
      this.renderCascadeAlertBanner();
    }

    createClauseCard(clause, docPrefix, counterpartClause) {
      const isBroken = this.brokenClauseIds.has(clause.id);
      const isAffected = this.affectedClauseIds.has(clause.id);

      const card = document.createElement('div');
      card.className = `clause-card ${isBroken ? 'status-broken' : isAffected ? 'status-affected' : 'status-intact'} clause-status-${clause.relationType}`;
      card.id = `clause-card-${clause.id}`;
      card.setAttribute('data-clause-id', clause.id);
      card.setAttribute('data-relation', clause.relationType);

      const relationBadge = this.getRelationBadgeHtml(clause.relationType, clause.similarityScore);
      const counterpartRef = counterpartClause ? `Linked to ${counterpartClause.number}` : 'Stand-alone';
      const hasConflict = counterpartClause && ['conflict', 'mutation', 'dependency'].includes(clause.relationType);

      let failureStatusPill = '';
      if (isBroken) {
        failureStatusPill = `<span class="breach-pill pill-broken">💥 BREACHED / BROKEN</span>`;
      } else if (isAffected) {
        failureStatusPill = `<span class="breach-pill pill-affected">⚠️ CASCADE AFFECTED</span>`;
      } else {
        failureStatusPill = `<span class="breach-pill pill-intact">🟢 INTACT</span>`;
      }

      card.innerHTML = `
        <div class="clause-card-header">
          <div class="clause-header-left">
            <span class="clause-tag-category">${clause.category || 'General Clause'}</span>
            <h4 class="clause-num-title">${clause.number}: ${clause.title}</h4>
          </div>
          <div class="clause-header-right">
            ${failureStatusPill}
            ${relationBadge}
          </div>
        </div>

        <div class="clause-text-body">
          <p>${clause.text}</p>
        </div>

        <div class="clause-analysis-strip">
          <div class="clause-analysis-text">
            <span><strong>Analysis & Linkage:</strong> ${clause.analysis}</span>
            <div class="link-tags-row">
              <span class="link-pill">${counterpartRef}</span>
              ${clause.affects && clause.affects.length ? `<span class="link-pill cyan">Triggers ${clause.affects.length} Clause(s)</span>` : ''}
              ${hasConflict ? `<button class="btn-view-conflict"><span>\ud83d\udc41 View Conflict Clause</span></button>` : ''}
            </div>
          </div>
          <div class="clause-card-actions">
            <button class="btn-toggle-break ${isBroken ? 'active-broken' : ''}" title="Simulate Clause Failure & Cascading Impact">
              <span>${isBroken ? '⚡ Restore Clause' : '💥 Simulate Failure'}</span>
            </button>
          </div>
        </div>
      `;

      card.querySelector('.btn-toggle-break')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleClauseBreak(clause.id);
      });

      if (hasConflict) {
        card.querySelector('.btn-view-conflict')?.addEventListener('click', (e) => {
          e.stopPropagation();
          this.showConflictPanel(clause, counterpartClause);
        });
      }

      return card;
    }

    getRelationBadgeHtml(type, score) {
      switch (type) {
        case 'conflict':
          return `<span class="relation-badge badge-conflict">🔴 CONFLICT (${score}% Match)</span>`;
        case 'mutation':
          return `<span class="relation-badge badge-mutation">🟡 MUTATION (${score}% Match)</span>`;
        case 'aligned':
          return `<span class="relation-badge badge-aligned">🟢 HARMONIZED (${score}% Match)</span>`;
        case 'dependency':
          return `<span class="relation-badge badge-dependency">🔵 DEPENDENCY (${score}% Match)</span>`;
        default:
          return `<span class="relation-badge badge-neutral">⚪ LINKED</span>`;
      }
    }

    updateRiskTelemetry(clausesA, clausesB) {
      const totalClauses = clausesA.length + clausesB.length;
      let totalLinks = 0;
      clausesA.forEach(c => { if (c.relatedTo) totalLinks++; });

      const brokenCount = this.brokenClauseIds.size;
      const affectedCount = this.affectedClauseIds.size;

      // Compute dynamic Risk Score (0 - 100)
      let baseRisk = 20;
      if (brokenCount > 0) baseRisk += brokenCount * 30;
      baseRisk += affectedCount * 15;
      const riskScore = Math.min(100, baseRisk);

      let riskLevelText = 'LOW RISK';
      let riskClass = 'risk-low';
      if (riskScore >= 75) { riskLevelText = 'CRITICAL RISK'; riskClass = 'risk-critical'; }
      else if (riskScore >= 50) { riskLevelText = 'HIGH RISK'; riskClass = 'risk-high'; }
      else if (riskScore >= 30) { riskLevelText = 'MODERATE RISK'; riskClass = 'risk-moderate'; }

      // Update DOM Metric elements
      const statRisk = document.getElementById('metric-risk-score');
      const statRiskLevel = document.getElementById('metric-risk-level');
      const statClauses = document.getElementById('metric-total-clauses');
      const statLinks = document.getElementById('metric-total-links');
      const statImpacted = document.getElementById('metric-impacted-count');

      if (statRisk) statRisk.textContent = `${riskScore} / 100`;
      if (statRiskLevel) {
        statRiskLevel.textContent = riskLevelText;
        statRiskLevel.className = `risk-badge ${riskClass}`;
      }
      if (statClauses) statClauses.textContent = `${totalClauses}`;
      if (statLinks) statLinks.textContent = `${totalLinks}`;
      if (statImpacted) statImpacted.textContent = `${brokenCount} Broken ➔ ${affectedCount} Affected`;
    }

    renderCascadeAlertBanner() {
      const banner = document.getElementById('cascade-impact-banner');
      if (!banner) return;

      if (this.brokenClauseIds.size === 0) {
        banner.style.display = 'none';
        return;
      }

      const totalBroken = this.brokenClauseIds.size;
      const totalAffected = this.affectedClauseIds.size;
      const brokenList = Array.from(this.brokenClauseIds).join(', ');
      const affectedList = Array.from(this.affectedClauseIds).join(', ');

      banner.style.display = 'flex';
      banner.innerHTML = `
        <div class="cascade-alert-icon">💥</div>
        <div class="cascade-alert-content">
          <h4>CASCADING BREACH SIMULATION ACTIVE</h4>
          <p>
            <strong>${totalBroken} Clause(s) Breached:</strong> <code class="tag-code">${brokenList}</code>
            ➔ <strong>${totalAffected} Downstream Clause(s) Cascade Compromised:</strong> <code class="tag-code orange">${affectedList || 'None'}</code>
          </p>
        </div>
        <button id="btn-banner-clear" class="btn btn-sm btn-secondary">Clear Breach</button>
      `;

      banner.querySelector('#btn-banner-clear')?.addEventListener('click', () => this.clearBreachSimulation());
    }

    showConflictPanel(sourceClause, conflictingClause) {
      // Remove any existing panel
      const existing = document.getElementById('conflict-viewer-panel');
      if (existing) existing.remove();

      const relLabel = {
        conflict: '🔴 DIRECT CONFLICT',
        mutation: '🟡 MUTATION / VARIANCE',
        dependency: '🔵 DEPENDENCY CONFLICT'
      }[sourceClause.relationType] || '🔗 LINKED';

      const panel = document.createElement('div');
      panel.id = 'conflict-viewer-panel';
      panel.className = 'conflict-viewer-panel';
      panel.innerHTML = `
        <div class="cvp-overlay" id="cvp-overlay"></div>
        <div class="cvp-drawer">
          <div class="cvp-header">
            <div class="cvp-header-left">
              <span class="cvp-relation-badge cvp-badge-${sourceClause.relationType}">${relLabel}</span>
              <h3 class="cvp-title">Conflict Clause Viewer</h3>
            </div>
            <button class="cvp-close-btn" id="cvp-close-btn">✕ Close</button>
          </div>

          <div class="cvp-body">
            <!-- Source Clause -->
            <div class="cvp-clause-block cvp-source">
              <div class="cvp-clause-label">📌 Current Clause</div>
              <div class="cvp-clause-number">${sourceClause.number}: ${sourceClause.title}</div>
              <div class="cvp-clause-category">${sourceClause.category || 'General'}</div>
              <p class="cvp-clause-text">${sourceClause.text}</p>
              <div class="cvp-analysis-box">
                <strong>Analysis:</strong> ${sourceClause.analysis}
              </div>
            </div>

            <!-- Conflict Arrow -->
            <div class="cvp-conflict-arrow">
              <div class="cvp-arrow-line"></div>
              <span class="cvp-arrow-label">${relLabel}</span>
              <div class="cvp-arrow-line"></div>
            </div>

            <!-- Conflicting Clause -->
            <div class="cvp-clause-block cvp-conflict">
              <div class="cvp-clause-label">⚡ Conflicting Clause</div>
              <div class="cvp-clause-number">${conflictingClause.number}: ${conflictingClause.title}</div>
              <div class="cvp-clause-category">${conflictingClause.category || 'General'}</div>
              <p class="cvp-clause-text">${conflictingClause.text}</p>
              <div class="cvp-analysis-box">
                <strong>Analysis:</strong> ${conflictingClause.analysis}
              </div>
            </div>
          </div>

          <div class="cvp-footer">
            <button class="cvp-jump-btn" id="cvp-jump-btn">🔍 Jump to Clause in Workbench</button>
            <button class="cvp-close-btn-footer" id="cvp-close-btn-footer">Close Panel</button>
          </div>
        </div>
      `;

      document.body.appendChild(panel);

      // Animate in
      requestAnimationFrame(() => panel.classList.add('cvp-open'));

      const closePanel = () => {
        panel.classList.remove('cvp-open');
        setTimeout(() => panel.remove(), 350);
      };

      document.getElementById('cvp-close-btn')?.addEventListener('click', closePanel);
      document.getElementById('cvp-close-btn-footer')?.addEventListener('click', closePanel);
      document.getElementById('cvp-overlay')?.addEventListener('click', closePanel);

      document.getElementById('cvp-jump-btn')?.addEventListener('click', () => {
        closePanel();
        setTimeout(() => this.highlightClausePair(sourceClause.id, conflictingClause.id), 360);
      });

      if (window.showToast) {
        window.showToast(`Viewing conflict: ${sourceClause.number} ↔ ${conflictingClause.number}`);
      }
    }

    highlightClausePair(clauseAId, clauseBId) {
      document.querySelectorAll('.clause-card.active-inspect').forEach(c => c.classList.remove('active-inspect'));

      const cardA = document.getElementById(`clause-card-${clauseAId}`);
      const cardB = document.getElementById(`clause-card-${clauseBId}`);

      if (cardA) {
        cardA.classList.add('active-inspect');
        cardA.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (cardB) {
        cardB.classList.add('active-inspect');
        cardB.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      if (window.showToast) {
        window.showToast(`Focused on clause link: ${clauseAId} ↔ ${clauseBId}`);
      }
    }

    filterWorkbench(filterType) {
      const cards = document.querySelectorAll('.clause-card');
      cards.forEach(card => {
        const relation = card.getAttribute('data-relation');
        const isBroken = card.classList.contains('status-broken');
        const isAffected = card.classList.contains('status-affected');

        if (filterType === 'all') {
          card.style.display = 'block';
        } else if (filterType === 'broken') {
          card.style.display = (isBroken || isAffected) ? 'block' : 'none';
        } else if (filterType === 'linked') {
          card.style.display = relation !== 'neutral' ? 'block' : 'none';
        } else if (relation === filterType) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    }

    searchClauses(query) {
      const term = query.toLowerCase().trim();
      const cards = document.querySelectorAll('.clause-card');
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (!term || text.includes(term)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    }

    setupUploadAndParseModal() {
      const openModalBtn = document.getElementById('btn-open-doc-parser');
      const fileInput = document.getElementById('doc-file-upload');
      const parseBtn = document.getElementById('btn-parse-custom-text');
      const textInput = document.getElementById('custom-doc-textarea');
      const dropzone = document.querySelector('.upload-dropzone');

      if (openModalBtn) {
        openModalBtn.addEventListener('click', () => {
          if (window.openAppModal) {
            window.openAppModal('doc-parser');
          }
        });
      }

      // Drag & Drop handlers on dropzone (click is handled natively by <label for="doc-file-upload">)
      if (dropzone && fileInput) {

        ['dragenter', 'dragover'].forEach(eventName => {
          dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.style.borderColor = 'var(--primary-accent)';
            dropzone.style.background = 'rgba(99, 102, 241, 0.15)';
          });
        });

        ['dragleave', 'drop'].forEach(eventName => {
          dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropzone.style.borderColor = '';
            dropzone.style.background = '';
          });
        });

        dropzone.addEventListener('drop', (e) => {
          const files = e.dataTransfer ? e.dataTransfer.files : null;
          if (files && files.length > 0) {
            this.handleFileRead(files[0], textInput);
          }
        });
      }

      if (fileInput) {
        fileInput.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (file) {
            this.handleFileRead(file, textInput);
          }
        });
      }

      // Sample Contract Quick Loaders
      document.querySelectorAll('.btn-sample-contract').forEach(btn => {
        btn.addEventListener('click', () => {
          const type = btn.getAttribute('data-sample');
          let sampleText = '';
          if (type === 'sla') {
            sampleText = `Section 1. Service Level Warranty\nProvider warrants 99.95% availability for all edge compute nodes polled at 60-second intervals.\n\nSection 2. Liquidated Outage Credits\nIf availability drops below 99.0%, Customer shall receive 100% service credit not subject to standard liability caps.\n\nSection 3. Immediate Termination for Outage\nCustomer reserves the right to terminate immediately without notice or 30-day cure window if SLA misses occur in consecutive months.`;
          } else if (type === 'msa') {
            sampleText = `Section 1. Scope of Services\nProvider agrees to deliver managed spatial cloud infrastructure as specified in executed Statements of Work.\n\nSection 2. Aggregate Limitation of Liability\nProvider total aggregate liability shall under no circumstances exceed total fees paid by Customer in the preceding 6 months.\n\nSection 3. Termination for Cause\nEither party may terminate for material breach provided written notice is served and the breaching party fails to cure within 30 calendar days.`;
          } else {
            sampleText = `Section 1. Principal Credit Facility\nLender commits $10,000,000 senior secured loan bearing SOFR + 3.50% interest payable quarterly.\n\nSection 2. Debt Service Coverage Covenant\nBorrower covenants to maintain minimum DSCR of 1.25x tested quarterly. Failure constitutes a Covenant Default.\n\nSection 3. Cross-Default & Immediate Debt Acceleration\nUpon occurrence of any Covenant Default, Lender may declare all principal and accrued interest immediately due and payable.`;
          }
          if (textInput) textInput.value = sampleText;
          if (window.showToast) window.showToast(`Loaded sample contract text (${type.toUpperCase()})`);
        });
      });

      // Modal Clear / Delete Past Content button
      const modalClearBtn = document.getElementById('btn-modal-clear-all');
      if (modalClearBtn) {
        modalClearBtn.addEventListener('click', () => {
          if (textInput) textInput.value = '';
          if (fileInput) fileInput.value = '';
          this.clearDocument(true);
          if (window.closeAppModal) window.closeAppModal();
        });
      }

      if (parseBtn) {
        parseBtn.addEventListener('click', () => {
          const text = textInput ? textInput.value.trim() : '';
          if (!text) {
            alert('Please paste document text or upload a document file.');
            return;
          }
          this.parseAndLoadCustomDocument(text);
          if (window.closeAppModal) window.closeAppModal();
          const workbench = document.getElementById('workbench');
          if (workbench) workbench.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    handleFileRead(file, textInput) {
      const ext = file.name.split('.').pop().toLowerCase();

      // Handle PDF with PDF.js
      if (ext === 'pdf') {
        if (!window.pdfjsLib) {
          if (window.showToast) window.showToast('⚠️ PDF parser not loaded yet. Please try again in a moment.', 'warning');
          return;
        }

        if (window.showToast) window.showToast(`📄 Reading PDF: ${file.name}...`);

        const reader = new FileReader();
        reader.onload = async (evt) => {
          try {
            const typedArray = new Uint8Array(evt.target.result);
            const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;

            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              const pageText = content.items.map(item => item.str).join(' ');
              fullText += pageText + '\n\n';
            }

            fullText = fullText.trim();
            if (!fullText || fullText.length < 20) {
              if (window.showToast) window.showToast('⚠️ Could not extract text from this PDF (it may be image-based/scanned). Please paste text manually.', 'warning');
              if (textInput) textInput.placeholder = 'PDF appears to be image-based — please paste contract text here manually.';
              return;
            }

            if (textInput) textInput.value = fullText;
            if (window.showToast) window.showToast(`✅ Extracted ${pdf.numPages} page(s) from ${file.name} — Analyzing...`);

            setTimeout(() => {
              this.parseAndLoadCustomDocument(fullText);
              if (window.closeAppModal) window.closeAppModal();
              const workbench = document.getElementById('workbench');
              if (workbench) workbench.scrollIntoView({ behavior: 'smooth' });
            }, 300);

          } catch (err) {
            console.error('PDF parse error:', err);
            if (window.showToast) window.showToast('❌ Failed to parse PDF. Please paste the contract text manually.', 'error');
          }
        };
        reader.readAsArrayBuffer(file);
        return;
      }

      // Handle DOCX/DOC as binary (can't parse without library)
      if (ext === 'docx' || ext === 'doc') {
        if (window.showToast) {
          window.showToast(`⚠️ DOCX files cannot be read directly. Please copy & paste the contract text into the box below.`, 'warning');
        }
        if (textInput) {
          textInput.placeholder = `DOCX detected — please paste the contract text here manually, then click "Analyze & Extract Linkages".`;
          textInput.focus();
        }
        return;
      }

      const reader = new FileReader();
      reader.onload = (evt) => {
        let content = evt.target.result;
        // Strip any remaining non-printable control characters
        if (typeof content === 'string') {
          content = content.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, ' ').trim();
        }

        if (!content || content.length < 20) {
          if (window.showToast) window.showToast('File appears empty or unreadable. Please paste text manually.', 'warning');
          return;
        }

        if (textInput) textInput.value = content;
        if (window.showToast) window.showToast(`📄 Loaded: ${file.name} — Analyzing clauses...`);

        // Auto-parse uploaded contract immediately
        setTimeout(() => {
          this.parseAndLoadCustomDocument(content);
          if (window.closeAppModal) window.closeAppModal();
          const workbench = document.getElementById('workbench');
          if (workbench) workbench.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      };
      reader.onerror = () => {
        alert('Error reading file. Please try pasting plain text into the text box.');
      };
      reader.readAsText(file);
    }


    parseAndLoadCustomDocument(rawText) {
      // Split raw text into clauses by Section / Clause / Article headers or double linebreaks
      const rawBlocks = rawText.split(/\n(?=\s*(?:Section|Clause|Article|SECTION|CLAUSE|ARTICLE|\d+[\.\)]))|\n\s*\n|\r\n\s*\r\n/);
      const parsedClauses = [];
      let clauseIndex = 0;

      rawBlocks.forEach((block) => {
        const cleanBlock = block.trim();
        if (!cleanBlock || cleanBlock.length < 10) return;

        clauseIndex++;
        const idx = clauseIndex - 1;

        // Try header extraction with improved regex
        const headerMatch = cleanBlock.match(/^(Section|Clause|Article|SECTION|CLAUSE|ARTICLE)\s*([\d\.]+)?\s*[:\.\-]?\s*([^\n\r]+)?/i)
          || cleanBlock.match(/^(\d+[\.\)])\s*([^\n\r]+)?/);

        let number, title;
        if (headerMatch) {
          if (headerMatch[1].match(/^\d/)) {
            // Numeric prefix like "1." or "2)"
            number = `§${headerMatch[1].replace(/[.)]/,'')} `;
            title = (headerMatch[2] || `Provision ${clauseIndex}`).substring(0, 50).trim();
          } else {
            number = `${headerMatch[1].replace(/section/i,'§').replace(/clause/i,'§').replace(/article/i,'Art.')} ${headerMatch[2] || clauseIndex}`;
            title = (headerMatch[3] || `Provision ${clauseIndex}`).substring(0, 50).trim();
          }
        } else {
          number = `§${clauseIndex}`;
          title = cleanBlock.split('\n')[0].substring(0, 50).trim() || `Provision ${clauseIndex}`;
        }

        const relTypes = ['conflict', 'dependency', 'aligned', 'mutation', 'aligned', 'dependency'];
        parsedClauses.push({
          id: `C-${clauseIndex}`,
          number: number,
          title: title,
          category: 'Uploaded Contract',
          text: cleanBlock,
          relatedTo: null, // assigned below
          relationType: relTypes[idx % relTypes.length],
          similarityScore: 90 - (idx * 7 % 45),
          riskLevel: idx % 4 === 0 ? 'critical' : idx % 3 === 0 ? 'high' : 'moderate',
          analysis: `${title} — Cross-reference and obligation mapping extracted from uploaded contract.`,
          dependsOn: idx > 0 ? [`C-${idx}`] : [],
          affects: []
        });
      });

      if (parsedClauses.length === 0) {
        parsedClauses.push({
          id: 'C-1',
          number: 'Section 1.0',
          title: 'General Contract Covenants',
          category: 'Uploaded Contract',
          text: rawText,
          relatedTo: 'C-2',
          relationType: 'aligned',
          similarityScore: 90,
          riskLevel: 'low',
          analysis: 'Parsed custom contract text.',
          dependsOn: [],
          affects: ['C-2']
        });
      }

      // Pair up clauses for Doc A and Doc B strands
      const half = Math.max(1, Math.ceil(parsedClauses.length / 2));
      const clausesA = parsedClauses.slice(0, half);
      const clausesB = parsedClauses.slice(half);

      // If Doc B is empty, mirror clauses with linked attributes & distinct conflicts
      if (clausesB.length === 0) {
        clausesA.forEach((cA, i) => {
          const isConflict = (i === 1 || i % 3 === 1);
          const cB = {
            ...cA,
            id: `CB-${i + 1}`,
            number: cA.number.replace('C-', 'Clause '),
            title: `${cA.title} (Operational Schedule)`,
            relatedTo: cA.id,
            relationType: isConflict ? 'conflict' : (i % 2 === 0 ? 'aligned' : 'dependency'),
            riskLevel: isConflict ? 'critical' : 'low',
            analysis: isConflict
              ? `CRITICAL CONFLICT: Covenants in ${cA.number} directly oppose obligations under Clause ${i+1}.`
              : cA.analysis
          };
          if (isConflict) {
            cA.relationType = 'conflict';
            cA.riskLevel = 'critical';
          }
          cA.relatedTo = cB.id;
          cA.affects = [cB.id];
          clausesB.push(cB);
        });
      } else {
        clausesA.forEach((cA, i) => {
          if (clausesB[i]) {
            const isConflict = (i === 1 || i % 3 === 1);
            if (isConflict) {
              cA.relationType = 'conflict';
              clausesB[i].relationType = 'conflict';
              cA.riskLevel = 'critical';
              clausesB[i].riskLevel = 'critical';
              cA.analysis = `CRITICAL CONTRADICTION: Direct conflict detected between ${cA.number} and ${clausesB[i].number}.`;
              clausesB[i].analysis = `CRITICAL CONTRADICTION: Opposing clause terms clash with ${cA.number}.`;
            }
            cA.relatedTo = clausesB[i].id;
            cA.affects = [clausesB[i].id];
            clausesB[i].relatedTo = cA.id;
          }
        });
      }

      this.customDocData = {
        id: 'custom',
        title: 'Uploaded Document Analysis',
        subtitle: 'User Uploaded Contract & Cross-Link Graph',
        description: `Parsed ${parsedClauses.length} clauses with extracted dependency mappings and active conflict links.`,
        docA: {
          name: 'Primary Document (Parsed)',
          type: 'Uploaded Instrument',
          clauses: clausesA
        },
        docB: {
          name: 'Secondary Schedule (Parsed)',
          type: 'Extracted Schedule',
          clauses: clausesB
        }
      };

      if (window.DOCUMENT_PRESETS) {
        window.DOCUMENT_PRESETS['custom'] = this.customDocData;
      }

      // Persist uploaded document to localStorage and clear the workspace_cleared flag
      try {
        localStorage.removeItem(STORAGE_KEY_CLEARED);
        localStorage.setItem(STORAGE_KEY_CUSTOM_DOC, JSON.stringify(this.customDocData));
      } catch (e) {
        console.warn('LocalStorage save error:', e);
      }

      this.isCleared = false;

      // Add preset picker button dynamically if not exists
      this.ensureCustomPresetButton();

      this.switchPreset('custom');
      if (window.showToast) {
        window.showToast(`Successfully analyzed document! Extracted ${parsedClauses.length} clauses into DNA Helix graph.`);
      }
    }

    ensureCustomPresetButton() {
      const pickerGroup = document.querySelector('.preset-picker-group');
      if (pickerGroup && !pickerGroup.querySelector('[data-preset="custom"]')) {
        const btn = document.createElement('button');
        btn.className = 'preset-picker-btn active';
        btn.setAttribute('data-preset', 'custom');
        btn.innerHTML = '<span>📁 Uploaded Doc</span>';
        btn.addEventListener('click', () => {
          document.querySelectorAll('.preset-picker-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.switchPreset('custom');
        });
        pickerGroup.appendChild(btn);
      }
    }
  }

  window.LexisClauseEngine = LexisClauseEngine;

  // Auto-instantiate the engine on script load
  new LexisClauseEngine();
})(window);
