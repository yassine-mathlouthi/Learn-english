FROM nginx:stable-alpine
LABEL org.opencontainers.image.source="https://github.com/yassine-mathlouthi/Learn-english" \
      org.opencontainers.image.description="Type Racing — a pixel-art typing game for English practice"
COPY dist/ /usr/share/nginx/html/
