# Kitchenware Lab — Cloud Commerce Experience

A redesigned, self-contained demo storefront featuring nine product illustrations, responsive search, category filtering, a local cart and a cloud architecture case-study drawer. No payments, real product inventory, or AWS credentials are involved.

## Original course project vs this redesign

**Original project, according to the owner's CV:** nine-product kitchenware catalogue served on EC2, product images hosted in S3, S3 bucket versioning, lab security groups and CloudWatch high-CPU/idle monitoring alarms.

**This new build:** independent static frontend and nine replacement SVG illustrations. It is not deployed to AWS and makes no claims to be the original application or assets. The architecture documentation is educational, not a live AWS integration.

## Run
Open `index.html` in a browser. Products, cart and overlays work entirely client-side.

## How to deploy on AWS (optional, not performed)
1. Create an S3 bucket for public static-site assets. Avoid disabling block-public-access unless required and understood; prefer CloudFront with origin access control for production.
2. Upload the static site and SVG illustrations with the AWS CLI. Use a dedicated deployment identity with minimum permissions.
3. Serve through CloudFront + HTTPS and configure cache-control and content-type correctly.
4. Enable versioning on the assets bucket and monitor cost. For the EC2-based original lab, document EC2 security groups and CloudWatch alarms separately.
5. Do not publish API keys or secrets in client-side files.

## Further improvements
Real checkout requires backend inventory, authentication, transactional correctness, web security, payments and privacy reviews.
