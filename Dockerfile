FROM nginx:alpine

COPY ./MediTrack-Full-Frontend/ /usr/share/nginx/html/

COPY ./MediTrack-Full-Frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
