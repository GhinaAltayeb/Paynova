import React from "react";
import { Checkbox } from "@/components/ui/checkbox"
export default function TableCheckbox({ visible, x, y, columns, visibleColumns, hiddenColumns, gridApiRef , setHiddenColumns,setVisibleColumns }) {
    if (!visible) return null;
    
    const toggleColumn = (colId, isVisible) => {
        if (!gridApiRef.current) return;

        if (isVisible) {
            let visibles = [...visibleColumns, colId]
            let unvisibles = hiddenColumns.filter(c => c !== colId)
            
            setVisibleColumns(visibles);
            setHiddenColumns(unvisibles);

            gridApiRef.current.setColumnsVisible(visibles, true);

        } else {
            let unvisibles = [...hiddenColumns, colId]
            let visibles = visibleColumns.filter(c => c !== colId)
            setHiddenColumns(unvisibles);
            setVisibleColumns(visibles);
            gridApiRef.current.setColumnsVisible(unvisibles, false);
        }
    };

    return (
        <div
            className="absolute bg-bg-primary shadow-lg border rounded p-2 z-50 text-sm"
            style={{ top: y, left: x }}
        >
            <h4 className="font-semibold text-text-dark! mb-2">Columns</h4>

            {columns.map((col) => {
                const isVisible = visibleColumns.includes(col);

                return (
                    <div key={col} className="flex items-center gap-2">
                        <Checkbox
                            checked={isVisible}
                            onCheckedChange={(checked) => toggleColumn(col, checked)}
                        />
                        <span className="text-medium text-text-primary!">{col}</span>
                    </div>
                );
            })}
        </div>
    );
}
