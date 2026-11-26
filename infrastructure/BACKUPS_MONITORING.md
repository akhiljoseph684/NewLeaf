# Production Backups, Health Checks & Monitoring Plan
## New Leaf Interiors — Production Operational Runbook

This document details the database backup procedures, system monitoring metrics, alarm thresholds, and incident recovery operations.

---

## 1. Database Backup Strategy (MongoDB Atlas)

The primary database is hosted on **MongoDB Atlas** with enterprise-grade replication and snapshotting:

### 1.1 Automated Continuous Cloud Backups (Atlas Native)
- **Continuous Backup (Point-in-Time Recovery - PITR):**
  - Continuous streaming of MongoDB oplog enables recovery to any specific second within the last 7 days.
  - Critical in case of accidental data corruption or malicious admin actions.
- **Snapshot Retention Schedule:**
  - **Hourly Snapshots:** Retained for 24 hours.
  - **Daily Snapshots:** Retained for 7 days.
  - **Weekly Snapshots:** Retained for 4 weeks.
  - **Monthly Snapshots:** Retained for 12 months.

### 1.2 Offsite Secondary Backup Script to AWS S3
For disaster recovery independent of MongoDB Atlas, an automated weekly backup cron runs a compressed mongodump to an encrypted S3 bucket:

```bash
#!/usr/bin/env bash
# scripts/backup-mongodb.sh
set -euo pipefail

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/tmp/mongo-backup-${TIMESTAMP}"
S3_BUCKET="s3://newleaf-mongodb-backups-ap-south-1"

echo "Starting MongoDB backup for New Leaf Interiors at ${TIMESTAMP}..."

mongodump --uri="${MONGODB_URI}" --archive="${BACKUP_DIR}/newleaf_${TIMESTAMP}.archive.gz" --gzip

aws s3 cp "${BACKUP_DIR}/newleaf_${TIMESTAMP}.archive.gz" "${S3_BUCKET}/newleaf_${TIMESTAMP}.archive.gz" --sse AES256

rm -rf "${BACKUP_DIR}"

echo "Backup completed successfully and uploaded to ${S3_BUCKET}."
```

---

## 2. Health Check System

The backend exposes an unauthenticated, zero-downtime health probe endpoint:

- **Endpoint:** `GET /api/v1/health`
- **Expected Status:** `200 OK`
- **Response Format:**
  ```json
  {
    "status": "healthy",
    "timestamp": "2026-11-19T06:00:00.000Z",
    "service": "New Leaf Interiors API",
    "version": "1.0.0",
    "environment": "production"
  }
  ```

### Health Check Probes Configured:
1. **AWS Application Load Balancer:** Probes `/api/v1/health` every 30 seconds with 5-second timeout and 2-failure unhealthy threshold.
2. **Docker Container Healthcheck:** Periodic `wget` execution to verify process responsiveness.
3. **Uptime Monitoring (UptimeRobot / BetterStack):** Probes `https://api.newleaf-interior.in/api/v1/health` every 60 seconds from global locations.

---

## 3. AWS CloudWatch Metrics & Alerting Thresholds

Configure the following alarms in AWS CloudWatch with SNS notifications to Manu Augustine's technical escalation channel:

| Alarm Name | Metric / Source | Threshold | Evaluation Period | Action |
| :--- | :--- | :--- | :--- | :--- |
| `NewLeaf-ALB-5XX-High` | `HTTPCode_Target_5XX_Count` | `> 5 errors` | 5 minutes | Pager / High Severity Alert |
| `NewLeaf-Target-Latency-High` | `TargetResponseTime` | `> 1.2 seconds` | 3 consecutive periods of 1 min | Warning Notification |
| `NewLeaf-Unhealthy-Hosts` | `UnHealthyHostCount` | `>= 1 host` | 1 minute | Critical Alert (Auto-replace) |
| `NewLeaf-ECS-CPU-Spike` | `CPUUtilization` | `> 85%` | 5 minutes | Auto-scale + Warning Alert |
| `NewLeaf-ECS-Memory-Spike` | `MemoryUtilization` | `> 85%` | 5 minutes | Memory Leak Alert |

---

## 4. Disaster Recovery & Incident Response Checklist

In the event of an outage:

1. **Verify Cloudflare Status:** Check whether Cloudflare is presenting 521 (Origin Down) or 522 (Connection Timed Out).
2. **Inspect ALB Target Health:**
   ```bash
   aws elbv2 describe-target-health --target-group-arn <TARGET_GROUP_ARN> --region ap-south-1
   ```
3. **Inspect CloudWatch Logs:**
   ```bash
   aws logs tail /ecs/newleaf-interiors-prod --follow --region ap-south-1
   ```
4. **Restart Stalled Tasks:**
   ```bash
   aws ecs update-service --cluster newleaf-cluster-prod --service newleaf-ecs-service --force-new-deployment --region ap-south-1
   ```
5. **Restore MongoDB to Point in Time:**
   - Go to MongoDB Atlas Console -> Clusters -> Cluster0 -> Backup -> Point in Time Restore.
   - Select the target timestamp prior to the incident -> Confirm restore into target cluster.
