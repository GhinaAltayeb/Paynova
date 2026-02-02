import React from 'react'
import FormDialog from '@/components/Modals/FormDialog'
import { Scanner } from '@yudiel/react-qr-scanner';
import { toast } from "sonner";


function QRCodeScanner({ open, onClose, onSuccess }) {

    const handleScan = (result) => {
        if (!result || !result[0]?.rawValue) return;
        try {
            const data = JSON.parse(result[0].rawValue);
            toast.success(`Paying ${data.name}`);
            onSuccess?.(data); 
            onClose();
        } catch (err) {
            toast.error("Invalid QR code");
        }
    };

    return (
        <FormDialog open={open} onClose={onClose} title="Scan QR to Pay">
            <div className="flex justify-center">
                <Scanner
                    onScan={handleScan}
                    onError={(err) => console.error(err)}
                    style={{ width: 250, height: 250 }}
                />
            </div>
        </FormDialog>
    )
}

export default QRCodeScanner