import React from 'react'
import { Alert } from 'react-bootstrap';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { IoMdClose } from "react-icons/io";

function Modals({
    open,
    icon,
    title,
    content,
    onClose,
    onConfirm,
    cancelText,
    confirmText = "OK",
    classname,
    modalError: error,
    loading
}) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
            className='w-4/5 md:w-3/5 lg:w-2/5 ml-auto mr-auto block'
        >
            {title && icon &&
                <DialogTitle id="alert-dialog-title" className={`flex justify-between items-center gap-3 font-bold! text-large! capitalize text-text-primary!`}>
                    <div className={`flex justify-between items-center gap-3 font-bold! text-large! capitalize text-text-primary!`}>
                        {icon}{title}
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="close"
                    >
                        <IoMdClose size={20} className='text-text-primary hover:text-bg-danger' />
                    </button>
                </DialogTitle>}


            <DialogContent>

                {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                    {error}
                </Alert>
                }

                {typeof content === "string" ? (
                    <DialogContentText id="alert-dialog-description" className='text-normal!'>
                        {content}
                    </DialogContentText>
                ) : (
                    content
                )}
            </DialogContent>

            <DialogActions className='pb-6! pe-6!'>
                {cancelText && <Button className='cancel-btn dark:bg-text-secondary!' onClick={onClose}>{cancelText}</Button>}
                {onConfirm && (
                    <Button className={`confirm-btn  ${classname}`} disabled={loading} onClick={onConfirm} autoFocus>
                        {confirmText}
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
}

export default Modals
