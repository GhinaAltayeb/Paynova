import React, { useState } from 'react'
import { Alert } from 'react-bootstrap';
import { toast } from 'sonner';

import FormDialog from '@/components/Modals/FormDialog';
import { resetPassword } from '@/lib/UsersManagement';
import { handleAxiosError } from '@/util/handleAxiosError';
function ResetPassModal({
    open,
    onClose,
}) {
    const [formData, setFormData] = useState({
        password: '',
        new_password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            const response = await resetPassword(formData)
            console.log(response.data)
            if (response.data.success) {
                setFormData({
                    password: '',
                    new_password: ''
                })
                toast.success('Password reseted successfully');
                onClose()
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    const handleClose = () => {
        setFormData({
            password: '',
            new_password: ''
        });
        setError('');
        onClose();
    };

    return (

        <FormDialog
            open={open}
            onClose={handleClose}
            title="Reset Password"
        >
            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 p-2 modal-form"
            >
                {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                    {error}
                </Alert>
                }

                <div className="flex items-center gap-3">
                    <label className="block mb-1">Old Password</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                        className="w-full border rounded p-2"
                    />
                </div>

                <div className="flex items-center gap-3">
                    <label className="block mb-1">New Password</label>
                    <input
                        type="password"
                        name="new_password"
                        value={formData.new_password}
                        onChange={(e) => setFormData({ ...formData, new_password: e.target.value })}
                        required
                        className="w-full border rounded p-2"
                    />
                </div>
                <div className="flex justify-between mt-4">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="cancel-btn"
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button type="submit" className="confirm-btn" disabled={loading}>
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </div>
            </form>
        </FormDialog>
    )
}

export default ResetPassModal