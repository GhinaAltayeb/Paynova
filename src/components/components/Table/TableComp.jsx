import React, { useCallback, useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import {
    ModuleRegistry,
    AllCommunityModule,
    themeQuartz,
} from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-quartz.css";
ModuleRegistry.registerModules([AllCommunityModule]);
function TableComp({ gridRef, rowData, colDefs, defaultColDef, pagination, paginationPageSize, myTheme }) {
    
    const theme = useMemo(() => {
        return myTheme;
    }, []);
    
    return (
        <AgGridReact
            ref={gridRef}
            rowData={rowData}
            // loading={loading}
            columnDefs={colDefs}
            defaultColDef={defaultColDef}
            rowSelection={{ mode: "multiRow" }}
            pagination={true}
            paginationPageSize={10}
            paginationPageSizeSelector={paginationPageSizeSelector}
            suppressExcelExport={true}
            theme={theme}
            domLayout="autoHeight"
        />
    )
}

export default TableComp