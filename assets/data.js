// Synthetic dataset grounded in Breltz Bags discovery call transcript
// Annual revenue: ₹38 Cr (~₹3.17 Cr/mo) | Monthly ad spend: ₹46L (Meta ₹28L, Google ₹9.5L, Amazon ₹6L, Influencers ₹2.5L)

window.BRELTZ_DATA = {
  baseline: {
    monthlyRevenue: 31700000, // ~₹3.17 Cr/month (₹38 Cr/yr)
    websiteShare: 0.55,
    websiteCIR: 21.8, // Website customer-initiated return rate (%)
    rtoCodRate: 17.5, // % of COD orders (COD = 35% of website)
    contributionMargin: 9.0, // Dropped from 22% two years ago
    targetCIR: 12.0,
    targetMargin: 18.0,
    gradeAPercent: 78, // Unused, tags intact
    damagedTransitPercent: 4.5,
    liquidationPercent: 12, // Sold in seconds sale at 40% off
    unitsStuckInTransit: 300, // Causing Commuter 28L stock-outs
    reverseCostAvg: 160 // ₹140-180 reverse pickup
  },

  channels: [
    {
      name: 'D2C Website (Shopify)',
      revShare: 55,
      cirRate: 21.8,
      rtoRate: 6.1, // 17.5% of 35% COD
      color: '#e11d48',
      status: 'High Leakage',
      badge: 'danger',
      insight: 'Dimensions buried in Specifications tab; PDF size guide unread; free prepaid returns driving 2-colour bracketing; Meta scaling high-return ads.'
    },
    {
      name: 'Myntra Marketplace',
      revShare: 12,
      cirRate: 31.2,
      rtoRate: 0,
      color: '#be123c',
      status: 'Catalogue Broken',
      badge: 'danger',
      insight: 'CRITICAL: Listing still shows old Commuter 30L photos (zip-in laptop sleeve) & 30L title while shipping the slimmer Commuter 28L.'
    },
    {
      name: 'Amazon Marketplace',
      revShare: 25,
      cirRate: 13.5,
      rtoRate: 0,
      color: '#059669',
      status: 'Internal Benchmark',
      badge: 'success',
      insight: '2,400+ reviews, customer photos, and a visual dimension/person-scale image. Proves expectation clarity cuts returns by ~40%.'
    },
    {
      name: 'Corporate & Pop-ups',
      revShare: 8,
      cirRate: 1.8,
      rtoRate: 0,
      color: '#0d9488',
      status: 'Healthy (Seasonal)',
      badge: 'info',
      insight: 'Lumpy around Diwali; bulk buyers inspect samples upfront — near-zero expectation mismatch.'
    }
  ],

  freshdeskClusters: [
    {
      label: 'Laptop doesn\'t fit / tighter than shown',
      pct: 36,
      count: 148,
      skus: 'Commuter 28L (All colours)',
      evidence: '"I saw the girl put her laptop and lunch box and everything, mine doesn\'t fit like that." / 16" carousel claim vs 15.6" spec.'
    },
    {
      label: 'Colour looks different in person',
      pct: 27,
      count: 111,
      skus: 'Commuter 28L Sage Green & Dusty Rose',
      evidence: 'Sage Green looks grey; Dusty Rose looks brown vs Ananya\'s golden-hour Goa sunset reel.'
    },
    {
      label: 'Ordered 2 colours to compare (Bracketing)',
      pct: 19,
      count: 78,
      skus: 'Commuter 28L Black + Sage/Rose',
      evidence: 'Free prepaid returns (added last Diwali) during sales incentivize ordering 2 colours & returning 1.'
    },
    {
      label: 'Bag looks smaller than expected / 30L vs 28L',
      pct: 13,
      count: 53,
      skus: 'Commuter 28L (Myntra & Website)',
      evidence: 'Myntra still displays 30L zip-in sleeve; Website lacks person-scale comparison photo.'
    },
    {
      label: 'Actual defect / Damaged in transit',
      pct: 5,
      count: 21,
      skus: 'Across SKUs',
      evidence: 'Matches Farhan\'s warehouse QC: only 4-5% damaged; 75-80% of returns are Grade A unused.'
    }
  ],

  creatives: [
    {
      id: 'AD-RIYA-UGC',
      name: 'Riya UGC — "What\'s in my office bag"',
      channel: 'Meta Partnership + Code RIYA15',
      sku: 'Commuter 28L (Black / Sage)',
      spend: 720000,
      grossRevenue: 3600000,
      grossRoas: 5.0,
      returnRate: 34.5,
      rtoRate: 6.0,
      netRevenue: 2142000,
      netRoas: 2.98,
      netContribution: -148000,
      confidence: 'Verified (RIYA15 + UTM)',
      topComplaint: 'Petite creator + 13" MacBook Air makes 28L look huge',
      risk: 'critical',
      status: 'Scaling (Danger)',
      capiSynced: false,
      actionLabel: 'Add 13" laptop / height caption + CAPI refund sync'
    },
    {
      id: 'AD-16IN-CAR',
      name: 'Agency Carousel — "Fits up to 16-inch laptops"',
      channel: 'Meta Advantage+ Shopping',
      sku: 'Commuter 28L (All)',
      spend: 680000,
      grossRevenue: 3128000,
      grossRoas: 4.6,
      returnRate: 38.0,
      rtoRate: 6.5,
      netRevenue: 1736040,
      netRoas: 2.55,
      netContribution: -264000,
      confidence: 'Modeled (UTM + Post-Purchase)',
      topComplaint: 'Spec mismatch: Commuter 28L is officially 15.6" (zip strains on 16")',
      risk: 'critical',
      status: 'Scaling (Danger)',
      capiSynced: false,
      actionLabel: 'Pause immediately & revert copy to 15.6-inch'
    },
    {
      id: 'AD-ANANYA-DR',
      name: 'Ananya Goa Sunset Reel (Partnership Ad)',
      channel: 'Meta Partnership + Code ANANYA15',
      sku: 'Commuter 28L (Dusty Rose)',
      spend: 420000,
      grossRevenue: 1722000,
      grossRoas: 4.1,
      returnRate: 33.0,
      rtoRate: 5.5,
      netRevenue: 1059030,
      netRoas: 2.52,
      netContribution: -92000,
      confidence: 'Verified (ANANYA15 + UTM)',
      topComplaint: 'Golden-hour filter distorts Dusty Rose (looks brown in person)',
      risk: 'warning',
      status: 'Active',
      capiSynced: false,
      actionLabel: 'Append true-colour studio swatch frame + CAPI sync'
    },
    {
      id: 'AD-STUDIO-SPEC',
      name: 'Studio Fit Guide — "15.6-inch Padded Sleeve"',
      channel: 'Meta Manual + Google PMax',
      sku: 'Commuter 28L (Black)',
      spend: 510000,
      grossRevenue: 1581000,
      grossRoas: 3.1,
      returnRate: 11.2,
      rtoRate: 4.8,
      netRevenue: 1328040,
      netRoas: 2.60,
      netContribution: 286000,
      confidence: 'Verified (UTM)',
      topComplaint: 'Minimal — clear expectations upfront',
      risk: 'healthy',
      status: 'Under-funded',
      capiSynced: true,
      actionLabel: 'Scale budget (+40%) from paused 16" carousel'
    },
    {
      id: 'AD-WA-SCHOOL',
      name: 'WhatsApp Broadcast — Kids School Bag',
      channel: 'WhatsApp (Repeat Customers)',
      sku: 'Junior School Pack 18L',
      spend: 45000,
      grossRevenue: 640000,
      grossRoas: 14.2,
      returnRate: 3.1,
      rtoRate: 1.5,
      netRevenue: 610560,
      netRoas: 13.57,
      netContribution: 254000,
      confidence: 'Verified (CRM Phone Match)',
      topComplaint: 'Almost zero returns — repeat parents trust quality',
      risk: 'healthy',
      status: 'Profitable',
      capiSynced: true,
      actionLabel: 'Expand repeat-buyer lookalikes & cross-sell'
    }
  ],

  interventions: [
    {
      id: 'int-16in',
      title: 'Fix "16-inch" ad copy & enforce Pre-Launch Spec Check',
      owner: 'Sneha + Product',
      effort: 'Day 1',
      cirDrop: 3.4,
      marginLift: 2.6,
      desc: 'Stops scaling the 38% return-rate carousel; prevents agency WhatsApp copy changes without SKU spec check.'
    },
    {
      id: 'int-capi',
      title: 'Return-Adjusted Meta CAPI Feedback Loop',
      owner: 'FDE + Sneha',
      effort: 'Week 2',
      cirDrop: 2.9,
      marginLift: 2.4,
      desc: 'Sends refund/net-value events back to Meta Advantage+ so the algorithm stops optimizing for high-return buyers.'
    },
    {
      id: 'int-pdp',
      title: 'Amazon-Style PDP Visual Scale + True-Colour Swatches',
      owner: 'Product + Growth',
      effort: 'Week 1',
      cirDrop: 2.5,
      marginLift: 1.9,
      desc: 'Replaces unread PDF & cm text with person-scale photos, 15.6" laptop fit check, and daylight Dusty Rose/Sage swatches.'
    },
    {
      id: 'int-cx',
      title: 'Pre-Return Interception & Instant Exchange Flow',
      owner: 'Pooja + FDE',
      effort: 'Week 3',
      cirDrop: 2.2,
      marginLift: 1.8,
      desc: 'Replaces "Didn\'t like product" dropdown; saves mis-packed laptop returns & converts colour/size mismatches into exchanges.'
    },
    {
      id: 'int-myntra',
      title: 'Fix Myntra 30L→28L Listing + Bracket-Order Nudge',
      owner: 'Ops + Growth',
      effort: 'Day 1',
      cirDrop: 1.1,
      marginLift: 1.4,
      desc: 'Updates outdated Myntra 30L photos/title (31%→~18% Myntra CIR) and adds smart exchange-first nudge on 2-colour carts.'
    }
  ],

  specPresets: {
    carousel16: {
      sku: 'Commuter 28L (Black)',
      copy: 'Upgrade your daily commute! Fits up to 16-inch laptops easily with room for your charger, jacket, and lunch box.',
      visualNotes: 'Carousel with bold text overlay "FITS 16-INCH LAPTOPS" and close-up of MacBook Pro.'
    },
    ananyaReel: {
      sku: 'Commuter 28L (Dusty Rose)',
      copy: 'My favourite travel companion in Goa! Use code ANANYA15 for 15% off.',
      visualNotes: 'Shot at golden hour sunset with warm vintage Instagram filter; Dusty Rose appears bright coral-pink.'
    },
    riyaUgc: {
      sku: 'Commuter 28L (Sage Green)',
      copy: 'What\'s in my office bag! Fits my laptop, tiffin, bottle, and jacket effortlessly. Code RIYA15.',
      visualNotes: 'Petite creator (5\'1") packing a 13-inch MacBook Air; wide-angle phone lens makes bag appear 35L+.'
    },
    studioClean: {
      sku: 'Commuter 28L (Black)',
      copy: 'Slim, structured Commuter 28L with built-in padded sleeve for laptops up to 15.6 inches. Shown on 5\'8" model.',
      visualNotes: 'Daylight studio shoot with true-to-life colour calibration and side-by-side laptop fit graphic.'
    }
  },

  ordersSeed: [
    { id: 'BR-8401', date: '2026-11-18', sku: 'Commuter 28L - Black', channel: 'Website', creative: 'Agency 16" Carousel', payment: 'Prepaid', status: 'Returned', qc: 'Grade A', evidence: 'Verified (UTM)', gross: 2499, cogs: 0, marketing: 540, forward: 110, reverse: 165, qcCost: 95, writeDown: 0, fee: 45, ticket: 'Freshdesk #4912: "My 16-inch MacBook barely zips, ad clearly said fits 16-inch."' },
    { id: 'BR-8402', date: '2026-11-18', sku: 'Commuter 28L - Dusty Rose', channel: 'Website', creative: 'Ananya Sunset Reel', payment: 'Prepaid', status: 'Returned', qc: 'Grade A', evidence: 'Verified (ANANYA15)', gross: 2499, cogs: 0, marketing: 510, forward: 110, reverse: 170, qcCost: 95, writeDown: 0, fee: 45, ticket: 'Freshdesk #4918: "Looks brown in real life, completely different from the Goa reel."' },
    { id: 'BR-8403', date: '2026-11-18', sku: 'Commuter 28L - Sage Green', channel: 'Website', creative: 'Riya UGC Video', payment: 'Prepaid', status: 'Returned', qc: 'Grade B', evidence: 'Verified (RIYA15)', gross: 2499, cogs: 0, marketing: 490, forward: 110, reverse: 160, qcCost: 110, writeDown: 600, fee: 45, ticket: 'Freshdesk #4925: "Saw the girl fit laptop + lunchbox; mine doesn\'t fit. Also looks grey."' },
    { id: 'BR-8404', date: '2026-11-19', sku: 'Commuter 28L - Black', channel: 'Website', creative: 'Studio Spec Video', payment: 'Prepaid', status: 'Retained', qc: '—', evidence: 'Verified (UTM)', gross: 2499, cogs: 980, marketing: 480, forward: 110, reverse: 0, qcCost: 0, writeDown: 0, fee: 45, ticket: 'No ticket — delivered & retained past 14-day return window.' },
    { id: 'BR-8405', date: '2026-11-19', sku: 'Commuter 28L - Black', channel: 'Myntra', creative: 'Organic Marketplace', payment: 'Prepaid', status: 'Returned', qc: 'Grade A', evidence: 'Marketplace Report', gross: 2499, cogs: 0, marketing: 0, forward: 120, reverse: 180, qcCost: 95, writeDown: 0, fee: 350, ticket: 'Myntra Reason: "Not as described" — customer expected 30L zip-in sleeve from old listing.' },
    { id: 'BR-8406', date: '2026-11-19', sku: 'Commuter 28L - Sage Green', channel: 'Website', creative: 'Riya UGC Video', payment: 'COD', status: 'RTO', qc: 'Grade A', evidence: 'Unattributed (WA COD)', gross: 2499, cogs: 0, marketing: 490, forward: 110, reverse: 150, qcCost: 40, writeDown: 0, fee: 0, ticket: 'Shiprocket: Customer unreachable at door after 3 attempts (COD).' },
    { id: 'BR-8407', date: '2026-11-20', sku: 'Junior School Pack 18L', channel: 'Website', creative: 'WhatsApp Repeat', payment: 'Prepaid', status: 'Retained', qc: '—', evidence: 'Verified (CRM Match)', gross: 1499, cogs: 560, marketing: 65, forward: 95, reverse: 0, qcCost: 0, writeDown: 0, fee: 28, ticket: 'Repeat parent buyer — zero friction.' },
    { id: 'BR-8408', date: '2026-11-20', sku: 'Commuter 28L - Black', channel: 'Amazon', creative: 'Amazon Sponsored', payment: 'Prepaid', status: 'Retained', qc: '—', evidence: 'Seller Central', gross: 2499, cogs: 980, marketing: 310, forward: 115, reverse: 0, qcCost: 0, writeDown: 0, fee: 325, ticket: 'Retained — customer viewed dimension chart & 2,400 reviews.' },
    { id: 'BR-8409', date: '2026-11-21', sku: 'Commuter 28L - Sage Green', channel: 'Website', creative: 'Agency 16" Carousel', payment: 'Prepaid', status: 'Returned', qc: 'Grade A', evidence: 'Modeled (Post-Purchase)', gross: 2499, cogs: 0, marketing: 540, forward: 110, reverse: 165, qcCost: 95, writeDown: 0, fee: 45, ticket: 'Bracketing detected: Customer also ordered BR-8410 (Black) in same cart; kept Black.' },
    { id: 'BR-8410', date: '2026-11-21', sku: 'Commuter 28L - Black', channel: 'Website', creative: 'Agency 16" Carousel', payment: 'Prepaid', status: 'Retained', qc: '—', evidence: 'Modeled (Post-Purchase)', gross: 2499, cogs: 980, marketing: 540, forward: 110, reverse: 0, qcCost: 0, writeDown: 0, fee: 45, ticket: 'Kept item from 2-colour bracket order (paired with BR-8409).' },
    { id: 'BR-8411', date: '2026-11-21', sku: 'Voyager 40L Duffle', channel: 'Website', creative: 'Studio Spec Video', payment: 'Prepaid', status: 'Retained', qc: '—', evidence: 'Verified (UTM)', gross: 3699, cogs: 1420, marketing: 520, forward: 140, reverse: 0, qcCost: 0, writeDown: 0, fee: 65, ticket: 'Retained — upgraded from Commuter 28L.' },
    { id: 'BR-8412', date: '2026-11-22', sku: 'Commuter 28L - Dusty Rose', channel: 'Website', creative: 'Ananya Sunset Reel', payment: 'Prepaid', status: 'Retained', qc: '—', evidence: 'Verified (ANANYA15)', gross: 2499, cogs: 980, marketing: 510, forward: 110, reverse: 0, qcCost: 0, writeDown: 0, fee: 45, ticket: 'Active order — eligible for live refund replay in Pipeline Simulator.' }
  ],

  automation: {
    connectors: [
      { name: 'Shopify Storefront', type: 'Real-time Webhooks', signal: 'Orders, UTMs, refunds, 2-colour carts', cadence: 'Instant (<2s)', status: 'Live' },
      { name: 'Unicommerce OMS', type: 'Webhook + API Sync', signal: 'CIR vs COD RTO, inventory, exchanges', cadence: 'Every 5 min', status: 'Live' },
      { name: 'Shiprocket Logistics', type: 'Tracking Webhooks', signal: 'Forward/reverse cost, 8–10d stuck units', cadence: 'Instant (<5s)', status: 'Live' },
      { name: 'Warehouse Barcode QC', type: 'Scanner Webhook', signal: 'Grade A/B/Damaged + seconds write-down', cadence: 'On scan (0 sheets)', status: 'Live' },
      { name: 'Meta / Google / Amazon Ads', type: 'Hourly API Pull', signal: '₹46L/mo ad spend, creative IDs, Gross ROAS', cadence: 'Hourly', status: 'Live' },
      { name: 'Freshdesk & Return Portal', type: 'NLP Stream', signal: 'Structured reason tags from tickets & calls', cadence: 'Real-time', status: 'Live' }
    ],

    evaluators: [
      {
        title: 'Unit-Level P&L Engine',
        formula: 'Net Revenue − COGS − Ad CAC − Forward − Reverse − QC − Write-Down',
        output: 'Computes live rupee profit/loss every time a bag ships, returns, or clears QC.'
      },
      {
        title: 'Metric Separator (Zero False Panic)',
        formula: 'COD RTO (17.5% of COD) ≠ Post-Delivery CIR (21.8%) ≠ Transit Damage (4.5%)',
        output: 'Stops teams from blaming the Ludhiana vendor or COD when 78% of returns are Grade A unused.'
      },
      {
        title: 'NLP Root-Cause & Anomaly Detector',
        formula: 'Ticket text + SKU + Creative ID + Channel benchmark',
        output: 'Flags exact root causes: 16" copy mismatch, Dusty Rose colour drift, Myntra 30L listing error.'
      },
      {
        title: 'Auto-Action Rules Dispatcher',
        formula: 'IF (Net ROAS < 2.0x OR CIR > 22%) → Execute Guardrail',
        output: 'Fires Meta CAPI refunds, pauses leaky ads, triggers CX saves & routes exact fix tickets.'
      }
    ],

    departments: [
      {
        id: 'dept-ceo',
        name: 'CEO & Finance',
        owner: 'Aditya',
        spendMetric: '₹3.17 Cr/mo rev · ₹46L ad spend · 9.0% margin',
        moneyLeak: '₹28.5L/mo margin leak (22% → 9%)',
        actualProblem: 'Expectation-setting & Meta Day-0 Gross ROAS doom loop — NOT manufacturing quality.',
        autoFix: 'Automated 8:00 AM daily P&L digest: Spend → Net Margin → Top 3 ₹ Leaks → Auto-Executed Fixes.',
        status: 'Synced Live'
      },
      {
        id: 'dept-growth',
        name: 'Growth & Marketing',
        owner: 'Sneha',
        spendMetric: '₹28L/mo Meta · ₹9.5L Google · ₹6L Amazon · ₹2.5L Creators',
        moneyLeak: '-₹5.04L/mo net loss across 3 top-scaled Meta ads',
        actualProblem: 'Riya UGC (34.5% CIR), 16" Carousel (38% CIR) & Ananya Reel (33% CIR) scale on Gross ROAS with zero refund feedback.',
        autoFix: 'Auto-fires Refund events to Meta CAPI, auto-caps negative-Net-ROAS ads & enforces Pre-Launch Spec Gate.',
        status: 'Auto-Guarded'
      },
      {
        id: 'dept-ops',
        name: 'Ops & Warehouse',
        owner: 'Farhan',
        spendMetric: '₹160 avg reverse pickup · 300 units stuck in 8–10d transit',
        moneyLeak: '₹7.5L inventory capital trapped + Commuter 28L stock-outs',
        actualProblem: '78% of returned Commuter 28L bags are Grade A unused; only 4.5% transit damage. COD RTO is 17.5% of COD.',
        autoFix: 'Barcode QC scan auto-updates P&L (replaces Google Sheet); auto-alerts reorder point before stock-out.',
        status: 'Zero Sheets'
      },
      {
        id: 'dept-product',
        name: 'Product & Catalog',
        owner: 'Catalog Team',
        spendMetric: 'Myntra 31.2% CIR vs Website 21.8% vs Amazon 13.5%',
        moneyLeak: '₹6.2L/mo avoidable returns from listing & PDP mismatch',
        actualProblem: 'Myntra still displays old Commuter 30L photos/title; Website hides dimensions in cm text & unread PDF.',
        autoFix: 'Auto-opens high-priority listing fix tickets with exact ₹/mo leak & blocks outdated 30L/16" claims.',
        status: 'Auto-Ticketed'
      },
      {
        id: 'dept-cx',
        name: 'CX & Support',
        owner: 'Pooja',
        spendMetric: '411 unlinked Freshdesk tickets · >50% "Didn\'t like product"',
        moneyLeak: '0% pre-return save rate · 19% 2-colour bracketing',
        actualProblem: 'Return dropdown hides true reasons (36% laptop fit, 27% colour drift, 19% bracketing) inside unlinked tickets.',
        autoFix: 'Pre-Return Interception auto-serves 15s fit guide / instant Voyager 40L swap & syncs tags to Growth + Ops.',
        status: 'Self-Serve Live'
      }
    ],

    rules: [
      {
        id: 'rule-capi',
        name: 'Meta CAPI Refund Feedback',
        trigger: 'Unicommerce Return + QC Grade A received',
        action: 'Auto-send Refund Adjustment event to Meta CAPI (-₹ Order Value)',
        dept: 'Growth',
        enabled: true,
        savedMonthly: 760000
      },
      {
        id: 'rule-adcap',
        name: 'Negative Net-ROAS Auto-Cap',
        trigger: 'Ad Creative 7-day CIR > 25% AND Net Contribution < ₹0',
        action: 'Auto-cap Meta ad set budget to 20% & notify Sneha on Slack with ₹ leak',
        dept: 'Growth + CEO',
        enabled: true,
        savedMonthly: 504000
      },
      {
        id: 'rule-specgate',
        name: 'Pre-Launch Spec-Check Gate',
        trigger: 'New ad/creator brief mentions "16-inch", "30L", or colour filter on Dusty Rose/Sage',
        action: 'Auto-block Meta publish & route required fix to Agency + Product',
        dept: 'Product + Growth',
        enabled: true,
        savedMonthly: 420000
      },
      {
        id: 'rule-stockout',
        name: 'Reverse-Transit Stock-Out Shield',
        trigger: 'SKU units in 8–10d reverse transit > 15% of sellable stock',
        action: 'Auto-trigger warehouse priority QC lane + notify Farhan & pause high-CIR ads on SKU',
        dept: 'Ops + Growth',
        enabled: true,
        savedMonthly: 310000
      },
      {
        id: 'rule-listing',
        name: 'Channel CIR Anomaly Detector',
        trigger: 'Channel CIR exceeds Amazon benchmark (13.5%) by > 10 percentage points',
        action: 'Auto-create Catalog Fix Ticket with top NLP complaints & exact ₹/mo bleed',
        dept: 'Product + CEO',
        enabled: true,
        savedMonthly: 390000
      }
    ],

    scenarios: {
      returnEvent: {
        title: 'Product Moved: Return Picked & QC Scanned (BR-8412)',
        savedDelta: 124000,
        steps: [
          '[INGEST · 00:00.2s] Shiprocket webhook: reverse_picked (Order BR-8412, ₹170 reverse cost).',
          '[INGEST · 00:00.5s] Warehouse barcode scan: QC = Grade A Unused (tags intact, repack ₹95). Zero spreadsheet touch.',
          '[EVALUATE · 00:00.9s] Order P&L flipped +₹854 → -₹930. Freshdesk NLP tagged: COLOUR_EXPECTATION_DRIFT (Dusty Rose).',
          '[AUTO-FIX · Growth] Meta CAPI Refund Event fired (-₹2,499, ad_id=AD-ANANYA-DR). Advantage+ stops scaling returners.',
          '[AUTO-FIX · Ops & Finance] Unicommerce stock released to sellable; Aditya\'s daily margin ledger updated in real time.'
        ]
      },
      adLeak: {
        title: 'Money Moved: Ad Spend Spike on 16" Carousel (AD-16IN-CAR)',
        savedDelta: 264000,
        steps: [
          '[INGEST · 00:00.3s] Meta Ads API hourly pull: AD-16IN-CAR spent ₹6.80L (4.6x Day-0 Gross ROAS).',
          '[EVALUATE · 00:00.8s] Joined with Unicommerce returns: 38.0% CIR → True Net ROAS 2.55x → Net Contribution -₹2.64L.',
          '[EVALUATE · 00:01.1s] Freshdesk NLP root cause: 82% of linked tickets cite "16-inch laptop zip strains" (SKU spec is 15.6").',
          '[AUTO-FIX · Growth] Rule "Negative Net-ROAS Auto-Cap" triggered: ad set auto-paused & ₹4.0L reallocated to Studio Spec Ad (11.2% CIR).',
          '[AUTO-FIX · Product] Pre-Launch Spec Gate locked "16-inch" claims across all Commuter 28L ad templates.'
        ]
      },
      myntraGap: {
        title: 'Anomaly Detected: Myntra CIR 31.2% vs Amazon 13.5%',
        savedDelta: 390000,
        steps: [
          '[INGEST · 00:00.4s] Unicommerce marketplace sync: Myntra Commuter 28L CIR hit 31.2% (+17.7 pts above Amazon benchmark).',
          '[EVALUATE · 00:00.9s] NLP reason cluster: "Not as described / missing zip-in sleeve" → ₹6.2L/mo estimated margin bleed.',
          '[EVALUATE · 00:01.2s] Catalog diff check: Myntra live listing still displays discontinued Commuter 30L images & title.',
          '[AUTO-FIX · Product] P0 Catalog Ticket #CAT-109 auto-assigned with exact 28L asset pack & ₹6.2L/mo impact.',
          '[AUTO-FIX · CEO] Weekly panic eliminated: Aditya & Farhan notified that spike is catalog mismatch, NOT vendor defect.'
        ]
      },
      stockoutShield: {
        title: 'Inventory Alert: 300 Commuter 28L Units Stuck in Reverse Transit',
        savedDelta: 310000,
        steps: [
          '[INGEST · 00:00.3s] Shiprocket + Unicommerce sync: 300 Commuter 28L units in 8–10d reverse transit (₹7.5L trapped).',
          '[EVALUATE · 00:00.7s] Forecast engine detects Black & Sage Green stock-out risk in 4 days; 78% incoming returns are Grade A.',
          '[AUTO-FIX · Ops] Warehouse fast-track QC queue auto-prioritized for Commuter 28L returns (cuts restock lag 10d → 3d).',
          '[AUTO-FIX · CX] Pre-Return Interception automatically enables instant swap to Voyager 40L (+₹1,200 AOV) to stop reverse transit.',
          '[AUTO-FIX · Growth] High-CIR Commuter 28L ads throttled until sellable inventory buffer recovers.'
        ]
      }
    }
  }
};
