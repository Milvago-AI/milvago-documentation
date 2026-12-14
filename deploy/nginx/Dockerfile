FROM cgr.dev/chainguard/nginx@sha256:462eb4d9a3fd4953fefb31059a3d843b1f86f303130e6f31d32752e79bd635cd
COPY nginx.conf /etc/nginx/nginx.conf
COPY analytics-upstream.conf /etc/nginx/analytics-upstream.conf
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/usr/sbin/nginx"]
CMD ["-c", "/etc/nginx/nginx.conf", "-e", "/dev/stderr", "-g", "daemon off;"]
