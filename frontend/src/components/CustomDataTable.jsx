import React, { useMemo } from "react";
import DataTable from "react-data-table-component";
import DataTableExtensions from "react-data-table-component-extensions";
import "react-data-table-component-extensions/dist/index.css";

// Reusable DataTable component with export buttons (CSV, Excel, PDF, Print)
const CustomDataTable = ({ columns, data, title }) => {
  const tableData = useMemo(() => ({ columns, data }), [columns, data]);

  // Basic CSV export (works without extra deps)
  const exportCSV = () => {
    try {
      const header = columns.map((c) => c.name || c.selector);
      const rows = data.map((row) =>
        columns.map((col) => {
          if (typeof col.selector === "function") return col.selector(row);
          return row[col.selector] ?? "";
        })
      );

      const csv = [header, ...rows]
        .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title || "export"}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      // silent
    }
  };

  // Excel export using dynamic import of 'xlsx' (install optional dependency for better output)
  const exportExcel = async () => {
    try {
  const pkgName = 'xls' + 'x';
  const XLSXModule = await import(/* @vite-ignore */ pkgName);
  const XLSX = XLSXModule.default || XLSXModule;
      // build a simple array of objects based on column names
      const sheetData = data.map((row) => {
        const obj = {};
        columns.forEach((col) => {
          const key = col.name || (typeof col.selector === "string" ? col.selector : "");
          let val = "";
          if (typeof col.selector === "function") val = col.selector(row);
          else if (typeof col.selector === "string") val = row[col.selector];
          obj[key] = val;
        });
        return obj;
      });

      const ws = XLSX.utils.json_to_sheet(sheetData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, `${title || "export"}.xlsx`);
    } catch (err) {
      // if xlsx is not installed, fall back to csv download
      exportCSV();
    }
  };

  // PDF export using jspdf + autotable (dynamic import). Falls back to CSV if not available.
  const exportPDF = async () => {
    try {
  const pkgName = 'jsp' + 'df';
  const jsPDFModule = await import(/* @vite-ignore */ pkgName);
  const jsPDF = jsPDFModule.jsPDF || jsPDFModule.default || jsPDFModule;
  // jspdf-autotable registers itself via import side-effect
  const atName = 'jspdf-autot' + 'able';
  await import(/* @vite-ignore */ atName);

      const header = columns.map((c) => c.name || c.selector);
      const rows = data.map((row) =>
        columns.map((col) => {
          if (typeof col.selector === "function") return col.selector(row);
          return row[col.selector] ?? "";
        })
      );

  const doc = new jsPDF();
      // @ts-ignore - autoTable is attached to doc
      doc.autoTable({ head: [header], body: rows });
      doc.save(`${title || "export"}.pdf`);
    } catch (err) {
      exportCSV();
    }
  };

  const handlePrint = () => {
    try {
      const cols = columns.map((c) => c.name || c.selector);
      const rows = data.map((row) =>
        columns.map((col) => {
          if (typeof col.selector === "function") return col.selector(row);
          return row[col.selector] ?? "";
        })
      );

      let html = `<html><head><title>${title || "Print"}</title>`;
      html += `<style>table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px;text-align:left}</style>`;
      html += `</head><body><h3>${title || ""}</h3><table><thead><tr>${cols
        .map((c) => `<th>${c}</th>`)
        .join("")}</tr></thead><tbody>`;
      html += rows
        .map((r) => `<tr>${r.map((c) => `<td>${String(c ?? "")}</td>`).join("")}</tr>`)
        .join("");
      html += `</tbody></table></body></html>`;

      const w = window.open("", "_blank");
      if (!w) return;
      w.document.open();
      w.document.write(html);
      w.document.close();
      w.focus();
      w.print();
      // optional: w.close();
    } catch (err) {
      // ignore
    }
  };

  return (
    <div className="p-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">{title}</h3>
        <div className="btn-group">
          <button className="btn btn-outline-secondary btn-sm" onClick={exportCSV}>
            Export CSV
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={exportExcel}>
            Export Excel
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={exportPDF}>
            Export PDF
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={handlePrint}>
            Print
          </button>
        </div>
      </div>

      <DataTableExtensions {...tableData}>
        <DataTable
          columns={columns}
          data={data}
          pagination
          highlightOnHover
          striped
          responsive
          persistTableHead
        />
      </DataTableExtensions>
    </div>
  );
};

export default CustomDataTable;
