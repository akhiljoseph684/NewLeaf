# Cloudflare Production Configuration Guide
## New Leaf Interiors — Domains: `newleaf-interior.in` & Subdomains

This guide establishes the production-grade edge proxy, SSL/TLS, Caching, and WAF protection rules for New Leaf Interiors.

---

## 1. DNS Records Setup

Log into Cloudflare dashboard for zone `newleaf-interior.in`:

| Type | Name | Content / Target | Proxy Status | TTL | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CNAME** | `@` (apex) | `newleaf-alb-xxxx.ap-south-1.elb.amazonaws.com` | **Proxied (Orange Cloud)** | Auto | Public Website Apex |
| **CNAME** | `www` | `newleaf-interior.in` (or ALB DNS) | **Proxied (Orange Cloud)** | Auto | Public Website Subdomain |
| **CNAME** | `admin` | `newleaf-alb-xxxx.ap-south-1.elb.amazonaws.com` | **Proxied (Orange Cloud)** | Auto | Admin Dashboard |
| **CNAME** | `api` | `newleaf-alb-xxxx.ap-south-1.elb.amazonaws.com` | **Proxied (Orange Cloud)** | Auto | Backend REST API |

> [!IMPORTANT]
> Always enable **Proxy status (Orange Cloud)** so all inbound traffic flows through Cloudflare's DDoS mitigation, global CDN, and Web Application Firewall.

---

## 2. SSL / TLS Settings

Navigate to **SSL/TLS**:
- **Encryption Mode:** **Full (Strict)**
  - *Ensures end-to-end encryption between Cloudflare edge and the origin AWS ALB using trusted ACM certificate.*
- **Always Use HTTPS:** **Enabled** (automatically redirects HTTP to HTTPS).
- **Minimum TLS Version:** **TLS 1.2** (deprecates TLS 1.0 & 1.1 for PCI/security compliance).
- **Opportunistic Encryption:** **Enabled**.
- **TLS 1.3:** **Enabled** with 0-RTT Connection Resumption.
- **Automatic HTTPS Rewrites:** **Enabled**.

---

## 3. Caching & Performance Rules

Navigate to **Caching** > **Cache Rules**:

### Rule 1: Next.js Static Chunks & Build Assets
- **Condition:**
  - `(http.host eq "newleaf-interior.in" and starts_with(http.request.uri.path, "/_next/static/"))`
- **Cache Eligibility:** Eligible for cache
- **Edge Cache TTL:** 1 month (30 days)
- **Browser Cache TTL:** 1 year
- **Serve Stale Content while revalidating:** Enabled

### Rule 2: Next.js Public Media & Fonts
- **Condition:**
  - `(http.host eq "newleaf-interior.in" and (ends_with(http.request.uri.path, ".webp") or ends_with(http.request.uri.path, ".avif") or ends_with(http.request.uri.path, ".woff2") or ends_with(http.request.uri.path, ".svg")))`
- **Cache Eligibility:** Eligible for cache
- **Edge Cache TTL:** 7 days

### Rule 3: Bypass Cache for Dynamic Backend API
- **Condition:**
  - `(http.host eq "api.newleaf-interior.in" or starts_with(http.request.uri.path, "/api/"))`
- **Cache Eligibility:** **Bypass cache**

### Rule 4: Bypass Cache for Admin Dashboard
- **Condition:**
  - `(http.host eq "admin.newleaf-interior.in")`
- **Cache Eligibility:** **Bypass cache**

---

## 4. Web Application Firewall (WAF) & Rate Limiting

Navigate to **Security** > **WAF** > **Rate Limiting Rules**:

### WAF Rule 1: Protect Enquiries Endpoint from Form Spam
- **Rule Name:** `Rate Limit Public Enquiries`
- **Filter:**
  - `http.host eq "api.newleaf-interior.in" and http.request.uri.path eq "/api/v1/enquiries" and http.request.method eq "POST"`
- **Rate:** 10 requests per 10 minutes per IP
- **Action:** Block for 1 hour with custom message: `{"error": "Too many enquiry submissions from your IP. Please try again later or contact us on WhatsApp."}`

### WAF Rule 2: Protect Admin Authentication from Brute-Force
- **Rule Name:** `Protect Admin Login`
- **Filter:**
  - `http.host eq "api.newleaf-interior.in" and http.request.uri.path eq "/api/v1/auth/login" and http.request.method eq "POST"`
- **Rate:** 5 requests per 1 minute per IP
- **Action:** Managed Challenge

### WAF Rule 3: Bot Management
- **Bot Fight Mode:** **On** (challenges known bad bots and scraper automated scripts).
- **Challenge Bad User Agents:** Block headless automated scrapers lacking standard browser headers.

---

## 5. Speed & Optimization Settings

Navigate to **Speed** > **Optimization**:
- **Brotli Compression:** **Enabled** (provides 15–20% better compression than standard Gzip).
- **Early Hints (103):** **Enabled** (allows browser to preload CSS and fonts before the initial HTML response finishes).
- **Rocket Loader:** **Disabled** (disabled to prevent interference with Next.js hydration scripts).
