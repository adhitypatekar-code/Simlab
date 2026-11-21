"""
DNS fallback helper for environments where local router/OS DNS returns RCODE_REFUSED for cloud CNAMEs.
Seamlessly falls back to public DNS (8.8.8.8, 1.1.1.1) for host resolution.
"""
import socket

_orig_getaddrinfo = socket.getaddrinfo

try:
    import dns.resolver
    _dns_res = dns.resolver.Resolver()
    _dns_res.nameservers = ['8.8.8.8', '1.1.1.1']
    _has_dns = True
except ImportError:
    _has_dns = False

def setup_dns_fallback():
    if not _has_dns:
        return

    def custom_getaddrinfo(host, port, *args, **kwargs):
        try:
            return _orig_getaddrinfo(host, port, *args, **kwargs)
        except socket.gaierror:
            try:
                # If host is an IP string, don't resolve
                answers = _dns_res.resolve(host, 'A')
                ip = str(answers[0])
                return _orig_getaddrinfo(ip, port, *args, **kwargs)
            except Exception:
                raise

    socket.getaddrinfo = custom_getaddrinfo

setup_dns_fallback()
