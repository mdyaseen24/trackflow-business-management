import React from 'react';

export default function Table({ columns, data, onUpdate, onDelete }) {
  if (!data) return null;

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map(col => <th key={col.key}>{col.label}</th>)}
            {(onUpdate || onDelete) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, idx) => (
              <tr key={row.id || idx}>
                {columns.map(col => <td key={col.key}>{row[col.key]}</td>)}
                {(onUpdate || onDelete) && (
                  <td>
                    {onUpdate && <button className="btn btn-update" onClick={() => onUpdate(row)}>Update</button>}
                    {onDelete && <button className="btn btn-delete" onClick={() => onDelete(row.id)}>Delete</button>}
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length + (onUpdate || onDelete ? 1 : 0)} style={{ textAlign: 'center', padding: '20px' }}>
                No records available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
