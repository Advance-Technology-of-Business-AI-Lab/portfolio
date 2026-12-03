/* Public showcase interactions, independently written for the portfolio.
   Saved synthetic regression observations are loaded from the adjacent allowlist. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const names = { hrv_rmssd: 'HRV RMSSD', resting_hr: '静息心率', sleep_hours: '睡眠时长', steps: '每日步数' };
  const units = { hrv_rmssd: 'ms', resting_hr: 'bpm', sleep_hours: '小时', steps: '步' };
  const sports = { running: '跑步', cycling: '骑行', walking: '步行' };
  const state = { data: null, scenario: null, metric: 'hrv_rmssd', revision: 1, expanded: false, candidate: null };
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const format = (value, digits = 2) => value === null || value === undefined || !Number.isFinite(value) ? '暂无' : new Intl.NumberFormat('zh-CN', { maximumFractionDigits: digits }).format(value);
  const feature = (metric = state.metric) => state.scenario.features.find((item) => item.metric === metric);
  const announce = (message) => { $('workspace-status').textContent = message; };

  function resetPlan(message) {
    state.candidate = null;
    $('candidate-title').textContent = '先选择时间与活动类型';
    $('candidate-content').innerHTML = '<p class="vg-empty">生成后可以检查热身、主体、放松的时间，再预览和确认。此页不连接手表或保存真实训练安排。</p>';
    $('preview-plan').hidden = true;
    $('confirm-plan').hidden = true;
    ['step-generated', 'step-previewed', 'step-confirmed'].forEach((id) => { $(id).className = ''; });
    $('plan-status').className = 'vg-plan-status';
    $('plan-status').textContent = message || '尚未生成候选。';
  }

  function renderMetrics() {
    $('metric-cards').innerHTML = state.scenario.features.map((item) => {
      const comparable = item.comparison_allowed;
      const hint = comparable ? `历史 ${format(item.baseline_mean)} ${units[item.metric]}` : state.scenario.id === 'mixed' ? '来源待核对 · 暂停比较' : '历史参考不足';
      return `<button type="button" class="vg-metric" data-metric="${escape(item.metric)}" aria-pressed="${item.metric === state.metric}" aria-label="查看${escape(names[item.metric])}趋势，近期均值${format(item.recent_mean)}${units[item.metric]}"><span class="vg-metric-label">${names[item.metric]}</span><span class="vg-metric-value">${format(item.recent_mean)} <small>${units[item.metric]}</small></span><span class="vg-metric-sub">近期 ${item.recent_n} 天均值</span><span class="vg-metric-sub">${hint}</span></button>`;
    }).join('');
  }

  function renderChart() {
    const current = feature();
    const baselineStart = Date.parse('2026-11-12T00:00:00Z');
    const recentStart = Date.parse('2026-11-26T00:00:00Z');
    const end = Date.parse('2026-12-02T00:00:00Z');
    const points = current.points.filter((point) => Date.parse(`${point.day}T00:00:00Z`) >= baselineStart);
    $('chart-title').textContent = `${names[state.metric]} · ${units[state.metric]}`;
    if (!points.length) {
      $('trend-chart').innerHTML = '<p class="vg-empty">当前窗口没有有效观测，缺测不补零。</p>';
      $('comparison-note').textContent = '当前窗口没有有效观测，无法比较。';
      return;
    }
    const values = points.map((point) => point.value);
    const low = Math.min(...values); const high = Math.max(...values);
    const padding = Math.max((high - low) * 0.18, high * 0.03, 0.5);
    const min = Math.max(0, low - padding); const max = high + padding;
    const x = (date) => 55 + (date - baselineStart) / (end - baselineStart) * 503;
    const y = (value) => 185 - (value - min) / (max - min) * 140;
    let previous = null;
    const path = points.map((point) => {
      const day = Date.parse(`${point.day}T00:00:00Z`);
      const command = previous === null || day - previous > 86400000 ? 'M' : 'L';
      previous = day;
      return `${command}${x(day).toFixed(2)},${y(point.value).toFixed(2)}`;
    }).join(' ');
    const chartDescription = `${names[state.metric]}合成观测，历史窗口11月12日至25日，近期窗口11月26日至12月2日。${current.note}。`;
    const grid = [min, (min + max) / 2, max].map((value) => `<line x1="55" x2="558" y1="${y(value)}" y2="${y(value)}" stroke="#dce3f1"/><text x="45" y="${y(value) + 5}" text-anchor="end">${format(value, state.metric === 'steps' ? 0 : 1)}</text>`).join('');
    const boundary = x(recentStart - 43200000);
    const circles = points.map((point) => `<circle cx="${x(Date.parse(`${point.day}T00:00:00Z`))}" cy="${y(point.value)}" r="3.2" fill="#6656b9" stroke="white" stroke-width="1.2"><title>${escape(point.day)}：${format(point.value)} ${units[state.metric]}</title></circle>`).join('');
    $('trend-chart').innerHTML = `<svg viewBox="0 0 590 235" role="img" aria-labelledby="trend-svg-title trend-svg-description"><title id="trend-svg-title">${escape(names[state.metric])}合成趋势</title><desc id="trend-svg-description">${escape(chartDescription)}具体数值可在下方观测记录表查看。</desc><rect x="55" y="28" width="${boundary - 55}" height="169" rx="5" fill="#f0f3fb"/><rect x="${boundary}" y="28" width="${558 - boundary}" height="169" rx="5" fill="#eee8fa"/>${grid}<line x1="${boundary}" x2="${boundary}" y1="28" y2="197" stroke="#b9acd8" stroke-dasharray="4 4"/><path d="${path}" fill="none" stroke="#6656b9" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${circles}<text x="55" y="222">11/12</text><text x="${x(recentStart)}" y="222" text-anchor="middle">11/26</text><text x="558" y="222" text-anchor="end">12/02</text></svg>`;
    $('comparison-note').textContent = current.comparison_allowed
      ? `近期 ${current.recent_n} 天均值 ${format(current.recent_mean)} ${units[state.metric]}，历史 ${current.baseline_n} 天均值 ${format(current.baseline_mean)} ${units[state.metric]}，变化 ${current.delta > 0 ? '+' : ''}${format(current.delta)} ${units[state.metric]}。两个窗口不重叠；统计变化不解释原因。`
      : `${current.note}。近期 ${current.recent_n}/7 天有有效观测；${current.baseline_mean === null ? '历史窗口没有有效基线' : '历史均值只作观测展示，不计算变化结论'}。缺测不补零。`;
  }

  function renderBody() {
    const hrv = feature('hrv_rmssd'); const sleep = feature('sleep_hours'); const steps = feature('steps');
    const status = state.scenario.id === 'mixed' ? '来源待核对 · 比较暂停' : hrv.comparison_allowed ? '窗口可比 · 仅描述变化' : '参考不足 · 暂不比较';
    $('body-state').innerHTML = `<dl class="vg-state-list"><div><dt>心血管记录</dt><dd>${status}</dd></div><div><dt>睡眠记录 · 近期</dt><dd>${format(sleep.recent_mean)} 小时/日 · ${sleep.recent_n}/7 天</dd></div><div><dt>活动记录 · 近期</dt><dd>${format(steps.recent_mean, 0)} 步/日 · ${steps.recent_n}/7 天</dd></div></dl>`;
  }

  function renderEvidence() {
    const current = feature();
    const rows = state.expanded ? current.points : current.points.slice(-7);
    $('evidence-caption').textContent = `${names[state.metric]} · ${state.expanded ? '全部' : '最近'} ${rows.length} 条合成观测 / 共 ${current.points.length} 条`;
    $('evidence-rows').innerHTML = rows.length ? rows.map((point) => `<tr><td>${escape(point.day)}</td><td>${format(point.value)} ${units[state.metric]}</td><td>${escape(point.source)}<small>${escape(point.device)} / ${escape(point.method)}</small></td><td><code>${escape(point.evidence_id)}</code></td></tr>`).join('') : '<tr><td colspan="4">当前指标没有有效观测。</td></tr>';
    $('toggle-records').textContent = state.expanded ? '收起，仅查看最近记录' : `查看全部 ${current.points.length} 条观测`;
    $('toggle-records').setAttribute('aria-expanded', String(state.expanded));
    $('toggle-records').hidden = current.points.length <= 7;
    const quality = state.scenario.quality;
    $('exclusion-summary').textContent = `排除明细 · ${quality.excluded} 条`;
    $('exclusion-content').innerHTML = quality.issues.length
      ? `<ul>${quality.issues.map((issue) => `<li><strong>${escape(issue.reason)}</strong><br><code>${escape(issue.id)}</code></li>`).join('')}</ul><p>被排除的记录不进入统计；四项展示指标的均值与常规样本保持一致。</p>`
      : '<p>本场景没有记录被质量规则排除。来源不一致会暂停比较，并不等于删除原始观测。</p>';
    $('exclusion-details').open = quality.excluded > 0;
  }

  function renderWorkspace() {
    const scenario = state.scenario;
    $('data-version').textContent = `合成快照 ${scenario.period_end} · 数据版本 r${state.revision}`;
    $('scenario-description').textContent = scenario.description;
    $('quality-summary').innerHTML = `<span>虚拟用户<strong>合成样本 01</strong></span><span>输入<strong>${scenario.quality.input}</strong></span><span>接纳<strong>${scenario.quality.accepted}</strong></span><span>排除<strong>${scenario.quality.excluded}</strong></span><span>历史 / 近期窗口<strong>14 / 7 天</strong></span>`;
    renderMetrics(); renderChart(); renderBody(); renderEvidence();
  }

  function validCandidate() {
    return state.candidate && state.candidate.revision === state.revision && state.candidate.minutes === Number($('duration').value) && state.candidate.sport === $('sport').value;
  }

  function renderCandidate() {
    const candidate = state.candidate;
    $('candidate-title').textContent = `${candidate.minutes} 分钟${sports[candidate.sport]} · ${candidate.stage === 'confirmed' ? '已确认模拟计划' : candidate.stage === 'previewed' ? '候选预览' : '候选已生成'}`;
    const note = state.scenario.id === 'mixed' ? '当前来源不一致，未据此推断身体状态。' : state.scenario.id === 'sparse' ? '当前数据不足，未据此生成个性化建议。' : '统计证据仅供核对，没有据此调整活动强度。';
    $('candidate-content').innerHTML = `<div class="vg-plan-stages"><div><strong>${candidate.warmup} 分钟</strong><span>热身</span></div><div><strong>${candidate.main} 分钟</strong><span>主体</span></div><div><strong>${candidate.cooldown} 分钟</strong><span>放松</span></div></div><p class="vg-candidate-note">合计 ${candidate.warmup} + ${candidate.main} + ${candidate.cooldown} = ${candidate.minutes} 分钟。按时间约束拆分的固定演示模板，无模型推理。</p><p class="vg-candidate-note">绑定：${escape(state.scenario.label)} · 数据版本 r${candidate.revision}。${note}</p>${candidate.stage !== 'generated' ? '<p class="vg-candidate-note"><strong>预览核对：</strong>活动类型、总时长与三段之和一致，数据版本仍有效。确认仅改变当前页状态，不保存到设备或云端。</p>' : ''}`;
    $('step-generated').className = 'is-complete';
    $('step-previewed').className = candidate.stage !== 'generated' ? 'is-complete' : '';
    $('step-confirmed').className = candidate.stage === 'confirmed' ? 'is-confirmed' : '';
    $('preview-plan').hidden = candidate.stage !== 'generated';
    $('confirm-plan').hidden = candidate.stage !== 'previewed';
  }

  $('scenario-form').addEventListener('change', (event) => {
    if (event.target.name !== 'scenario' || !state.data) return;
    const next = state.data.scenarios.find((item) => item.id === event.target.value);
    if (!next || next === state.scenario) return;
    const hadCandidate = Boolean(state.candidate);
    state.scenario = next; state.revision += 1; state.expanded = false;
    resetPlan(hadCandidate ? '数据场景已变更，旧候选或已确认的模拟计划已失效，请重新生成。' : '已切换数据场景，可生成新的候选。');
    renderWorkspace();
    announce(`已切换到${next.label}，数据版本 r${state.revision}。${hadCandidate ? '旧候选计划已失效。' : ''}`);
  });
  $('metric-cards').addEventListener('click', (event) => {
    const button = event.target.closest('[data-metric]');
    if (!button || !state.scenario) return;
    state.metric = button.dataset.metric;
    document.querySelectorAll('[data-metric]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    state.expanded = false; renderChart(); renderEvidence();
    announce(`已显示${names[state.metric]}趋势与证据。`);
  });
  $('toggle-records').addEventListener('click', () => { state.expanded = !state.expanded; renderEvidence(); });
  $('duration').addEventListener('input', () => {
    $('duration-output').textContent = `${$('duration').value} 分钟`;
    if (state.candidate) resetPlan('可用时长已改变，旧候选已失效，请重新生成。');
  });
  $('sport').addEventListener('change', () => { if (state.candidate) resetPlan('活动类型已改变，旧候选已失效，请重新生成。'); });
  $('plan-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!state.scenario) return;
    const minutes = Number($('duration').value); const sport = $('sport').value;
    if (!Number.isInteger(minutes) || minutes < 20 || minutes > 90 || minutes % 5 !== 0 || !Object.hasOwn(sports, sport)) return;
    const warmup = Math.max(5, Math.floor(minutes * 0.2)); const cooldown = Math.max(5, Math.floor(minutes * 0.15));
    state.candidate = { minutes, sport, warmup, cooldown, main: minutes - warmup - cooldown, revision: state.revision, scenario: state.scenario.id, stage: 'generated' };
    renderCandidate();
    $('plan-status').className = 'vg-plan-status';
    $('plan-status').textContent = '候选已生成。先预览，再确认本页模拟计划。';
  });
  $('preview-plan').addEventListener('click', () => {
    if (!validCandidate()) { resetPlan('数据或参数已变化，请重新生成。'); return; }
    state.candidate.stage = 'previewed'; renderCandidate();
    $('plan-status').textContent = '预览完成。确认将仅保留在本页，刷新后重置。';
    $('confirm-plan').focus();
  });
  $('confirm-plan').addEventListener('click', () => {
    if (!validCandidate() || state.candidate.stage !== 'previewed') { resetPlan('候选无效，请重新生成并预览。'); return; }
    state.candidate.stage = 'confirmed'; renderCandidate();
    $('plan-status').className = 'vg-plan-status is-success';
    $('plan-status').textContent = '本页模拟计划已确认。没有向设备、模型或任何服务器发送操作。';
    $('plan-status').setAttribute('tabindex', '-1'); $('plan-status').focus();
  });
  $('export-data').addEventListener('click', () => {
    if (!state.scenario) return;
    const exported = { schema: 'vantage-public-export.v1', synthetic: true, provenance: state.data.provenance, snapshot_date: state.data.snapshot_date, scenario: state.scenario, page_revision: state.revision, simulated_candidate: state.candidate, notice: '仅合成观测与本页模拟状态；非设备同步、模型结果或真实计划保存。' };
    const url = URL.createObjectURL(new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = `vantage-synthetic-${state.scenario.id}.json`; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('当前合成快照已导出到本机，没有上传数据。');
  });

  async function start() {
    try {
      const response = await fetch('./sample-data.json', { credentials: 'omit', redirect: 'error' });
      if (!response.ok) throw new Error('sample unavailable');
      const data = await response.json();
      if (data.schema !== 'vantage-public-samples.v1' || data.synthetic !== true || !Array.isArray(data.scenarios) || data.scenarios.length !== 4) throw new Error('invalid public sample');
      state.data = data; state.scenario = data.scenarios[0];
      renderWorkspace();
      ['scenario-controls', 'plan-controls', 'export-data', 'toggle-records'].forEach((id) => { $(id).disabled = false; });
      announce('常规合成样本已加载，可以切换场景、查看证据或生成演示候选。');
      document.documentElement.dataset.vantageReady = 'true';
    } catch {
      $('scenario-description').textContent = '合成样本暂时无法加载。请刷新页面；页面下方仍保留能力与验证范围说明。';
      $('scenario-description').className = 'vg-message';
      announce('合成样本加载失败，交互暂不可用。');
    }
  }
  start();
})();
