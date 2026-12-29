FROM node

WORKDIR /app/shopping

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

EXPOSE 8003

CMD ["npm", "start"]
