FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY pk/ /usr/share/nginx/html/pk/
COPY mobile/ /usr/share/nginx/html/mobile/
EXPOSE 80