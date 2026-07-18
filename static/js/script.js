/* ==========================================
   NEXUS AI CORE - MASTER TELEMETRY ENGINE
========================================== */

document.addEventListener('DOMContentLoaded', () => {
    const socket = window.io ? io() : null;
    let myChartInstance = null;
    let fallbackChart = null;
    let activeMode = 'idle';
    let finalGenerated = 0;
    let finalConsumed = 0;
    let previousMainGridState = null;  // Track previous state to avoid spamming logs
    let modeLockUntil = 0; // Timestamp until which we lock mode changes from old socket packets
    let globalSimHour = -1;
    let printedSimHour = -1;
    const normalButtonLabel = '▶ NORMAL RUN';
    const sabotageButtonLabel = '🚨 SABOTAGE MAIN';

    const $ = (id) => document.getElementById(id);
    const safeNum = (num, fallback = 0) => Number.isFinite(Number(num)) ? Number(num) : fallback;
    const safeFix = (num) => safeNum(num).toFixed(2);
    const formatCondition = (condition) => String(condition || 'CLEAR_SKY').replace(/_/g, ' ');

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.classList.toggle('active', entry.isIntersecting));
    }, { root: null, threshold: 0.12 });

    document.querySelectorAll('.scroll-3d, .glass-card').forEach((el) => {
        el.classList.add('scroll-3d');
        scrollObserver.observe(el);
    });

    const navObserver = new IntersectionObserver((entries) => {
        const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const page = visible.target.id.replace('page-', '');
        document.querySelectorAll('.tab-link').forEach((btn) => {
            const isActive = btn.id === `tab-btn-${page}`;
            btn.classList.toggle('active', isActive);
            btn.classList.toggle('text-cyan-400', isActive);
            btn.classList.toggle('border-b-2', isActive);
            btn.classList.toggle('border-cyan-400', isActive);
            btn.classList.toggle('text-zinc-500', !isActive);
        });
    }, { root: null, threshold: 0.35 });

    document.querySelectorAll('.page-sec').forEach((sec) => navObserver.observe(sec));

    window.switchTab = (page) => {
        const target = $(`page-${page}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    window.triggerAICore = (emergencyMode) => {
        activeMode = emergencyMode ? 'emergency' : 'normal';
        modeLockUntil = Date.now() + 2000; // Lock for 2 seconds to ignore old packets
        setButtonLaunchState(emergencyMode);
        resetRunUi(emergencyMode);
        if (socket) {
            socket.emit('start_simulation', { emergency_mode: emergencyMode });
        } else {
            appendTerminalLog('Socket.IO client unavailable. Check network script loading.', 'alert');
        }
    };

    function setButtonLaunchState(emergencyMode) {
        const normalBtn = $('normal-run-btn');
        const sabotageBtn = $('sabotage-run-btn');
        if (normalBtn) {
            normalBtn.textContent = !emergencyMode ? 'INITIATING THE AI...' : normalButtonLabel;
            normalBtn.disabled = !emergencyMode;
            normalBtn.classList.toggle('opacity-50', !emergencyMode);
        }
        if (sabotageBtn) {
            sabotageBtn.textContent = emergencyMode ? 'ACTIVATING P2P BACKUP...' : sabotageButtonLabel;
            sabotageBtn.disabled = emergencyMode;
            sabotageBtn.classList.toggle('opacity-50', emergencyMode);
        }
    }

    function releaseButtons() {
        const normalBtn = $('normal-run-btn');
        const sabotageBtn = $('sabotage-run-btn');
        if (normalBtn) {
            normalBtn.textContent = normalButtonLabel;
            normalBtn.disabled = false;
            normalBtn.classList.toggle('opacity-50', false);
        }
        if (sabotageBtn) {
            sabotageBtn.textContent = sabotageButtonLabel;
            sabotageBtn.disabled = false;
            sabotageBtn.classList.toggle('opacity-50', false);
        }
    }

    function resetRunUi(emergencyMode) {
        finalGenerated = 0;
        finalConsumed = 0;
        previousMainGridState = null; // Reset for new simulation
        updateSystemState(
            emergencyMode ? 'P2P_BACKUP_INITIALIZING' : 'CENTRAL_MAINGRID_INITIALIZING',
            emergencyMode ? 'Emergency decentralized mesh mode is coming online.' : 'Normal AI optimization cycle is coming online.'
        );
        $('daily-report-container')?.classList.add('hidden');
        $('weather-warning')?.classList.add('hidden');
        document.body.classList.toggle('weather-hazard-active', false);

        globalSimHour = -1;
        printedSimHour = -1;

        const terminal = $('terminal-output');
        if (terminal) {
            terminal.innerHTML = '';
            appendTerminalLog(`AI core trigger accepted. Mode: ${emergencyMode ? 'SABOTAGE MAIN / P2P BACKUP' : 'NORMAL RUN'}`, emergencyMode ? 'alert' : 'info');
        }

        if (myChartInstance) {
            myChartInstance.data.labels = [];
            myChartInstance.data.datasets.forEach((dataset) => dataset.data = []);
            myChartInstance.update('none');
        }
        if (fallbackChart) {
            fallbackChart.labels = [];
            fallbackChart.generated = [];
            fallbackChart.consumed = [];
            fallbackChart.net = [];
            fallbackChart.forecast = [];
            drawFallbackChart();
        }
    }

    function updateSystemState(state, desc) {
        // Check if we're in mode lock - if so, don't revert to old state
        if (Date.now() < modeLockUntil) {
            return;
        }

        const title = $('sys-state-title');
        const description = $('sys-state-desc');
        const banner = $('system-banner');
        const emergency = /EMERGENCY|BACKUP|SABOTAGE|P2P/.test(String(state));
        const labelClass = emergency ? 'text-rose-400 glitch-text' : 'text-cyan-400';

        if (title) {
            title.innerHTML = `SYSTEM STATE: <span class="${labelClass}">${state || 'IDLE'}</span>`;
        }
        if (description) {
            description.textContent = desc || (emergency
                ? 'Central core isolated. P2P swarm backup is routing local energy.'
                : 'Central macrogrid AI is optimizing generation, storage, and distribution.');
        }
        if (banner) {
            banner.classList.toggle('border-rose-500', emergency);
            banner.classList.toggle('shadow-[0_0_35px_rgba(244,63,94,0.18)]', emergency);
        }
    }

    function appendTerminalLog(message, type = 'info') {
        const terminalBody = $('terminal-output');
        const terminalContainer = $('terminal-container');
        if (!terminalBody) return;

        if (globalSimHour !== -1 && globalSimHour !== printedSimHour) {
            printedSimHour = globalSimHour;
            const headerLine = document.createElement('div');
            headerLine.className = 'text-cyan-500 font-bold font-mono text-[10px] mt-4 mb-2 border-b border-zinc-800 pb-1 tracking-widest uppercase';
            headerLine.textContent = `=== HOUR [T+${globalSimHour}] ===`;
            terminalBody.appendChild(headerLine);
        }

        const logLine = document.createElement('div');
        const color = type === 'alert' ? 'text-rose-400 font-bold'
            : type === 'warning' ? 'text-amber-400 font-bold'
            : 'text-emerald-400';
        logLine.className = `${color} font-mono text-[10px] mb-1 terminal-fade-in pl-2 border-l border-zinc-800 ml-1`;
        logLine.textContent = `> ${message}`;
        terminalBody.appendChild(logLine);

        while (terminalBody.childElementCount > 150) {
            terminalBody.removeChild(terminalBody.firstElementChild);
        }

        if (terminalContainer) terminalContainer.scrollTop = terminalContainer.scrollHeight;
    }

    function resetDashboardExceptExcluded() {
        // Reset Society Metrics
        if ($('soc-gen')) $('soc-gen').textContent = '0.00 units';
        if ($('soc-con')) $('soc-con').textContent = '0.00 units';
        if ($('current-hour-label')) $('current-hour-label').textContent = 'T+0';
        if ($('current-hour-label-con')) $('current-hour-label-con').textContent = 'T+0';
        if ($('live-net-balance')) {
            $('live-net-balance').textContent = '0.00 u';
            $('live-net-balance').className = 'text-xl font-black font-mono text-zinc-500';
        }
        if ($('live-society-mood')) {
            $('live-society-mood').textContent = 'AWAITING DATA...';
            $('live-society-mood').className = 'text-xs font-black font-mono text-zinc-500';
        }

        // Reset Main Grid Operations (except grid BESS value)
        if ($('grid-solar')) $('grid-solar').textContent = '0.00 units';
        if ($('grid-coll')) $('grid-coll').textContent = '0.00 units';
        if ($('grid-dist')) $('grid-dist').textContent = '0.00 units';
        if ($('grid-online-state')) {
             $('grid-online-state').textContent = 'OFFLINE';
             $('grid-online-state').className = 'text-zinc-500 font-black font-mono text-xs';
        }
        
        // Reset House Statistics
        if ($('exp-surp')) $('exp-surp').textContent = '--';
        if ($('act-surp')) $('act-surp').textContent = '--';
        if ($('exp-def')) $('exp-def').textContent = '--';
        if ($('act-def')) $('act-def').textContent = '--';
        
        // Reset Average House Metrics
        if ($('avg-house-gen')) $('avg-house-gen').textContent = '--';
        if ($('avg-house-con')) $('avg-house-con').textContent = '--';

        // Reset Weather Update
        const weatherDisplay = $('weather-display');
        const weatherImpact = $('weather-impact');
        const weatherEffect = $('weather-effect');
        if (weatherDisplay) {
            weatherDisplay.textContent = 'CLEAR SKY';
            weatherDisplay.className = 'text-xs font-black font-mono text-cyan-400 text-right';
        }
        if (weatherImpact) {
            weatherImpact.textContent = '100%';
            weatherImpact.className = 'text-xs font-black font-mono text-cyan-400';
        }
        if (weatherEffect) {
            weatherEffect.textContent = 'No weather degradation detected.';
            weatherEffect.className = 'text-[10px] font-mono mt-2 text-zinc-500';
        }
        
        // Clear forecast warning
        const warning = $('forecast-warning');
        if (warning) {
            warning.classList.toggle('hidden', true);
        }
        document.body.classList.toggle('weather-hazard-active', false);

        // Reset Dispatch Feed
        const feed = $('dispatch-feed');
        if (feed) {
            feed.innerHTML = '<div class="text-zinc-600 font-mono text-xs text-center md:col-span-3 py-6 animate-pulse">No active physical anomalies.</div>';
        }
        
        // Reset System State
        updateSystemState('IDLE', 'Simulation 24H cycle complete. Awaiting next trigger.');
    }

    const ctx = $('analyticsChart');
    if (ctx && window.Chart) {
        myChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Generated',
                        data: [],
                        borderColor: '#06b6d4',
                        backgroundColor: 'rgba(6, 182, 212, 0.10)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.35,
                        pointRadius: 2
                    },
                    {
                        label: 'Consumed',
                        data: [],
                        borderColor: '#f43f5e',
                        backgroundColor: 'rgba(244, 63, 94, 0.06)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.35,
                        pointRadius: 2
                    },
                    {
                        label: 'Net',
                        data: [],
                        borderColor: '#22c55e',
                        backgroundColor: 'rgba(34, 197, 94, 0.08)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.35,
                        pointRadius: 2
                    },
                    {
                        label: 'Predicted Net (T+5)',
                        data: [],
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.05)',
                        borderWidth: 2,
                        borderDash: [6, 4],
                        fill: false,
                        tension: 0.35,
                        pointRadius: 2
                    }
                ]
            },
            options: {
                animation: false,
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                scales: {
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#a1a1aa' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#a1a1aa', maxRotation: 0, autoSkip: true, maxTicksLimit: 8 }
                    }
                },
                plugins: {
                    legend: { labels: { color: '#fafafa', boxWidth: 10 } }
                }
            }
        });
    } else if (ctx) {
        fallbackChart = { canvas: ctx, labels: [], generated: [], consumed: [], net: [], forecast: [] };
        drawFallbackChart();
        appendTerminalLog('Chart engine unavailable. Telemetry stream still active.', 'warning');
    }

    function drawFallbackChart() {
        if (!fallbackChart) return;
        const canvas = fallbackChart.canvas;
        const parent = canvas.parentElement;
        const rect = parent ? parent.getBoundingClientRect() : { width: 600, height: 350 };
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        const context = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        context.clearRect(0, 0, width, height);
        context.fillStyle = '#09090c';
        context.fillRect(0, 0, width, height);

        const padding = 36 * dpr;
        const allValues = [...fallbackChart.generated, ...fallbackChart.consumed, ...fallbackChart.net, ...fallbackChart.forecast]
            .filter((value) => Number.isFinite(Number(value)));
        const min = Math.min(0, ...allValues);
        const max = Math.max(1, ...allValues);
        const range = Math.max(1, max - min);
        const xFor = (index) => padding + (index / Math.max(1, fallbackChart.labels.length - 1)) * (width - padding * 2);
        const yFor = (value) => height - padding - ((value - min) / range) * (height - padding * 2);

        context.strokeStyle = 'rgba(255,255,255,0.08)';
        context.lineWidth = 1 * dpr;
        for (let i = 0; i < 5; i += 1) {
            const y = padding + ((height - padding * 2) / 4) * i;
            context.beginPath();
            context.moveTo(padding, y);
            context.lineTo(width - padding, y);
            context.stroke();
        }

        [
            ['generated', '#06b6d4'],
            ['consumed', '#f43f5e'],
            ['net', '#22c55e'],
            ['forecast', '#f59e0b']
        ].forEach(([key, color]) => {
            const values = fallbackChart[key];
            if (values.length < 1) return;
            context.strokeStyle = color;
            context.lineWidth = 2 * dpr;
            context.setLineDash(key === 'forecast' ? [6 * dpr, 4 * dpr] : []);
            context.beginPath();
            let started = false;
            values.forEach((value, index) => {
                if (!Number.isFinite(Number(value))) {
                    started = false;
                    return;
                }
                const x = xFor(index);
                const y = yFor(value);
                if (!started) {
                    context.moveTo(x, y);
                    started = true;
                }
                else context.lineTo(x, y);
            });
            context.stroke();
            context.setLineDash([]);
        });

        context.fillStyle = '#a1a1aa';
        context.font = `${10 * dpr}px Courier New`;
        context.fillText('Generated', padding, 18 * dpr);
        context.fillStyle = '#f43f5e';
        context.fillText('Consumed', padding + 88 * dpr, 18 * dpr);
        context.fillStyle = '#22c55e';
        context.fillText('Net', padding + 176 * dpr, 18 * dpr);
        context.fillStyle = '#f59e0b';
        context.fillText('Forecast', padding + 222 * dpr, 18 * dpr);
    }

    function updateWeather(weather) {
        if (!weather) return;
        const condition = formatCondition(weather.condition);
        const impactValue = weather.impact !== undefined
            ? safeNum(weather.impact, 1)
            : safeNum(weather.actual_solar, 0) / Math.max(safeNum(weather.baseline_solar, 1), 1);
        const impactPct = Math.round(Math.max(0, Math.min(1, impactValue)) * 100);
        const lost = safeNum(weather.energy_lost);
        const isHazard = impactPct < 100 || lost > 0 || /STORM|CLOUD/.test(condition);
        const isSevere = impactPct <= 50 || /SEVERE|HEAVY/.test(condition);

        const display = $('weather-display');
        const impact = $('weather-impact');
        const effect = $('weather-effect');
        const warning = $('weather-warning');

        if (display) {
            display.textContent = condition;
            display.className = `text-xs font-black font-mono text-right ${isSevere ? 'text-rose-400 animate-pulse' : isHazard ? 'text-amber-400' : 'text-cyan-400'}`;
        }
        if (impact) {
            impact.textContent = `${impactPct}%`;
            impact.className = `text-xs font-black font-mono ${isSevere ? 'text-rose-400 animate-pulse' : isHazard ? 'text-amber-400' : 'text-cyan-400'}`;
        }
        if (effect) {
            effect.textContent = isHazard
                ? `Solar generation degraded by ${safeFix(lost)} units this tick. Grid dispatch and BESS buffering are compensating.`
                : 'No weather degradation detected.';
            effect.className = `text-[10px] font-mono mt-2 ${isHazard ? 'text-amber-400' : 'text-zinc-500'}`;
        }
        if (warning) {
            warning.textContent = isHazard
                ? `SEVERE WEATHER CONDITION WARNING // ${condition} // SYSTEM IMPACT: SOLAR ${impactPct}%`
                : '';
            warning.classList.toggle('hidden', !isHazard);
        }
        document.body.classList.toggle('weather-hazard-active', isHazard);

        if (isHazard) {
            appendTerminalLog(`WEATHER WARNING: ${condition}. Solar efficiency ${impactPct}%.`, isSevere ? 'alert' : 'warning');
        }
    }

    function updateHouseGrid(houses) {
        const grid = $('house-grid');
        if (!grid || !Array.isArray(houses)) return;

        grid.innerHTML = houses.map((house) => {
            const pct = Math.max(0, Math.min(100, (safeNum(house.battery) / Math.max(safeNum(house.max_battery, 1), 1)) * 100));
            const compromised = house.status === 'COMPROMISED';
            const quarantined = house.status === 'QUARANTINED';
            const isTraitor = house.is_traitor;
            
            let borderClass = 'border-zinc-800';
            let statusText = 'NORMAL';
            let statusClass = '';
            
            if (compromised) {
                borderClass = 'border-purple-700 bg-purple-950/20';
                statusClass = 'text-purple-300';
                statusText = 'COMPROMISED';
            } else if (quarantined) {
                borderClass = 'border-red-600 bg-red-950/30 animate-pulse';
                statusClass = 'text-red-400';
                statusText = 'QUARANTINED';
            } else if (isTraitor) {
                borderClass = 'border-yellow-600 bg-yellow-950/20';
                statusClass = 'text-yellow-400';
                statusText = 'TRAITOR';
            } else if (pct < 20) {
                borderClass = 'border-rose-900/50';
                statusClass = 'text-rose-400';
            } else {
                statusClass = 'text-emerald-400';
            }
            
            const suspicionScore = house.suspicion_score || 0;
            
            return `
                <div class="bg-[#0a0a0a] p-3 rounded border ${borderClass} font-mono text-xs">
                    <div class="flex justify-between mb-2">
                        <span class="text-zinc-500">NODE ${String(house.id).padStart(2, '0')}</span>
                        <span class="${statusClass}">${statusText}</span>
                    </div>
                    <div class="w-full bg-zinc-900 rounded-full h-1.5 border border-zinc-800">
                        <div class="${compromised || quarantined ? 'bg-purple-500' : isTraitor ? 'bg-yellow-500' : 'bg-emerald-500'} h-1.5 rounded-full transition-all duration-500" style="width:${pct}%"></div>
                    </div>
                    <div class="flex justify-between mt-2 text-[10px] text-zinc-500">
                        <span>BESS ${pct.toFixed(0)}%</span>
                        <span>${safeFix(house.battery)} / ${safeFix(house.max_battery)} u</span>
                    </div>
                    <div class="text-[9px] text-zinc-600 text-right mt-1 font-mono">
                        D ${safeFix(house.deficit)} / S ${safeFix(house.excess)}
                    </div>
                    ${suspicionScore > 0 ? `<div class="text-[9px] mt-1 text-center ${suspicionScore >= 3 ? 'text-red-400' : 'text-orange-400'}">Suspicion: ${suspicionScore}/3</div>` : ''}
                </div>
            `;
        }).join('');
    }

    function updateMainGridState(data) {
        const online = data.main_grid?.online !== false;
        const state = $('grid-online-state');
        const card = $('main-grid-card');
        
        if (previousMainGridState !== online) {
            if (!online) {
                appendTerminalLog('MAIN GRID OFFLINE: sabotage mode isolated central dispatch. P2P backup is active.', 'alert');
            } else if (previousMainGridState === false) {
                appendTerminalLog('MAIN GRID ONLINE: central dispatch restored.', 'info');
            }
            previousMainGridState = online;
        }
        
        if (state) {
            state.textContent = online ? 'ONLINE' : 'OFFLINE // P2P BACKUP';
            state.className = `font-black font-mono text-xs ${online ? 'text-emerald-400' : 'text-rose-400 animate-pulse'}`;
        }
        if (card) {
            card.classList.toggle('main-grid-offline', !online);
            card.classList.toggle('border-rose-500', !online);
        }
    }

    function updateForecast(data) {
        const forecast = data.forecast_data;
        const warning = $('forecast-warning');
        if (!forecast) return;

        const critical = forecast.warning === 'CRITICAL_DEFICIT';
        if (warning) {
            warning.textContent = critical
                ? `T+5 CRITICAL DEFICIT // MIN ${safeFix(forecast.min_prediction)}`
                : `T+5 ${forecast.warning || 'STABLE'} // CONF ${Math.round(safeNum(forecast.confidence, 0) * 100)}%`;
            warning.classList.toggle('hidden', false);
            warning.className = critical
                ? 'text-[10px] font-black font-mono text-rose-400 border border-rose-900/60 bg-rose-950/20 rounded px-3 py-1 tracking-widest animate-pulse'
                : 'text-[10px] font-black font-mono text-emerald-400 border border-emerald-900/50 bg-emerald-950/10 rounded px-3 py-1 tracking-widest';
        }
        if (critical) {
            appendTerminalLog(`FORECAST ALERT: T+5 predicted net falls to ${safeFix(forecast.min_prediction)}u.`, 'alert');
        }
    }

    function updateDispatchFeed(dispatch) {
        const feed = $('dispatch-feed');
        if (!feed || !dispatch) return;
        const units = Array.isArray(dispatch.units) ? dispatch.units : [];
        const anomalies = Array.isArray(dispatch.active_anomalies) ? dispatch.active_anomalies : [];

        if (!units.length && !anomalies.length) {
            feed.innerHTML = '<div class="text-zinc-600 font-mono text-xs text-center md:col-span-3 py-6 animate-pulse">No active physical anomalies.</div>';
            return;
        }

        feed.innerHTML = units.map((unit) => {
            const active = unit.status !== 'READY';
            const statusClass = unit.status === 'ON_SCENE' ? 'text-emerald-400' : active ? 'text-amber-400' : 'text-zinc-500';
            const target = unit.target ? `(${safeNum(unit.target.x).toFixed(1)}, ${safeNum(unit.target.y).toFixed(1)})` : '--';
            return `
                <div class="bg-[#0a0a0a] p-3 rounded border ${active ? 'border-amber-900/50' : 'border-zinc-800'} font-mono text-xs">
                    <div class="flex justify-between mb-2">
                        <span class="text-zinc-300 font-bold">${unit.unit_id}</span>
                        <span class="${statusClass} font-black">${unit.status}</span>
                    </div>
                    <div class="text-[10px] text-zinc-500">TARGET: <span class="text-zinc-300">${target}</span></div>
                    <div class="text-[10px] text-zinc-500 mt-1">ETA: <span class="${active ? 'text-amber-400' : 'text-zinc-500'}">${unit.eta ?? 0} ticks</span></div>
                    <div class="text-[10px] text-zinc-500 mt-1">POS: (${safeNum(unit.x).toFixed(1)}, ${safeNum(unit.y).toFixed(1)})</div>
                </div>
            `;
        }).join('');

        if (dispatch.created) {
            appendTerminalLog(`PHYSICAL ANOMALY: ${dispatch.created.type} at (${dispatch.created.x}, ${dispatch.created.y}). Dispatch assigned.`, 'warning');
        }
        anomalies
            .filter((anomaly) => anomaly.severity === 'CRITICAL')
            .slice(-1)
            .forEach((anomaly) => appendTerminalLog(`CRITICAL FIELD EVENT: ${anomaly.type} ${anomaly.id}.`, 'alert'));
    }

    function updateFlowEffects(data) {
        const emergency = Date.now() < modeLockUntil
            ? activeMode === 'emergency'
            : activeMode === 'emergency' || /BACKUP|P2P|EMERGENCY/.test(String(data.system_state));
            
        document.body.classList.toggle('emergency-mode', emergency);
        document.querySelectorAll('.data-line-vertical, .data-line-split').forEach((line) => {
            line.classList.toggle('swarm-active', emergency);
        });
        document.querySelectorAll('.status-blip-node').forEach((blip) => {
            blip.classList.toggle('bg-rose-500', emergency);
            blip.classList.toggle('bg-cyan-400', !emergency);
        });
    }

    function updateDailyReport(data) {
        if (safeNum(data.current_simulation_hour) < 23) return;
        const container = $('daily-report-container');
        const balance = finalGenerated - finalConsumed;
        if (container) container.classList.remove('hidden');
        if ($('daily-total-gen')) {
            $('daily-total-gen').textContent = `${finalGenerated.toFixed(2)} u`;
        }
        if ($('daily-total-con')) {
            $('daily-total-con').textContent = `${finalConsumed.toFixed(2)} u`;
        }
        if ($('daily-net-balance')) {
            $('daily-net-balance').textContent = `${balance.toFixed(2)} u`;
            $('daily-net-balance').className = `text-xl font-black font-mono ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
        }
        if ($('daily-status-msg')) {
            $('daily-status-msg').textContent = balance >= 0
                ? '24H cycle stable. Storage and routing maintained the network.'
                : '24H cycle deficit detected. Review weather and node isolation events.';
            $('daily-status-msg').className = `text-[10px] font-mono mt-2 text-center ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
        }
    }

    function handleHourlySlice(data) {
        if (!data) return;
        
        if (data.current_simulation_hour !== undefined) {
            globalSimHour = data.current_simulation_hour;
        }

        updateSystemState(data.system_state);

        if ($('current-hour-label')) $('current-hour-label').textContent = `T+${data.current_simulation_hour}`;
        if ($('current-hour-label-con')) $('current-hour-label-con').textContent = `T+${data.current_simulation_hour}`;

        if ($('soc-gen')) $('soc-gen').textContent = `${safeFix(data.society?.generated)} units`;
        if ($('soc-con')) $('soc-con').textContent = `${safeFix(data.society?.consumed)} units`;
        if ($('grid-solar')) $('grid-solar').textContent = `${safeFix(data.grid?.solar)} units`;
        if ($('grid-coll')) $('grid-coll').textContent = `${safeFix(data.grid?.collected)} units`;
        if ($('grid-dist')) $('grid-dist').textContent = `${safeFix(data.grid?.distributed)} units`;
        if ($('grid-rem')) $('grid-rem').textContent = `${safeFix(data.grid?.battery)} units`;

        if (data.per_house && data.per_house.length > 0) {
            const avgHouseGen = (data.per_house.reduce((sum, h) => sum + safeNum(h.generation), 0) / data.per_house.length) || 0;
            const avgHouseCon = (data.per_house.reduce((sum, h) => sum + safeNum(h.consumption), 0) / data.per_house.length) || 0;
            if ($('avg-house-gen')) $('avg-house-gen').textContent = `${avgHouseGen.toFixed(2)} u`;
            if ($('avg-house-con')) $('avg-house-con').textContent = `${avgHouseCon.toFixed(2)} u`;
        }

        if ($('exp-surp')) $('exp-surp').textContent = `${safeFix(data.houses_actual?.expected_surplus)} u`;
        if ($('act-surp')) $('act-surp').textContent = `${safeFix(data.houses_actual?.actual_surplus)} u`;
        if ($('exp-def')) $('exp-def').textContent = `${safeFix(data.houses_actual?.expected_deficit)} u`;
        if ($('act-def')) $('act-def').textContent = `${safeFix(data.houses_actual?.actual_deficit)} u`;

        if ($('live-net-balance')) {
            const net = safeNum(data.society?.net);
            $('live-net-balance').textContent = `${net.toFixed(2)} u`;
            $('live-net-balance').className = `text-xl font-black font-mono ${net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
        }
        if ($('live-society-mood')) {
            const net = safeNum(data.society?.net);
            $('live-society-mood').textContent = net >= 0 ? 'SURPLUS STABLE' : 'DEFICIT PRESSURE';
            $('live-society-mood').className = `text-xs font-black font-mono animate-pulse ${net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`;
        }

        const maxBatt = safeNum(data.grid?.max_battery, 2500);
        const curBatt = safeNum(data.grid?.battery);
        const pct = Math.min(100, Math.max(0, (curBatt / maxBatt) * 100));
        if ($('grid-batt-bar')) {
            $('grid-batt-bar').style.width = `${pct}%`;
            $('grid-batt-bar').className = `${pct < 20 ? 'bg-rose-500' : pct < 50 ? 'bg-amber-500' : 'bg-emerald-500'} h-2 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]`;
        }
        if ($('grid-batt-label')) {
            $('grid-batt-label').textContent = `${pct.toFixed(0)}%`;
            $('grid-batt-label').className = `${pct < 20 ? 'text-rose-400 animate-pulse' : pct < 50 ? 'text-amber-400' : 'text-emerald-400'} font-bold`;
        }
        if ($('grid-batt-text')) $('grid-batt-text').textContent = `${curBatt.toFixed(1)} / ${maxBatt.toFixed(1)} u`;

        updateWeather(data.weather);
        updateHouseGrid(data.per_house);
        updateMainGridState(data);
        updateForecast(data);
        updateDispatchFeed(data.dispatch);
        updateFlowEffects(data);

        finalGenerated += safeNum(data.society?.generated);
        finalConsumed += safeNum(data.society?.consumed);

        if (myChartInstance && data.current_simulation_hour !== undefined) {
            myChartInstance.data.labels.push(`T+${data.current_simulation_hour}`);
            myChartInstance.data.datasets[0].data.push(safeNum(data.society?.generated));
            myChartInstance.data.datasets[1].data.push(safeNum(data.society?.consumed));
            myChartInstance.data.datasets[2].data.push(safeNum(data.society?.net));
            
            myChartInstance.data.datasets[3].data = Array(myChartInstance.data.labels.length).fill(null);
            
            if (data.forecast_data?.predicted_net?.length) {
                const forecastStartIdx = myChartInstance.data.labels.length - 1;
                myChartInstance.data.datasets[3].data[forecastStartIdx] = safeNum(data.society?.net);
                data.forecast_data.predicted_net.forEach((value, index) => {
                    const forecastLabel = `T+${safeNum(data.current_simulation_hour) + index + 1}`;
                    if (!myChartInstance.data.labels.includes(forecastLabel)) {
                        myChartInstance.data.labels.push(forecastLabel);
                        myChartInstance.data.datasets[0].data.push(null);
                        myChartInstance.data.datasets[1].data.push(null);
                        myChartInstance.data.datasets[2].data.push(null);
                        myChartInstance.data.datasets[3].data.push(null);
                    }
                    const idx = myChartInstance.data.labels.indexOf(forecastLabel);
                    if (idx !== -1) {
                        myChartInstance.data.datasets[3].data[idx] = safeNum(value);
                    }
                });
            }
            
            while (myChartInstance.data.labels.length > 24) {
                myChartInstance.data.labels.shift();
                myChartInstance.data.datasets.forEach((dataset) => dataset.data.shift());
            }
            
            myChartInstance.update('none');
        } else if (fallbackChart && data.current_simulation_hour !== undefined) {
            fallbackChart.labels.push(`T+${data.current_simulation_hour}`);
            fallbackChart.generated.push(safeNum(data.society?.generated));
            fallbackChart.consumed.push(safeNum(data.society?.consumed));
            fallbackChart.net.push(safeNum(data.society?.net));
            fallbackChart.forecast.push(safeNum(data.society?.net));
            if (data.forecast_data?.predicted_net?.length) {
                data.forecast_data.predicted_net.forEach((value) => {
                    fallbackChart.labels.push('');
                    fallbackChart.generated.push(null);
                    fallbackChart.consumed.push(null);
                    fallbackChart.net.push(null);
                    fallbackChart.forecast.push(safeNum(value));
                });
            }
            while (fallbackChart.labels.length > 24) {
                fallbackChart.labels.shift();
                fallbackChart.generated.shift();
                fallbackChart.consumed.shift();
                fallbackChart.net.shift();
                fallbackChart.forecast.shift();
            }
            drawFallbackChart();
        }

        if (data.anomaly?.just_triggered) {
            appendTerminalLog(`BYZANTINE FAULT DETECTED: NODE ${data.anomaly.node_id} isolated from mesh.`, 'alert');
        }
        if (Array.isArray(data.p2p_logs)) {
            data.p2p_logs.slice(-3).forEach((log) => {
                if (log.message) {
                    appendTerminalLog(log.message, log.status === 'FORECAST' ? 'alert' : 'warning');
                } else if (log.status === 'HOARDING') {
                    appendTerminalLog(`NODE ${log.from} hoarding ${safeFix(log.amount)}u due to deficit forecast.`, 'warning');
                } else {
                    appendTerminalLog(`P2P transfer NODE ${log.from} -> NODE ${log.to}: ${safeFix(log.amount)}u`, 'info');
                }
            });
        }
        appendTerminalLog(`Tick T+${data.current_simulation_hour} | Gen ${safeFix(data.society?.generated)} | Con ${safeFix(data.society?.consumed)} | Net ${safeFix(data.society?.net)}`);
        updateDailyReport(data);
    }

    if (socket) {
        socket.on('connect', () => appendTerminalLog('AI core WebSocket connected.', 'info'));
        socket.on('status_update', (data) => {
            const msg = data?.msg || 'Status update received.';
            appendTerminalLog(msg, /SABOTAGE|OFFLINE|CRITICAL/.test(msg) ? 'alert' : 'info');
            if (/COMPLETE|BUSY/.test(msg)) {
                releaseButtons();
                if (/COMPLETE/.test(msg)) {
                    resetDashboardExceptExcluded();
                }
            }
        });
        socket.on('hourly_slice', handleHourlySlice);
        socket.on('system_metrics_update', (data) => {
            if (data?.mode) updateSystemState(data.mode);
            if (data?.warning) appendTerminalLog(data.warning, 'alert');
        });
    } else {
        appendTerminalLog('Socket.IO client unavailable. Live simulation controls are offline.', 'alert');
    }
});
