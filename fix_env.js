const fs=require('fs');
const content=`DATABASE_URL="postgresql://postgres:password@localhost:5432/digital_services?schema=public"
APP_URL="http://localhost:3000"
SESSION_SECRET="replace-with-at-least-32-random-characters"
GMAIL_USER="noreplyrikostore@gmail.com"
GMAIL_APP_PASSWORD="your-gmail-app-password"
EMAIL_FROM="Riko Store <noreplyrikostore@gmail.com>"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
SUPERADMIN_EMAIL="owner@example.com"
SUPERADMIN_PASSWORD="replace-with-a-long-random-password"
SUPERADMIN_NAME="Store Owner"
ADMIN_EMAIL="admin@example.com"

# Test client user (for manual end-to-end testing)
# TEST_CLIENT_EMAIL="test-client@example.com"
# TEST_CLIENT_PASSWORD="TestClient123!"
# TEST_CLIENT_NAME="Test Client"
`;
fs.writeFileSync('.env.example', content);
console.log('Done');
