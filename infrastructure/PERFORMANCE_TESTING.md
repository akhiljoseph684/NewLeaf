# Performance & Load Testing Runbook
## New Leaf Interiors — Production Optimization Benchmarks

This document provides the benchmark performance targets, load testing scripts, and Core Web Vitals (CWV) validation criteria for New Leaf Interiors.

---

## 1. Target Performance Benchmarks (SLOs)

| Metric | Target | Rationale |
| :--- | :--- | :--- |
| **Public Page TTFB** | `< 180 ms` (via Cloudflare edge) | Instant feeling for Kochi & Kerala visitors |
| **API P95 Latency** | `< 250 ms` (cached reads) | Fast rendering for projects, reels, and reviews |
| **API P99 Latency** | `< 500 ms` | Graceful response under peak traffic |
| **Enquiry Submission** | `< 600 ms` | Concurrent MongoDB write + background async notifications |
| **Error Rate (5xx)** | `0.00%` | Zero failure threshold during normal and peak traffic |
| **Largest Contentful Paint (LCP)** | `< 2.2 seconds` | Google Core Web Vitals "Good" threshold |
| **Interaction to Next Paint (INP)**| `< 150 ms` | Smooth interaction with comparison slider and reels |
| **Cumulative Layout Shift (CLS)** | `< 0.05` | Zero noticeable visual jank during asset loading |

---

## 2. Load Testing Execution Scripts

We use [k6](https://k6.io/) or [autocannon](https://github.com/mcollina/autocannon) for performance benchmarking.

### 2.1 Autocannon API Benchmark Script (`infrastructure/load-test-api.js`)

```javascript
import autocannon from 'autocannon';

const targetUrl = process.env.TARGET_URL || 'http://localhost:5000';

async function runBenchmark() {
  console.log(`Running API benchmark against ${targetUrl}...`);

  const result = await autocannon({
    url: `${targetUrl}/api/v1/projects`,
    connections: 50,       // 50 concurrent virtual users
    pipelining: 1,
    duration: 30,          // 30 seconds run
    requests: [
      { method: 'GET', path: '/api/v1/health' },
      { method: 'GET', path: '/api/v1/projects' },
      { method: 'GET', path: '/api/v1/reviews' },
      { method: 'GET', path: '/api/v1/reels' },
      { method: 'GET', path: '/api/v1/comparisons' }
    ]
  });

  console.log(autocannon.printResult(result));
}

runBenchmark();
```

To run the load test:
```bash
npx autocannon -c 50 -d 30 http://localhost:5000/api/v1/projects
```

### 2.2 k6 Stress Test Scenario (`infrastructure/k6-stress-test.js`)

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp up to 20 users
    { duration: '1m', target: 50 },   // Maintain 50 concurrent users
    { duration: '30s', target: 100 }, // Peak load test at 100 users
    { duration: '30s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<400'], // 95% of requests must complete below 400ms
    http_req_failed: ['rate<0.01'],   // Error rate must be under 1%
  },
};

const BASE_URL = __ENV.TARGET_URL || 'https://newleaf-interior.in';

export default function () {
  // Test 1: Homepage
  let res1 = http.get(`${BASE_URL}/`);
  check(res1, { 'homepage 200': (r) => r.status === 200 });

  // Test 2: Before & After Page
  let res2 = http.get(`${BASE_URL}/before-after`);
  check(res2, { 'before-after 200': (r) => r.status === 200 });

  // Test 3: API Projects List
  let res3 = http.get(`${BASE_URL}/api/v1/projects`);
  check(res3, { 'api projects 200': (r) => r.status === 200 });

  sleep(1);
}
```

---

## 3. Core Web Vitals Checklist & Implemented Optimizations

1. **LCP Optimization:**
   - Next.js `<Image />` component with `priority` attribute on the Hero section banner.
   - Images automatically delivered in AVIF / WebP format with `sizes="(max-width: 768px) 100vw, 1200px"`.
   - Preconnect headers for `https://res.cloudinary.com` configured in HTML head.
2. **CLS Optimization:**
   - Fixed aspect ratios (`aspect-video`, `aspect-[4/3]`, `aspect-[9/16]`) on all image and video containers.
   - Skeleton fallback cards matching the exact dimensions of loaded cards during initial SSR and hydration.
3. **INP Optimization:**
   - Passive touch listeners implemented on the interactive Before & After slider.
   - Throttled drag calculation via `requestAnimationFrame` to maintain 60 FPS slider animations.
   - Video elements in Reels marquee set to `preload="none"` or `preload="metadata"` with muted autoplay to minimize main-thread decoding contention.
