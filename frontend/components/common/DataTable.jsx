"use client"
import { useState, useEffect } from "react"
import { removeAccents } from "@/lib/utils"

export default function DataTable({
  columns,
  data = [],
  title,
  searchable = false,
  paginated = true,
  pageSize = 10,
  onRowClick = null,
  actions = null,
  onSearch = null, 
}) {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (!searchable) return

    const timer = setTimeout(() => {
      if (onSearch) {
        onSearch(searchTerm) 
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [searchTerm])

  const filteredData =
    searchable && !onSearch
      ? data.filter((row) =>
          Object.values(row).some((value) =>
            removeAccents(String(value ?? "").toLowerCase()).includes(
              removeAccents(searchTerm.toLowerCase())
            )
          )
        )
      : data

  const totalPages = Math.ceil(filteredData.length / pageSize)
  const paginatedData = paginated
    ? filteredData.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      )
    : filteredData

  return (
    <div className="bg-card rounded-lg shadow-md overflow-hidden">
      {title && (
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">
            {title}
          </h3>
        </div>
      )}

      {searchable && (
        <div className="px-6 py-4 border-b border-border">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted border-b border-border">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-6 py-3 text-left text-sm font-semibold text-foreground"
                >
                  {col.label}
                </th>
              ))}
              {actions && (
                <th className="px-6 py-3 text-left text-sm font-semibold">
                  Thao tác
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="px-6 py-8 text-center text-muted-foreground"
                >
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={idx}
                  onClick={() => onRowClick?.(row)}
                  className="border-b border-border hover:bg-muted transition cursor-pointer"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="px-6 py-4 text-sm text-foreground"
                    >
                      {col.render
                        ? col.render(row[col.key], row)
                        : row[col.key]}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-6 py-4 text-sm">
                      {actions(row)}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {paginated && totalPages > 1 && (
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Trang {currentPage} / {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 hover:bg-muted transition"
            >
              Trước
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 hover:bg-muted transition"
            >
              Tiếp
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
