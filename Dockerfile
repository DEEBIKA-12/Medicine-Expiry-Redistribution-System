FROM nginx:alpine

COPY ./MediTrack-Full-Frontend/ /usr/share/nginx/html/

EXPOSE 80
