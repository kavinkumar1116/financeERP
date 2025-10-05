import React from "react";
import CustomDataTable from "./components/CustomDataTable";

function DataTables() {
  // Dummy data
  const data = [
    { id: 1, name: "John Doe", email: "john@example.com" },
    { id: 2, name: "Jane Smith", email: "jane@example.com" },
    { id: 3, name: "David Lee", email: "david@example.com" },
  ];

  // Table columns
  const columns = [
    { name: "ID", selector: row => row.id, sortable: true },
    { name: "Name", selector: row => row.name, sortable: true },
    { name: "Email", selector: row => row.email },
  ];

  return (
    <div className="App">
      <CustomDataTable
        title="Users Table"
        columns={columns}
        data={data}
      />
    </div>
  );
}

export default DataTables;
