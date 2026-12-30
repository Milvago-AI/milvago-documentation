FROM cgr.dev/chainguard/nginx@sha256:97b5c79c72a8c954fae7fd2b02579cd6717d6a0e26550a7fa623cc0127c87d39
COPY nginx.conf /etc/nginx/nginx.conf
COPY analytics-upstream.conf /etc/nginx/analytics-upstream.conf
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/usr/sbin/nginx"]
CMD ["-c", "/etc/nginx/nginx.conf", "-e", "/dev/stderr", "-g", "daemon off;"]
