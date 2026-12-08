# Backup & Restore Documentation

This document describes how to back up and restore the store data for the e-commerce website.

## Overview

The application uses PostgreSQL as the primary data store. All store data (users, orders, products, categories, coupons, messages, reviews, audit logs, settings) is stored in the PostgreSQL database.

## Prerequisites

- PostgreSQL client tools installed (`pg_dump`, `pg_restore`, `psql`)
- Access to the database server
- Appropriate database credentials

## Backup Procedure

### Automated Backup (Recommended)

Run the backup script:

```bash
# Create a backup
npm run backup

# Or directly with the script
node scripts/backup.js
```

This will:
1. Connect to the database using `DATABASE_URL`
2. Create a custom-format dump using `pg_dump`
3. Save it to the `backups/` directory with timestamp
4. Compress the backup

### Manual Backup

```bash
# Using pg_dump directly
pg_dump --format=custom --no-owner --no-privileges \
  --file=backups/backup_$(date +%Y%m%d_%H%M%S).dump \
  "$DATABASE_URL"
```

### What Gets Backed Up

All tables in the public schema:
- `users` - User accounts and authentication data
- `orders` - Customer orders and their details
- `order_items` - Individual line items in orders
- `order_messages` - Conversation between customers and sellers
- `delivered_files` - Files uploaded for order delivery
- `products` - Product catalog
- `categories` - Product categories
- `coupons` - Discount codes
- `reviews` - Customer reviews
- `wishlist_items` - User wishlists
- `audit_logs` - Audit trail
- `store_settings` - Store configuration
- And all related tables (sessions, tokens, rate limits, etc.)

### Backup Retention

Keep at least:
- Daily backups for 7 days
- Weekly backups for 4 weeks
- Monthly backups for 6 months

## Restore Procedure

### Automated Restore (Staging Environment)

```bash
# Restore to staging database
npm run restore -- --file backups/backup_20240115_120000.dump --target staging
```

### Manual Restore

```bash
# 1. Create a fresh database (if needed)
createdb -U postgres digital_services_restore

# 2. Restore from backup
pg_restore --clean --if-exists --no-owner --no-privileges \
  --dbname=digital_services_restore \
  backups/backup_20240115_120000.dump
```

### Production Restore (Emergency Only)

**WARNING**: This will overwrite production data!

```bash
# 1. Put application in maintenance mode
# 2. Backup current production data first
pg_dump --format=custom --file=backups/pre_restore_$(date +%Y%m%d_%H%M%S).dump "$DATABASE_URL"

# 3. Restore
pg_restore --clean --if-exists --no-owner --no-privileges \
  --dbname=digital_services \
  backups/backup_20240115_120000.dump

# 4. Run Prisma migrations if needed
npx prisma migrate deploy

# 5. Restart application
```

## Staging Recovery Check

After restoring to staging:

1. **Verify data integrity**
   ```bash
   # Check table counts
   psql "$STAGING_DATABASE_URL" -c "
     SELECT schemaname, relname, n_live_tup 
     FROM pg_stat_user_tables 
     ORDER BY schemaname, relname;"
   ```

2. **Test critical flows**
   - Log in as admin/seller/client
   - Create a test order
   - Confirm order
   - Deliver order
   - Mark as paid
   - Check audit logs

3. **Verify file storage**
   - Check Cloudinary for delivered files
   - Ensure file URLs are accessible

4. **Run automated tests**
   ```bash
   npm run test:e2e
   ```

## Backup Storage

### Local Storage
Backups are stored in the `backups/` directory (gitignored).

### Remote Storage (Recommended for Production)

Configure cloud storage for off-site backups:

```bash
# AWS S3
aws s3 cp backups/ s3://your-bucket/backups/ --recursive

# Google Cloud Storage
gsutil -m cp -r backups/ gs://your-bucket/backups/

# Azure Blob Storage
az storage blob upload-batch -d backups -s backups/
```

## Environment Variables

Required for backup/restore scripts:
- `DATABASE_URL` - Primary database connection string
- `STAGING_DATABASE_URL` - Staging database connection string (for recovery tests)
- `BACKUP_DIR` - Directory to store backups (default: `./backups`)
- `BACKUP_RETENTION_DAYS` - Days to keep local backups (default: 30)

## Verification Checklist

After any restore operation, verify:

- [ ] All tables restored with correct row counts
- [ ] Foreign key constraints valid
- [ ] Indexes present
- [ ] Sequences reset correctly
- [ ] Application starts without errors
- [ ] Critical user flows work (login, order, payment, delivery)
- [ ] Audit logs accessible
- [ ] File references in database match Cloudinary storage
- [ ] Staging recovery test passes

## Troubleshooting

### pg_dump not found
```
Error: pg_dump command not found
```
Install PostgreSQL client tools:
- Ubuntu/Debian: `apt-get install postgresql-client`
- macOS: `brew install postgresql`
- Windows: Download from postgresql.org

### Permission denied
```
Error: permission denied for table users
```
Ensure database user has SELECT privileges on all tables.

### Connection refused
```
Error: could not connect to server
```
Check DATABASE_URL and network connectivity.

### Out of disk space
```
Error: could not write to file
```
Free up disk space or change BACKUP_DIR to a larger volume.
