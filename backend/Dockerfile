FROM node:22-alpine
WORKDIR /app

# Create uploads folder for Multer
RUN mkdir -p /app/uploads

# Install pnpm globally
RUN npm install -g pnpm

# Copy package files first for caching
COPY package.json pnpm-lock.yaml* ./

# Install dependencies with pnpm
RUN pnpm install --frozen-lockfile

# Copy built files
COPY dist ./dist

EXPOSE 8080

CMD ["pnpm", "run", "start:all"]
