# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
# We don't run build here because Next.js build needs env vars 
# Usually done at runtime or with build-args

EXPOSE 3000

# For a working project, 'dev' is easier to get started with
# In real production, we'd use 'npm run build && npm start'
CMD ["npm", "run", "dev"]
