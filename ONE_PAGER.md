# Solving Breltz Bags' Margin Crisis Without Killing Growth
**Client:** Breltz Bags (₹38 Cr D2C Backpack Brand) · **Role:** Product Manager / Forward Deployed Engineer (Hawky.ai)

---

## 1. The Real Problem (Reading Between the Lines)
Breltz does **not** have a manufacturing quality problem or merely a COD problem. It is trapped in an **Expectation-Setting & Ad-Feedback Doom Loop**:
- Topline grew **+40% YoY** (₹38 Cr), yet contribution margin collapsed from **22% → 9%**.
- Leadership is operating on conflicting gut feelings (Ops suspects the Ludhiana vendor; Growth blames COD; CX suspects sizing) because Shopify, Unicommerce, Shiprocket, Warehouse QC, Freshdesk, and Meta live in disconnected silos ("four tabs open").
- The headline **"30% return rate"** conflates **COD RTO** (17–18% of 35% COD orders) with **post-delivery customer-initiated returns (CIR)** (21–22% Website, 31% Myntra, 13–14% Amazon).
- **The core mechanism:** Meta receives Day-0 purchase events with **zero refund feedback**. The exact ads with the highest Day-0 Gross ROAS (4.5–5x) create the biggest expectation mismatch—so Growth scales them hard, Meta finds more buyers who will return the bag, and margin collapses.

---

## 2. Evidence Grounded in the Discovery Call
1. **Quality is NOT the cause:** Farhan's warehouse QC shows **75–80% of Commuter 28L returns are Grade A unused** (tags intact, zips/stitching fine; only 4–5% damaged in transit). Stricter vendor QC moved nothing.
2. **High-ROAS creatives are manufacturing returns:**
   - *Riya's UGC video (5x Gross ROAS)*: Petite creator packing a 13" MacBook Air + lunchbox + bottle + jacket makes the 28L bag look huge. Tickets literally say: *"I saw the girl put her laptop and lunch box and everything, mine doesn't fit like that."*
   - *Agency Carousel (scaled since April)*: Agency changed overlay copy in March to **"Fits up to 16-inch laptops"** via WhatsApp without Product review. The new Commuter 28L (launched Feb) is officially **15.6"** (zip strains on 16").
   - *Ananya's Goa Sunset Reel (Partnership Ad)*: Heavy warm golden-hour filter makes Dusty Rose look bright/warm; customers complain it looks brown in person (and Sage Green looks grey).
3. **Amazon is an internal natural experiment:** Amazon CIR is **13–14%** vs Website **21–22%** and Myntra **31%**. Amazon has 2,400 reviews, customer photos, and a visual person-scale dimension graphic. The Website hides dimensions in cm inside a Specifications tab and an unread PDF. **Myntra still shows the old Commuter 30L photos (zip-in laptop sleeve) and 30L title** while shipping the new 28L.
4. **Hidden P&L & inventory bleed:** Every return incurs ₹140–180 reverse pickup + sunk forward shipping + QC/repack + 12% liquidated at 40% off—plus **300 units stuck in 8–10 day reverse transit causing Commuter 28L stock-outs**. Over 50% of returners pick *"Didn't like the product"*, while real reasons sit unlinked in Freshdesk tickets and phone Google Sheets. Free prepaid returns (added last Diwali, +18% conversion) also fueled 2-colour bracketing during sales.

---

## 3. Options Considered & Trade-Offs
| Option | Pros | Why Not Chosen as Standalone |
| :--- | :--- | :--- |
| **A. Policy Clampdown** (Charge return fees, restrict COD) | Fast reduction in bracketing and RTO. | **Violates CEO constraint ("don't kill growth").** Free returns drove +18% conversion; ₹49 COD fee already hurt conversion. |
| **B. Static BI Dashboard** (Join sheets, report Net ROAS) | Replaces Monday gut feelings with numbers. | **Diagnostic only.** Does not stop Meta from scaling bad ads, prevent misleading agency copy, or save returnable orders. |
| **C. Closed-Loop Return & Profit Intelligence + Interception (Chosen)** | Unifies order-level margin, feeds refunds back to Meta CAPI, gates misleading creatives pre-launch, and intercepts returns with instant exchanges. | Requires 2–3 weeks of FDE integration and explicit attribution confidence tiers (since ~60% of Shopify orders lack UTMs). Paired with Day-1 zero-code quick wins. |

---

## 4. Zero-Manual Automation Architecture ("Where Product Moves, Money Moves")
To eliminate "four tabs open," manual spreadsheets, and Monday-morning panic, every product and rupee movement flows through a **3-layer automated pipeline** connecting all 5 departments to one verified truth:

- **Layer 1 — Automated Data Ingestion Pipeline (Weeks 1–2):** Real-time webhooks and hourly API syncs pull Shopify orders/UTMs, Unicommerce returns/inventory, Shiprocket tracking, Warehouse barcode QC scans (replacing manual Google Sheets), Freshdesk tickets, and Meta/Google/Amazon ad spend into one **Unified Order Profit Ledger** joined on `order_id` (phone fallback) with honest attribution confidence (*Verified*, *Modeled*, *Unattributed*).
- **Layer 2 — Automated Data Evaluation & Root-Cause Engine (Weeks 2–4):** Calculates live unit-level P&L (`Net Revenue − COGS − Ad CAC − Forward/Reverse Ship − QC − Write-Down`), automatically separates **COD RTO** vs **CIR** vs **Transit Damage**, clusters Freshdesk tickets via NLP, and detects channel/creative anomalies (e.g., Myntra 31% vs Amazon 13.5%).
- **Layer 3 — Cross-Department Auto-Fix Loop (Days 1–42):**
  1. **Growth:** Auto-fires **Return-Adjusted Meta CAPI** refund events, auto-caps negative-Net-ROAS creatives, and enforces a **Pre-Launch Spec-Check Gate** (blocks 16" claims on 15.6" bags & colour-distorting filters).
  2. **Ops & Product:** Barcode QC auto-updates P&L; reverse-transit stock-out shield prioritizes fast-track QC; catalog anomalies auto-open fix tickets with exact ₹/mo bleed (paired with Day-1 fixes for Myntra's 30L listing, 16" carousel copy, and Website PDP scale visuals).
  3. **CX & CEO:** **Pre-Return Interception** auto-serves 15s laptop fit guides, 1-click Voyager 40L upgrades, and instant colour swaps while syncing structured reason tags; CEO receives an automated daily digest (**Spend → Net Margin → Top 3 ₹ Leaks → Actions Auto-Executed**).

---

## 5. Success Metrics (2-Quarter Targets)
- **Website Customer-Initiated Return Rate (CIR):** `21–22%` → **`< 12.0%`** (tracked separately from COD RTO).
- **Contribution Margin:** `9.0%` → **`≥ 18.0%`** (inclusive of reverse pickup, QC, and seconds write-down).
- **True Net ROAS (Post-Return):** Unmeasured → **`≥ 3.0x Net`** without reducing total profitable growth spend.
- **Pre-Return Interception Save Rate:** `0%` → **`25–35%`** of return intents converted to kept bags or instant exchanges.
- **Data Quality & Ops Health:** `"Didn't like the product"` share `< 10%` (from `>50%`); units stuck in reverse transit `< 100` (from `300`).
