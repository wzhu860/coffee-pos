#!/usr/bin/env bash

set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ -f "$script_dir/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$script_dir/.env.local"
  set +a
else
  echo "Missing $script_dir/.env.local"
  exit 1
fi

java17_home="$(/usr/libexec/java_home -v 17 2>/dev/null || true)"
if [[ -n "$java17_home" ]]; then
  JAVA_HOME="$java17_home"
fi

if [[ -z "${JAVA_HOME:-}" ]]; then
  echo "Java 17 not found. Install JDK 17 or set JAVA_HOME first."
  exit 1
fi

export JAVA_HOME
export PATH="$JAVA_HOME/bin:$PATH"

cd "$script_dir"
mkdir -p "$script_dir/.m2repo"
find "$script_dir/target/classes" -name '* 2.class' -delete 2>/dev/null || true
exec mvn -Dmaven.repo.local="$script_dir/.m2repo" spring-boot:run
