/**
 * LEXIS DNA — Interactive Document DNA Double-Helix & Cascading Risk Graph
 * HTML5 Canvas rendering of dual genetic document strands, cross-contract clause links,
 * real-time broken clause shockwaves, and cascading downstream impact vectors.
 */

(function (window) {
  'use strict';

  class DocumentDNAGraph {
    constructor(canvasId, options = {}) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.options = options;

      this.activePresetKey = 'msa_vs_sla';
      this.viewMode = 'helix'; // 'helix', 'network', 'matrix'
      this.filter = 'all'; // 'all', 'linked', 'broken', 'conflict'
      this.rotationAngle = 0;
      this.rotationSpeed = 0.012;
      this.isRotating = true;
      this.hoveredItem = null;
      this.selectedPair = null;

      // Pulse animation timestamp
      this.pulseTime = 0;

      // Cascading Failure States
      this.brokenClauseIds = new Set();
      this.affectedClauseIds = new Set();

      this.initCanvasSize();
      window.addEventListener('resize', () => this.initCanvasSize());

      this.setupMouseEvents();
      this.startAnimation();
    }

    initCanvasSize() {
      const rect = this.canvas.parentElement ? this.canvas.parentElement.getBoundingClientRect() : { width: 550, height: 480 };
      const dpr = window.devicePixelRatio || 1;
      this.width = rect.width || 550;
      this.height = Math.max(rect.height || 480, 420);
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setPreset(presetKey) {
      this.activePresetKey = presetKey;
      this.hoveredItem = null;
      this.selectedPair = null;
      this.brokenClauseIds.clear();
      this.affectedClauseIds.clear();
    }

    setViewMode(mode) {
      this.viewMode = mode;
    }

    setFilter(filter) {
      this.filter = filter;
    }

    toggleRotation() {
      this.isRotating = !this.isRotating;
      return this.isRotating;
    }

    setFailureState(brokenIds, affectedIds) {
      this.brokenClauseIds = new Set(brokenIds);
      this.affectedClauseIds = new Set(affectedIds);
    }

    setupMouseEvents() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      };

      this.canvas.addEventListener('mousemove', (e) => {
        const pos = getPos(e);
        this.checkHover(pos);
      });

      this.canvas.addEventListener('mouseleave', () => {
        this.hoveredItem = null;
      });

      this.canvas.addEventListener('click', (e) => {
        const pos = getPos(e);
        const hit = this.checkHover(pos);
        if (hit) {
          this.selectedPair = hit;
          if (hit.clause) {
            // Clicked a specific node
            if (window.LexisEngine) {
              window.LexisEngine.toggleClauseBreak(hit.clause.id);
            }
          } else if (hit.clauseA && hit.clauseB) {
            // Clicked a rung
            if (window.LexisEngine) {
              window.LexisEngine.highlightClausePair(hit.clauseA.id, hit.clauseB.id);
            }
          }
        }
      });
    }

    checkHover(pos) {
      let closest = null;
      let minDistance = 22; // Hit radius

      // First check conflict links and their central badges (highest priority)
      if (this.renderedConflictLinks) {
        for (const cl of this.renderedConflictLinks) {
          const midX = (cl.x1 + cl.x2) / 2;
          const midY = (cl.y1 + cl.y2) / 2;
          const badgeDist = Math.hypot(pos.x - midX, pos.y - midY);

          // Check distance to line segment
          const l2 = Math.hypot(cl.x2 - cl.x1, cl.y2 - cl.y1);
          let lineDist = 999;
          if (l2 > 0) {
            const t = Math.max(0, Math.min(1, ((pos.x - cl.x1) * (cl.x2 - cl.x1) + (pos.y - cl.y1) * (cl.y2 - cl.y1)) / (l2 * l2)));
            const projX = cl.x1 + t * (cl.x2 - cl.x1);
            const projY = cl.y1 + t * (cl.y2 - cl.y1);
            lineDist = Math.hypot(pos.x - projX, pos.y - projY);
          }

          if (badgeDist < 26 || lineDist < 16) {
            this.hoveredItem = cl;
            this.canvas.style.cursor = 'pointer';
            return cl;
          }
        }
      }

      if (this.renderedNodes) {
        for (const node of this.renderedNodes) {
          const dist = Math.hypot(pos.x - node.x, pos.y - node.y);
          if (dist < minDistance) {
            minDistance = dist;
            closest = node;
          }
        }
      }

      if (!closest && this.renderedRungs) {
        for (const rung of this.renderedRungs) {
          const midX = (rung.x1 + rung.x2) / 2;
          const midY = (rung.y1 + rung.y2) / 2;
          const dist = Math.hypot(pos.x - midX, pos.y - midY);

          if (dist < minDistance) {
            minDistance = dist;
            closest = rung;
          }
        }
      }

      this.hoveredItem = closest;
      this.canvas.style.cursor = closest ? 'pointer' : 'default';
      return closest;
    }

    startAnimation() {
      const loop = () => {
        this.pulseTime += 0.05;
        this.render();
        if (this.isRotating) {
          this.rotationAngle += this.rotationSpeed;
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    getNodeStatus(clauseId) {
      if (this.brokenClauseIds.has(clauseId)) return 'broken';
      if (this.affectedClauseIds.has(clauseId)) return 'affected';
      return 'intact';
    }

    getRelationColor(type, status) {
      if (status === 'broken') return '#ef4444'; // Red
      if (status === 'affected') return '#f59e0b'; // Amber

      switch (type) {
        case 'conflict': return '#ef4444';
        case 'mutation': return '#f59e0b';
        case 'aligned': return '#10b981';
        case 'dependency': return '#06b6d4';
        default: return '#818cf8';
      }
    }

    getPresetData() {
      if (this.activePresetKey === 'custom') {
        if (window.DOCUMENT_PRESETS && window.DOCUMENT_PRESETS['custom']) {
          return window.DOCUMENT_PRESETS['custom'];
        }
        if (window.LexisEngine && window.LexisEngine.customDocData) {
          return window.LexisEngine.customDocData;
        }
      }
      return window.DOCUMENT_PRESETS ? (window.DOCUMENT_PRESETS[this.activePresetKey] || window.DOCUMENT_PRESETS['msa_vs_sla']) : null;
    }

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      ctx.clearRect(0, 0, w, h);

      const preset = this.getPresetData();
      if (!preset || !preset.docA || !preset.docB || (!preset.docA.clauses?.length && !preset.docB.clauses?.length)) {
        this.renderEmptyDNAState(ctx, w, h);
        return;
      }

      const clausesA = preset.docA.clauses || [];
      const clausesB = preset.docB.clauses || [];

      if (this.viewMode === 'helix') {
        this.renderDNAHelix(ctx, w, h, clausesA, clausesB);
      } else if (this.viewMode === 'network') {
        this.renderNetworkGraph(ctx, w, h, clausesA, clausesB);
      } else {
        this.renderMatrixGraph(ctx, w, h, clausesA, clausesB);
      }
    }

    renderEmptyDNAState(ctx, w, h) {
      const centerY = h / 2;
      const centerX = w / 2;

      // Soft ambient pulse
      const grad = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, w * 0.45);
      grad.addColorStop(0, 'rgba(99, 102, 241, 0.12)');
      grad.addColorStop(1, 'rgba(7, 9, 19, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Rotating wireframe helix orb
      ctx.save();
      ctx.translate(centerX, centerY - 25);
      const angle = this.rotationAngle;
      ctx.rotate(angle * 0.5);

      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 70, 26, (i * Math.PI) / 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 + i * 0.08})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();

      // Text prompt
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🧬 DNA Helix Standby', centerX, centerY + 45);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 11.5px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Ready for document upload or sample selection.', centerX, centerY + 68);
      ctx.fillText('Upload a contract to generate interactive clause links & conflict maps.', centerX, centerY + 86);
      ctx.restore();
    }

    renderDNAHelix(ctx, w, h, clausesA, clausesB) {
      const count = Math.max(clausesA.length, clausesB.length);
      const totalSteps = Math.max(count, 6);
      const paddingX = 65;
      const availWidth = w - paddingX * 2;
      const stepX = availWidth / (totalSteps - 1);
      const centerY = h / 2 - 10;
      const amplitudeY = Math.min(80, h * 0.22);
      const waveFreq = 1.5;

      this.renderedRungs = [];
      this.renderedNodes = [];
      this.renderedConflictLinks = [];

      // Background glowing ambient orb
      const glowGrad = ctx.createRadialGradient(w / 2, centerY, 30, w / 2, centerY, w * 0.5);
      if (this.brokenClauseIds.size > 0) {
        glowGrad.addColorStop(0, 'rgba(239, 68, 68, 0.15)');
        glowGrad.addColorStop(1, 'rgba(7, 9, 19, 0)');
      } else {
        glowGrad.addColorStop(0, 'rgba(99, 102, 241, 0.1)');
        glowGrad.addColorStop(1, 'rgba(7, 9, 19, 0)');
      }
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, w, h);

      const strandA = [];
      const strandB = [];
      const rungs = [];

      // Node lookup map by clause ID
      const nodeMapA = new Map();
      const nodeMapB = new Map();

      for (let i = 0; i < totalSteps; i++) {
        const x = paddingX + i * stepX;
        const phase = this.rotationAngle + (i / totalSteps) * Math.PI * 2 * waveFreq;

        const sinVal = Math.sin(phase);
        const cosVal = Math.cos(phase);

        const depthA = (cosVal + 1) / 2;
        const depthB = (-cosVal + 1) / 2;

        const y1 = centerY + sinVal * amplitudeY;
        const y2 = centerY - sinVal * amplitudeY;

        const clauseA = clausesA[i % clausesA.length];
        const clauseB = clausesB[i % clausesB.length];

        const statusA = clauseA ? this.getNodeStatus(clauseA.id) : 'intact';
        const statusB = clauseB ? this.getNodeStatus(clauseB.id) : 'intact';

        const ptA = { x, y: y1, depth: depthA, clause: clauseA, status: statusA, prefix: 'A', stepIndex: i };
        const ptB = { x, y: y2, depth: depthB, clause: clauseB, status: statusB, prefix: 'B', stepIndex: i };

        strandA.push(ptA);
        strandB.push(ptB);

        if (clauseA) nodeMapA.set(clauseA.id, ptA);
        if (clauseB) nodeMapB.set(clauseB.id, ptB);

        if (clauseA && clauseB) {
          const rungStatus = (statusA === 'broken' || statusB === 'broken') ? 'broken' :
            (statusA === 'affected' || statusB === 'affected') ? 'affected' : 'intact';

          // Standard structural rung
          rungs.push({
            x1: x, y1,
            x2: x, y2,
            depth: (depthA + depthB) / 2,
            clauseA,
            clauseB,
            relation: clauseA.relationType,
            status: rungStatus
          });
        }
      }

      this.renderedRungs = rungs;

      // =======================================================================
      // Detect & Construct Prominent CLAUSE-CONFLICT LINKS
      // =======================================================================
      const conflictLinks = [];
      const seenConflictPairs = new Set();

      clausesA.forEach((cA, idx) => {
        if (cA && cA.relationType === 'conflict') {
          // Find matching conflicting clause in Doc B
          let cB = clausesB.find(b => b.id === cA.relatedTo);
          if (!cB) cB = clausesB.find(b => b.relationType === 'conflict') || clausesB[idx % clausesB.length];

          if (cB) {
            const pairKey = `${cA.id}-${cB.id}`;
            if (!seenConflictPairs.has(pairKey)) {
              seenConflictPairs.add(pairKey);
              const nodeA = nodeMapA.get(cA.id) || strandA[idx % strandA.length];
              const nodeB = nodeMapB.get(cB.id) || strandB[idx % strandB.length];

              if (nodeA && nodeB) {
                const statusA = this.getNodeStatus(cA.id);
                const statusB = this.getNodeStatus(cB.id);
                const conflictStatus = (statusA === 'broken' || statusB === 'broken') ? 'broken' :
                  (statusA === 'affected' || statusB === 'affected') ? 'affected' : 'conflict';

                conflictLinks.push({
                  x1: nodeA.x,
                  y1: nodeA.y,
                  x2: nodeB.x,
                  y2: nodeB.y,
                  depth: (nodeA.depth + nodeB.depth) / 2 + 0.1, // bring forward
                  clauseA: cA,
                  clauseB: cB,
                  relation: 'conflict',
                  status: conflictStatus,
                  isConflictLink: true
                });
              }
            }
          }
        }
      });

      this.renderedConflictLinks = conflictLinks;

      // Update conflict count in DNA visualizer header
      const conflictCountEl = document.getElementById('dna-conflict-count');
      if (conflictCountEl) {
        conflictCountEl.textContent = conflictLinks.length;
      }

      // Sort background to foreground
      rungs.sort((a, b) => a.depth - b.depth);
      conflictLinks.sort((a, b) => a.depth - b.depth);

      // Render Standard Rungs (Hydrogen-bond connectors)
      const isConflictFilter = this.filter === 'conflict';

      for (const rung of rungs) {
        // If conflict filter is active, fade out non-conflict rungs
        if (isConflictFilter && rung.relation !== 'conflict') continue;

        const isHovered = this.hoveredItem && this.hoveredItem.clauseA && this.hoveredItem.clauseA.id === rung.clauseA.id;
        const color = this.getRelationColor(rung.relation, rung.status);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(rung.x1, rung.y1);
        ctx.lineTo(rung.x2, rung.y2);

        if (rung.status === 'broken') {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 15 + Math.sin(this.pulseTime * 4) * 6;
          ctx.setLineDash([6, 4]);
          ctx.stroke();
        } else if (rung.status === 'affected') {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 10;
          ctx.stroke();

          // Flow particle
          const particleProgress = (this.pulseTime * 0.8) % 1;
          const px = rung.x1 + (rung.x2 - rung.x1) * particleProgress;
          const py = rung.y1 + (rung.y2 - rung.y1) * particleProgress;
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#fbbf24';
          ctx.fill();
        } else if (isHovered) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.shadowColor = color;
          ctx.shadowBlur = 16;
          ctx.stroke();
        } else {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = isConflictFilter ? 0.15 : (0.45 + rung.depth * 0.55);
          ctx.stroke();
        }
        ctx.restore();

        // Draw relationship icon badge at rung midpoint
        if (!isConflictFilter && rung.depth > 0.4 && rung.status !== 'broken' && rung.relation !== 'conflict') {
          const midX = (rung.x1 + rung.x2) / 2;
          const midY = (rung.y1 + rung.y2) / 2;
          const relEmoji = rung.relation === 'mutation' ? '⚠' :
            rung.relation === 'aligned' ? '✓' :
            rung.relation === 'dependency' ? '→' : '~';
          ctx.save();
          ctx.globalAlpha = Math.min(1, rung.depth * 1.4);
          ctx.fillStyle = this.getRelationColor(rung.relation, 'intact');
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(relEmoji, midX, midY);
          ctx.restore();
        }
      }

      // Draw Ribbon Strands
      const ribbonAlpha = isConflictFilter ? 0.25 : 1.0;
      ctx.save();
      ctx.globalAlpha = ribbonAlpha;
      this.drawRibbon(ctx, strandA, '#6366f1', '#a855f7');
      this.drawRibbon(ctx, strandB, '#06b6d4', '#10b981');
      ctx.restore();

      // =======================================================================
      // RENDER CLAUSE-CONFLICT LINKS (Vivid Electric Beams & Badges)
      // =======================================================================
      for (const cl of conflictLinks) {
        const isHovered = this.hoveredItem && (
          this.hoveredItem === cl ||
          (this.hoveredItem.clause && (this.hoveredItem.clause.id === cl.clauseA.id || this.hoveredItem.clause.id === cl.clauseB.id)) ||
          (this.hoveredItem.clauseA && this.hoveredItem.clauseA.id === cl.clauseA.id)
        );

        ctx.save();

        // 1. Wide Neon Glow Background Aura
        ctx.beginPath();
        ctx.moveTo(cl.x1, cl.y1);
        ctx.lineTo(cl.x2, cl.y2);
        ctx.strokeStyle = isHovered ? 'rgba(255, 46, 99, 0.7)' : 'rgba(239, 68, 68, 0.45)';
        ctx.lineWidth = isHovered ? 12 : 8;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = isHovered ? 26 : 18;
        ctx.stroke();

        // 2. Core Solid Conflict Beam
        ctx.beginPath();
        ctx.moveTo(cl.x1, cl.y1);
        ctx.lineTo(cl.x2, cl.y2);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = isHovered ? 4.5 : 3.5;
        ctx.stroke();

        // 3. Fast Animated Electric Lightning Dash Overlay
        ctx.beginPath();
        ctx.moveTo(cl.x1, cl.y1);
        ctx.lineTo(cl.x2, cl.y2);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -this.pulseTime * 15;
        ctx.stroke();

        // 4. Traveling Energy Sparks (Back & Forth between conflicting clauses)
        const t1 = (this.pulseTime * 0.7) % 1;
        const t2 = (this.pulseTime * 0.7 + 0.5) % 1;
        [t1, t2].forEach(t => {
          const px = cl.x1 + (cl.x2 - cl.x1) * t;
          const py = cl.y1 + (cl.y2 - cl.y1) * t;
          ctx.beginPath();
          ctx.arc(px, py, isHovered ? 4.5 : 3.5, 0, Math.PI * 2);
          ctx.fillStyle = '#fef08a';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 12;
          ctx.fill();
        });

        // 5. Central High-Visibility Conflict Badge
        const midX = (cl.x1 + cl.x2) / 2;
        const midY = (cl.y1 + cl.y2) / 2;
        const badgeW = 96;
        const badgeH = 22;

        ctx.beginPath();
        ctx.roundRect(midX - badgeW / 2, midY - badgeH / 2, badgeW, badgeH, 11);
        ctx.fillStyle = isHovered ? '#b91c1c' : 'rgba(185, 28, 28, 0.95)';
        ctx.fill();

        ctx.strokeStyle = isHovered ? '#ffffff' : '#fca5a5';
        ctx.lineWidth = isHovered ? 2 : 1.4;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = isHovered ? 20 : 10;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 0;
        ctx.fillText('⚡ CONFLICT LINK', midX, midY + 1);

        ctx.restore();
      }

      // Draw Strand Clause Nodes (with Conflict halos for conflicting clauses)
      this.drawHelixNodes(ctx, strandA);
      this.drawHelixNodes(ctx, strandB);

      // Tooltip
      if (this.hoveredItem) {
        this.drawTooltip(ctx, this.hoveredItem, w, h);
      }
    }

    drawRibbon(ctx, points, color1, color2) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else {
          const prev = points[i - 1];
          const cx = (prev.x + pt.x) / 2;
          const cy = (prev.y + pt.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, cx, cy);
        }
      }

      const grad = ctx.createLinearGradient(points[0].x, 0, points[points.length - 1].x, 0);
      grad.addColorStop(0, color1);
      grad.addColorStop(1, color2);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.restore();
    }

    drawHelixNodes(ctx, strandPoints) {
      for (const pt of strandPoints) {
        if (!pt.clause) continue;
        const radius = 6 + pt.depth * 4;
        const isConflict = pt.clause.relationType === 'conflict';
        this.renderedNodes.push({ x: pt.x, y: pt.y, clause: pt.clause, status: pt.status, isConflict });

        ctx.save();

        // Pulsating Conflict Warning Ring for conflicting clauses
        if (isConflict && pt.status !== 'broken') {
          const conflictPulse = radius + 6 + Math.sin(this.pulseTime * 5) * 3;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, conflictPulse, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.beginPath();

        if (pt.status === 'broken') {
          // Shockwave pulse rings for broken clause
          const pulseRadius = radius + 6 + Math.sin(this.pulseTime * 6) * 5;
          ctx.arc(pt.x, pt.y, pulseRadius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius + 1, 0, Math.PI * 2);
          ctx.fillStyle = '#ef4444';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 16;
          ctx.fill();
        } else if (pt.status === 'affected') {
          ctx.arc(pt.x, pt.y, radius + 2, 0, Math.PI * 2);
          ctx.fillStyle = '#f59e0b';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 12;
          ctx.fill();
        } else if (isConflict) {
          ctx.arc(pt.x, pt.y, radius + 1, 0, Math.PI * 2);
          ctx.fillStyle = '#dc2626';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 12;
          ctx.fill();
        } else {
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          const color = pt.prefix === 'A' ? '#818cf8' : '#38bdf8';
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
          ctx.fill();
        }

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isConflict ? '#fca5a5' : '#ffffff';
        ctx.stroke();

        // Short clause ID label (e.g. "§3.2" or "C-1")
        const shortLabel = (isConflict ? '⚡ ' : '') + this.getShortLabel(pt.clause);
        ctx.fillStyle = pt.status === 'broken' ? '#fca5a5' : pt.status === 'affected' ? '#fde68a' : isConflict ? '#fca5a5' : '#e2e8f0';
        ctx.font = `bold ${Math.max(9, radius)}px JetBrains Mono, monospace`;
        ctx.textAlign = 'center';
        const labelY = pt.y + (pt.prefix === 'A' ? -(radius + 8) : (radius + 14));
        ctx.fillText(shortLabel, pt.x, labelY);

        // Show clause title on hover
        if (this.hoveredItem && this.hoveredItem.clause && this.hoveredItem.clause.id === pt.clause.id) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '600 9px Plus Jakarta Sans, sans-serif';
          const titleLabel = pt.clause.title ? pt.clause.title.substring(0, 22) : '';
          const titleY = pt.prefix === 'A' ? labelY - 12 : labelY + 12;
          ctx.fillText(titleLabel, pt.x, titleY);
        }

        ctx.restore();
      }
    }

    getShortLabel(clause) {
      // Produce a very compact label: §3.2, C-1, Art.2, etc.
      const n = clause.number || clause.id || '';
      return n
        .replace(/^Section\s*/i, '§')
        .replace(/^Clause\s*/i, '§')
        .replace(/^Article\s*/i, 'Art.')
        .replace(/^Provision\s*/i, 'P.')
        .substring(0, 7)
        .trim();
    }

    renderNetworkGraph(ctx, w, h, clausesA, clausesB) {
      const centerX = w / 2;
      const centerY = h / 2;
      const hubAX = centerX - 140;
      const hubBX = centerX + 140;

      this.drawHub(ctx, hubAX, centerY, 'Doc A Hub', '#6366f1');
      this.drawHub(ctx, hubBX, centerY, 'Doc B Hub', '#06b6d4');

      const count = Math.min(clausesA.length, clausesB.length);
      const angleStep = (Math.PI * 1.3) / count;
      const startAngle = -Math.PI * 0.65;

      this.renderedRungs = [];
      this.renderedNodes = [];
      this.renderedConflictLinks = [];

      for (let i = 0; i < count; i++) {
        const angle = startAngle + i * angleStep;
        const rad = 100;

        const nodeAX = hubAX + Math.cos(angle) * rad;
        const nodeAY = centerY + Math.sin(angle) * rad;

        const nodeBX = hubBX - Math.cos(angle) * rad;
        const nodeBY = centerY + Math.sin(angle) * rad;

        const clauseA = clausesA[i];
        const clauseB = clausesB[i];

        const statusA = this.getNodeStatus(clauseA.id);
        const statusB = this.getNodeStatus(clauseB.id);

        const color = this.getRelationColor(clauseA.relationType, statusA);

        // Lines
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(hubAX, centerY);
        ctx.lineTo(nodeAX, nodeAY);
        ctx.strokeStyle = statusA === 'broken' ? '#ef4444' : 'rgba(99, 102, 241, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(hubBX, centerY);
        ctx.lineTo(nodeBX, nodeBY);
        ctx.strokeStyle = statusB === 'broken' ? '#ef4444' : 'rgba(6, 182, 212, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const isConflict = clauseA.relationType === 'conflict';

        ctx.beginPath();
        ctx.moveTo(nodeAX, nodeAY);
        ctx.lineTo(nodeBX, nodeBY);

        if (isConflict) {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 14;
        } else {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.5;
          ctx.shadowBlur = 0;
        }
        ctx.stroke();

        // If conflict, draw central ⚡ CONFLICT badge on network link
        if (isConflict) {
          const midX = (nodeAX + nodeBX) / 2;
          const midY = (nodeAY + nodeBY) / 2;
          ctx.beginPath();
          ctx.roundRect(midX - 35, midY - 9, 70, 18, 9);
          ctx.fillStyle = '#b91c1c';
          ctx.fill();
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8.5px Plus Jakarta Sans, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚡ CONFLICT', midX, midY);
        }

        ctx.restore();

        this.drawGraphNode(ctx, nodeAX, nodeAY, clauseA, statusA, isConflict ? '#ef4444' : '#818cf8');
        this.drawGraphNode(ctx, nodeBX, nodeBY, clauseB, statusB, isConflict ? '#ef4444' : '#38bdf8');

        const rungObj = {
          x1: nodeAX, y1: nodeAY,
          x2: nodeBX, y2: nodeBY,
          clauseA, clauseB,
          relation: clauseA.relationType,
          isConflictLink: isConflict
        };

        this.renderedRungs.push(rungObj);
        if (isConflict) {
          this.renderedConflictLinks.push(rungObj);
        }
      }

      if (this.hoveredItem) {
        this.drawTooltip(ctx, this.hoveredItem, w, h);
      }
    }

    renderMatrixGraph(ctx, w, h, clausesA, clausesB) {
      const padding = 50;
      const cellW = (w - padding * 2) / clausesB.length;
      const cellH = (h - padding * 2) / clausesA.length;

      this.renderedNodes = [];
      this.renderedRungs = [];
      this.renderedConflictLinks = [];

      ctx.save();
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';

      // Header Labels
      clausesB.forEach((b, i) => {
        const x = padding + i * cellW + cellW / 2;
        ctx.fillText(b.number, x, padding - 15);
      });

      clausesA.forEach((a, j) => {
        const y = padding + j * cellH + cellH / 2 + 4;
        ctx.textAlign = 'right';
        ctx.fillText(a.number, padding - 10, y);

        clausesB.forEach((b, i) => {
          const x = padding + i * cellW + cellW / 2;
          const isLinked = a.relatedTo === b.id || b.relatedTo === a.id;
          const statusA = this.getNodeStatus(a.id);
          const statusB = this.getNodeStatus(b.id);
          const cellStatus = (statusA === 'broken' || statusB === 'broken') ? 'broken' : (statusA === 'affected' || statusB === 'affected') ? 'affected' : 'intact';

          ctx.beginPath();
          ctx.rect(padding + i * cellW + 2, padding + j * cellH + 2, cellW - 4, cellH - 4);

          if (isLinked) {
            ctx.fillStyle = cellStatus === 'broken' ? 'rgba(239, 68, 68, 0.4)' : cellStatus === 'affected' ? 'rgba(245, 158, 11, 0.35)' : 'rgba(99, 102, 241, 0.35)';
            ctx.fill();
            ctx.strokeStyle = cellStatus === 'broken' ? '#ef4444' : '#818cf8';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            this.renderedNodes.push({ x, y, clause: a, status: cellStatus });
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
            ctx.fill();
          }
        });
      });
      ctx.restore();

      if (this.hoveredItem) {
        this.drawTooltip(ctx, this.hoveredItem, w, h);
      }
    }

    drawHub(ctx, x, y, label, color) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10, 14, 34, 0.9)';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = '600 11px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y + 4);
      ctx.restore();
    }

    drawGraphNode(ctx, x, y, clause, status, defaultColor) {
      this.renderedNodes.push({ x, y, clause, status });
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);

      if (status === 'broken') {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#fca5a5';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 16;
      } else if (status === 'affected') {
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fde68a';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 12;
      } else {
        ctx.fillStyle = '#070913';
        ctx.strokeStyle = defaultColor;
      }

      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 9px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(clause.number.replace('Section ', '§').replace('Clause ', '§'), x, y + 3);
      ctx.restore();
    }

    drawTooltip(ctx, item, w, h) {
      // Specialized Tooltip for Conflict Links
      if (item.isConflictLink && item.clauseA && item.clauseB) {
        const cA = item.clauseA;
        const cB = item.clauseB;
        ctx.save();
        const boxW = Math.min(360, w - 24);
        const boxH = 118;
        let boxX = ((item.x1 + item.x2) / 2) - boxW / 2;
        let boxY = ((item.y1 + item.y2) / 2) - boxH - 18;

        if (boxX < 12) boxX = 12;
        if (boxX + boxW > w - 12) boxX = w - boxW - 12;
        if (boxY < 12) boxY = 24;

        ctx.fillStyle = 'rgba(15, 12, 30, 0.98)';
        ctx.shadowColor = 'rgba(239, 68, 68, 0.4)';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 10);
        ctx.fill();

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.8;
        ctx.shadowBlur = 0;
        ctx.stroke();

        // Header Title
        ctx.fillStyle = '#ef4444';
        ctx.font = '700 11px JetBrains Mono, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('⚡ CRITICAL CLAUSE-CONFLICT LINK DETECTED', boxX + 14, boxY + 20);

        // Clause A ↔ Clause B
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 11px Plus Jakarta Sans, sans-serif';
        const pairLabel = `${cA.number} (${cA.title.substring(0, 16)}...) ⚡ ${cB.number} (${cB.title.substring(0, 16)}...)`;
        ctx.fillText(pairLabel, boxX + 14, boxY + 38);

        // Conflict description excerpt
        ctx.fillStyle = '#fca5a5';
        ctx.font = '400 9.5px Plus Jakarta Sans, sans-serif';
        const desc = (cA.analysis || 'Contradictory contractual provisions detected between instruments.').substring(0, 75) + '...';
        ctx.fillText(desc, boxX + 14, boxY + 56);

        // Severity pill
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.fillRect(boxX + 14, boxY + 68, 120, 18);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
        ctx.strokeRect(boxX + 14, boxY + 68, 120, 18);
        ctx.fillStyle = '#fca5a5';
        ctx.font = '700 8.5px JetBrains Mono, monospace';
        ctx.fillText('⚡ HIGH CONFLICT RISK', boxX + 20, boxY + 80);

        // Click CTA
        ctx.fillStyle = '#38bdf8';
        ctx.font = '600 9px Plus Jakarta Sans, sans-serif';
        ctx.fillText('⚡ Click link to highlight both conflicting clauses in Workbench', boxX + 14, boxY + 104);

        ctx.restore();
        return;
      }

      const clause = item.clause || item.clauseA;
      if (!clause) return;

      const clauseB = item.clauseB || null;
      const status = item.status || this.getNodeStatus(clause.id);
      const statusText = status === 'broken' ? '💥 BREACHED / BROKEN' : status === 'affected' ? '⚠️ CASCADE AFFECTED' : clause.relationType === 'conflict' ? '⚡ CLAUSE IN CONFLICT' : '🟢 INTACT';
      const color = status === 'broken' ? '#ef4444' : status === 'affected' ? '#f59e0b' : clause.relationType === 'conflict' ? '#ef4444' : '#10b981';

      const relLabel = clauseB ?
        (clause.relationType === 'conflict' ? '🔴 CONFLICT LINK' :
         clause.relationType === 'mutation' ? '🟡 MUTATION' :
         clause.relationType === 'aligned' ? '🟢 ALIGNED' :
         clause.relationType === 'dependency' ? '🔵 DEPENDENCY' : '⚪ LINKED') : '';

      ctx.save();
      const boxW = Math.min(320, w - 20);
      const boxH = clauseB ? 100 : 88;
      let boxX = (item.x || (item.x1 + item.x2) / 2) - boxW / 2;
      let boxY = (item.y || (item.y1 + item.y2) / 2) - boxH - 15;

      if (boxX < 10) boxX = 10;
      if (boxX + boxW > w - 10) boxX = w - boxW - 10;
      if (boxY < 10) boxY = 20;

      ctx.fillStyle = 'rgba(7, 9, 22, 0.97)';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 8);
      ctx.fill();

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 0;
      ctx.stroke();

      // Clause A title
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left';
      const shortA = this.getShortLabel(clause);
      ctx.fillText(`${shortA}: ${(clause.title || '').substring(0, 34)}`, boxX + 12, boxY + 18);

      // If rung (two clauses linked), show both
      if (clauseB) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '400 9.5px Plus Jakarta Sans, sans-serif';
        ctx.fillText(`↔ ${this.getShortLabel(clauseB)}: ${(clauseB.title || '').substring(0, 34)}`, boxX + 12, boxY + 34);

        ctx.fillStyle = color;
        ctx.font = '600 9.5px JetBrains Mono, monospace';
        ctx.fillText(relLabel, boxX + 12, boxY + 50);

        ctx.fillStyle = '#64748b';
        ctx.font = '400 9px Plus Jakarta Sans, sans-serif';
        const excerpt = clause.analysis ? clause.analysis.substring(0, 55) + '...' : '';
        ctx.fillText(excerpt, boxX + 12, boxY + 66);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '500 9px Plus Jakarta Sans, sans-serif';
        ctx.fillText('⚡ Click rung to highlight this clause pair', boxX + 12, boxY + 84);
      } else {
        ctx.fillStyle = color;
        ctx.font = '600 9.5px JetBrains Mono, monospace';
        ctx.fillText(statusText, boxX + 12, boxY + 34);

        ctx.fillStyle = '#64748b';
        ctx.font = '400 9px Plus Jakarta Sans, sans-serif';
        const excerpt = clause.analysis ? clause.analysis.substring(0, 55) + '...' : '';
        ctx.fillText(excerpt, boxX + 12, boxY + 50);

        if (clause.affects && clause.affects.length) {
          ctx.fillStyle = '#f59e0b';
          ctx.font = '500 9px JetBrains Mono, monospace';
          ctx.fillText(`Triggers: ${clause.affects.slice(0,3).join(', ')}`, boxX + 12, boxY + 64);
        }

        ctx.fillStyle = '#38bdf8';
        ctx.font = '500 9px Plus Jakarta Sans, sans-serif';
        ctx.fillText('⚡ Click to toggle breach simulation', boxX + 12, boxY + 78);
      }

      ctx.restore();
    }
  }

  window.DocumentDNAGraph = DocumentDNAGraph;
})(window);
