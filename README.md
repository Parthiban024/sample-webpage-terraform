# Simple Quote Request Application

A simple web application for business quote requests using HTML, Node.js, and Firebase Firestore.

## 🏗️ Architecture

- **Frontend**: Simple HTML with vanilla JavaScript
- **Backend**: Node.js with Express
- **Database**: Firebase Firestore
- **Deployment**: Google Cloud Platform VM with Terraform

## 📁 Project Structure

```
sample-webpage-terraform/
├── index.html              # Frontend HTML file
├── backend/
│   ├── package.json       # Backend dependencies
│   └── server.js          # Node.js server with Firebase
└── terraform/
    ├── main.tf            # GCP infrastructure
    ├── startup-script.sh  # VM setup script
    └── terraform.tfvars.example
```

## 🚀 Quick Start

### 1. Run Locally

**Start Backend:**
```bash
cd backend
npm install
npm start
```

**Open Frontend:**
- Open `index.html` in your browser
- Or serve it locally: `python -m http.server 8000` (Python 3)

### 2. Deploy to GCP

**Prerequisites:**
- GCP Project with billing enabled
- Terraform installed
- `gcloud` CLI configured

**Deploy:**
```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your project ID

terraform init
terraform plan
terraform apply
```

**Upload Files:**
After deployment, upload your files to the VM:
```bash
# Get VM IP from terraform output
VM_IP=$(terraform output -raw public_ip)

# Copy files to VM
scp ../index.html username@$VM_IP:/var/www/quote-app/
scp ../backend/server.js username@$VM_IP:/var/www/quote-app/backend/

# Restart the backend service
ssh username@$VM_IP "sudo pm2 restart quote-backend"
```

## 🎯 Features

### User Features
- Submit quote requests with personal and business information
- View all submitted quotes

### Admin Features
- Toggle admin view
- Filter quotes by status
- Update quote status (pending → reviewed → quoted → accepted/rejected)
- Delete quotes

## 🗃️ Database Schema

**Firestore Collection: `quote_requests`**
```javascript
{
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "+1234567890",
  company: "Acme Corp",
  businessType: "Technology",
  message: "Need a website",
  status: "pending",
  created_at: 1692441600,
  updated_at: 1692441600
}
```

## 🌐 API Endpoints

- `GET /api/quotes` - Get all quotes
- `GET /api/quotes/status/:status` - Get quotes by status
- `POST /api/quotes` - Create new quote
- `PATCH /api/quotes/:id/status` - Update quote status
- `DELETE /api/quotes/:id` - Delete quote

## 🔧 Configuration

The Firebase credentials are embedded in the server code. For production, consider:
- Using environment variables
- Google Cloud service account files
- Secret management services

## 📱 Usage

1. **Submit Quote**: Fill out the form and submit
2. **View Quotes**: Scroll down to see all requests
3. **Admin Mode**: Toggle admin view for management features
4. **Manage Status**: Update quote status as they progress
5. **Filter**: Use status filter to find specific quotes

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: Google Cloud Firestore
- **Infrastructure**: Google Compute Engine
- **Deployment**: Terraform, Nginx, PM2

## 🔄 Status Workflow

```
pending → reviewed → quoted → accepted/rejected
```

- **pending**: New quote request
- **reviewed**: Admin has reviewed the request
- **quoted**: Quote has been provided to customer
- **accepted**: Customer accepted the quote
- **rejected**: Customer rejected the quote

This is a simple, production-ready application that can be easily deployed and scaled!
