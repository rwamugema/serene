"use client";

import React from "react";

export interface TableColumn<T> {
  key: string;
  header: string;
  hideBelow?: "sm" | "md" | "lg" | "xl";
  render: (row: T, index: number) => React.ReactNode;
}

interface TableProps<T extends object> {
  columns: TableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
}

const hideMap = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
};

export function Table<T extends object>({ columns, rows, getRowKey }: TableProps<T>) {
  const last = columns.length - 1;

  return (
    <div className="bg-white border border-[#e0e0e0] rounded-[10px]">
      <table className="w-full text-left text-[12px]">
        <thead>
          <tr className="bg-[#2e2e2e]">
            {columns.map((col, ci) => (
              <th
                key={col.key}
                className={[
                  "px-4 py-3 font-semibold text-[#f5f5f5] text-[11px] uppercase tracking-[0.04em]",
                  ci === 0    ? "rounded-tl-[10px]" : "",
                  ci === last ? "rounded-tr-[10px]" : "",
                  col.hideBelow ? hideMap[col.hideBelow] : "",
                ].join(" ").trim()}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={getRowKey(row)}
              className={`border-t border-[#e0e0e0] ${i % 2 === 1 ? "bg-[#f5f5f5]" : "bg-white"} hover:bg-[#2e2e2e]/[0.03] transition-colors duration-200`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={["px-4 py-3", col.hideBelow ? hideMap[col.hideBelow] : ""].join(" ").trim()}
                >
                  {col.render(row, i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
