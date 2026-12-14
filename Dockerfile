FROM node:20-bookworm

WORKDIR /app

# Install Java (required by allure-commandline) and clean apt cache
RUN apt-get update && apt-get install -y --no-install-recommends \
    default-jre-headless \
  && rm -rf /var/lib/apt/lists/*

# Copy dependency manifests and install packages
COPY package*.json ./
RUN npm install

# Install Playwright browsers and OS dependencies
RUN npx playwright install --with-deps

# Copy project source
COPY . .

# Ensure .env exists inside the container
RUN if [ ! -f .env ]; then cp .env.example .env; fi

ENV CI=true
ENV HEADLESS=true

CMD ["npm", "test"]
