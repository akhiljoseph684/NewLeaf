# AWS Application Load Balancer (ALB) Routing Configuration
# Region: ap-south-1 (Mumbai)

This document specifies the ALB Target Groups and Listener Rules required to route traffic to the three New Leaf Interiors production services on ECS Fargate.

---

## 1. Target Groups

| Target Group Name | Protocol / Port | Target Type | Health Check Path | Success Codes | Unhealthy Threshold |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `tg-newleaf-client` | HTTP / 3000 | IP (awsvpc) | `/` | 200, 307, 308 | 2 |
| `tg-newleaf-admin` | HTTP / 3001 | IP (awsvpc) | `/login` | 200 | 2 |
| `tg-newleaf-server` | HTTP / 5000 | IP (awsvpc) | `/api/v1/health` | 200 | 2 |

---

## 2. HTTPS Listener (Port 443) Rules

Attach the ACM Multi-Domain SSL Certificate (`newleaf-interior.in`, `*.newleaf-interior.in`).

### Rule 1: API Routing
- **Priority:** 10
- **Condition:**
  - Host header: `api.newleaf-interior.in`
- **Action:**
  - Forward to `tg-newleaf-server`

### Rule 2: Admin Dashboard Routing
- **Priority:** 20
- **Condition:**
  - Host header: `admin.newleaf-interior.in`
- **Action:**
  - Forward to `tg-newleaf-admin`

### Rule 3: Public Website Routing
- **Priority:** 30
- **Condition:**
  - Host header: `newleaf-interior.in`, `www.newleaf-interior.in`
- **Action:**
  - Forward to `tg-newleaf-client`

### Default Action
- **Action:**
  - Return fixed 404 response (`{"error": "Host not recognized"}`)

---

## 3. HTTP Listener (Port 80) Rule
- **Default Action:**
  - Redirect all HTTP requests to HTTPS (Port 443) with status code `HTTP_301` (Permanent redirect).

---

## 4. AWS CLI Provisioning Commands

```bash
# 1. Create Target Groups
aws elbv2 create-target-group \
  --name tg-newleaf-server \
  --protocol HTTP \
  --port 5000 \
  --vpc-id vpc-xxxxxxx \
  --target-type ip \
  --health-check-path /api/v1/health \
  --health-check-interval-seconds 30 \
  --region ap-south-1

aws elbv2 create-target-group \
  --name tg-newleaf-client \
  --protocol HTTP \
  --port 3000 \
  --vpc-id vpc-xxxxxxx \
  --target-type ip \
  --health-check-path / \
  --health-check-interval-seconds 30 \
  --region ap-south-1

aws elbv2 create-target-group \
  --name tg-newleaf-admin \
  --protocol HTTP \
  --port 3001 \
  --vpc-id vpc-xxxxxxx \
  --target-type ip \
  --health-check-path /login \
  --health-check-interval-seconds 30 \
  --region ap-south-1
```
