#!/usr/bin/env bash
# Quick smoke test for ShopSync API endpoints
set -euo pipefail

BASE="${API_BASE:-http://localhost:5000/api}"
EMAIL="${ADMIN_EMAIL:-}"
PASSWORD="${ADMIN_PASSWORD:-}"

pass=0
fail=0

check() {
  local name="$1"
  local code="$2"
  local expect="$3"
  if [ "$code" = "$expect" ]; then
    echo "  OK   $name ($code)"
    pass=$((pass + 1))
  else
    echo "  FAIL $name (got $code, want $expect)"
    fail=$((fail + 1))
  fi
}

echo "=== ShopSync API smoke test ==="
echo "Base: $BASE"

code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/health" 2>/dev/null || echo "000")
check "GET /health" "$code" "200"

code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/categories")
check "GET /categories" "$code" "200"

code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/products")
check "GET /products" "$code" "200"

code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/products/featured")
check "GET /products/featured" "$code" "200"

code=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"not@valid","password":"short"}')
check "POST /auth/login (invalid)" "$code" "422"

code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/admin/stats")
check "GET /admin/stats (no auth)" "$code" "401"

code=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/webhook" \
  -H "Content-Type: application/json" \
  -d '{}')
check "POST /webhook (no secret)" "$code" "403"

if [ -n "$EMAIL" ] && [ -n "$PASSWORD" ]; then
  resp=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
  body=$(echo "$resp" | head -n -1)
  code=$(echo "$resp" | tail -n 1)
  check "POST /auth/login" "$code" "200"
  if [ "$code" = "200" ]; then
    token=$(echo "$body" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{try{console.log(JSON.parse(d).data.token)}catch{}})")
    if [ -n "$token" ]; then
      for path in stats logs sync-status duplicates; do
        c=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $token" "$BASE/admin/$path")
        check "GET /admin/$path" "$c" "200"
      done
    fi
  fi
else
  echo "  SKIP admin auth tests (set ADMIN_EMAIL + ADMIN_PASSWORD)"
fi

echo ""
echo "Passed: $pass | Failed: $fail"
[ "$fail" -eq 0 ]
