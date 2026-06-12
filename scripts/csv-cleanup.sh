#!/usr/bin/env bash
set -euo pipefail

# ── 1. Parse Arguments ─────────────────────────────────────────────────────────
IN_PLACE=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --in-place)
      IN_PLACE=true
      shift
      ;;
    -*)
      echo "Error: unknown flag: $1"
      exit 1
      ;;
    *)
      break
      ;;
  esac
done

CSV_FILE="${1:?Error: pass the path to a CSV file as the first argument.}"

# ── 2. Validate Input ──────────────────────────────────────────────────────────
[[ -f "${CSV_FILE}" ]] || { echo "Error: file not found: ${CSV_FILE}"; exit 1; }

# ── 3. Transformation Pipeline ────────────────────────────────────────────────
# (a) Strip UTF-8 BOM from the first line only (EF BB BF bytes).
# (b) Strip trailing empty/whitespace-only comma-separated fields from every row.
#     A row that becomes fully empty (e.g. ",,,,") is emitted as a blank line —
#     this triggers CsvParser's isBlank() terminator correctly.
#     Split on bare "," to match CsvParser's own line.split(",") behaviour.
run_pipeline() {
  sed '1s/^\xEF\xBB\xBF//' "${CSV_FILE}" \
    | awk -F',' '
      {
        # Find the rightmost non-empty/non-whitespace field
        effective_nf = NF
        while (effective_nf > 0 && $effective_nf ~ /^[[:space:]]*$/) {
          effective_nf--
        }
        if (effective_nf == 0) {
          # All fields were empty — emit a blank line
          print ""
        } else {
          # Reconstruct the row with only effective_nf fields
          out = $1
          for (j = 2; j <= effective_nf; j++) {
            out = out "," $j
          }
          print out
        }
      }
    ' OFS=','
}

# ── 4. Output Routing ──────────────────────────────────────────────────────────
if [[ "${IN_PLACE}" == "true" ]]; then
  TEMP_FILE=$(mktemp)
  trap 'rm -f "${TEMP_FILE}"' EXIT
  run_pipeline > "${TEMP_FILE}"
  mv "${TEMP_FILE}" "${CSV_FILE}"
else
  OUTPUT_FILE="${CSV_FILE%.csv}_clean.csv"
  if [[ -f "${OUTPUT_FILE}" ]]; then
    echo "Error: output file already exists: ${OUTPUT_FILE}"
    echo "Remove it or pass --in-place to overwrite the source instead."
    exit 1
  fi
  run_pipeline > "${OUTPUT_FILE}"
fi

# ── 5. Success Echo ────────────────────────────────────────────────────────────
echo ""
if [[ "${IN_PLACE}" == "true" ]]; then
  echo "Cleaned in place: ${CSV_FILE}"
else
  echo "Cleaned: ${OUTPUT_FILE}"
fi
