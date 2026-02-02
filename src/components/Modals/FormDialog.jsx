import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { IoMdClose } from "react-icons/io";

export default function FormDialog({
    open,
    onClose,
    onConfirm,
    title,
    children,
    cancelText = "Cancel",
    confirmText = "OK",
    classname
}) {
    return (
        <React.Fragment>
            <Dialog open={open} onClose={onClose} className='form-dialog p-6 rounded-lg shadow-lg'>
                <DialogTitle className=' flex justify-between items-center text-large! text-text-dark! font-semibold! mb-0!'>
                    {title}
                    <button
                        onClick={onClose}
                        aria-label="close"
                    >
                        <IoMdClose size={20} className='text-text-primary hover:text-bg-danger' />
                    </button>
                </DialogTitle>
                <DialogContent>
                    {children}
                </DialogContent>
            </Dialog>
        </React.Fragment>
    );
}
