# Packs the website and the server into one container for hosting.

# Step 1: build the website.
FROM node:24-alpine AS website
WORKDIR /app/Frontend
# Only the package files first. If they didn't change, Docker skips the install.
COPY Frontend/package.json Frontend/package-lock.json ./
RUN npm ci
COPY Frontend/ ./
RUN npm run build

# Step 2: the server, with only the finished website from step 1.
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app/Backend
COPY Backend/package.json Backend/package-lock.json ./
RUN npm ci --omit=dev
COPY Backend/ ./
COPY --from=website /app/Frontend/dist /app/Frontend/dist

# Not the admin user, so a break-in can do less.
USER node
CMD ["node", "index.js"]
