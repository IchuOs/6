#!/bin/sh
# For testing: ask the pretend laptop something as root. Only works when it was started with DEBUG=1.
(printf '%s\n' "stty -echo; PS1="; sleep 0.4; printf '%s\n' "echo __go__; { $1 ; } 2>&1; echo __done__"; sleep "${2:-8}") | timeout "${2:-8}" socat - UNIX-CONNECT:/tmp/shell 2>/dev/null | tr -d '\r' | sed -n '/__go__$/,/^__done__/p' | grep -v '^__\|__go__$'
