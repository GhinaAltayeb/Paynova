import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-bootstrap";
import { AgGridReact } from "ag-grid-react";
import { themeQuartz, ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-quartz.css";
ModuleRegistry.registerModules([AllCommunityModule]);

import TableCheckbox from "@/components/components/TableCheckbox/TableCheckbox";
import { PaginationControls } from "@/pages/Transactions/Transactions";

export default function DataTable({
    title = "",
    columns,
    rowData,
    fetchData,
    fetchLoading,
    fetchError,

    allColumns = [],
    visibleColumnsDefault = [],
    hiddenColumnsDefault = [],
    actionsRenderer,

    pagination,
    setPagination,
    enablePagination = true,
    onFilterChange,
    placement
}) {
    const gridRef = useRef(null);
    const gridApiRef = useRef(null);
    const gridWrapperRef = useRef(null);

    const [visibleColumns, setVisibleColumns] = useState(
        () => [...visibleColumnsDefault]
    )
    const [hiddenColumns, setHiddenColumns] = useState(
        () => [...hiddenColumnsDefault]
    )
    const [menu, setMenu] = useState({
        visible: false,
        x: 0,
        y: 0,
    });

    const defaultColDef = useMemo(() => ({
        width: 150,
        sortable: true,
        filter: true,
        flex: 1,
        resizable: true,
        suppressHeaderMenuButton: true,
        suppressHeaderContextMenu: true,
    }), []);



    useEffect(() => {
        const hide = () => setMenu(prev => ({ ...prev, visible: false }));
        window.addEventListener("click", hide);
        return () => window.removeEventListener("click", hide);
    }, []);

    // Table data filtering
    const onFilterChanged = (params) => {
        const filterModel = params.api.getFilterModel();

        setPagination(prev => ({
            ...prev,
            current_page: 1
        }));

        if (onFilterChange) {
            onFilterChange(filterModel);
        }
    }

    // Table error handling
    const noRowsOverlayComponentParams = useMemo(() => {
        return {
            noRowsMessageFunc: () => fetchError || 'Failed to load data' || "No data to show",
        };
    }, [fetchError]);

    // Table custom error message
    const CustomNoRowsOverlay = (props) => {
        return (
            <Alert className='mb-10! text-small' key="danger" variant="danger">
                {props.noRowsMessageFunc()}
            </Alert>
        );
    };

    // table theme
    const myTheme = themeQuartz.withParams({
        spacing: 6,
        foregroundColor: "var(--text-primary)",
        headerTextColor: "var(--bg-primary)",
        backgroundColor: "var(--bg-primary)",
        headerBackgroundColor: "var(--text-primary)",
        cellTextColor: "var(--text-secondary)",
        borderColor: "#aca8a867",
        fontSize: "var(--font-medium)",
        headerFontSize: "var(--font-normal)",
        columnBorder: true,
        wrapperBorder: true,
        wrapperBorderRadius: "var(--border-radius)",
        rowHoverColor: "rgba(234, 234, 234, 0.491)"
    })

    const theme = useMemo(() => {
        return myTheme;
    }, [])

    return (
        <div ref={gridWrapperRef} className="relative">
            {title && (
                <h3 className="text-4xl! text-text-primary! mb-3">{title}</h3>
            )}
            <TableCheckbox
                visible={menu.visible}
                x={menu.x}
                y={menu.y}
                columns={allColumns}
                visibleColumns={visibleColumns}
                hiddenColumns={hiddenColumns}
                gridApiRef={gridApiRef}
                setHiddenColumns={setHiddenColumns}
                setVisibleColumns={setVisibleColumns}
            />

            <AgGridReact
                ref={gridRef}
                rowData={rowData}
                loading={fetchLoading}
                columnDefs={columns}
                defaultColDef={defaultColDef}
                onGridReady={() => {
                    gridApiRef.current = gridRef.current.api;
                    gridApiRef.current.setColumnsVisible(visibleColumns, true)
                    gridApiRef.current.setColumnsVisible(hiddenColumns, false)

                    setTimeout(() => {
                        if (!gridWrapperRef.current) return;

                        const headers = gridWrapperRef.current.querySelectorAll(".ag-header-cell");

                        headers.forEach((headerEl) => {
                            headerEl.addEventListener("contextmenu", (e) => {
                                e.preventDefault();
                                const gridRect = gridWrapperRef.current.getBoundingClientRect();

                                console.log(e.clientX)
                                setMenu({
                                    visible: true,
                                    x: e.clientX - gridRect.left,
                                    y: e.clientY - gridRect.top,
                                });
                            });
                        });
                    }, 50);
                }}
                onFilterChanged={onFilterChanged}

                pagination={enablePagination}
                paginationPageSize={enablePagination ? pagination.per_page : 1}
                suppressPaginationPanel={true} // we'll use custom buttons
                suppressExcelExport={true}

                noRowsOverlayComponentParams={noRowsOverlayComponentParams}
                noRowsOverlayComponent={CustomNoRowsOverlay}

                theme={theme}
                domLayout="autoHeight"
                className="ag-grid"
            />

            {/* Custom actions (optional) */}
            {actionsRenderer && actionsRenderer()}


            {enablePagination && pagination && (
                <PaginationControls
                    pagination={pagination}
                    setPagination={setPagination}
                    placement={placement}
                />
            )}

        </div>
    );
}
