#!/bin/bash

# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx
sudo apt-get install -y nginx

# Create application directory
sudo mkdir -p /var/www/quote-app
cd /var/www/quote-app

# Clone or create application files (you would typically clone from git)
# For now, we'll create the files directly

# Create backend directory and files
sudo mkdir -p backend
sudo tee backend/package.json > /dev/null <<EOF
{
  "name": "quote-request-backend",
  "version": "1.0.0",
  "description": "Simple backend for quote requests with Firebase",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "@google-cloud/firestore": "^7.4.0"
  }
}
EOF

# Note: In a real deployment, you would copy your server.js file here
# For this example, you'll need to upload your files manually or use git

# Install backend dependencies
cd backend
sudo npm install
cd ..

# Set up PM2 to run the backend
sudo pm2 start backend/server.js --name "quote-backend"
sudo pm2 startup
sudo pm2 save

# Configure Nginx to serve the HTML file and proxy API requests
sudo tee /etc/nginx/sites-available/quote-app > /dev/null <<EOF
server {
    listen 80;
    server_name _;

    # Serve static HTML file
    location / {
        root /var/www/quote-app;
        index index.html;
        try_files \$uri \$uri/ =404;
    }

    # Proxy API requests to Node.js backend
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

# Enable the site
sudo ln -sf /etc/nginx/sites-available/quote-app /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test and restart Nginx
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx

# Set proper permissions
sudo chown -R www-data:www-data /var/www/quote-app
sudo chmod -R 755 /var/www/quote-app

echo "Setup complete! Upload your application files to /var/www/quote-app/"
echo "Backend should be running on port 3001"
echo "Frontend accessible via Nginx on port 80"
