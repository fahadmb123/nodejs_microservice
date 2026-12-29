FROM node

WORKDIR /app/products

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

EXPOSE 8002

CMD ["npm", "start"]
