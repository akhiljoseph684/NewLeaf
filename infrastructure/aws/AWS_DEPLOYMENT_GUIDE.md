# AWS Production Infrastructure & Deployment Guide
## New Leaf Interiors — Production Stack

This guide provides the complete, authoritative reference for provisioning and deploying the New Leaf Interiors stack to AWS in the **ap-south-1 (Mumbai)** region.

---

## 1. Architectural Architecture Overview

```
                      Internet
                         │
                 Cloudflare (Proxy & CDN)
                         │ (Strict SSL / Port 443)
                         ▼
        AWS Application Load Balancer (ALB)
        (Public Subnets across ap-south-1a & 1b)
          │             │              │
          │ Host:       │ Host:        │ Host:
          │ api.*       │ admin.*      │ newleaf-interior.in
          ▼             ▼              ▼
     tg-server     tg-admin       tg-client
    (Port 5000)   (Port 3001)    (Port 3000)
          │             │              │
          └─────────────┼──────────────┘
                        ▼
             AWS ECS Fargate Cluster
             (Private Subnets, no direct public IP)
                        │
                        ├─► MongoDB Atlas (via TLS & IP Whitelist)
                        ├─► Cloudinary (Media CDN)
                        ├─► AWS Secrets Manager (Environment Secrets)
                        └─► AWS CloudWatch (/ecs/newleaf-interiors-prod)
```

---

## 2. Prerequisites & AWS Resources

1. **AWS CLI v2** configured with permissions for ECS, ECR, ALB, IAM, Secrets Manager, and CloudWatch.
2. **Docker** installed and running on CI/CD or deployment workstation.
3. **Domain & SSL**:
   - ACM Certificate requested in `ap-south-1` covering `newleaf-interior.in`, `*.newleaf-interior.in`.
   - Cloudflare DNS delegating or proxying CNAME to ALB DNS name.

---

## 3. Step 1: ECR Repositories

Create three private Amazon ECR repositories:

```bash
aws ecr create-repository --repository-name newleaf-server --region ap-south-1
aws ecr create-repository --repository-name newleaf-client --region ap-south-1
aws ecr create-repository --repository-name newleaf-admin --region ap-south-1
```

Authenticate your local Docker client to ECR:

```bash
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com
```

---

## 4. Step 2: Build and Push Docker Images

Execute from repository root:

```bash
export AWS_ACCOUNT_ID="YOUR_AWS_ACCOUNT_ID"
export REGION="ap-south-1"
export REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"

# 1. Build and push backend server
docker build -t newleaf-server -f infrastructure/Dockerfile.server ./server
docker tag newleaf-server:latest ${REGISTRY}/newleaf-server:latest
docker push ${REGISTRY}/newleaf-server:latest

# 2. Build and push client (Public website)
docker build -t newleaf-client -f infrastructure/Dockerfile.client ./client
docker tag newleaf-client:latest ${REGISTRY}/newleaf-client:latest
docker push ${REGISTRY}/newleaf-client:latest

# 3. Build and push admin dashboard
docker build -t newleaf-admin -f infrastructure/Dockerfile.admin ./admin
docker tag newleaf-admin:latest ${REGISTRY}/newleaf-admin:latest
docker push ${REGISTRY}/newleaf-admin:latest
```

---

## 5. Step 3: Secrets Manager Configuration

Store all sensitive environment variables in AWS Secrets Manager under secret ID `newleaf/prod-secrets`:

```bash
aws secretsmanager create-secret \
  --name "newleaf/prod-secrets" \
  --description "Production credentials for New Leaf Interiors" \
  --secret-string '{
    "MONGODB_URI": "mongodb+srv://<username>:<password>@cluster0.mongodb.net/newleaf_interiors?retryWrites=true&w=majority",
    "SESSION_SECRET": "replace_with_a_64_character_random_hex_string",
    "CLOUDINARY_CLOUD_NAME": "YOUR_CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY": "YOUR_CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET": "YOUR_CLOUDINARY_API_SECRET",
    "FIREBASE_PROJECT_ID": "YOUR_FIREBASE_PROJECT_ID",
    "FIREBASE_CLIENT_EMAIL": "firebase-adminsdk@YOUR_PROJECT.iam.gserviceaccount.com",
    "FIREBASE_PRIVATE_KEY": "-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----",
    "WHATSAPP_PHONE_NUMBER_ID": "YOUR_PHONE_NUMBER_ID",
    "WHATSAPP_ACCESS_TOKEN": "YOUR_PERMANENT_META_SYSTEM_USER_ACCESS_TOKEN",
    "GOOGLE_PLACES_API_KEY": "YOUR_GOOGLE_MAPS_API_KEY",
    "GOOGLE_PLACES_PLACE_ID": "ChIJb_xU45BvCDsR...",
    "NEXT_PUBLIC_GA_ID": "G-XXXXXXXXXX"
  }' \
  --region ap-south-1
```

---

## 6. Step 4: IAM Execution Role Permissions

Ensure the `ecsTaskExecutionRole` has permission to read the secret:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue"
      ],
      "Resource": "arn:aws:secretsmanager:ap-south-1:*:secret:newleaf/prod-secrets*"
    }
  ]
}
```

---

## 7. Step 5: Register ECS Task Definition & Deploy Service

1. Create CloudWatch Log Group:
```bash
aws logs create-log-group --log-group-name /ecs/newleaf-interiors-prod --region ap-south-1
```

2. Register the task definition:
```bash
# Replace YOUR_AWS_ACCOUNT_ID with your actual 12-digit AWS ID in infrastructure/aws/ecs-task-definition.json
aws ecs register-task-definition \
  --cli-input-json file://infrastructure/aws/ecs-task-definition.json \
  --region ap-south-1
```

3. Create the ECS Fargate Cluster & Service:
```bash
aws ecs create-cluster --cluster-name newleaf-cluster-prod --region ap-south-1

aws ecs create-service \
  --cluster newleaf-cluster-prod \
  --service-name newleaf-ecs-service \
  --task-definition newleaf-interiors-prod \
  --desired-count 2 \
  --launch-type FARGATE \
  --platform-version LATEST \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-private-1,subnet-private-2],securityGroups=[sg-ecs-tasks],assignPublicIp=DISABLED}" \
  --load-balancers \
      targetGroupArn=arn:aws:elasticloadbalancing:ap-south-1:ACCOUNT_ID:targetgroup/tg-newleaf-server/xxx,containerName=newleaf-server,containerPort=5000 \
      targetGroupArn=arn:aws:elasticloadbalancing:ap-south-1:ACCOUNT_ID:targetgroup/tg-newleaf-client/xxx,containerName=newleaf-client,containerPort=3000 \
      targetGroupArn=arn:aws:elasticloadbalancing:ap-south-1:ACCOUNT_ID:targetgroup/tg-newleaf-admin/xxx,containerName=newleaf-admin,containerPort=3001 \
  --region ap-south-1
```

---

## 8. Step 6: Zero-Downtime Rolling Deployments

When new code is pushed:

```bash
# Trigger rolling update with 100% minimum healthy percent and 200% maximum percent
aws ecs update-service \
  --cluster newleaf-cluster-prod \
  --service newleaf-ecs-service \
  --force-new-deployment \
  --region ap-south-1
```
