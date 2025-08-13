'use client';

import * as React from 'react';
import { DataGrid, GridColDef, GridRowsProp, GridCellParams, GridRenderCellParams } from '@mui/x-data-grid';
import { Box } from '@mui/material';

export interface EditableDataGridProps {
  columns: GridColDef[];
  rows: GridRowsProp;
  onRowsChange: (rows: GridRowsProp) => void;
  errors?: Record<string, Record<string, string>>; // { rowId: { field: errorMsg } }
}

const EditableDataGrid: React.FC<EditableDataGridProps> = ({ columns, rows, onRowsChange, errors }) => {
  const handleProcessRowUpdate = (newRow: any, oldRow: any) => {
    const updatedRows = rows.map((row) => (row.id === oldRow.id ? newRow : row));
    onRowsChange(updatedRows);
    return newRow;
  };

  const getCellClassName = (params: GridCellParams) => {
    if (errors && errors[params.id] && errors[params.id][params.field]) {
      return 'error-cell';
    }
    return '';
  };

  const hasRows = Array.isArray(rows) && rows.length > 0;
  return (
    <Box sx={{ height: 400, width: '100%' }}>
      <style>{`
        .error-cell {
          background-color: #ffeaea !important;
          color: #b71c1c !important;
        }
      `}</style>
      <DataGrid
        columns={columns}
        rows={rows}
        processRowUpdate={handleProcessRowUpdate}
        getCellClassName={getCellClassName}
        disableRowSelectionOnClick
        pageSizeOptions={[5, 10, 20]}
        sx={{
          backgroundColor: '#ffffff',
          color: '#111111',
          border: '1px solid #e0e0e0',
          '& .MuiDataGrid-row': { backgroundColor: '#ffffff' },
          '& .MuiDataGrid-cell': { color: '#111111' },
          '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f5f5f5', color: '#111111' },
          '& .MuiDataGrid-footerContainer': { backgroundColor: '#f5f5f5', color: '#111111' },
          '& .MuiDataGrid-overlayWrapper': { backgroundColor: '#ffffff' },
        }}
        slots={{
          noRowsOverlay: () => (
            <Box sx={{ p: 2, color: '#777' }}>
              {hasRows ? 'No rows to display' : 'Upload a CSV/XLSX above to load data.'}
            </Box>
          ),
        }}
      />
    </Box>
  );
};

export default EditableDataGrid;
