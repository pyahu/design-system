"use client";
import {
  constructFilterFn,
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type TableOptions,
  type ReactTable,
} from "@tanstack/react-table";
import { Table } from "@pyahu/react/server";

const features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    includesString: constructFilterFn({
      ...filterFn_includesString,
      resolveFilterValue: (value) => String(value).trim().toLowerCase(),
    }),
  },
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});
type Features = typeof features;
export type DataColumn<T extends RowData> = ColumnDef<Features, T>;

export function useDataTable<T extends RowData>(
  options: Omit<TableOptions<Features, T>, "features">,
) {
  return useTable<Features, T>({
    features,
    enableMultiSort: false,
    enableSortingRemoval: false,
    ...options,
  });
}

export function DataTable<T extends RowData>({
  table,
  caption,
  rowHeader,
}: {
  table: ReactTable<Features, T>;
  caption: string;
  rowHeader?: string;
}) {
  return (
    <Table caption={caption}>
      <thead>
        {table.getHeaderGroups().map((group) => (
          <tr key={group.id}>
            {group.headers.map((header) => {
              const column = header.column;
              const sorted = column.getIsSorted();
              const title = <table.FlexRender header={header} />;
              return (
                <th
                  key={header.id}
                  scope={header.colSpan > 1 ? "colgroup" : "col"}
                  colSpan={header.colSpan}
                  aria-sort={
                    sorted === "asc"
                      ? "ascending"
                      : sorted === "desc"
                        ? "descending"
                        : undefined
                  }
                >
                  {header.isPlaceholder ? null : column.getCanSort() ? (
                    <button
                      className="py-sort"
                      type="button"
                      onClick={column.getToggleSortingHandler()}
                    >
                      {title}{" "}
                      <span aria-hidden="true">
                        {sorted === "asc" ? "↑" : sorted === "desc" ? "↓" : "↕"}
                      </span>
                    </button>
                  ) : (
                    title
                  )}
                </th>
              );
            })}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getAllCells().map((cell) =>
              cell.column.id === rowHeader ? (
                <th key={cell.id} scope="row">
                  <table.FlexRender cell={cell} />
                </th>
              ) : (
                <td key={cell.id}>
                  <table.FlexRender cell={cell} />
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
