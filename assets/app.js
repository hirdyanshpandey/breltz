(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const inr = (n) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(n);

  const inrCompact = (n) => {
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
    if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)} L`;
    return inr(n);
  };

  // --- STATE (Starts 100% Empty) ---
  let uploadedDatasets = [];
  let currentReport = null;
  let pipelineLogs = [];

  // --- NAVIGATION ---
  function switchView(viewName) {
    document.querySelectorAll('.nav-tab').forEach((t) => t.classList.toggle('active', t.dataset.view === viewName));
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewName}`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('.nav-tab').forEach((tab) => tab.addEventListener('click', () => switchView(tab.dataset.view)));
  $('btn-go-upload-1').addEventListener('click', () => switchView('upload'));
  $('btn-go-upload-2').addEventListener('click', () => switchView('upload'));

  // --- UNIVERSAL PARSERS (CSV, TSV, JSON, TXT, EXCEL) ---
  function parseNumber(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : NaN;
    if (val == null) return NaN;
    const cleaned = String(val).replace(/[₹$,%\s,]/g, '').trim();
    if (!cleaned) return NaN;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  }

  function normPhone(val) {
    const digits = String(val || '').replace(/\D/g, '');
    return digits.length >= 10 ? digits.slice(-10) : '';
  }

  function parseDelimitedText(text, forceDelim) {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    if (!cleanText) return { headers: [], rows: [] };
    const firstLine = cleanText.split(/\r?\n/)[0] || '';
    let delim = forceDelim;
    if (!delim) {
      const counts = [',', '\t', ';', '|'].map((d) => ({
        d,
        c: (firstLine.match(new RegExp('\\' + d, 'g')) || []).length
      }));
      counts.sort((a, b) => b.c - a.c);
      delim = counts[0].c > 0 ? counts[0].d : null;
    }
    if (!delim) {
      const lines = cleanText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      return { headers: ['line_no', 'text'], rows: lines.map((line, i) => ({ line_no: i + 1, text: line })) };
    }

    const matrix = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < cleanText.length; i++) {
      const ch = cleanText[i];
      const next = cleanText[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { field += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else field += ch;
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field.trim());
        matrix.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field.trim());
        matrix.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    row.push(field.trim());
    if (row.some((c) => c !== '')) matrix.push(row);

    if (matrix.length < 2) {
      const lines = cleanText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      return { headers: ['line_no', 'text'], rows: lines.map((line, i) => ({ line_no: i + 1, text: line })) };
    }

    const headers = matrix[0].map((h, idx) => h || `col_${idx + 1}`);
    const rows = matrix.slice(1).map((r) => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = r[idx] !== undefined ? r[idx] : ''; });
      return obj;
    });
    return { headers, rows };
  }

  function parseJsonText(text) {
    const parsed = JSON.parse(text);
    let arr = [];
    if (Array.isArray(parsed)) arr = parsed;
    else if (parsed && typeof parsed === 'object') {
      const key = Object.keys(parsed).find((k) => Array.isArray(parsed[k]));
      arr = key ? parsed[key] : [parsed];
    }
    const rows = arr.map((item, i) =>
      item && typeof item === 'object' && !Array.isArray(item) ? item : { line_no: i + 1, text: String(item) }
    );
    const hSet = new Set();
    rows.forEach((r) => Object.keys(r).forEach((k) => hSet.add(k)));
    return { headers: [...hSet], rows };
  }

  async function parseUploadedFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (ext === 'xlsx' || ext === 'xls') {
      if (!window.XLSX) throw new Error(`Excel parser needs internet (SheetJS). Export "${file.name}" as CSV or connect online.`);
      const buf = await file.arrayBuffer();
      const wb = window.XLSX.read(buf, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = window.XLSX.utils.sheet_to_json(ws, { defval: '' });
      return { name: file.name, format: ext.toUpperCase(), headers: rows.length ? Object.keys(rows[0]) : [], rows };
    }
    const text = await file.text();
    if (ext === 'json') return { name: file.name, format: 'JSON', ...parseJsonText(text) };
    return { name: file.name, format: ext.toUpperCase() || 'TEXT', ...parseDelimitedText(text, ext === 'tsv' ? '\t' : null) };
  }

  // --- SMART SEMANTIC COLUMN MAPPER ---
  const ROLE_PATTERNS = {
    orderId: ['orderid', 'orderno', 'ordername', 'ordernumber', 'name', 'invoice', 'order'],
    phone: ['phone', 'mobile', 'contact', 'whatsapp', 'customerphone'],
    email: ['email', 'customeremail'],
    sku: ['sku', 'product', 'item', 'styleid', 'asin', 'title', 'bag'],
    colour: ['colour', 'color', 'variant', 'shade'],
    channel: ['channel', 'marketplace', 'source', 'platform', 'store'],
    payment: ['payment', 'paymentmode', 'cod', 'financialstatus', 'paytype'],
    status: ['status', 'outcome', 'orderstatus', 'returnstatus', 'deliverystatus', 'state'],
    qcGrade: ['qcgrade', 'qc', 'grade', 'condition'],
    revenue: ['grossrevenue', 'netrevenue', 'revenue', 'gross', 'ordervalue', 'total', 'amount', 'price', 'sales', 'gmv'],
    spend: ['amountspent', 'adspend', 'spend', 'marketing', 'cost', 'budget', 'creatorfee', 'fee'],
    reverseCost: ['reversecost', 'reversepickup', 'reverse', 'returncost', 'writedown', 'refundamount', 'loss', 'qccost'],
    creative: ['creative', 'adname', 'campaign', 'adset', 'utmcontent', 'landingsite', 'utm'],
    creatorCode: ['discountcode', 'coupon', 'code', 'creatorcode', 'promo'],
    survey: ['survey', 'howdidyouhear', 'attribution', 'heardfrom'],
    customerType: ['customertype', 'repeat', 'buyertype', 'ordercount', 'segment'],
    reason: ['reason', 'returnreason', 'reasoncode', 'dropdown'],
    text: ['ticket', 'message', 'comment', 'complaint', 'review', 'feedback', 'notes', 'description', 'text', 'issue']
  };

  function mapSemanticColumns(headers) {
    const mapped = {};
    const normalized = headers.map((h) => ({ raw: h, norm: h.toLowerCase().replace(/[^a-z0-9]/g, '') }));
    Object.entries(ROLE_PATTERNS).forEach(([role, pats]) => {
      for (const p of pats) {
        const hit = normalized.find((h) => h.norm === p || (p.length >= 4 && h.norm.includes(p)));
        if (hit) {
          mapped[role] = hit.raw;
          break;
        }
      }
    });
    return mapped;
  }

  function identifyDataset(ds) {
    const cols = mapSemanticColumns(ds.headers);
    const f = ds.name.toLowerCase();
    const h = ds.headers.join(' ').toLowerCase();

    let source = 'Custom / General Business Data';
    let category = 'generic';
    let badge = 'neutral';

    if (f.includes('myntra') || h.includes('style_id') || h.includes('styleid')) {
      source = 'Myntra Monthly Report';
      category = 'orders';
      badge = 'danger';
    } else if (f.includes('amazon') || h.includes('asin') || f.includes('seller')) {
      source = 'Amazon Seller Central';
      category = 'orders';
      badge = 'success';
    } else if (f.includes('shopify') || f.includes('website') || (cols.orderId && (cols.revenue || cols.payment))) {
      source = f.includes('corporate') || f.includes('popup') ? 'Corporate & Pop-up Sales' : 'Shopify / D2C Orders';
      category = 'orders';
      badge = 'info';
    } else if (cols.spend && (cols.creative || cols.creatorCode || f.includes('meta') || f.includes('ad') || f.includes('google') || f.includes('creator'))) {
      source = 'Ad & Creator Spend (Meta / Google / Creators)';
      category = 'ads';
      badge = 'warn';
    } else if (cols.qcGrade || f.includes('qc') || f.includes('warehouse') || f.includes('shiprocket') || f.includes('unicommerce') || cols.reverseCost) {
      source = 'Warehouse QC / Reverse Logistics';
      category = 'qc';
      badge = 'danger';
    } else if (cols.text || cols.reason || f.includes('freshdesk') || f.includes('ticket') || f.includes('call') || f.includes('whatsapp')) {
      source = 'Freshdesk / WhatsApp / Call Notes';
      category = 'tickets';
      badge = 'neutral';
    }

    const detectedRoles = Object.entries(cols).map(([role, colName]) => `${role}→${colName}`);
    const totalCells = ds.rows.length * Math.max(1, ds.headers.length);
    let filled = 0;
    ds.rows.forEach((r) => ds.headers.forEach((col) => { if (r[col] !== '' && r[col] != null) filled++; }));
    const qualityPct = totalCells ? Math.round((filled / totalCells) * 100) : 100;
    const joinKey = cols.orderId ? `order_id (${cols.orderId})` : cols.phone ? `phone fallback (${cols.phone})` : cols.creative ? `creative (${cols.creative})` : 'Standalone';

    return { ...ds, cols, source, category, badge, detectedRoles, qualityPct, joinKey };
  }

  // --- SMART ADAPTIVE EVALUATION ENGINE ---
  function evaluateDatasets(datasets) {
    const identified = datasets.map(identifyDataset);
    pipelineLogs = [];
    identified.forEach((ds) => {
      pipelineLogs.push(`[SMART INGEST] ${ds.name} (${ds.format}) → "${ds.source}" (${ds.rows.length} rows, join: ${ds.joinKey}, ${ds.qualityPct}% filled).`);
    });

    // 1. Unified Multi-Silo Stitch (Primary: order_id, Fallback: phone)
    const unifiedByOrder = {};
    const phoneToOrderId = {};
    const adRows = [];
    const orphanTexts = [];
    let totalRows = 0;

    // Pass 1: Orders & Marketplace files first
    identified.filter((d) => d.category === 'orders').forEach((ds) => {
      totalRows += ds.rows.length;
      const c = ds.cols;
      ds.rows.forEach((r, idx) => {
        const oid = c.orderId && r[c.orderId] ? String(r[c.orderId]).trim() : `${ds.name}#${idx + 1}`;
        const ph = c.phone ? normPhone(r[c.phone]) : '';
        if (ph) phoneToOrderId[ph] = oid;

        const inferredChannel = c.channel && r[c.channel]
          ? String(r[c.channel]).trim()
          : ds.source.includes('Myntra') ? 'Myntra'
          : ds.source.includes('Amazon') ? 'Amazon'
          : ds.source.includes('Corporate') ? 'Corporate & Pop-ups'
          : 'Website (Shopify)';

        const creativeVal = c.creative && r[c.creative] ? String(r[c.creative]).trim() : '';
        const codeVal = c.creatorCode && r[c.creatorCode] ? String(r[c.creatorCode]).trim() : '';
        const surveyVal = c.survey && r[c.survey] ? String(r[c.survey]).trim() : '';

        let attributionTier = 'Unattributed';
        if (codeVal || creativeVal) attributionTier = 'Verified (UTM / Code)';
        else if (surveyVal) attributionTier = 'Modeled (Survey)';
        else if (inferredChannel === 'Amazon' || inferredChannel === 'Myntra' || inferredChannel === 'Corporate & Pop-ups') attributionTier = 'Channel Direct';

        unifiedByOrder[oid] = {
          order_id: oid,
          channel: inferredChannel,
          sku: c.sku ? String(r[c.sku] || '') : '',
          colour: c.colour ? String(r[c.colour] || '') : '',
          payment: c.payment ? String(r[c.payment] || 'Prepaid') : 'Prepaid',
          status: c.status ? String(r[c.status] || 'Retained') : 'Retained',
          customer_type: c.customerType ? String(r[c.customerType] || '') : '',
          revenue: c.revenue ? (parseNumber(r[c.revenue]) || 0) : 0,
          reverse_cost: c.reverseCost ? (parseNumber(r[c.reverseCost]) || 0) : 0,
          qc_grade: c.qcGrade ? String(r[c.qcGrade] || '') : '',
          creative: creativeVal || codeVal || surveyVal || inferredChannel,
          creator_code: codeVal,
          attribution: attributionTier,
          phone: ph,
          reason_text: [c.reason ? r[c.reason] : '', c.text ? r[c.text] : ''].filter(Boolean).join(' · ')
        };
      });
    });

    // Pass 2: Stitch QC / Reverse Logistics & Tickets onto Orders (order_id OR phone fallback!)
    let phoneFallbackMatches = 0;
    identified.filter((d) => d.category === 'qc' || d.category === 'tickets').forEach((ds) => {
      totalRows += ds.rows.length;
      const c = ds.cols;
      ds.rows.forEach((r) => {
        let oid = c.orderId && r[c.orderId] ? String(r[c.orderId]).trim() : '';
        const ph = c.phone ? normPhone(r[c.phone]) : '';
        if ((!oid || !unifiedByOrder[oid]) && ph && phoneToOrderId[ph]) {
          oid = phoneToOrderId[ph];
          phoneFallbackMatches++;
        }
        const txt = [c.reason ? r[c.reason] : '', c.text ? r[c.text] : ''].filter(Boolean).join(' · ');
        if (oid && unifiedByOrder[oid]) {
          const rec = unifiedByOrder[oid];
          if (c.qcGrade && r[c.qcGrade]) rec.qc_grade = String(r[c.qcGrade]);
          if (c.reverseCost && !Number.isNaN(parseNumber(r[c.reverseCost]))) rec.reverse_cost += parseNumber(r[c.reverseCost]);
          if (c.status && r[c.status]) rec.status = String(r[c.status]);
          if (txt) rec.reason_text = rec.reason_text ? `${rec.reason_text} | ${txt}` : txt;
        } else if (txt) {
          orphanTexts.push(txt);
        }
      });
    });

    // Pass 3: Ad & Creator Spend
    identified.filter((d) => d.category === 'ads').forEach((ds) => {
      totalRows += ds.rows.length;
      const c = ds.cols;
      ds.rows.forEach((r) => {
        adRows.push({
          creative: (c.creative && r[c.creative]) || (c.creatorCode && r[c.creatorCode]) || 'Unnamed Campaign',
          platform: (c.channel && r[c.channel]) || 'Paid Ads',
          spend: c.spend ? (parseNumber(r[c.spend]) || 0) : 0,
          grossRev: c.revenue ? (parseNumber(r[c.revenue]) || 0) : 0
        });
      });
    });

    // Pass 4: Generic files
    const genericDatasets = identified.filter((d) => d.category === 'generic');
    genericDatasets.forEach((ds) => { totalRows += ds.rows.length; });

    const orders = Object.values(unifiedByOrder);
    let totalRevenue = 0;
    let totalSpend = adRows.reduce((s, a) => s + a.spend, 0);
    let totalReverseLoss = 0;
    let cirCount = 0;
    let rtoCount = 0;
    let codTotal = 0;
    let gradeACount = 0;
    let qcTotal = 0;
    let verifiedCount = 0;
    let modeledCount = 0;
    let unattrCount = 0;

    const channelStats = {};
    const buyerStats = { FirstTime: { total: 0, ret: 0 }, Repeat: { total: 0, ret: 0 } };
    const phoneSkuMap = {};
    const complaintBuckets = {
      'Laptop / Size / Fit Mismatch': 0,
      'Colour / Filter Expectation Drift': 0,
      'Old Listing / 30L vs 28L Mismatch': 0,
      '2-Colour Bracketing (Free Return)': 0,
      'Transit Damage / Quality Defect': 0,
      'COD Refusal / Unreachable (RTO)': 0
    };

    const classifyText = (txt) => {
      const low = String(txt || '').toLowerCase();
      if (!low) return;
      if (/(laptop|16|15\.6|fit|small|tight|size|sleeve|lunchbox|capacity)/.test(low)) complaintBuckets['Laptop / Size / Fit Mismatch']++;
      if (/(colour|color|rose|sage|brown|grey|filter|photo|sunset|shade)/.test(low)) complaintBuckets['Colour / Filter Expectation Drift']++;
      if (/(30l|28l|not as described|listing|wrong|old photo|zip-in)/.test(low)) complaintBuckets['Old Listing / 30L vs 28L Mismatch']++;
      if (/(bracket|2 colour|two colour|compare|ordered both|extra)/.test(low)) complaintBuckets['2-Colour Bracketing (Free Return)']++;
      if (/(damage|zip|tear|broken|stitch|defect|quality|stain)/.test(low)) complaintBuckets['Transit Damage / Quality Defect']++;
      if (/(rto|unreachable|refused|door|courier)/.test(low)) complaintBuckets['COD Refusal / Unreachable (RTO)']++;
    };

    orders.forEach((o) => {
      totalRevenue += o.revenue;
      totalReverseLoss += o.reverse_cost;
      const st = o.status.toLowerCase();
      const isRto = st.includes('rto') || st.includes('undelivered');
      const isCir = !isRto && (st.includes('return') || st.includes('refund') || st.includes('cancel'));
      if (isRto) rtoCount++;
      if (isCir) cirCount++;
      if (o.payment.toLowerCase().includes('cod')) codTotal++;

      if (o.attribution.startsWith('Verified')) verifiedCount++;
      else if (o.attribution.startsWith('Modeled')) modeledCount++;
      else if (o.attribution === 'Unattributed') unattrCount++;

      if (!channelStats[o.channel]) channelStats[o.channel] = { total: 0, cir: 0, rto: 0, rev: 0 };
      channelStats[o.channel].total++;
      if (isCir) channelStats[o.channel].cir++;
      if (isRto) channelStats[o.channel].rto++;
      channelStats[o.channel].rev += o.revenue;

      if (o.customer_type) {
        const isRep = o.customer_type.toLowerCase().includes('repeat');
        const b = isRep ? buyerStats.Repeat : buyerStats.FirstTime;
        b.total++;
        if (isCir) b.ret++;
      }

      if (o.phone && o.sku) {
        const k = `${o.phone}|${o.sku.split('-')[0].trim()}`;
        if (!phoneSkuMap[k]) phoneSkuMap[k] = [];
        phoneSkuMap[k].push(o);
      }

      if (o.qc_grade && o.qc_grade !== '—' && o.qc_grade !== '-') {
        qcTotal++;
        const q = o.qc_grade.toLowerCase();
        if (q.includes('grade a') || q.includes('unused') || q === 'a') gradeACount++;
      }

      classifyText(o.reason_text);
    });

    orphanTexts.forEach(classifyText);

    // Detect 2-colour bracketing automatically (same customer phone bought same base SKU twice and returned 1)
    let bracketPairs = 0;
    Object.values(phoneSkuMap).forEach((list) => {
      if (list.length >= 2 && list.some((x) => x.status.toLowerCase().includes('return'))) {
        bracketPairs++;
        complaintBuckets['2-Colour Bracketing (Free Return)']++;
      }
    });

    // Compute Creative Gross vs Net ROAS when Ad Spend + Orders are present
    const creativePerformance = adRows.map((ad) => {
      const key = ad.creative.toLowerCase();
      const matched = orders.filter((o) => o.creative.toLowerCase().includes(key) || key.includes(o.creative.toLowerCase()));
      const mTotal = matched.length;
      const mRet = matched.filter((o) => o.status.toLowerCase().includes('return')).length;
      const retRate = mTotal ? +((mRet / mTotal) * 100).toFixed(1) : 0;
      const grossRoas = ad.spend ? +(ad.grossRev / ad.spend).toFixed(2) : 0;
      const netRoas = ad.spend ? +((ad.grossRev * (1 - retRate / 100)) / ad.spend).toFixed(2) : 0;
      return { ...ad, matchedOrders: mTotal, retRate, grossRoas, netRoas };
    }).sort((a, b) => b.retRate - a.retRate);

    const cirPct = orders.length ? +((cirCount / orders.length) * 100).toFixed(1) : 0;
    const rtoPct = codTotal ? +((rtoCount / codTotal) * 100).toFixed(1) : (orders.length ? +((rtoCount / orders.length) * 100).toFixed(1) : 0);
    const gradeAPct = qcTotal ? Math.round((gradeACount / qcTotal) * 100) : 0;

    const channels = Object.entries(channelStats)
      .map(([name, s]) => ({
        name,
        total: s.total,
        cirRate: s.total ? +((s.cir / s.total) * 100).toFixed(1) : 0,
        rtoCount: s.rto,
        rev: s.rev
      }))
      .sort((a, b) => b.cirRate - a.cirRate);

    const topComplaints = Object.entries(complaintBuckets).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);

    // Generic profiler for arbitrary non-ecommerce files
    const genericProfiles = genericDatasets.map((ds) => {
      const numericCols = [];
      const catSummary = [];
      ds.headers.forEach((col) => {
        const nums = ds.rows.map((r) => parseNumber(r[col])).filter((n) => !Number.isNaN(n));
        if (nums.length >= ds.rows.length * 0.6 && nums.length > 0) {
          const sum = nums.reduce((a, b) => a + b, 0);
          numericCols.push({ col, sum, avg: sum / nums.length, max: Math.max(...nums) });
        } else {
          const counts = {};
          ds.rows.forEach((r) => { const v = String(r[col] || 'Blank').trim(); counts[v] = (counts[v] || 0) + 1; });
          const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
          if (top) catSummary.push({ col, topVal: top[0], count: top[1], pct: Math.round((top[1] / ds.rows.length) * 100) });
        }
      });
      return { name: ds.name, rows: ds.rows.length, numericCols, catSummary };
    });

    const primaryFinding = topComplaints.length
      ? `${topComplaints[0][0]} (${topComplaints[0][1]} signals)`
      : channels.length
      ? `${channels[0].name} highest CIR at ${channels[0].cirRate}%`
      : genericProfiles.length
      ? `Auto-profiled ${genericProfiles[0].name} (${genericProfiles[0].rows} rows)`
      : 'Data Ingested Successfully';

    pipelineLogs.push(
      `[STITCH] Unified ${orders.length} orders across ${channels.length || 1} channel(s) (${phoneFallbackMatches} matched via phone fallback; ${bracketPairs} 2-colour bracket pair(s) detected).`,
      `[ATTRIBUTION] Verified (UTM/Code): ${verifiedCount} | Modeled (Survey): ${modeledCount} | Unattributed: ${unattrCount}.`,
      `[DIAGNOSIS] CIR: ${cirPct}% | COD RTO: ${rtoPct}% | Grade A Unused: ${gradeAPct}% | Primary Finding: ${primaryFinding}.`
    );

    const departments = [
      {
        name: 'Aditya · CEO & Finance',
        spend: totalRevenue > 0 ? `Tracked Revenue: ${inrCompact(totalRevenue)} · Ad Spend: ${inrCompact(totalSpend)}` : `${totalRows} rows ingested across ${identified.length} file(s)`,
        problem: orders.length ? `CIR ${cirPct}% separated from COD RTO ${rtoPct}% · Direct reverse/loss: ${inrCompact(totalReverseLoss)}.` : primaryFinding,
        fix: 'Replaces "four tabs open" & Monday gut feelings with one live P&L ledger — export HTML report.'
      },
      {
        name: 'Sneha · Growth & Performance',
        spend: totalSpend > 0 ? `Paid & Creator Spend: ${inrCompact(totalSpend)} across ${adRows.length} campaigns` : 'Upload Meta/Google/Creator spend file to compute Gross vs Net ROAS.',
        problem: creativePerformance.length ? `Highest-return creative: ${creativePerformance[0].creative} (${creativePerformance[0].grossRoas}x Gross → ${creativePerformance[0].netRoas}x Net ROAS, ${creativePerformance[0].retRate}% CIR).` : (topComplaints.length ? `Top expectation gap: ${topComplaints[0][0]}.` : 'Ready to join ad creatives with returns.'),
        fix: 'Fire return-adjusted refund events to Meta CAPI & enforce Pre-Launch Spec Gate before scaling.'
      },
      {
        name: 'Farhan · Ops & Warehouse',
        spend: `${qcTotal ? `${gradeAPct}% Grade A unused (${gradeACount}/${qcTotal})` : `${orders.length} orders tracked`} · Reverse cost: ${inrCompact(totalReverseLoss)}`,
        problem: qcTotal && gradeAPct >= 60 ? `${gradeAPct}% of returned bags are Grade A unused — disproves Ludhiana quality theory.` : `COD RTO (${rtoPct}%) isolated cleanly from post-delivery CIR (${cirPct}%).`,
        fix: 'Replace weekly QC sheet with barcode scan webhook; prioritize fast-track QC to prevent stock-outs.'
      },
      {
        name: 'Product & Catalog',
        spend: channels.length ? `${channels.length} sales channels benchmarked (${channels.map((c) => c.name).join(', ')})` : 'Upload multi-channel orders to benchmark CIR.',
        problem: channels.length >= 2 ? `${channels[0].name} (${channels[0].cirRate}% CIR) vs lowest channel ${channels[channels.length - 1].name} (${channels[channels.length - 1].cirRate}% CIR).` : 'Ready to compare Website vs Amazon vs Myntra.',
        fix: 'Fix outdated Myntra 30L photos/title & replicate Amazon person-scale + daylight swatches on Website PDP.'
      },
      {
        name: 'Pooja · CX & Support',
        spend: `${topComplaints.reduce((s, [, c]) => s + c, 0)} NLP signals extracted (${phoneFallbackMatches} stitched via phone fallback)`,
        problem: topComplaints.length ? `Top drivers: ${topComplaints.slice(0, 2).map(([k, v]) => `${k} (${v})`).join(' · ')}${bracketPairs ? ` · ${bracketPairs} bracket pair(s)` : ''}.` : 'Upload Freshdesk/Call notes to auto-tag reasons.',
        fix: 'Replace "Didn\'t like product" dropdown with Pre-Return Interception (15s fit guide + instant swap).'
      }
    ];

    const rules = [
      { name: 'Meta CAPI Refund Sync', trigger: `Post-delivery CIR detected (${cirPct}%)`, action: 'Auto-send Refund Adjustment event to Meta CAPI', dept: 'Growth', status: cirPct > 0 ? 'Armed & Active' : 'Standby' },
      { name: 'Pre-Launch Spec Gate', trigger: topComplaints.length ? `Top mismatch: ${topComplaints[0][0]}` : 'New ad creative submitted', action: 'Auto-block 16" / 30L claims & colour-distorting filters', dept: 'Product + Growth', status: 'Armed' },
      { name: 'RTO vs CIR Separator', trigger: `COD RTO (${rtoPct}%) vs CIR (${cirPct}%)`, action: 'Separate courier refusals from expectation returns', dept: 'Ops + CEO', status: 'Active' },
      { name: '2-Colour Bracketing Guard', trigger: `${bracketPairs} bracket pair(s) detected`, action: 'Offer instant free colour swap instead of double-buy + return', dept: 'CX + CEO', status: bracketPairs > 0 ? 'Triggered' : 'Armed' }
    ];

    const tableRows = orders.length ? orders : (identified[0]?.rows || []);
    const tableHeaders = tableRows.length ? Object.keys(tableRows[0]).filter((k) => k !== 'phone').slice(0, 9) : [];

    return {
      generatedAt: new Date().toLocaleString(),
      identified,
      totalRows,
      totalRevenue,
      totalSpend,
      totalReverseLoss,
      ordersCount: orders.length,
      cirPct,
      rtoPct,
      gradeAPct,
      qcTotal,
      verifiedCount,
      modeledCount,
      unattrCount,
      phoneFallbackMatches,
      bracketPairs,
      channels,
      buyerStats,
      creativePerformance,
      topComplaints,
      genericProfiles,
      primaryFinding,
      departments,
      rules,
      tableRows,
      tableHeaders
    };
  }

  // --- ADAPTIVE RENDERER ---
  function renderAll() {
    const hasData = !!currentReport;
    $('empty-state-upload').style.display = hasData ? 'none' : 'block';
    $('live-report-wrap').style.display = hasData ? 'block' : 'none';
    $('empty-state-depts').style.display = hasData ? 'none' : 'block';
    $('live-depts-wrap').style.display = hasData ? 'block' : 'none';
    $('empty-state-tools').style.display = hasData ? 'none' : 'block';
    $('live-table-wrap').style.display = hasData ? 'block' : 'none';
    $('btn-reset-all').style.display = hasData ? 'inline-flex' : 'none';

    if (!hasData) {
      $('data-status-pill').innerHTML = `<span class="dot"></span> Waiting for Client Files`;
      return;
    }

    const r = currentReport;
    $('data-status-pill').innerHTML = `<span class="dot"></span> ${r.identified.length} File(s) · ${r.totalRows} Rows`;
    $('report-headline').textContent = `Smart Engine Analyzed ${r.identified.length} File(s) · ${r.totalRows} Rows`;
    $('report-subline').textContent = `Generated ${r.generatedAt} · Primary Finding: ${r.primaryFinding}`;
    $('attribution-badge').textContent = r.ordersCount
      ? `Verified: ${r.verifiedCount} · Modeled: ${r.modeledCount} · Unattr: ${r.unattrCount}`
      : 'Auto-Profiled';

    // Dynamic KPIs
    const kpis = [
      { label: 'Sources Auto-Identified', badge: 'Zero Template', type: 'success', val: `${r.identified.length} Source(s)`, sub: `${r.totalRows} rows · ${r.phoneFallbackMatches ? `${r.phoneFallbackMatches} phone-stitched` : `${r.ordersCount || r.totalRows} unified`}` },
      { label: 'Money Tracked (Rev / Spend)', badge: 'P&L View', type: 'info', val: r.totalRevenue > 0 ? inrCompact(r.totalRevenue) : (r.totalSpend > 0 ? inrCompact(r.totalSpend) : 'Auto-Profiled'), sub: r.totalSpend > 0 ? `Ad/Creator Spend: ${inrCompact(r.totalSpend)}` : 'Drop Ads file to track spend' },
      { label: 'CIR vs COD RTO (Separated)', badge: r.cirPct > 18 ? 'High Leak' : 'Isolated', type: r.cirPct > 18 ? 'danger' : 'warn', val: r.ordersCount ? `${r.cirPct}% CIR` : 'N/A', sub: r.ordersCount ? `COD RTO: ${r.rtoPct}% · Grade A Unused: ${r.qcTotal ? `${r.gradeAPct}%` : 'N/A'}` : 'Upload orders/returns for CIR' },
      { label: 'Top Diagnosed Problem', badge: 'Root Cause', type: 'warn', val: r.topComplaints.length ? `${r.topComplaints[0][1]} signals` : (r.channels.length ? `${r.channels[0].cirRate}% CIR` : 'Profiled'), sub: r.primaryFinding }
    ];
    $('report-kpis').innerHTML = kpis.map((k) => `
      <div class="kpi-card">
        <div class="kpi-label">${esc(k.label)} <span class="badge badge-${k.type}">${esc(k.badge)}</span></div>
        <div class="kpi-value">${esc(k.val)}</div>
        <div class="kpi-delta">${esc(k.sub)}</div>
      </div>`).join('');

    // Auto-Identified Files & Column Mapping Table
    $('report-files-table').innerHTML = `
      <thead><tr><th>File</th><th>Auto-Detected Source</th><th>Mapped Columns (Smart)</th><th>Join Strategy</th><th>Health</th></tr></thead>
      <tbody>
        ${r.identified.map((f) => `
          <tr>
            <td><strong>${esc(f.name)}</strong> <span class="badge badge-neutral">${esc(f.format)}</span><div style="font-size:11px;color:#64748b;">${f.rows.length} rows × ${f.headers.length} cols</div></td>
            <td><span class="badge badge-${f.badge}">${esc(f.source)}</span></td>
            <td style="font-size:11.5px;color:#334155;">${f.detectedRoles.length ? f.detectedRoles.slice(0, 5).map((x) => `<code>${esc(x)}</code>`).join(' ') : '<em>Generic columns profiled</em>'}</td>
            <td><code>${esc(f.joinKey)}</code></td>
            <td><strong>${f.qualityPct}%</strong></td>
          </tr>`).join('')}
      </tbody>`;

    // ADAPTIVE MODULES — Only renders sections supported by the uploaded files!
    const modules = [];

    if (r.channels.length > 0) {
      modules.push(`
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">All-Channel CIR Comparison</h3><p class="card-sub">Website vs Amazon vs Myntra vs Corporate/WhatsApp</p></div><span class="badge badge-info">${r.channels.length} Channel(s)</span></div>
          <div class="bar-list">
            ${r.channels.map((ch) => `
              <div>
                <div class="bar-item-top"><span><strong>${esc(ch.name)}</strong> (${ch.total} orders · ${inrCompact(ch.rev)})</span><span><strong style="color:${ch.cirRate > 20 ? '#e11d48' : ch.cirRate > 12 ? '#d97706' : '#059669'}">${ch.cirRate}% CIR</strong></span></div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.max(6, ch.cirRate * 2.5))}%;background:${ch.cirRate > 20 ? '#e11d48' : ch.cirRate > 12 ? '#d97706' : '#059669'}"></div></div>
              </div>`).join('')}
          </div>
        </div>`);
    }

    if (r.topComplaints.length > 0) {
      const maxC = r.topComplaints[0][1] || 1;
      const colors = ['#e11d48', '#d97706', '#7c3aed', '#2563eb', '#059669', '#64748b'];
      modules.push(`
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">NLP Root-Cause Diagnosis</h3><p class="card-sub">Auto-extracted from tickets, call notes &amp; return reasons</p></div><span class="badge badge-warn">Auto-Tagged</span></div>
          <div class="bar-list">
            ${r.topComplaints.map(([lbl, cnt], i) => `
              <div>
                <div class="bar-item-top"><span><strong>${esc(lbl)}</strong></span><span><strong>${cnt}</strong> signals</span></div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.max(10, Math.round((cnt / maxC) * 100))}%;background:${colors[i % colors.length]}"></div></div>
              </div>`).join('')}
          </div>
        </div>`);
    }

    if (r.creativePerformance.length > 0) {
      modules.push(`
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">Ad &amp; Creator Gross vs True Net ROAS</h3><p class="card-sub">Joined automatically across Ad Spend + Orders/Returns</p></div><span class="badge badge-danger">Spend Reality</span></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Creative / Platform</th><th>Spend</th><th>Gross ROAS</th><th>CIR</th><th>Net ROAS</th></tr></thead>
              <tbody>
                ${r.creativePerformance.map((c) => `
                  <tr>
                    <td><strong>${esc(c.creative)}</strong><div style="font-size:11px;color:#64748b;">${esc(c.platform)}</div></td>
                    <td>${inrCompact(c.spend)}</td>
                    <td>${c.grossRoas}x</td>
                    <td><span class="badge ${c.retRate > 25 ? 'badge-danger' : 'badge-success'}">${c.retRate}%</span></td>
                    <td><strong>${c.netRoas}x</strong></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>`);
    }

    if (r.buyerStats.FirstTime.total > 0 || r.buyerStats.Repeat.total > 0 || r.bracketPairs > 0) {
      const ftRate = r.buyerStats.FirstTime.total ? +((r.buyerStats.FirstTime.ret / r.buyerStats.FirstTime.total) * 100).toFixed(1) : 0;
      const repRate = r.buyerStats.Repeat.total ? +((r.buyerStats.Repeat.ret / r.buyerStats.Repeat.total) * 100).toFixed(1) : 0;
      modules.push(`
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">Buyer Type &amp; Bracketing Intelligence</h3><p class="card-sub">First-Time vs Repeat Buyers + 2-Colour Bracketing Detection</p></div><span class="badge badge-info">Cohort Cut</span></div>
          <div class="bar-list">
            <div>
              <div class="bar-item-top"><span><strong>First-Time Buyers</strong> (${r.buyerStats.FirstTime.total} orders)</span><span><strong class="text-danger">${ftRate}% CIR</strong></span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.max(6, ftRate * 2))}%;background:#e11d48"></div></div>
            </div>
            <div>
              <div class="bar-item-top"><span><strong>Repeat Buyers (WhatsApp / School Bags)</strong> (${r.buyerStats.Repeat.total} orders)</span><span><strong class="text-success">${repRate}% CIR</strong></span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.max(6, repRate * 2))}%;background:#059669"></div></div>
            </div>
            <div class="connector-item" style="margin-top:4px;">
              <div class="connector-top"><span>2-Colour Bracketing Detected</span><span class="badge badge-warn">${r.bracketPairs} pair(s)</span></div>
              <div class="connector-sub">Same customer bought 2 colours of the same SKU and returned 1 on free prepaid return.</div>
            </div>
          </div>
        </div>`);
    }

    if (r.genericProfiles.length > 0) {
      r.genericProfiles.forEach((gp) => {
        modules.push(`
          <div class="card">
            <div class="card-header"><div><h3 class="card-title">Smart Profile: ${esc(gp.name)}</h3><p class="card-sub">Automatic numeric &amp; category profiling (${gp.rows} rows)</p></div><span class="badge badge-success">Auto-Profiled</span></div>
            <div class="bar-list">
              ${gp.numericCols.slice(0, 4).map((nc) => `<div class="connector-item"><div class="connector-top"><span>${esc(nc.col)}</span><strong>Sum: ${nc.sum.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</strong></div><div class="connector-sub">Avg: ${nc.avg.toFixed(1)} · Max: ${nc.max.toLocaleString('en-IN')}</div></div>`).join('')}
              ${gp.catSummary.slice(0, 4).map((cs) => `<div><div class="bar-item-top"><span><strong>${esc(cs.col)}</strong>: ${esc(cs.topVal)}</span><span><strong>${cs.pct}%</strong> (${cs.count})</span></div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(8, cs.pct)}%;background:#0d9488"></div></div></div>`).join('')}
            </div>
          </div>`);
      });
    }

    $('adaptive-modules-grid').innerHTML = modules.join('');
    $('pipeline-log').textContent = pipelineLogs.join('\n');

    $('dept-cards-grid').innerHTML = r.departments.map((d) => `
      <div class="dept-card">
        <div class="dept-head"><h3 style="margin:0;font-size:15px;">${esc(d.name)}</h3><span class="badge badge-success">Synced Live</span></div>
        <div class="dept-block"><div class="dept-block-label">Spend &amp; Volume</div><div>${esc(d.spend)}</div></div>
        <div class="dept-block leak"><div class="dept-block-label">Actual Problem</div><div>${esc(d.problem)}</div></div>
        <div class="dept-block fix"><div class="dept-block-label">Automated Fix</div><div>${esc(d.fix)}</div></div>
      </div>`).join('');

    $('auto-rules-table').innerHTML = `
      <thead><tr><th>Rule</th><th>IF (Detected Condition)</th><th>THEN (Automated Action)</th><th>Department</th><th>Status</th></tr></thead>
      <tbody>
        ${r.rules.map((rule) => `
          <tr>
            <td><strong>${esc(rule.name)}</strong></td>
            <td>${esc(rule.trigger)}</td>
            <td>${esc(rule.action)}</td>
            <td><span class="badge badge-info">${esc(rule.dept)}</span></td>
            <td><span class="badge badge-success">${esc(rule.status)}</span></td>
          </tr>`).join('')}
      </tbody>`;

    $('table-subline').textContent = `${r.tableRows.length} unified records stitched across ${r.identified.length} uploaded file(s)`;
    renderLiveTable();
  }

  function renderLiveTable() {
    if (!currentReport) return;
    const q = ($('row-search').value || '').trim().toLowerCase();
    const headers = currentReport.tableHeaders;
    const rows = currentReport.tableRows.filter((row) => !q || headers.some((h) => String(row[h] || '').toLowerCase().includes(q))).slice(0, 60);
    $('live-data-table').innerHTML = headers.length
      ? `<thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
         <tbody>${rows.map((row) => `<tr>${headers.map((h) => `<td>${esc(row[h])}</td>`).join('')}</tr>`).join('')}</tbody>`
      : '<tbody><tr><td>No rows to display.</td></tr></tbody>';
  }
  $('row-search').addEventListener('input', renderLiveTable);

  // --- FILE DROP & UPLOAD ---
  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    for (const file of files) {
      try { uploadedDatasets.push(await parseUploadedFile(file)); }
      catch (err) { alert(`Could not parse ${file.name}: ${err.message}`); }
    }
    if (uploadedDatasets.length) {
      currentReport = evaluateDatasets(uploadedDatasets);
      renderAll();
    }
  }

  const dropzone = $('client-dropzone');
  const fileInput = $('client-file-input');
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); handleFiles(e.dataTransfer.files); });
  fileInput.addEventListener('change', (e) => { handleFiles(e.target.files); fileInput.value = ''; });

  $('btn-reset-all').addEventListener('click', () => {
    uploadedDatasets = [];
    currentReport = null;
    pipelineLogs = [];
    $('row-search').value = '';
    renderAll();
  });

  // --- FULL BRELTZ 6-SILO MESSY DEMO BUNDLE (Covers EVERY channel in the transcript!) ---
  $('btn-load-demo').addEventListener('click', () => {
    const shopifyCsv = [
      'Name,SKU,Variant,Channel,Financial_Payment,Status,Customer_Type,Total,Discount_Code,Landing_Site,Post_Purchase_Survey,Customer_Phone',
      'BR-9001,Commuter 28L,Black,Website (Shopify),Prepaid,Returned,First-Time,2499,,Agency 16-inch Carousel,,9876500001',
      'BR-9002,Commuter 28L,Dusty Rose,Website (Shopify),Prepaid,Returned,First-Time,2499,ANANYA15,Ananya Sunset Reel,Influencer,9876500002',
      'BR-9003,Commuter 28L,Sage Green,Website (Shopify),Prepaid,Returned,First-Time,2499,RIYA15,Riya UGC Video,Instagram,9876500003',
      'BR-9004,Commuter 28L,Black,Website (Shopify),Prepaid,Retained,First-Time,2499,,Studio Spec Video,Google,9876500004',
      'BR-9005,Commuter 28L,Sage Green,Website (Shopify),Prepaid,Returned,First-Time,2499,,Agency 16-inch Carousel,Instagram,9876500005',
      'BR-9006,Commuter 28L,Black,Website (Shopify),Prepaid,Retained,First-Time,2499,,Agency 16-inch Carousel,Instagram,9876500005',
      'BR-9007,Commuter 28L,Black,Website (Shopify),COD,RTO,First-Time,2499,,,,9876500007',
      'BR-9008,Junior School Pack 18L,Blue,WhatsApp Broadcast,Prepaid,Retained,Repeat,1499,,,,9876500008',
      'BR-9009,Commuter 28L,Black,Corporate & Pop-ups,Prepaid,Retained,Repeat,24990,,,,9876500009'
    ].join('\n');

    const amazonCsv = [
      'Order_Number,ASIN,Product,Status,Buyer_Type,Sales,Return_Reason',
      'AMZ-301,B0COMM28BLK,Commuter 28L - Black,Retained,First-Time,2499,',
      'AMZ-302,B0COMM28BLK,Commuter 28L - Black,Retained,Repeat,2499,',
      'AMZ-303,B0VOY40DUF,Voyager 40L Duffle,Retained,First-Time,3699,',
      'AMZ-304,B0COMM28SAG,Commuter 28L - Sage Green,Returned,First-Time,2499,Colour slightly muted'
    ].join('\n');

    const myntraCsv = [
      'Order_No,Style_ID,SKU,Status,Amount,Reason_Code',
      'MYN-501,STY-30L-OLD,Commuter 28L - Black,Returned,2499,Not as described (expected 30L zip-in sleeve)',
      'MYN-502,STY-30L-OLD,Commuter 28L - Black,Returned,2499,Size/fit smaller than 30L photo',
      'MYN-503,STY-30L-OLD,Commuter 28L - Black,Retained,2499,'
    ].join('\n');

    const qcSheetCsv = [
      'Order_ID,SKU,QC_Grade,Reverse_Pickup_Cost,Dropdown_Reason',
      'BR-9001,Commuter 28L,Grade A,165,Didn\'t like the product',
      'BR-9002,Commuter 28L,Grade A,170,Didn\'t like the product',
      'BR-9003,Commuter 28L,Grade B,160,Size issue',
      'BR-9005,Commuter 28L,Grade A,165,Didn\'t like the product',
      'BR-9007,Commuter 28L,Grade A,150,COD RTO',
      'MYN-501,Commuter 28L,Grade A,180,Not as described'
    ].join('\n');

    const adsCsv = [
      'Platform,Ad_Name,Amount_Spent,Gross_Revenue',
      'Meta Advantage+,Agency 16-inch Carousel,680000,3128000',
      'Meta Partnership (RIYA15),Riya UGC Video,720000,3600000',
      'Meta Partnership (ANANYA15),Ananya Sunset Reel,420000,1722000',
      'Meta + Google PMax,Studio Spec Video,510000,1581000',
      'Amazon Ads,Amazon Sponsored,600000,2400000'
    ].join('\n');

    const freshdeskJson = JSON.stringify([
      { ticket_id: 'FD-4912', order_id: 'BR-9001', message: 'My 16-inch MacBook barely zips, ad overlay clearly said fits 16-inch!' },
      { ticket_id: 'FD-4918', customer_phone: '9876500002', message: 'Dusty Rose looks brown in real life compared to Ananya Goa sunset reel filter.' },
      { ticket_id: 'FD-4925', order_id: 'BR-9003', message: 'Saw the petite girl fit laptop and lunchbox in the video, mine does not fit like that. Sage looks grey.' },
      { ticket_id: 'CALL-19', customer_phone: '9876500007', notes: 'Shiprocket COD customer unreachable at door after 3 attempts (RTO).' }
    ]);

    uploadedDatasets = [
      { name: 'shopify_website_whatsapp_corp.csv', format: 'CSV', ...parseDelimitedText(shopifyCsv, ',') },
      { name: 'amazon_seller_central.csv', format: 'CSV', ...parseDelimitedText(amazonCsv, ',') },
      { name: 'myntra_monthly_returns.csv', format: 'CSV', ...parseDelimitedText(myntraCsv, ',') },
      { name: 'warehouse_weekly_qc_sheet.csv', format: 'CSV', ...parseDelimitedText(qcSheetCsv, ',') },
      { name: 'meta_google_amazon_ad_spend.csv', format: 'CSV', ...parseDelimitedText(adsCsv, ',') },
      { name: 'freshdesk_and_phone_notes.json', format: 'JSON', ...parseJsonText(freshdeskJson) }
    ];
    currentReport = evaluateDatasets(uploadedDatasets);
    renderAll();
  });

  $('btn-download-sample').addEventListener('click', () => {
    const csv = [
      'Order_No,SKU,Channel,Payment,Status,QC_Grade,Amount,Reverse_Cost,Ticket_Notes',
      'ORD-101,Commuter 28L Black,Website,Prepaid,Returned,Grade A,2499,165,My 16-inch laptop does not fit properly',
      'ORD-102,Commuter 28L Dusty Rose,Website,Prepaid,Returned,Grade A,2499,170,Colour looks brown vs sunset photo',
      'ORD-103,Commuter 28L Black,Myntra,Prepaid,Returned,Grade A,2499,180,Listing showed old 30L zip-in sleeve',
      'ORD-104,Commuter 28L Black,Amazon,Prepaid,Retained,,2499,0,',
      'ORD-105,Junior School Pack 18L,WhatsApp,Prepaid,Retained,,1499,0,'
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-client-data.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // --- EXPORT ---
  $('btn-export-json').addEventListener('click', () => {
    if (!currentReport) return;
    const blob = new Blob([JSON.stringify(currentReport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'breltz-adaptive-report.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  $('btn-export-html').addEventListener('click', () => {
    if (!currentReport) return;
    const r = currentReport;
    const htmlDoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Adaptive Client Intelligence Report</title>
<style>body{font-family:Inter,-apple-system,sans-serif;max-width:940px;margin:28px auto;padding:0 20px;color:#0f172a;line-height:1.5}
h1{margin:0 0 6px}h2{margin:22px 0 8px;color:#0f766e;border-bottom:1px solid #e2e8f0;padding-bottom:4px;font-size:15px;text-transform:uppercase}
table{width:100%;border-collapse:collapse;font-size:13px;margin:10px 0}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#f8fafc}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.box{border:1px solid #cbd5e1;border-radius:8px;padding:12px;background:#f8fafc}</style></head>
<body><h1>Adaptive Client Intelligence Report</h1>
<p>Generated: ${esc(r.generatedAt)} · Files: ${r.identified.length} · Rows: ${r.totalRows} · Primary Finding: <strong>${esc(r.primaryFinding)}</strong></p>
<h2>1. Auto-Identified Sources &amp; Columns</h2><table><thead><tr><th>File</th><th>Source</th><th>Rows</th><th>Join Strategy</th><th>Health</th></tr></thead>
<tbody>${r.identified.map((f) => `<tr><td>${esc(f.name)}</td><td>${esc(f.source)}</td><td>${f.rows.length}</td><td>${esc(f.joinKey)}</td><td>${f.qualityPct}%</td></tr>`).join('')}</tbody></table>
<h2>2. Connected Department Action Plan</h2><div class="grid">${r.departments.map((d) => `<div class="box"><strong>${esc(d.name)}</strong><p><em>Money:</em> ${esc(d.spend)}</p><p><em>Problem:</em> ${esc(d.problem)}</p><p><em>Fix:</em> ${esc(d.fix)}</p></div>`).join('')}</div>
</body></html>`;
    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'breltz-adaptive-report.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // --- TAB 3 TOOLS (Spec Gate + Return Interception) ---
  const specPresets = {
    carousel16: { copy: 'Upgrade your commute! Fits up to 16-inch laptops easily.', visual: 'Bold text overlay "FITS 16-INCH LAPTOPS".' },
    ananyaReel: { copy: 'My favourite travel bag in Goa! Code ANANYA15.', visual: 'Golden hour sunset with warm Instagram filter on Dusty Rose.' },
    riyaUgc: { copy: 'What is in my office bag! Fits laptop, lunchbox & bottle. Code RIYA15.', visual: 'Petite creator (5\'1") packing 13-inch MacBook Air on wide-angle phone lens.' },
    studioClean: { copy: 'Commuter 28L with built-in padded sleeve for laptops up to 15.6 inches.', visual: 'Daylight studio shoot with true-to-life colour swatches.' }
  };

  function runSpecCheck() {
    const copy = ($('spec-copy').value || '').toLowerCase();
    const visual = ($('spec-visual').value || '').toLowerCase();
    const flags = [];
    if (copy.includes('16-inch') || copy.includes('16 inch') || visual.includes('16-inch')) {
      flags.push({ level: 'critical', title: 'BLOCKED — Laptop Size Mismatch', body: 'Official Commuter 28L spec is 15.6". Change copy to 15.6" or route to Voyager 40L.' });
    }
    if (copy.includes('30l') || copy.includes('zip-in')) {
      flags.push({ level: 'critical', title: 'BLOCKED — Outdated 30L Claim', body: 'Commuter 28L replaced 30L in Feb (built-in padded sleeve, not zip-in).' });
    }
    if (visual.includes('filter') || visual.includes('sunset') || visual.includes('warm')) {
      flags.push({ level: 'warning', title: 'WARNING — Colour Drift Risk', body: 'Warm filter distorts Dusty Rose/Sage Green. Append a 2-sec daylight swatch frame.' });
    }
    if (visual.includes('petite') || visual.includes('13-inch') || visual.includes('wide-angle')) {
      flags.push({ level: 'warning', title: 'WARNING — Visual Scale Distortion', body: 'Add caption: "Shown with 13" laptop · 28L capacity" so buyers don\'t overestimate size.' });
    }
    $('spec-result').style.display = 'block';
    $('spec-result').innerHTML = flags.length
      ? flags.map((f) => `<div class="spec-flag ${f.level}"><strong>${f.title}</strong><br>${f.body}</div>`).join('')
      : `<div class="spec-flag pass"><strong>APPROVED ✓</strong><br>Copy &amp; visual align with official SKU specs.</div>`;
  }

  document.querySelectorAll('button[data-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      const p = specPresets[b.dataset.preset];
      if (!p) return;
      $('spec-copy').value = p.copy;
      $('spec-visual').value = p.visual;
      runSpecCheck();
    });
  });
  $('run-spec-check').addEventListener('click', runSpecCheck);

  const cxScenarios = {
    laptop: { title: 'Quick check: Are you using the rear padded sleeve?', body: 'Watch a 15-sec fit guide, or 1-click upgrade to Voyager 40L (₹0 pickup fee).', cta: 'Watch 15s Guide / Instant Swap' },
    colour: { title: 'Swap to Classic Black (+₹150 credit)', body: 'Instant colour exchange shipped today — saves a full refund & ₹170 reverse pickup.', cta: 'Instant Swap to Black (+₹150)' },
    bracket: { title: 'Ordered 2 colours to compare?', body: 'Keep both with 15% off the 2nd bag, or schedule 1-click single-item return & use free swaps next time.', cta: 'Keep Both (15% Off 2nd)' },
    size: { title: 'Need more room? Upgrade to Voyager 40L', body: '1-click exchange (pay only the difference) instead of returning.', cta: 'Upgrade to Voyager 40L' },
    damaged: { title: 'Instant free replacement on us', body: 'Upload 1 photo of the zip/tear — fresh QC-checked bag dispatches today.', cta: 'Upload Photo & Replace' }
  };

  function renderCx(key) {
    const s = cxScenarios[key];
    document.querySelectorAll('.reason-btn').forEach((b) => b.classList.toggle('active', b.dataset.reason === key));
    $('cx-intervention').innerHTML = `
      <div class="save-offer">
        <h4>${s.title}</h4>
        <p style="margin:0 0 10px;font-size:12.5px;color:#334155;">${s.body}</p>
        <button class="btn btn-primary btn-sm" id="cx-save-btn">${s.cta}</button>
        <div id="cx-msg" style="margin-top:8px;font-size:12px;font-weight:600;color:#0f766e;"></div>
      </div>`;
    $('cx-save-btn').addEventListener('click', () => {
      $('cx-msg').textContent = '✓ Return intercepted & structured tag auto-synced to Unicommerce + Growth.';
    });
  }
  document.querySelectorAll('.reason-btn').forEach((b) => b.addEventListener('click', () => renderCx(b.dataset.reason)));

  // --- INIT ---
  renderCx('laptop');
  renderAll();
})();
