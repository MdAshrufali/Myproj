import React, { useMemo, useState } from "react";
import { Search, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "../../shared/ui";

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  rows: T[];
  columns: ColumnDef<T>[];
  searchPlaceholder?: string;
  searchText: (row: T) => string;
  filterLabel?: string;
  filterOptions?: string[];
  filterValue?: (row: T) => string;
  pageSize?: number;
  headerActions?: React.ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  searchPlaceholder = "Search...",
  searchText,
  filterLabel = "Status",
  filterOptions,
  filterValue,
  pageSize = 5,
  headerActions,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !q || searchText(row).toLowerCase().includes(q);
      const matchesFilter =
        selectedFilter === "All" ||
        !filterValue ||
        filterValue(row) === selectedFilter;
      return matchesSearch && matchesFilter;
    });
  }, [rows, query, selectedFilter, searchText, filterValue]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return filtered;
    const extractor = col.sortValue;
    return [...filtered].sort((a, b) => {
      const va = extractor(a);
      const vb = extractor(b);
      if (typeof va === "number" && typeof vb === "number") {
        return sortDir === "asc" ? va - vb : vb - va;
      }
      return sortDir === "asc"
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  return (
    <Card padding="none" className="overflow-hidden">
      {/* Toolbar: Search, Filter, Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="min-h-[40px] w-full rounded-[12px] border border-line bg-surface-subtle pl-9 pr-3 text-xs font-medium text-ink placeholder:text-muted focus:border-primary focus:outline-none"
            />
          </div>

          {filterOptions && filterOptions.length > 0 && (
            <select
              aria-label={`Filter by ${filterLabel}`}
              value={selectedFilter}
              onChange={(e) => {
                setSelectedFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[40px] rounded-[12px] border border-line bg-surface-subtle px-3 text-xs font-semibold text-ink focus:border-primary focus:outline-none"
            >
              <option value="All">All {filterLabel}</option>
              {filterOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
        </div>

        {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-surface-subtle text-[11px] font-bold uppercase tracking-wider text-muted">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 whitespace-nowrap">
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-primary"
                    >
                      <span>{col.header}</span>
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {paged.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-xs font-semibold text-muted"
                >
                  No matching records found.
                </td>
              </tr>
            ) : (
              paged.map((row, idx) => (
                <tr
                  key={idx}
                  className="transition-colors hover:bg-surface-subtle/70"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-ink whitespace-nowrap">
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted">
        <span>
          Showing {paged.length} of {sorted.length} records
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Previous page"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-line bg-surface text-ink hover:bg-primary-soft disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-bold text-ink">
            Page {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Next page"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-line bg-surface text-ink hover:bg-primary-soft disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Card>
  );
}
