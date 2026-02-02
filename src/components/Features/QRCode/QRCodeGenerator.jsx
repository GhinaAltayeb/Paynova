import React from 'react'
import { QRCodeCanvas } from "qrcode.react";
import FormDialog from '@/components/Modals/FormDialog';

function QRCodeGenerator({ account, open, onClose, onSuccess }) {
    const data = JSON.stringify({
        account_number: account.account_number,
        name: account.name,
        currency: account.currency || "USD",
    });
    return (
        <FormDialog open={open} onClose={onClose} title="My QR Code">
            <div className="flex flex-col items-center gap-3">
                {/* <h3 className="text-lg font-medium">My Payment QR</h3> */}
                <QRCodeCanvas value={data} size={200} includeMargin />
                <p className="text-normal text-gray-500">{account.account_number}</p>
            </div>
        </FormDialog>
    )
}

export default QRCodeGenerator